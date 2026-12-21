import { z } from 'zod';

export const DEFAULT_QVP_VERSION = 'v0.8.0';
export const DEFAULT_TAJWEED_VERSION = 'v0.3.0';
export const CDN_BASE = 'https://cdn.quran.ws';

export const TAJWEED_SCHEMES = [
  {
    id: 'dar-al-maarifa',
    nameAr: 'دار المعرفة — مصحف التجويد الملون',
    nameEn: 'Dar al-Maʿrifa (Damascus)',
  },
  {
    id: 'dar-al-maarifa-tahfeez',
    nameAr: 'دار المعرفة — التجويد والتحفيظ',
    nameEn: 'Dar al-Maʿrifa: Tajweed & Memorisation',
  },
  {
    id: 'lafz-e-noor',
    nameAr: 'لفظ نور — ١٣ سطراً',
    nameEn: 'Lafz-e-Noor (13-line)',
  },
  {
    id: 'tajweed-quran-16-line',
    nameAr: 'مصحف التجويد ١٦ سطراً',
    nameEn: '16 Line Tajweed Quran',
  },
  {
    id: 'qurancom',
    nameAr: 'ألوان موقع Quran.com',
    nameEn: 'Quran.com Tajweed',
  },
] as const;

export const ORNAMENT_STYLES = [
  'mushaf-hafs-adi',
  'mushaf-hafs-madinah-kabir',
  'mushaf-hafs-madinah-mumtaza',
  'mushaf-qalon',
  'mushaf-warsh',
  'mushaf-douri',
  'mushaf-shubah',
  'mushaf-sousi',
] as const;

export type TajweedSchemeId = (typeof TAJWEED_SCHEMES)[number]['id'];
export type OrnamentStyleId = (typeof ORNAMENT_STYLES)[number];

export const RenderOptionsSchema = z.object({
  mode: z
    .enum(['passage', 'page'])
    .default('passage')
    .describe('Render mode: "passage" for specific ayah range or "page" for a full mushaf page (1-604).'),
  surah: z
    .number()
    .int()
    .min(1)
    .max(114)
    .optional()
    .describe('Surah number (1-114) for passage mode.'),
  fromAyah: z
    .number()
    .int()
    .min(1)
    .max(286)
    .optional()
    .describe('Starting ayah number within the surah (defaults to 1).'),
  toAyah: z
    .number()
    .int()
    .min(1)
    .max(286)
    .optional()
    .describe('Ending ayah number within the surah (defaults to fromAyah).'),
  reference: z
    .string()
    .optional()
    .describe('Optional compact reference like "2:255", "2:255-257", or "18:1-10". Overrides surah/fromAyah/toAyah when set.'),
  pageNumber: z
    .number()
    .int()
    .min(1)
    .max(604)
    .optional()
    .describe('Mushaf page number (1-604) when mode is "page".'),

  width: z
    .number()
    .int()
    .min(120)
    .max(4096)
    .default(1080)
    .describe('Target image width in pixels (120-4096).'),
  height: z
    .number()
    .int()
    .min(80)
    .max(4096)
    .optional()
    .describe('Optional target image height in pixels (80-4096). If omitted, height fits the rendered content naturally; if provided, content fits and centres inside width x height.'),
  padding: z
    .number()
    .int()
    .min(0)
    .max(400)
    .default(36)
    .describe('Outer padding in pixels around the rendered Quran content.'),
  scale: z
    .number()
    .min(0.25)
    .max(4)
    .default(1)
    .describe('Text magnification factor in passage mode (1 = natural fit to width, >1 wraps onto more lines with larger script).'),
  lineSpacing: z
    .number()
    .min(1)
    .max(2.5)
    .default(1.15)
    .describe('Line spacing multiplier (>= 1.0).'),
  align: z
    .enum(['right', 'center', 'justified'])
    .default('center')
    .describe('Horizontal text alignment for passages.'),

  tajweed: z
    .union([
      z.boolean(),
      z.enum(['none', 'dar-al-maarifa', 'dar-al-maarifa-tahfeez', 'lafz-e-noor', 'tajweed-quran-16-line', 'qurancom']),
    ])
    .default(false)
    .describe('Enable Tajweed color-coding. Pass true for Dar al-Maʿrifa or specify a scheme ID.'),
  includeTashkeel: z
    .boolean()
    .default(true)
    .describe('Show diacritical marks (harakat / tashkeel). Set false for unvocalized rasm view.'),
  includeAyahMarks: z
    .boolean()
    .default(true)
    .describe('Show end-of-ayah medallions with ayah numbers.'),
  includeBasmalah: z
    .boolean()
    .default(false)
    .describe('Prepend the Basmalah banner above the passage (skipped for Surah 1 where it is Ayah 1, and Surah 9).'),
  includeSurahHeader: z
    .boolean()
    .default(false)
    .describe('Prepend the Surah title header above the passage.'),
  decoratedSurahHeader: z
    .boolean()
    .default(true)
    .describe('When includeSurahHeader is true, draw the ornate calligraphic frame around the Surah title.'),
  includePageFrame: z
    .boolean()
    .default(false)
    .describe('Draw an ornate Mushaf border frame around the output.'),
  ornamentStyle: z
    .enum([
      'native',
      'mushaf-hafs-adi',
      'mushaf-hafs-madinah-kabir',
      'mushaf-hafs-madinah-mumtaza',
      'mushaf-qalon',
      'mushaf-warsh',
      'mushaf-douri',
      'mushaf-shubah',
      'mushaf-sousi',
    ])
    .default('mushaf-hafs-adi')
    .describe('Mushaf ornament suite used for decorated Surah names, page borders, and default ayah medallions.'),
  ayahMarkStyle: z
    .string()
    .optional()
    .describe('Optional ornament override specifically for ayah medallions (e.g. "inherit", "native", a mushaf style, or any of the 40 font markers like "font-003-regular").'),
  ornamentLineArt: z
    .boolean()
    .default(false)
    .describe('Render ornaments as monochrome line art instead of full printed colors (great for dark backgrounds).'),

  background: z
    .string()
    .default('transparent')
    .describe('Background color: "transparent" or hex color like "#ffffff", "#0b1f1a", "#f8f4e8".'),
  inkColor: z
    .string()
    .default('#1c1917')
    .describe('Default Quranic script ink color in hex (e.g. "#1c1917" or "#ffffff" for dark themes).'),
  highlightTargets: z
    .array(z.string())
    .optional()
    .describe('Optional targets to highlight (e.g. ["2:255:1", "2:255:2"] or ["2:255"]).'),
  highlightColor: z
    .string()
    .default('#d4a94e40')
    .describe('Highlight box fill color in hex (#RRGGBB or #RRGGBBAA).'),
  maskTargets: z
    .array(z.string())
    .optional()
    .describe('Optional word/ayah targets to mask (for memorization cards).'),
  maxRows: z
    .number()
    .int()
    .min(0)
    .max(200)
    .default(0)
    .describe('Optional maximum number of rows in passage mode (0 = unlimited).'),
  dpr: z
    .number()
    .min(1)
    .max(3)
    .default(2)
    .describe('Supersampling pixel ratio (1-3, default 2 for sharp vector rasterization; use 1 for lighter files).'),
  format: z
    .enum(['png', 'webp', 'jpeg'])
    .default('png')
    .describe('Raster output format: "png" (lossless, default), "webp" (4-5x smaller with transparency), or "jpeg".'),
  quality: z
    .number()
    .int()
    .min(10)
    .max(100)
    .default(85)
    .describe('Compression quality (10-100) for "webp" and "jpeg" formats.'),
});

export type RenderOptions = z.infer<typeof RenderOptionsSchema>;

export interface RenderResult {
  /** Encoded image bytes (PNG, WebP, or JPEG depending on opts.format). */
  image: Buffer;
  /** Alias for image bytes when format is PNG (kept for backwards compatibility). */
  png: Buffer;
  mimeType: 'image/png' | 'image/webp' | 'image/jpeg';
  extension: 'png' | 'webp' | 'jpg';
  svg: string;
  metadata: {
    mode: 'passage' | 'page';
    citation: string;
    surah?: {
      number: number;
      arabic: string;
      latin: string;
      english: string;
      place: string;
      ayahCount: number;
    };
    fromAyah?: number;
    toAyah?: number;
    pageNumbers: number[];
    width: number;
    height: number;
    dpr: number;
    pixelWidth: number;
    pixelHeight: number;
    format: 'png' | 'webp' | 'jpeg';
    quality: number;
    fileSizeBytes: number;
    filename: string;
    svgFilename: string;
    transparent: boolean;
    tajweedScheme: string | null;
    ornamentStyle: string | null;
    text: string;
    notes: string[];
    attribution: string;
  };
}
