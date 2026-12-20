import { LAYER, Sel, type QvpPage } from '@quran.ws/engine';

export interface TajweedClassMeta {
  id: string;
  label?: Record<string, string>;
  color?: string;
  priority?: number;
}

export interface TajweedLegendEntry {
  label?: Record<string, string>;
  color?: string;
  classes?: number[];
}

export interface TajweedHeader {
  format?: string;
  scheme: string;
  title?: Record<string, string>;
  name?: Record<string, string>;
  shortName?: Record<string, string>;
  riwayah?: string;
  classes?: TajweedClassMeta[];
  legend?: TajweedLegendEntry[];
}

export interface TajweedRecord {
  word: number;
  first: number;
  last: number;
  cls: number;
  marksOnly: boolean;
}

export interface ParsedTajweed {
  header: TajweedHeader;
  colors: Uint32Array;
  surahCount: number;
  surahAyahOffsets: Uint32Array;
  ayahStarts: Uint32Array;
  records: Uint8Array;
  getAyahRecords(surah: number, ayah: number): TajweedRecord[];
}

export function parseQtd(bytes: Uint8Array): ParsedTajweed {
  if (bytes.byteLength < 16 || bytes.byteLength > 16 * 1024 * 1024) {
    throw new Error(`Invalid QTD1 size: ${bytes.byteLength}`);
  }
  const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (magic !== 'QTD1') {
    throw new Error(`Invalid QTD1 magic: ${magic}`);
  }
  const version = bytes[4];
  if (version !== 1) {
    throw new Error(`Unsupported QTD1 version: ${version}`);
  }

  const classCount = bytes[5];
  if (classCount > 127) {
    throw new Error(`Invalid QTD1 classCount: ${classCount}`);
  }

  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const surahCount = dv.getUint16(6, true);
  const recordCount = dv.getUint32(8, true);
  const headerLen = dv.getUint32(12, true);
  if (headerLen % 4 !== 0 || 16 + headerLen > bytes.byteLength) {
    throw new Error(`Invalid QTD1 header length: ${headerLen}`);
  }

  const headerJson = new TextDecoder('utf-8').decode(bytes.subarray(16, 16 + headerLen)).trim();
  const header = JSON.parse(headerJson) as TajweedHeader;

  let offset = 16 + headerLen;
  const colors = new Uint32Array(classCount);
  for (let i = 0; i < classCount; i++) {
    colors[i] = dv.getUint32(offset + i * 4, true);
  }
  offset += classCount * 4;

  const surahAyahOffsets = new Uint32Array(surahCount + 1);
  let totalAyahs = 0;
  for (let s = 0; s < surahCount; s++) {
    surahAyahOffsets[s] = totalAyahs;
    totalAyahs += dv.getUint16(offset + s * 2, true);
  }
  surahAyahOffsets[surahCount] = totalAyahs;
  offset += Math.ceil((surahCount * 2) / 4) * 4;

  const ayahStarts = new Uint32Array(totalAyahs + 1);
  for (let a = 0; a <= totalAyahs; a++) {
    ayahStarts[a] = dv.getUint32(offset + a * 4, true);
  }
  offset += (totalAyahs + 1) * 4;

  const expectedLen = offset + recordCount * 4;
  if (bytes.byteLength !== expectedLen) {
    throw new Error(`QTD1 length mismatch: got ${bytes.byteLength}, expected ${expectedLen}`);
  }
  const records = bytes.subarray(offset, expectedLen);

  return {
    header,
    colors,
    surahCount,
    surahAyahOffsets,
    ayahStarts,
    records,
    getAyahRecords(surah: number, ayah: number): TajweedRecord[] {
      if (surah < 1 || surah > surahCount) return [];
      const sStart = surahAyahOffsets[surah - 1];
      const sEnd = surahAyahOffsets[surah];
      const globalAyah = sStart + (ayah - 1);
      if (ayah < 1 || globalAyah >= sEnd) return [];

      const rStart = ayahStarts[globalAyah];
      const rEnd = ayahStarts[globalAyah + 1];
      const out: TajweedRecord[] = [];
      for (let r = rStart; r < rEnd; r++) {
        const base = r * 4;
        const rawCls = records[base + 3];
        out.push({
          word: records[base],
          first: records[base + 1],
          last: records[base + 2],
          cls: rawCls & 0x7f,
          marksOnly: (rawCls & 0x80) !== 0,
        });
      }
      return out;
    },
  };
}

/**
 * Apply parsed QTD1 Tajweed rules onto a QvpPage (requires letter layer attached).
 * Returns style handles so the caller can remove or inspect them cleanly.
 */
export function applyTajweedToPage(page: QvpPage, tajweed: ParsedTajweed): number[] {
  if (!page.hasLetters()) {
    throw new Error(`Cannot apply tajweed to page ${page.page}: letter layer is not attached.`);
  }

  const handles: number[] = [];
  const ayahRecordCache = new Map<string, TajweedRecord[]>();
  const letterCache = new Map<number, ReturnType<QvpPage['letters']>>();

  for (let wIdx = 0; wIdx < page.words.length; wIdx++) {
    const w = page.words[wIdx];
    const key = `${w.surah}:${w.ayah}`;
    let recs = ayahRecordCache.get(key);
    if (!recs) {
      recs = tajweed.getAyahRecords(w.surah, w.ayah);
      ayahRecordCache.set(key, recs);
    }
    if (!recs.length) continue;

    for (const rec of recs) {
      if (rec.word !== w.word) continue;
      const rgba = tajweed.colors[rec.cls];
      if (!rgba) continue;

      if (!rec.marksOnly) {
        const h = page.style(Sel.wordChars(wIdx, rec.first, rec.last), rgba >>> 0, {
          layer: LAYER.THEME,
        });
        if (h) handles.push(h);
      } else {
        // Color only the diacritical/character marks belonging to offsets [first..last]
        let letters = letterCache.get(wIdx);
        if (!letters) {
          letters = page.letters(wIdx);
          letterCache.set(wIdx, letters);
        }
        for (const letter of letters) {
          const inRange =
            (letter.at >= rec.first && letter.at <= rec.last) ||
            (letter.moreAt >= rec.first && letter.moreAt <= rec.last);
          if (!inRange) continue;
          for (let mIdx = 0; mIdx < letter.marks.length; mIdx++) {
            const mark = letter.marks[mIdx];
            if (mark.at === -1 || (mark.at >= rec.first && mark.at <= rec.last)) {
              const h = page.style(Sel.letterMark(wIdx, letter.index, mIdx), rgba >>> 0, {
                layer: LAYER.THEME,
              });
              if (h) handles.push(h);
            }
          }
        }
      }
    }
  }

  return handles;
}
