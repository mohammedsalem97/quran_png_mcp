import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { Path2D } from '@napi-rs/canvas';
import {
  QvpEngine,
  wasmUrl,
  type QvpAtlas,
  type QvpOrnaments,
  type QvpPage,
} from '@quran.ws/engine';
import {
  CDN_BASE,
  DEFAULT_QVP_VERSION,
  DEFAULT_TAJWEED_VERSION,
  type TajweedSchemeId,
} from '../types.js';
import { parseQtd, type ParsedTajweed } from './tajweed.js';
import { decodeQvoSet } from './frame-tiler.js';

// Polyfill Path2D globally for @quran.ws/engine CanvasRenderer and buildPaths()
if (typeof globalThis.Path2D === 'undefined') {
  (globalThis as unknown as { Path2D: typeof Path2D }).Path2D = Path2D;
}

export interface PageBundle {
  pageBytes: Uint8Array;
  letterBytes?: Uint8Array;
  wordsJson?: Record<string, Record<string, unknown>>;
}

export class QvpDataManager {
  private enginePromise: Promise<QvpEngine> | null = null;
  private versionsPromise: Promise<{ qvp: string; tajweed: string }> | null = null;
  private atlasBytesPromise: Promise<Uint8Array> | null = null;
  private ornamentsBytesPromise: Promise<Uint8Array> | null = null;
  private tajweedCache = new Map<string, Promise<ParsedTajweed>>();
  private binaryCache = new Map<string, Uint8Array>();
  private inflightFetches = new Map<string, Promise<Uint8Array>>();
  private atlasInstance: QvpAtlas | null = null;
  private ornamentsInstance: QvpOrnaments | null = null;
  private qvoSetInstance: ReturnType<typeof decodeQvoSet> | null = null;

  readonly cacheDir: string;

  constructor(cacheDir?: string) {
    this.cacheDir =
      cacheDir ||
      process.env.QURAN_PNG_CACHE_DIR ||
      path.join(os.tmpdir(), 'quran-png-mcp-cache');
  }

  async getEngine(): Promise<QvpEngine> {
    if (!this.enginePromise) {
      this.enginePromise = (async () => {
        const wasmBytes = await fs.readFile(wasmUrl);
        return QvpEngine.init(wasmBytes);
      })();
    }
    return this.enginePromise;
  }

  async getVersions(): Promise<{ qvp: string; tajweed: string }> {
    if (!this.versionsPromise) {
      this.versionsPromise = (async () => {
        const qvpOverride = process.env.QVP_DATA_VERSION;
        const tajOverride = process.env.QVP_TAJWEED_VERSION;
        if (qvpOverride && tajOverride) {
          return { qvp: qvpOverride, tajweed: tajOverride };
        }
        try {
          const [qvpRes, tajRes] = await Promise.all([
            fetch(`${CDN_BASE}/qvp/latest.json`, { signal: AbortSignal.timeout(5000) }),
            fetch(`${CDN_BASE}/tajweed/latest.json`, { signal: AbortSignal.timeout(5000) }),
          ]);
          const qvpData = qvpRes.ok ? ((await qvpRes.json()) as { version?: string }) : null;
          const tajData = tajRes.ok ? ((await tajRes.json()) as { version?: string }) : null;
          return {
            qvp: qvpOverride || qvpData?.version || DEFAULT_QVP_VERSION,
            tajweed: tajOverride || tajData?.version || DEFAULT_TAJWEED_VERSION,
          };
        } catch {
          return {
            qvp: qvpOverride || DEFAULT_QVP_VERSION,
            tajweed: tajOverride || DEFAULT_TAJWEED_VERSION,
          };
        }
      })();
    }
    return this.versionsPromise;
  }

  private async fetchBinaryCached(cacheRelPath: string, url: string): Promise<Uint8Array> {
    const memHit = this.binaryCache.get(cacheRelPath);
    if (memHit) return memHit;

    const inflight = this.inflightFetches.get(cacheRelPath);
    if (inflight) return inflight;

    const promise = (async () => {
      const diskPath = path.join(this.cacheDir, cacheRelPath);
      try {
        const diskBytes = await fs.readFile(diskPath);
        const u8 = new Uint8Array(diskBytes.buffer, diskBytes.byteOffset, diskBytes.byteLength);
        this.rememberBinary(cacheRelPath, u8);
        return u8;
      } catch {
        // Cache miss on disk — download from CDN
      }

      const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (!res.ok) {
        throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`);
      }
      const arr = new Uint8Array(await res.arrayBuffer());
      await fs.mkdir(path.dirname(diskPath), { recursive: true });
      await fs.writeFile(diskPath, arr);
      this.rememberBinary(cacheRelPath, arr);
      return arr;
    })().finally(() => {
      this.inflightFetches.delete(cacheRelPath);
    });

    this.inflightFetches.set(cacheRelPath, promise);
    return promise;
  }

  private rememberBinary(key: string, data: Uint8Array): void {
    // Keep memory cache bounded (~250 entries ~ 15-25 MB max)
    if (this.binaryCache.size > 250) {
      const oldestKey = this.binaryCache.keys().next().value;
      if (oldestKey) this.binaryCache.delete(oldestKey);
    }
    this.binaryCache.set(key, data);
  }

  async getAtlas(): Promise<QvpAtlas> {
    if (this.atlasInstance) return this.atlasInstance;
    const engine = await this.getEngine();
    if (!this.atlasBytesPromise) {
      const { qvp } = await this.getVersions();
      this.atlasBytesPromise = this.fetchBinaryCached(
        `qvp/${qvp}/atlas.qva`,
        `${CDN_BASE}/qvp/${qvp}/atlas.qva`,
      );
    }
    const bytes = await this.atlasBytesPromise;
    if (!this.atlasInstance) {
      this.atlasInstance = engine.loadAtlas(bytes);
    }
    return this.atlasInstance;
  }

  async getOrnaments(): Promise<QvpOrnaments> {
    if (this.ornamentsInstance) return this.ornamentsInstance;
    const engine = await this.getEngine();
    if (!this.ornamentsBytesPromise) {
      const { qvp } = await this.getVersions();
      this.ornamentsBytesPromise = this.fetchBinaryCached(
        `qvp/${qvp}/ornaments.qvo`,
        `${CDN_BASE}/qvp/${qvp}/ornaments.qvo`,
      );
    }
    const bytes = await this.ornamentsBytesPromise;
    if (!this.ornamentsInstance) {
      this.ornamentsInstance = engine.loadOrnaments(bytes);
    }
    return this.ornamentsInstance;
  }

  async getQvoSet(): Promise<ReturnType<typeof decodeQvoSet>> {
    if (this.qvoSetInstance) return this.qvoSetInstance;
    if (!this.ornamentsBytesPromise) {
      const { qvp } = await this.getVersions();
      this.ornamentsBytesPromise = this.fetchBinaryCached(
        `qvp/${qvp}/ornaments.qvo`,
        `${CDN_BASE}/qvp/${qvp}/ornaments.qvo`,
      );
    }
    const bytes = await this.ornamentsBytesPromise;
    if (!this.qvoSetInstance) {
      this.qvoSetInstance = decodeQvoSet(bytes);
    }
    return this.qvoSetInstance;
  }

  async getTajweed(scheme: TajweedSchemeId): Promise<ParsedTajweed> {
    let promise = this.tajweedCache.get(scheme);
    if (!promise) {
      promise = (async () => {
        const { tajweed } = await this.getVersions();
        const bytes = await this.fetchBinaryCached(
          `tajweed/${tajweed}/${scheme}.qtd`,
          `${CDN_BASE}/tajweed/${tajweed}/${scheme}.qtd`,
        );
        return parseQtd(bytes);
      })();
      this.tajweedCache.set(scheme, promise);
    }
    return promise;
  }

  private pad3(n: number): string {
    return String(n).padStart(3, '0');
  }

  async loadPage(
    pageNum: number,
    opts: { withLetters?: boolean; withWords?: boolean } = {},
  ): Promise<QvpPage> {
    if (pageNum < 1 || pageNum > 604) {
      throw new Error(`Invalid Mushaf page number: ${pageNum} (expected 1-604)`);
    }
    const engine = await this.getEngine();
    const { qvp } = await this.getVersions();
    const key = this.pad3(pageNum);

    const tasks: [
      Promise<Uint8Array>,
      Promise<Uint8Array> | null,
      Promise<Uint8Array> | null,
    ] = [
      this.fetchBinaryCached(`qvp/${qvp}/${key}.qvp`, `${CDN_BASE}/qvp/${qvp}/${key}.qvp`),
      opts.withLetters
        ? this.fetchBinaryCached(`qvp/${qvp}/${key}.qvl`, `${CDN_BASE}/qvp/${qvp}/${key}.qvl`)
        : null,
      opts.withWords
        ? this.fetchBinaryCached(
            `qvp/${qvp}/${key}.words.json`,
            `${CDN_BASE}/qvp/${qvp}/${key}.words.json`,
          )
        : null,
    ];

    const [pageBytes, letterBytes, wordsBytes] = await Promise.all(tasks);
    const page = engine.loadPage(pageBytes);
    try {
      if (letterBytes) {
        page.attachLetters(letterBytes);
      }
      if (wordsBytes) {
        const json = JSON.parse(new TextDecoder('utf-8').decode(wordsBytes)) as Record<
          string,
          Record<string, unknown>
        >;
        page.attachWords(json);
      }
      return page;
    } catch (err) {
      page.free();
      throw err;
    }
  }

  async loadSurahNamePage(surah: number): Promise<QvpPage> {
    if (surah < 1 || surah > 114) {
      throw new Error(`Invalid surah number: ${surah} (expected 1-114)`);
    }
    const engine = await this.getEngine();
    const { qvp } = await this.getVersions();
    const key = this.pad3(surah);
    const bytes = await this.fetchBinaryCached(
      `qvp/${qvp}/surah-names/qvp/${key}.qvp`,
      `${CDN_BASE}/qvp/${qvp}/surah-names/qvp/${key}.qvp`,
    );
    return engine.loadPage(bytes);
  }

  async getCacheStats(): Promise<{ memoryEntries: number; diskDir: string; versions: { qvp: string; tajweed: string } }> {
    const versions = await this.getVersions();
    return {
      memoryEntries: this.binaryCache.size,
      diskDir: this.cacheDir,
      versions,
    };
  }
}

export const qvpData = new QvpDataManager();
