declare module '@quran.ws/engine' {
  import type { Path2D } from '@napi-rs/canvas';

  export const wasmUrl: URL;

  export const KIND: Record<string, number>;
  export const LETTER_PART: Record<string, number>;
  export const FAMILY: Record<string, number>;
  export const CATEGORY: Record<string, number>;
  export const DECORATION: Record<string, number>;
  export const FORM: Record<string, number>;
  export const LAYER: {
    BASE: number;
    THEME: number;
    HIGHLIGHT: number;
    SELECTION: number;
    TOP: number;
  };
  export const NAMES_TABLE: Record<string, number>;
  export const DEFAULTS: {
    INK: number;
    HIGHLIGHT: number;
    HIGHLIGHT_PAD: number;
    CROP_PAD: number;
    GAP_BIAS: number;
    TAP_DISTANCE: number;
    SELECTION: number;
    SELECTION_PAD_X: number;
    MASK: number;
    REVEAL_INK: number;
    MAX_INK_HEIGHT: number;
    REFLOW_RELAX: number;
    REFLOW_MAX_STRETCH: number;
  };
  export const NONE: number;

  export function css(color: number): string;
  export function rgba(color: number | string): number;
  export function parseTarget(target: string): unknown;

  export const Sel: {
    page(): unknown;
    path(i: number): unknown;
    word(i: number): unknown;
    ayah(s: number, a: number): unknown;
    line(n: number): unknown;
    wordBody(i: number): unknown;
    wordMarks(i: number): unknown;
    wordMark(i: number, nth: number): unknown;
    wordMarkNamed(i: number, mark: string | number, nth?: number): unknown;
    wordPath(i: number, nth: number): unknown;
    mark(m: string | number): unknown;
    category(c: string | number): unknown;
    family(f: string | number): unknown;
    kind(k: string | number): unknown;
    decoration(d: string | number): unknown;
    decorationIndex(i: number): unknown;
    letter(w: number, l: number, part?: string | number): unknown;
    letterMark(w: number, l: number, n: number): unknown;
    letterMarkNamed(w: number, l: number, mark: string | number): unknown;
    wordChars(w: number, from: number, to?: number): unknown;
  };

  export const T: {
    page(): unknown;
    word(i: number): unknown;
    words(ws: number[]): unknown;
    ayah(s: number, a: number): unknown;
    ayahRange(s: number, a: number, b: number): unknown;
    line(n: number): unknown;
    surah(s: number): unknown;
    range(a: number, b: number): unknown;
  };

  export interface QvpWordInfo {
    index: number;
    surah: number;
    ayah: number;
    word: number;
    line: number;
    ayahIndex: number;
    lineIndex: number;
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    text: string;
    firstPath: number;
    nPaths: number;
  }

  export interface QvpLineInfo {
    index: number;
    lineNumber: number;
    isHeader: boolean;
    firstWord: number;
    nWords: number;
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    bandY0: number;
    bandY1: number;
    centre: number;
  }

  export interface QvpDecoInfo {
    index: number;
    decoration: number;
    surah: number;
    ayah: number;
    line: number;
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    text: string;
    firstPath: number;
    nPaths: number;
  }

  export interface QvpSurahOnPage {
    number: number;
    ayahCount: number;
    hasBanner: boolean;
    hasBasmalah: boolean;
    place: string;
    bannerDecoration: number;
    arabic: string;
    latin: string;
    english: string;
  }

  export interface QvpSurahHeaderBox {
    decoration: number;
    surah: number;
    line: number;
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    titleX0: number;
    titleY0: number;
    titleX1: number;
    titleY1: number;
  }

  export interface QvpLetterMember {
    path: number;
    at: number;
    mark: number;
    markName: string;
    isBody: boolean;
    isCut: boolean;
  }

  export interface QvpLetterInfo {
    word: number;
    index: number;
    at: number;
    codePoint: number;
    text: string;
    nMembers: number;
    nMarks: number;
    moreAt: number;
    nMoreAt: number;
    box: { x0: number; y0: number; x1: number; y1: number };
    hasInk: boolean;
    members: QvpLetterMember[];
    marks: QvpLetterMember[];
  }

  export interface QvpPageLayout {
    scale: number;
    offsetX: number;
    offsetY: number;
    contentW: number;
    contentH: number;
    lineSpacing: number;
    lineDy: Float32Array | null;
    slots: unknown[];
    fitScale: number;
    fitX: number;
    fitY: number;
    reflowed?: number;
    rows?: unknown[];
    groups?: Float32Array | null;
    pathGroup?: Uint32Array | null;
    omitted?: Set<number>;
  }

  export interface QvpDressInfo {
    ayahMark: number;
    surahHeader: number;
    pageFrame: number;
    ayahMarks: number;
    surahHeaders: number;
    frameRepeats: number;
    frameStretched: boolean;
    draws: number;
    revision: number;
    viewBox: [number, number, number, number];
    overflow: [number, number, number, number];
  }

  export interface QvpDressDraw {
    path: Path2D;
    color: number;
    kind: 'ayah_mark' | 'surah_header' | 'page_frame';
    evenOdd: boolean;
    stroke: boolean;
    strokeWidth: number;
    part: number;
    placement: number | null;
  }

  export interface QvpBoxRect {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    color: number;
    radius: number;
    id: number;
  }

  export interface QvpSearchResult {
    word: number;
    wordKey: string;
    text: string;
    index: number;
    isLooseMatch: boolean;
  }

  export class QvpPage {
    readonly h: number;
    readonly page: number;
    readonly width: number;
    readonly height: number;
    readonly nLines: number;
    readonly nAyahs: number;
    readonly nWords: number;
    readonly nPaths: number;
    readonly nDecorations: number;
    readonly lineSpacing: number;
    readonly grid: { lines: number; lineSpacing: number };
    readonly words: QvpWordInfo[];
    readonly ayahs: unknown[];
    readonly lines: QvpLineInfo[];
    readonly decorations: QvpDecoInfo[];
    readonly table: Uint32Array;
    readonly ops: Uint8Array;
    readonly pts: Float32Array;
    readonly defaultInk: number;
    currentLayout: QvpPageLayout | null;

    free(): void;
    attachWords(json: Record<string, Record<string, unknown>>): number;
    attachLetters(bytes: Uint8Array): boolean;
    hasLetters(): boolean;
    letterCount(w: number): number;
    letters(w: number): QvpLetterInfo[];
    letter(w: number, i: number): QvpLetterInfo | null;
    wordForm(i: number, form?: string): string;
    hasForm(form: string): boolean;
    findWord(surah: number, ayah: number, word: number): number;
    wordKey(i: number): string;
    targetWords(target: unknown): number[];
    surahs(): QvpSurahOnPage[];
    surahHeaders(): QvpSurahHeaderBox[];
    surahHeadersView(): QvpSurahHeaderBox[];
    text(target: unknown, opts?: { form?: string; wordSep?: string }): string;
    search(query: string, opts?: { mode?: 'includes' | 'exact' | 'prefix' }): QvpSearchResult[];
    citation(words: number[]): string;
    pathKind(i: number): number;
    pathMark(i: number): number;
    pathFamily(i: number): number;
    pathEvenOdd(i: number): boolean;
    pathWord(i: number): number;
    pathLine(i: number): number;
    pathCategory(i: number): number;
    buildPaths(): Path2D[];
    layout(spec: Record<string, unknown>): QvpPageLayout;
    layoutDrawList(): Uint32Array;
    layoutDrawRevision(): number;
    layoutPrintedHeight(spec: Record<string, unknown>): number;
    colors(): Uint32Array;
    styledPaths(): Array<[number, number]>;
    setDefaultColor(color: number | string): void;
    style(sel: unknown, color: number | string, opts?: { ms?: number; layer?: number }): number;
    styleTarget(target: unknown, color: number | string, opts?: { ms?: number; layer?: number }): number;
    hide(sel: unknown, opts?: { ms?: number; layer?: number }): number;
    removeStyle(handle: number): void;
    clearStyles(): void;
    theme(spec: Record<string, unknown>): number;
    highlight(target: unknown, opts?: Record<string, unknown>): number;
    highlightBoxesView(): QvpBoxRect[];
    mask(target: unknown, opts?: Record<string, unknown>): number;
    maskBoxesView(): QvpBoxRect[];
    cropBounds(target: unknown, opts?: { pad?: number; keepAyahMarks?: boolean }): { x0: number; y0: number; x1: number; y1: number } | null;
    cropSvg(target: unknown, opts?: { pad?: number; keepAyahMarks?: boolean; background?: string | number | null }): string | null;
    dress(set: QvpOrnaments, spec?: Record<string, unknown>): QvpDressInfo | null;
    undress(): void;
    dressInfo(): QvpDressInfo | null;
    dressGeometry(): QvpDressDraw[];
    dressView(scale: number, viewportW: number): { scale: number; offsetX: number; offsetY: number; width: number; height: number };
    tick(now: number): boolean;
  }

  export interface QvpAtlasSurah {
    number: number;
    arabic: string;
    latin: string;
    english: string;
    place: string;
    ayahCount: number;
    startPage: number;
    endPage: number;
  }

  export class QvpAtlas {
    free(): void;
    pageOf(surah: number, ayah: number): number;
    pageRange(page: number): { startSurah: number; startAyah: number; endSurah: number; endAyah: number };
    surah(n: number): QvpAtlasSurah;
    surahs(): QvpAtlasSurah[];
    pageOfSurah(n: number): number;
    juz(n: number): { surah: number; ayah: number; page: number };
    hizb(n: number): { surah: number; ayah: number; page: number };
    rubuAlHizb(n: number): { surah: number; ayah: number; page: number };
    juzOf(surah: number, ayah: number): number;
    pagesOfJuz(n: number): number[];
    searchSurahs(query: string): QvpAtlasSurah[];
  }

  export interface QvpOrnamentPart {
    index: number;
    color: number;
    stroke: boolean;
    name: string;
  }

  export interface QvpOrnamentInfo {
    index: number;
    kind: 'ayah_mark' | 'surah_header' | 'page_frame';
    lineage: string;
    style: string;
    riwayah: string;
    hasSlices: boolean;
    licence: {
      id: string;
      status: string;
      redistributable: boolean;
      attribution: string;
    };
    parts: QvpOrnamentPart[];
  }

  export interface QvpOrnamentStyleGroup {
    style: string;
    riwayah: string;
    lineage: string;
    ayahMark: QvpOrnamentInfo | null;
    surahHeader: QvpOrnamentInfo | null;
    pageFrame: QvpOrnamentInfo | null;
  }

  export class QvpOrnaments {
    readonly count: number;
    readonly list: QvpOrnamentInfo[];
    free(): void;
    find(kind: 'ayah_mark' | 'surah_header' | 'page_frame', style: string): QvpOrnamentInfo | null;
    ofKind(kind: 'ayah_mark' | 'surah_header' | 'page_frame'): QvpOrnamentInfo[];
    styles(): QvpOrnamentStyleGroup[];
  }

  export interface QvpPassageLayout {
    width: number;
    height: number;
    scale: number;
    lineSpacing: number;
    isTruncated: boolean;
    ellipsis: { x0: number; y0: number; x1: number; y1: number } | null;
    rows: Array<{ x0: number; y0: number; x1: number; y1: number; baseline: number }>;
    words: Array<{
      surah: number;
      ayah: number;
      word: number;
      page: number;
      row: number;
      x0: number;
      y0: number;
      x1: number;
      y1: number;
      wordX0: number;
      wordY0: number;
      wordX1: number;
      wordY1: number;
    }>;
    ayahs: Array<{ surah: number; ayah: number; x0: number; y0: number; x1: number; y1: number }>;
    draws: Array<{ page: number; path: number; placement: number }>;
    placements: Array<{ dx: number; dy: number; kx: number; ky: number }>;
    ornaments?: QvpDressDraw[];
  }

  export class QvpPassage {
    readonly ayahs: Array<{ surah: number; ayah: number; text: string }>;
    readonly lineSpacing: number;
    currentLayout: QvpPassageLayout | null;
    free(): void;
    layout(spec?: {
      width?: number;
      scale?: number;
      lineSpacing?: number;
      padding?: number;
      align?: 'right' | 'center' | 'justified';
      keepAyahMark?: boolean;
      omitAyahMarks?: boolean;
      maxRows?: number;
      ellipsisWidth?: number;
      maxStretch?: number;
    }): QvpPassageLayout | null;
    styledDrawList(pages: QvpPage[] | Record<number, QvpPage> | Map<number, QvpPage>): Array<{
      page: number;
      path: number;
      placement: number;
    }>;
  }

  export class QvpEngine {
    static init(wasmBytes: Uint8Array | ArrayBuffer): Promise<QvpEngine>;
    free(): void;
    version(): string;
    formatVersion(): number;
    engineName(): string;
    names(table: string): string[];
    name(table: string, id: number): string;
    nameId(table: string, name: string): number;
    nameCount(table: string): number;
    strip(s: string): string;
    fold(s: string): string;
    normalize(s: string): string;
    looseKey(s: string): string;
    loadPage(bytes: Uint8Array): QvpPage;
    loadAtlas(bytes: Uint8Array): QvpAtlas;
    loadOrnaments(bytes: Uint8Array): QvpOrnaments;
    loadPassage(pages: QvpPage[], surah: number, from: number, to?: number): QvpPassage;
    loadBasmalah(pages: QvpPage[], surah: number): QvpPassage;
    loadAyahMark(pages: QvpPage[], surah: number, ayah: number): QvpPassage;
  }

  export class CanvasRenderer {
    static drawPassage(
      ctx: unknown,
      layout: QvpPassageLayout,
      pages: QvpPage[] | Record<number, QvpPage> | Map<number, QvpPage>,
      opts?: {
        x?: number;
        y?: number;
        dpr?: number;
        ink?: number | string | ((page: QvpPage, path: number) => number);
        draws?: Array<{ page: number; path: number; placement: number }>;
      }
    ): void;
  }
}
