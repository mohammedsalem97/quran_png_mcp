import { ORNAMENT_STYLES, TAJWEED_SCHEMES } from '../types.js';
import { qvpData } from './qvp-loader.js';

export interface SearchHit {
  surah: number;
  ayah: number;
  word: number;
  page: number;
  wordKey: string;
  matchedWord: string;
  ayahText: string;
  isLooseMatch: boolean;
}

export async function getMetadataSummary(opts: {
  surah?: number;
  searchSurah?: string;
  page?: number;
} = {}) {
  const atlas = await qvpData.getAtlas();
  const ornaments = await qvpData.getOrnaments();
  const versions = await qvpData.getVersions();

  let surahs = atlas.surahs();
  if (opts.searchSurah) {
    surahs = atlas.searchSurahs(opts.searchSurah);
  } else if (opts.surah) {
    surahs = [atlas.surah(opts.surah)];
  }

  const pageInfo = opts.page ? atlas.pageRange(opts.page) : undefined;

  return {
    versions,
    totalPages: 604,
    totalSurahs: 114,
    tajweedSchemes: TAJWEED_SCHEMES,
    ornamentStyles: ornaments.styles().filter((s) => s.surahHeader || s.pageFrame).map((s) => ({
      style: s.style,
      riwayah: s.riwayah,
      lineage: s.lineage,
      hasAyahMark: Boolean(s.ayahMark),
      hasSurahHeader: Boolean(s.surahHeader),
      hasPageFrame: Boolean(s.pageFrame),
    })),
    ayahMarkOrnaments: ornaments.ofKind('ayah_mark').map((o) => ({
      style: o.style,
      lineage: o.lineage,
      riwayah: o.riwayah,
    })),
    supportedOrnamentStyleIds: ['native', ...ORNAMENT_STYLES],
    pageInfo,
    surahs,
  };
}

/**
 * Search Quran text inside a specific Surah, Page, or across the Mushaf.
 * Supports single words (via QvpPage.search with loose spelling like الرحمان -> الرحمن)
 * and multi-word Arabic phrases via engine.normalize().
 */
export async function searchQuranText(params: {
  query: string;
  surah?: number;
  page?: number;
  limit?: number;
}): Promise<{ query: string; totalMatches: number; matches: SearchHit[] }> {
  const query = params.query.trim();
  if (!query) {
    throw new Error('Search query cannot be empty.');
  }
  const limit = Math.min(Math.max(params.limit ?? 15, 1), 50);
  const engine = await qvpData.getEngine();
  const atlas = await qvpData.getAtlas();

  let pagesToScan: number[];
  if (params.page) {
    if (params.page < 1 || params.page > 604) {
      throw new Error(`Invalid page ${params.page} (1-604)`);
    }
    pagesToScan = [params.page];
  } else if (params.surah) {
    const info = atlas.surah(params.surah);
    const startPage = info.page;
    const endPage = atlas.pageOf(info.number, info.ayahCount);
    pagesToScan = [];
    for (let p = startPage; p <= endPage; p++) {
      pagesToScan.push(p);
    }
  } else {
    pagesToScan = Array.from({ length: 604 }, (_, i) => i + 1);
  }

  const isMultiWord = /\s+/.test(query);
  const normalizedQuery = engine.normalize(query);
  const looseQuery = engine.looseKey(query);

  const matches: SearchHit[] = [];
  const seenAyahs = new Set<string>();
  const BATCH_SIZE = 12;

  for (let i = 0; i < pagesToScan.length && matches.length < limit; i += BATCH_SIZE) {
    const batch = pagesToScan.slice(i, i + BATCH_SIZE);
    const loaded = await Promise.all(batch.map((pNum) => qvpData.loadPage(pNum)));

    try {
      for (const page of loaded) {
        if (matches.length >= limit) break;

        if (!isMultiWord) {
          const hits = page.search(query, { mode: 'includes' });
          for (const hit of hits) {
            const w = page.words[hit.word];
            if (!w) continue;
            if (params.surah && w.surah !== params.surah) continue;

            const ayahKey = `${w.surah}:${w.ayah}`;
            if (seenAyahs.has(ayahKey)) continue;
            seenAyahs.add(ayahKey);

            matches.push({
              surah: w.surah,
              ayah: w.ayah,
              word: w.word,
              page: page.page,
              wordKey: hit.wordKey,
              matchedWord: hit.text,
              ayahText: page.text(ayahKey),
              isLooseMatch: hit.isLooseMatch,
            });
            if (matches.length >= limit) break;
          }
        } else {
          // Multi-word phrase search per ayah on this page
          const pageAyahKeys = new Set<string>();
          for (const w of page.words) {
            if (params.surah && w.surah !== params.surah) continue;
            pageAyahKeys.add(`${w.surah}:${w.ayah}`);
          }
          for (const ayahKey of pageAyahKeys) {
            if (seenAyahs.has(ayahKey)) continue;
            const ayahText = page.text(ayahKey).replace(/\s+/g, ' ');
            const normText = engine.normalize(ayahText);
            const strictMatch = normText.includes(normalizedQuery);
            const looseMatch = !strictMatch && engine.looseKey(ayahText).includes(looseQuery);
            if (!strictMatch && !looseMatch) continue;

            seenAyahs.add(ayahKey);
            const [sStr, aStr] = ayahKey.split(':');
            matches.push({
              surah: Number(sStr),
              ayah: Number(aStr),
              word: 1,
              page: page.page,
              wordKey: `${ayahKey}:1`,
              matchedWord: query,
              ayahText,
              isLooseMatch: looseMatch,
            });
            if (matches.length >= limit) break;
          }
        }
      }
    } finally {
      for (const p of loaded) p.free();
    }
  }

  return {
    query,
    totalMatches: matches.length,
    matches,
  };
}
