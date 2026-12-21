import { createCanvas, type Canvas, type SKRSContext2D } from '@napi-rs/canvas';
import {
  CanvasRenderer,
  DECORATION,
  LAYER,
  Sel,
  css,
  type QvpAtlas,
  type QvpDressDraw,
  type QvpOrnaments,
  type QvpPage,
  type QvpPassage,
  type QvpPassageLayout,
} from '@quran.ws/engine';
import {
  RenderOptionsSchema,
  type RenderOptions,
  type RenderResult,
  type TajweedSchemeId,
} from '../types.js';
import { qvpData } from './qvp-loader.js';
import { applyTajweedToPage, type ParsedTajweed } from './tajweed.js';
import { escapeXml, normalizeHexColor, pagePathToSvgD, rgbaIntToCss } from './svg-utils.js';
import { buildTiledPageFrame, decodeQvoSet, measureFrameBorders } from './frame-tiler.js';

type QvoSetType = ReturnType<typeof decodeQvoSet>;

const ORNAMENT_RIWAYAH_SLUG: Record<string, string> = {
  'mushaf-qalon': 'Qalon',
  'mushaf-warsh': 'Warsh',
  'mushaf-douri': 'Douri',
  'mushaf-shubah': 'Shubah',
  'mushaf-sousi': 'Sousi',
};

function sanitizeSlug(s: string): string {
  return s
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildRenderFilenames(params: {
  mode: 'passage' | 'page';
  surahNumber?: number;
  surahLatin?: string;
  fromAyah?: number;
  toAyah?: number;
  pageNumber?: number;
  ornamentStyle: string | null;
  extension: 'png' | 'webp' | 'jpg';
}): { filename: string; svgFilename: string } {
  const parts = ['Quran_PNG_MCP'];

  if (params.mode === 'page' && params.pageNumber) {
    parts.push(`Page_${String(params.pageNumber).padStart(3, '0')}`);
  }
  if (params.surahNumber) {
    const sPad = String(params.surahNumber).padStart(3, '0');
    const slug = params.surahLatin ? `_${sanitizeSlug(params.surahLatin)}` : '';
    parts.push(`Surah_${sPad}${slug}`);
  }
  if (params.mode === 'passage' && params.fromAyah) {
    if (params.toAyah && params.toAyah !== params.fromAyah) {
      parts.push(`Ayahs_${params.fromAyah}-${params.toAyah}`);
    } else {
      parts.push(`Ayah_${params.fromAyah}`);
    }
  }

  // Mushaf script riwayah is Hafs; append ornament riwayah when a non-Hafs ornament style is dressed
  const ornRiwayah = params.ornamentStyle ? ORNAMENT_RIWAYAH_SLUG[params.ornamentStyle] : undefined;
  parts.push(ornRiwayah ? `Hafs_${ornRiwayah}` : 'Hafs');

  const stem = parts.join('_');
  return {
    filename: `${stem}.${params.extension}`,
    svgFilename: `${stem}.svg`,
  };
}

function encodeCanvasImage(
  canvas: Canvas,
  opts: RenderOptions,
  isTransparent: boolean,
): { buffer: Buffer; mimeType: 'image/png' | 'image/webp' | 'image/jpeg'; extension: 'png' | 'webp' | 'jpg' } {
  if (opts.format === 'webp') {
    return {
      buffer: canvas.encodeSync('webp', opts.quality),
      mimeType: 'image/webp',
      extension: 'webp',
    };
  }
  if (opts.format === 'jpeg') {
    let targetCanvas = canvas;
    if (isTransparent) {
      targetCanvas = createCanvas(canvas.width, canvas.height);
      const tCtx = targetCanvas.getContext('2d');
      tCtx.fillStyle = '#faf7f0';
      tCtx.fillRect(0, 0, canvas.width, canvas.height);
      tCtx.drawImage(canvas, 0, 0);
    }
    return {
      buffer: targetCanvas.encodeSync('jpeg', { quality: opts.quality }),
      mimeType: 'image/jpeg',
      extension: 'jpg',
    };
  }
  return {
    buffer: canvas.encodeSync('png', { compressionLevel: 9 }),
    mimeType: 'image/png',
    extension: 'png',
  };
}

const ATTRIBUTION_NOTICE =
  'Mushaf vector data & ornaments © King Fahd Glorious Qur’an Printing Complex (KFGQPC, LicenseRef-KFGQPC) via quran.ws/quran-engine (MIT). Digital non-print reuse permitted.';

interface ParsedReference {
  mode: 'passage' | 'page';
  pageNumber?: number;
  surah?: number;
  fromAyah?: number;
  toAyah?: number;
}

function parseReference(opts: RenderOptions, atlas: QvpAtlas): ParsedReference {
  if (opts.reference) {
    const ref = opts.reference.trim();
    const pageMatch = /^page[:\s]+(\d+)$/i.exec(ref);
    if (pageMatch) {
      const p = Number(pageMatch[1]);
      if (p < 1 || p > 604) throw new Error(`Page number out of range (1-604): ${p}`);
      return { mode: 'page', pageNumber: p };
    }
    const rangeMatch = /^(\d{1,3}):(\d{1,3})(?:\s*[-–..]\s*(\d{1,3}))?$/.exec(ref);
    if (rangeMatch) {
      const surah = Number(rangeMatch[1]);
      const fromAyah = Number(rangeMatch[2]);
      const toAyah = rangeMatch[3] ? Number(rangeMatch[3]) : fromAyah;
      validateSurahAyah(atlas, surah, fromAyah, toAyah);
      return { mode: 'passage', surah, fromAyah, toAyah };
    }
    const surahOnly = /^(\d{1,3})$/.exec(ref);
    if (surahOnly) {
      const surah = Number(surahOnly[1]);
      const info = atlas.surah(surah);
      return { mode: 'passage', surah, fromAyah: 1, toAyah: Math.min(info.ayahCount, 10) };
    }
    throw new Error(
      `Invalid reference "${opts.reference}". Use "surah:ayah" (e.g. "2:255"), "surah:from-to" (e.g. "2:255-257"), or "page:42".`,
    );
  }

  if (opts.mode === 'page' || (opts.pageNumber && !opts.surah)) {
    const p = opts.pageNumber ?? 1;
    if (p < 1 || p > 604) throw new Error(`Page number out of range (1-604): ${p}`);
    return { mode: 'page', pageNumber: p };
  }

  const surah = opts.surah ?? 1;
  const fromAyah = opts.fromAyah ?? 1;
  const toAyah = opts.toAyah ?? fromAyah;
  validateSurahAyah(atlas, surah, fromAyah, toAyah);
  return { mode: 'passage', surah, fromAyah, toAyah };
}

function validateSurahAyah(atlas: QvpAtlas, surah: number, fromAyah: number, toAyah: number): void {
  if (surah < 1 || surah > 114) {
    throw new Error(`Invalid surah ${surah}: must be between 1 and 114.`);
  }
  const info = atlas.surah(surah);
  if (fromAyah < 1 || toAyah < fromAyah || toAyah > info.ayahCount) {
    throw new Error(
      `Invalid ayah range ${fromAyah}-${toAyah} for Surah ${surah} (${info.arabic}, ${info.ayahCount} ayahs).`,
    );
  }
}

function resolveTajweedScheme(val: RenderOptions['tajweed']): TajweedSchemeId | null {
  if (val === false || val === 'none') return null;
  if (val === true) return 'dar-al-maarifa';
  return val;
}

function resolveAyahMarkStyle(opts: RenderOptions): string {
  if (opts.ayahMarkStyle && opts.ayahMarkStyle !== 'inherit') {
    return opts.ayahMarkStyle;
  }
  return opts.ornamentStyle;
}

function applyPageStyles(
  page: QvpPage,
  opts: RenderOptions,
  tajweedData: ParsedTajweed | null,
  inkColor: string,
  isPageMode: boolean,
): boolean {
  page.setDefaultColor(inkColor);
  let hasCustomStyles = false;

  if (tajweedData) {
    applyTajweedToPage(page, tajweedData);
    hasCustomStyles = true;
  }

  if (!opts.includeTashkeel) {
    page.hide(Sel.kind('mark'), { layer: LAYER.TOP });
    hasCustomStyles = true;
  }

  if (!opts.includeAyahMarks) {
    page.hide(Sel.decoration('ayah-mark'), { layer: LAYER.TOP });
    hasCustomStyles = true;
  }

  if (opts.highlightTargets?.length) {
    for (const target of opts.highlightTargets) {
      try {
        if (isPageMode) {
          page.highlight(target, { color: opts.highlightColor });
        } else {
          page.styleTarget(target, opts.highlightColor, { layer: LAYER.HIGHLIGHT });
          hasCustomStyles = true;
        }
      } catch {
        // Ignore targets outside this page in multi-page ranges
      }
    }
  }

  if (opts.maskTargets?.length) {
    for (const target of opts.maskTargets) {
      try {
        if (isPageMode) {
          page.mask(target, {});
        } else {
          page.styleTarget(target, '#00000000', { layer: LAYER.TOP });
          hasCustomStyles = true;
        }
      } catch {
        // Ignore targets outside this page
      }
    }
  }

  return hasCustomStyles;
}

function extractFramePalette(
  ornaments: QvpOrnaments | null,
  style: RenderOptions['ornamentStyle'],
  inkColor: string,
  lineArt: boolean,
): { primary: string; accent: string; inner: string } {
  if (lineArt || !ornaments || style === 'native') {
    return { primary: inkColor, accent: inkColor, inner: inkColor };
  }
  const frame = ornaments.find('page_frame', style) ?? ornaments.find('surah_header', style);
  if (!frame) {
    return { primary: '#9c7832', accent: '#134e3a', inner: '#c7a24b' };
  }
  const visibleParts = frame.parts.filter((p) => (p.color & 0xff) > 0 && p.name !== 'slot');
  const primary = visibleParts[0] ? rgbaIntToCss(visibleParts[0].color) : '#9c7832';
  const accent = visibleParts[1] ? rgbaIntToCss(visibleParts[1].color) : '#134e3a';
  const inner = visibleParts[2] ? rgbaIntToCss(visibleParts[2].color) : primary;
  return { primary, accent, inner };
}

function dressDrawToSvg(
  o: QvpDressDraw,
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  colorOverride: string | null,
): string | null {
  const pathObj = o.path as unknown as { toSVGString?: () => string };
  if (typeof pathObj.toSVGString !== 'function') return null;
  const d = pathObj.toSVGString();
  if (!d) return null;
  const col = colorOverride ?? rgbaIntToCss(o.color);
  if (col === 'none') return null;
  const transform = `matrix(${sx.toFixed(5)} 0 0 ${sy.toFixed(5)} ${tx.toFixed(3)} ${ty.toFixed(3)})`;
  if (o.stroke) {
    return `<path d="${d}" fill="none" stroke="${escapeXml(col)}" stroke-width="${o.strokeWidth}" stroke-linecap="round" stroke-linejoin="round" transform="${transform}"/>`;
  }
  const fillRule = o.evenOdd ? ' fill-rule="evenodd"' : '';
  return `<path d="${d}" fill="${escapeXml(col)}"${fillRule} transform="${transform}"/>`;
}

function drawVectorPassageToCanvas(
  ctx: SKRSContext2D,
  layout: QvpPassageLayout,
  pages: Map<number, QvpPage>,
  x: number,
  y: number,
  dpr: number,
  inkColor: string,
  draws: Array<{ page: number; path: number; placement: number }>,
  usePageColors: boolean,
): void {
  CanvasRenderer.drawPassage(ctx, layout, pages, {
    x,
    y,
    dpr,
    draws,
    ink: usePageColors ? 'page' : inkColor,
  });
}

function passageLayoutToSvgPaths(
  layout: QvpPassageLayout,
  pages: Map<number, QvpPage>,
  x: number,
  y: number,
  inkColor: string,
  draws: Array<{ page: number; path: number; placement: number }>,
  usePageColors: boolean,
): string[] {
  const out: string[] = [];
  const colorCache = new Map<number, Uint32Array>();
  const s = layout.scale;

  for (const dr of draws) {
    const page = pages.get(dr.page);
    if (!page) continue;
    const pl = layout.placements[dr.placement];
    if (!pl) continue;

    let fill = inkColor;
    if (usePageColors) {
      let cols = colorCache.get(page.page);
      if (!cols) {
        cols = page.colors();
        colorCache.set(page.page, cols);
      }
      const c = cols[dr.path] >>> 0;
      if ((c & 0xff) === 0) continue;
      fill = rgbaIntToCss(c);
    }

    const d = pagePathToSvgD(page, dr.path);
    if (!d) continue;
    const fillRule = page.pathEvenOdd(dr.path) ? ' fill-rule="evenodd"' : '';
    const tx = x + s * pl.dx;
    const ty = y + s * pl.dy;
    const sx = s * pl.kx;
    const sy = s * pl.ky;
    out.push(
      `<path d="${d}" fill="${escapeXml(fill)}"${fillRule} transform="matrix(${sx.toFixed(5)} 0 0 ${sy.toFixed(5)} ${tx.toFixed(3)} ${ty.toFixed(3)})"/>`,
    );
  }
  return out;
}

function drawGeometricFrameCanvas(
  ctx: SKRSContext2D,
  w: number,
  h: number,
  dpr: number,
  palette: { primary: string; accent: string; inner: string },
): void {
  const pad = Math.max(10, Math.min(22, Math.min(w, h) * 0.032));
  const inset = 6;
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 1.1;
  ctx.strokeRect(pad + inset, pad + inset, w - (pad + inset) * 2, h - (pad + inset) * 2);

  const corners = [
    [pad + inset, pad + inset],
    [w - pad - inset, pad + inset],
    [pad + inset, h - pad - inset],
    [w - pad - inset, h - pad - inset],
  ];
  for (const [cx, cy] of corners) {
    ctx.fillStyle = palette.inner;
    ctx.beginPath();
    ctx.arc(cx, cy, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = palette.primary;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();
}

function geometricFrameSvg(
  w: number,
  h: number,
  palette: { primary: string; accent: string; inner: string },
): string {
  const pad = Math.max(10, Math.min(22, Math.min(w, h) * 0.032));
  const inset = 6;
  const corners = [
    [pad + inset, pad + inset],
    [w - pad - inset, pad + inset],
    [pad + inset, h - pad - inset],
    [w - pad - inset, h - pad - inset],
  ];
  const dots = corners
    .map(
      ([cx, cy]) =>
        `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="4.4" fill="${escapeXml(palette.inner)}" stroke="${escapeXml(palette.primary)}" stroke-width="1.2"/>`,
    )
    .join('');

  return `<g>
    <rect x="${pad.toFixed(2)}" y="${pad.toFixed(2)}" width="${(w - pad * 2).toFixed(2)}" height="${(h - pad * 2).toFixed(2)}" fill="none" stroke="${escapeXml(palette.primary)}" stroke-width="2.4"/>
    <rect x="${(pad + inset).toFixed(2)}" y="${(pad + inset).toFixed(2)}" width="${(w - (pad + inset) * 2).toFixed(2)}" height="${(h - (pad + inset) * 2).toFixed(2)}" fill="none" stroke="${escapeXml(palette.accent)}" stroke-width="1.1"/>
    ${dots}
  </g>`;
}

export async function renderQuran(rawInput: Partial<RenderOptions>): Promise<RenderResult> {
  const opts = RenderOptionsSchema.parse(rawInput);
  const bg = normalizeHexColor(opts.background);
  const inkColor = normalizeHexColor(opts.inkColor);
  const isTransparent = bg === 'transparent';

  const engine = await qvpData.getEngine();
  const atlas = await qvpData.getAtlas();
  const parsed = parseReference(opts, atlas);
  const tajweedScheme = resolveTajweedScheme(opts.tajweed);
  const tajweedData = tajweedScheme ? await qvpData.getTajweed(tajweedScheme) : null;
  const ayahMarkStyle = resolveAyahMarkStyle(opts);
  const needsOrnaments =
    (opts.ornamentStyle !== 'native' &&
      (opts.includePageFrame || opts.includeSurahHeader || parsed.mode === 'page')) ||
    (opts.includeAyahMarks && ayahMarkStyle !== 'native');
  const ornaments = needsOrnaments ? await qvpData.getOrnaments() : null;
  const qvoSet =
    parsed.mode === 'passage' && opts.includePageFrame && opts.ornamentStyle !== 'native'
      ? await qvpData.getQvoSet()
      : null;

  if (parsed.mode === 'page') {
    return renderFullPage({
      pageNumber: parsed.pageNumber!,
      opts,
      bg,
      inkColor,
      isTransparent,
      atlas,
      tajweedScheme,
      tajweedData,
      ornaments,
      ayahMarkStyle,
    });
  }

  return renderPassage({
    surah: parsed.surah!,
    fromAyah: parsed.fromAyah!,
    toAyah: parsed.toAyah!,
    opts,
    bg,
    inkColor,
    isTransparent,
    engine,
    atlas,
    tajweedScheme,
    tajweedData,
    ornaments,
    qvoSet,
    ayahMarkStyle,
  });
}

async function renderFullPage(ctxArgs: {
  pageNumber: number;
  opts: RenderOptions;
  bg: string;
  inkColor: string;
  isTransparent: boolean;
  atlas: QvpAtlas;
  tajweedScheme: TajweedSchemeId | null;
  tajweedData: ParsedTajweed | null;
  ornaments: QvpOrnaments | null;
  ayahMarkStyle: string;
}): Promise<RenderResult> {
  const { pageNumber, opts, bg, inkColor, isTransparent, atlas, tajweedScheme, tajweedData, ornaments, ayahMarkStyle } = ctxArgs;
  const page = await qvpData.loadPage(pageNumber, {
    withLetters: Boolean(tajweedData),
    withWords: false,
  });

  try {
    applyPageStyles(page, opts, tajweedData, inkColor, true);

    const pad = opts.padding;
    const targetW = opts.width;
    const targetH = opts.height ?? Math.round(targetW * (page.height / page.width));

    const layoutSpec = {
      viewportW: targetW,
      viewportH: targetH,
      padTop: pad,
      padBottom: pad,
      padLeft: pad,
      padRight: pad,
      lineSpacing: opts.lineSpacing,
      fillHeight: Boolean(opts.height),
      surahFrames: opts.decoratedSurahHeader && opts.ornamentStyle === 'native',
    };
    page.layout(layoutSpec);

    let dressApplied = false;
    if (ornaments) {
      const useSurahHeader = opts.decoratedSurahHeader && opts.ornamentStyle !== 'native';
      const usePageFrame = opts.includePageFrame && opts.ornamentStyle !== 'native';
      const useAyahMark = opts.includeAyahMarks && ayahMarkStyle !== 'native';
      if (usePageFrame || useSurahHeader || useAyahMark) {
        const dressSpec: Record<string, unknown> = {
          ayahMark: useAyahMark ? ayahMarkStyle : null,
          surahHeader: useSurahHeader ? opts.ornamentStyle : null,
          pageFrame: usePageFrame ? opts.ornamentStyle : null,
          lineArt: opts.ornamentLineArt,
        };
        const info = page.dress(ornaments, dressSpec);
        dressApplied = Boolean(info);
      }
    }

    const L = page.currentLayout!;
    const dressInfo = dressApplied ? page.dressInfo() : null;

    let boxX = 0;
    let boxY = 0;
    let boxW = page.width;
    let boxH = page.height;
    if (dressInfo) {
      boxX = dressInfo.viewBox[0];
      boxY = dressInfo.viewBox[1];
      boxW = dressInfo.viewBox[2];
      boxH = dressInfo.viewBox[3];
    }

    const availW = Math.max(40, targetW - pad * 2);
    const availH = Math.max(40, targetH - pad * 2);
    const s = Math.min(availW / boxW, availH / boxH);
    const drawnW = boxW * s;
    const drawnH = boxH * s;
    const finalH = opts.height ?? Math.ceil(drawnH + pad * 2);
    const originX = (targetW - drawnW) / 2 - boxX * s;
    const originY = (finalH - drawnH) / 2 - boxY * s;

    const dpr = opts.dpr;
    const pixelW = Math.round(targetW * dpr);
    const pixelH = Math.round(finalH * dpr);
    const canvas = createCanvas(pixelW, pixelH);
    const ctx = canvas.getContext('2d');

    if (!isTransparent) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, pixelW, pixelH);
    }

    const getPlacementOffset = (group: number | null) => {
      let dx = 0;
      let dy = 0;
      let kx = 1;
      let ky = 1;
      if (group !== null) {
        if (L.groups && L.groups.length > group * 4) {
          dx = L.groups[group * 4];
          dy = L.groups[group * 4 + 1];
          kx = L.groups[group * 4 + 2];
          ky = L.groups[group * 4 + 3];
        } else if (L.lineDy) {
          dy = L.lineDy[group] || 0;
        }
      }
      return { dx, dy, kx, ky };
    };

    const setPlacementTransform = (group: number | null) => {
      const { dx, dy, kx, ky } = getPlacementOffset(group);
      ctx.setTransform(
        dpr * s * kx,
        0,
        0,
        dpr * s * ky,
        dpr * (originX + dx * s),
        dpr * (originY + dy * s),
      );
    };

    const svgLayers: string[] = [];
    if (!isTransparent) {
      svgLayers.push(`<rect width="100%" height="100%" fill="${escapeXml(bg)}"/>`);
    }

    // 1. Dress ornaments behind ink
    if (dressApplied) {
      let curGroup: number | null | undefined = undefined;
      for (const o of page.dressGeometry()) {
        if (o.placement !== curGroup) {
          setPlacementTransform(o.placement);
          curGroup = o.placement;
        }
        const overrideColor = opts.ornamentLineArt ? inkColor : null;
        const strokeOrFillColor = overrideColor ?? css(o.color);
        if (o.stroke) {
          ctx.strokeStyle = strokeOrFillColor;
          ctx.lineWidth = o.strokeWidth;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke(o.path);
        } else {
          ctx.fillStyle = strokeOrFillColor;
          ctx.fill(o.path, o.evenOdd ? 'evenodd' : 'nonzero');
        }
        const { dx, dy, kx, ky } = getPlacementOffset(o.placement);
        const svgItem = dressDrawToSvg(
          o,
          s * kx,
          s * ky,
          originX + dx * s,
          originY + dy * s,
          overrideColor,
        );
        if (svgItem) svgLayers.push(svgItem);
      }
    }

    // 2. Highlight bands
    const hlBoxes = page.highlightBoxesView();
    if (hlBoxes.length) {
      ctx.setTransform(dpr * L.fitScale, 0, 0, dpr * L.fitScale, dpr * L.fitX, dpr * L.fitY);
      for (const b of hlBoxes) {
        ctx.fillStyle = css(b.color);
        ctx.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
        svgLayers.push(
          `<rect x="${(L.fitX + b.x0 * L.fitScale).toFixed(2)}" y="${(L.fitY + b.y0 * L.fitScale).toFixed(2)}" width="${((b.x1 - b.x0) * L.fitScale).toFixed(2)}" height="${((b.y1 - b.y0) * L.fitScale).toFixed(2)}" fill="${escapeXml(rgbaIntToCss(b.color))}"/>`,
        );
      }
    }

    // 3. Page vector paths
    const paths = page.buildPaths();
    const colors = page.colors();
    const drawList = page.layoutDrawList();
    let curGroup: number | undefined = undefined;

    for (let idx = 0; idx < drawList.length; idx += 2) {
      const pIdx = drawList[idx];
      const group = drawList[idx + 1];
      const col = colors[pIdx] >>> 0;
      if ((col & 0xff) === 0) continue;

      if (group !== curGroup) {
        setPlacementTransform(group);
        curGroup = group;
      }
      ctx.fillStyle = css(col);
      ctx.fill(paths[pIdx], page.pathEvenOdd(pIdx) ? 'evenodd' : 'nonzero');

      const d = pagePathToSvgD(page, pIdx);
      if (d) {
        const { dx, dy, kx, ky } = getPlacementOffset(group);
        const fillRule = page.pathEvenOdd(pIdx) ? ' fill-rule="evenodd"' : '';
        svgLayers.push(
          `<path d="${d}" fill="${escapeXml(rgbaIntToCss(col))}"${fillRule} transform="matrix(${(s * kx).toFixed(5)} 0 0 ${(s * ky).toFixed(5)} ${(originX + dx * s).toFixed(3)} ${(originY + dy * s).toFixed(3)})"/>`,
        );
      }
    }

    // 4. Mask boxes
    const maskBoxes = page.maskBoxesView();
    if (maskBoxes.length) {
      ctx.setTransform(dpr * L.fitScale, 0, 0, dpr * L.fitScale, dpr * L.fitX, dpr * L.fitY);
      for (const b of maskBoxes) {
        ctx.fillStyle = css(b.color);
        ctx.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
      }
    }

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${targetW}" height="${finalH}" viewBox="0 0 ${targetW} ${finalH}">
${svgLayers.join('\n')}
</svg>`;

    const range = atlas.pageRange(pageNumber);
    const surahsOnPage = page.surahs();
    const firstSurah = surahsOnPage[0];
    const encoded = encodeCanvasImage(canvas, opts, isTransparent);
    const appliedOrnament = dressApplied ? opts.ornamentStyle : 'native';
    const { filename, svgFilename } = buildRenderFilenames({
      mode: 'page',
      pageNumber,
      surahNumber: firstSurah?.number,
      surahLatin: firstSurah?.latin,
      ornamentStyle: appliedOrnament,
      extension: encoded.extension,
    });

    return {
      image: encoded.buffer,
      png: encoded.buffer,
      mimeType: encoded.mimeType,
      extension: encoded.extension,
      svg,
      metadata: {
        mode: 'page',
        citation: `Page ${pageNumber} (${range.startSurah}:${range.startAyah}–${range.endSurah}:${range.endAyah})`,
        surah: firstSurah
          ? {
              number: firstSurah.number,
              arabic: firstSurah.arabic,
              latin: firstSurah.latin,
              english: firstSurah.english,
              place: firstSurah.place,
              ayahCount: firstSurah.ayahCount,
            }
          : undefined,
        pageNumbers: [pageNumber],
        width: targetW,
        height: finalH,
        dpr,
        pixelWidth: pixelW,
        pixelHeight: pixelH,
        format: opts.format,
        quality: opts.quality,
        fileSizeBytes: encoded.buffer.length,
        filename,
        svgFilename,
        transparent: opts.format === 'jpeg' ? false : isTransparent,
        tajweedScheme,
        ornamentStyle: appliedOrnament,
        text: page.text('page'),
        notes: [],
        attribution: ATTRIBUTION_NOTICE,
      },
    };
  } finally {
    page.free();
  }
}

async function renderPassage(ctxArgs: {
  surah: number;
  fromAyah: number;
  toAyah: number;
  opts: RenderOptions;
  bg: string;
  inkColor: string;
  isTransparent: boolean;
  engine: Awaited<ReturnType<typeof qvpData.getEngine>>;
  atlas: QvpAtlas;
  tajweedScheme: TajweedSchemeId | null;
  tajweedData: ParsedTajweed | null;
  ornaments: QvpOrnaments | null;
  qvoSet: QvoSetType | null;
  ayahMarkStyle: string;
}): Promise<RenderResult> {
  const {
    surah,
    fromAyah,
    toAyah,
    opts,
    bg,
    inkColor,
    isTransparent,
    engine,
    atlas,
    tajweedScheme,
    tajweedData,
    ornaments,
    qvoSet,
    ayahMarkStyle,
  } = ctxArgs;

  const surahInfo = atlas.surah(surah);
  const notes: string[] = [];

  const pageNumSet = new Set<number>();
  for (let a = fromAyah; a <= toAyah; a++) {
    pageNumSet.add(atlas.pageOf(surah, a));
  }
  const passagePageNums = [...pageNumSet].sort((a, b) => a - b);
  const surahStartPageNum = atlas.pageOfSurah(surah);
  const allNeededPages = new Set<number>(passagePageNums);
  if (opts.includeBasmalah || opts.includeSurahHeader) {
    allNeededPages.add(surahStartPageNum);
  }

  const loadedPages = new Map<number, QvpPage>();
  let passage: QvpPassage | null = null;
  let basmalah: QvpPassage | null = null;

  try {
    let anyCustomStyles = false;
    await Promise.all(
      [...allNeededPages].map(async (pNum) => {
        const p = await qvpData.loadPage(pNum, {
          withLetters: Boolean(tajweedData),
          withWords: false,
        });
        const custom = applyPageStyles(p, opts, tajweedData, inkColor, false);
        if (custom) anyCustomStyles = true;
        loadedPages.set(pNum, p);
      }),
    );

    const passagePages = passagePageNums.map((n) => loadedPages.get(n)!);

    // Optional dressed ayah medallions for passage mode (supports all 48 ornaments)
    const ayahMarkDrawsByPage = new Map<
      number,
      Array<{ ornamentPath: number; draws: QvpDressDraw[] }>
    >();
    const useDressedAyahMarks = Boolean(
      ornaments && opts.includeAyahMarks && ayahMarkStyle !== 'native',
    );
    if (useDressedAyahMarks && ornaments) {
      for (const p of passagePages) {
        p.layout({ viewportW: p.width, viewportH: p.height });
        const dressed = p.dress(ornaments, {
          ayahMark: ayahMarkStyle,
          surahHeader: null,
          pageFrame: null,
          lineArt: opts.ornamentLineArt,
        });
        if (!dressed) continue;
        anyCustomStyles = true;

        const marks = (
          p as unknown as {
            ayahMarks: () => Array<{
              surah: number;
              ayah: number;
              line: number;
              cx: number;
              cy: number;
              ornamentPath: number;
            }>;
          }
        )
          .ayahMarks()
          .filter((m) => m.surah === surah && m.ayah >= fromAyah && m.ayah <= toAyah);

        const markList: Array<{ ornamentPath: number; draws: QvpDressDraw[] }> = marks.map((m) => ({
          ornamentPath: m.ornamentPath,
          draws: [],
        }));

        const dg = p.dressGeometry().filter((o) => o.kind === 'ayah_mark');
        for (const o of dg) {
          const b = (o.path as unknown as { getBounds: () => [number, number, number, number] }).getBounds();
          const ox = (b[0] + b[2]) / 2;
          const oy = (b[1] + b[3]) / 2;
          let bestIdx = -1;
          let bestDist = Infinity;
          for (let i = 0; i < marks.length; i++) {
            const m = marks[i];
            if (o.placement !== null && o.placement !== m.line) continue;
            const d = Math.hypot(ox - m.cx, oy - m.cy);
            if (d < bestDist) {
              bestDist = d;
              bestIdx = i;
            }
          }
          if (bestIdx >= 0 && bestDist < 30) {
            markList[bestIdx].draws.push(o);
          }
        }
        ayahMarkDrawsByPage.set(p.page, markList);
      }
    }

    passage = engine.loadPassage(passagePages, surah, fromAyah, toAyah);

    const frameOuterPad = opts.includePageFrame
      ? Math.max(8, Math.min(20, Math.round(opts.padding * 0.4)))
      : 0;
    const frameMeasure =
      opts.includePageFrame && qvoSet && opts.ornamentStyle !== 'native'
        ? measureFrameBorders(qvoSet, opts.ornamentStyle, opts.width, frameOuterPad)
        : null;

    const innerAir = opts.includePageFrame
      ? Math.max(14, Math.min(28, Math.round(opts.padding * 0.55)))
      : 0;

    let padLeft = opts.padding;
    let padRight = opts.padding;
    let padTop = opts.padding;
    let padBottom = opts.padding;

    if (frameMeasure) {
      padLeft = frameOuterPad + frameMeasure.borderLeft + innerAir;
      padRight = frameOuterPad + frameMeasure.borderRight + innerAir;
      padTop = frameOuterPad + frameMeasure.borderTop + innerAir;
      padBottom = frameOuterPad + frameMeasure.borderBottom + innerAir;
    } else if (opts.includePageFrame) {
      const geoInset = Math.max(24, Math.min(40, opts.width * 0.036));
      padLeft += geoInset;
      padRight += geoInset;
      padTop += geoInset;
      padBottom += geoInset;
    }

    const innerWidth = Math.max(80, opts.width - padLeft - padRight);

    const baseScale = (innerWidth / 310) * opts.scale;
    const passageLayout = passage.layout({
      width: innerWidth,
      scale: baseScale,
      lineSpacing: opts.lineSpacing,
      padding: 0,
      align: opts.align,
      omitAyahMarks: !opts.includeAyahMarks,
      maxRows: opts.maxRows > 0 ? opts.maxRows : 0,
      ellipsisWidth: opts.maxRows > 0 ? 18 : 0,
    });
    if (!passageLayout) {
      throw new Error('Failed to lay out Quran passage with the provided dimensions.');
    }
    const passageDraws = anyCustomStyles
      ? passage.styledDrawList(passagePages)
      : passageLayout.draws;

    let basmalahLayout: QvpPassageLayout | null = null;
    const startPage = loadedPages.get(surahStartPageNum)!;
    if (opts.includeBasmalah) {
      if (surah === 1) {
        notes.push('Surah Al-Fatihah includes Basmalah as Ayah 1; separate Basmalah header omitted.');
      } else if (surah === 9) {
        notes.push('Surah At-Tawbah has no Basmalah.');
      } else {
        basmalah = engine.loadBasmalah([startPage], surah);
        basmalahLayout = basmalah.layout({
          width: innerWidth,
          scale: Math.min(passageLayout.scale, (innerWidth * 0.65) / 140),
          padding: 0,
          align: 'center',
        });
      }
    }

    let headerBlockH = 0;
    let headerBox: { x0: number; y0: number; x1: number; y1: number } | null = null;
    let headerTitlePaths: number[] = [];
    let headerDecorPaths: QvpDressDraw[] = [];
    let headerScale = 1;

    if (opts.includeSurahHeader) {
      startPage.layout({
        viewportW: startPage.width,
        viewportH: startPage.height,
        padTop: 0,
        padBottom: 0,
        padLeft: 0,
        padRight: 0,
      });

      const shBox = startPage.surahHeaders().find((h) => h.surah === surah);
      const titleDeco = startPage.decorations.find(
        (d) => d.decoration === DECORATION.SURAH_NAME && d.surah === surah,
      );

      if (shBox && titleDeco) {
        headerTitlePaths = Array.from({ length: titleDeco.nPaths }, (_, i) => titleDeco.firstPath + i);
        if (opts.decoratedSurahHeader && ornaments && opts.ornamentStyle !== 'native') {
          startPage.dress(ornaments, {
            surahHeader: opts.ornamentStyle,
            ayahMark: null,
            pageFrame: null,
            lineArt: opts.ornamentLineArt,
          });
          headerDecorPaths = startPage
            .dressGeometry()
            .filter((o) => o.kind === 'surah_header' && o.placement === shBox.line);
        }

        // Compute true tight bounding box over both the Surah title and any ornament geometry
        // so decorated banners on Surah 1 & 2 never overflow past innerWidth or the page frame.
        let minX = shBox.titleX0;
        let minY = shBox.titleY0;
        let maxX = shBox.titleX1;
        let maxY = shBox.titleY1;

        if (headerDecorPaths.length > 0) {
          for (const o of headerDecorPaths) {
            const b = (
              o.path as unknown as { getBounds: () => [number, number, number, number] }
            ).getBounds();
            if (b[0] < minX) minX = b[0];
            if (b[1] < minY) minY = b[1];
            if (b[2] > maxX) maxX = b[2];
            if (b[3] > maxY) maxY = b[3];
          }
        } else if (opts.decoratedSurahHeader) {
          minX = Math.min(minX, shBox.x0);
          minY = Math.min(minY, shBox.y0);
          maxX = Math.max(maxX, shBox.x1);
          maxY = Math.max(maxY, shBox.y1);
        }

        headerBox = { x0: minX, y0: minY, x1: maxX, y1: maxY };

        const rawW = Math.max(1, headerBox.x1 - headerBox.x0);
        const rawH = Math.max(1, headerBox.y1 - headerBox.y0);
        const desiredW = opts.decoratedSurahHeader
          ? Math.min(innerWidth, Math.max(innerWidth * 0.88, Math.min(innerWidth, 260)))
          : Math.min(innerWidth * 0.42, 240);
        headerScale = desiredW / rawW;
        headerBlockH = rawH * headerScale;
      }
    }

    const gapHeaderToBasmalah = headerBlockH > 0 && basmalahLayout ? Math.max(12, innerWidth * 0.02) : 0;
    const gapToPassage =
      headerBlockH > 0 || basmalahLayout ? Math.max(14, innerWidth * 0.024) : 0;

    const naturalContentH =
      headerBlockH +
      gapHeaderToBasmalah +
      (basmalahLayout ? basmalahLayout.height : 0) +
      gapToPassage +
      passageLayout.height;

    const targetW = opts.width;
    const targetH = opts.height ?? Math.ceil(naturalContentH + padTop + padBottom);
    const availH = Math.max(40, targetH - padTop - padBottom);
    const fitK = naturalContentH > availH ? availH / naturalContentH : 1;

    const fittedContentH = naturalContentH * fitK;
    const startY = padTop + (availH - fittedContentH) / 2;

    const dpr = opts.dpr;
    const pixelW = Math.round(targetW * dpr);
    const pixelH = Math.round(targetH * dpr);
    const canvas = createCanvas(pixelW, pixelH);
    const ctx = canvas.getContext('2d');

    if (!isTransparent) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, pixelW, pixelH);
    }

    const svgLayers: string[] = [];
    if (!isTransparent) {
      svgLayers.push(`<rect width="100%" height="100%" fill="${escapeXml(bg)}"/>`);
    }

    const tiledFrame =
      opts.includePageFrame && qvoSet && opts.ornamentStyle !== 'native'
        ? buildTiledPageFrame(
            qvoSet,
            opts.ornamentStyle,
            targetW,
            targetH,
            frameOuterPad,
            opts.ornamentLineArt,
            inkColor,
          )
        : null;

    if (tiledFrame) {
      tiledFrame.drawCanvas(ctx, dpr);
      svgLayers.push(tiledFrame.toSvgString());
    } else if (opts.includePageFrame) {
      const palette = extractFramePalette(
        ornaments,
        opts.ornamentStyle,
        inkColor,
        opts.ornamentLineArt,
      );
      drawGeometricFrameCanvas(ctx, targetW, targetH, dpr, palette);
      svgLayers.push(geometricFrameSvg(targetW, targetH, palette));
    }

    let cursorY = startY;

    // 1. Draw Surah Header
    if (headerBlockH > 0 && headerBox) {
      const hScale = headerScale * fitK;
      const boxW = (headerBox.x1 - headerBox.x0) * hScale;
      const originX = padLeft + (innerWidth - boxW) / 2 - headerBox.x0 * hScale;
      const originY = cursorY - headerBox.y0 * hScale;

      ctx.save();
      ctx.setTransform(dpr * hScale, 0, 0, dpr * hScale, dpr * originX, dpr * originY);
      for (const o of headerDecorPaths) {
        const overrideColor = opts.ornamentLineArt ? inkColor : null;
        const col = overrideColor ?? css(o.color);
        if (o.stroke) {
          ctx.strokeStyle = col;
          ctx.lineWidth = o.strokeWidth;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke(o.path);
        } else {
          ctx.fillStyle = col;
          ctx.fill(o.path, o.evenOdd ? 'evenodd' : 'nonzero');
        }
        const svgItem = dressDrawToSvg(o, hScale, hScale, originX, originY, overrideColor);
        if (svgItem) svgLayers.push(svgItem);
      }

      const startPagePaths = startPage.buildPaths();
      ctx.fillStyle = inkColor;
      for (const pIdx of headerTitlePaths) {
        ctx.fill(startPagePaths[pIdx], startPage.pathEvenOdd(pIdx) ? 'evenodd' : 'nonzero');
        const d = pagePathToSvgD(startPage, pIdx);
        if (d) {
          const fillRule = startPage.pathEvenOdd(pIdx) ? ' fill-rule="evenodd"' : '';
          svgLayers.push(
            `<path d="${d}" fill="${escapeXml(inkColor)}"${fillRule} transform="matrix(${hScale.toFixed(5)} 0 0 ${hScale.toFixed(5)} ${originX.toFixed(3)} ${originY.toFixed(3)})"/>`,
          );
        }
      }
      ctx.restore();
      cursorY += headerBlockH * fitK + gapHeaderToBasmalah * fitK;
    }

    // 2. Draw Basmalah
    if (basmalahLayout) {
      const bX = padLeft + (innerWidth - basmalahLayout.width * fitK) / 2;
      const scaledBasmalah: QvpPassageLayout =
        fitK === 1 ? basmalahLayout : { ...basmalahLayout, scale: basmalahLayout.scale * fitK };
      drawVectorPassageToCanvas(
        ctx,
        scaledBasmalah,
        loadedPages,
        bX,
        cursorY,
        dpr,
        inkColor,
        basmalahLayout.draws,
        false,
      );
      svgLayers.push(
        ...passageLayoutToSvgPaths(
          scaledBasmalah,
          loadedPages,
          bX,
          cursorY,
          inkColor,
          basmalahLayout.draws,
          false,
        ),
      );
      cursorY += basmalahLayout.height * fitK + gapToPassage * fitK;
    }

    // 3. Draw Passage Ayahs (dressed ayah_mark medallions behind passage ink)
    const pX = padLeft + (innerWidth - passageLayout.width * fitK) / 2;
    const scaledPassage: QvpPassageLayout =
      fitK === 1 ? passageLayout : { ...passageLayout, scale: passageLayout.scale * fitK };

    if (useDressedAyahMarks && ayahMarkDrawsByPage.size > 0) {
      const pScale = scaledPassage.scale;
      for (const [pageNum, markEntries] of ayahMarkDrawsByPage.entries()) {
        for (const entry of markEntries) {
          if (!entry.draws.length) continue;
          const dr = passageLayout.draws.find(
            (d) => d.page === pageNum && d.path === entry.ornamentPath,
          );
          if (!dr) continue;
          const pl = scaledPassage.placements[dr.placement];
          if (!pl) continue;

          const tx = pX + pScale * pl.dx;
          const ty = cursorY + pScale * pl.dy;
          const sx = pScale * pl.kx;
          const sy = pScale * pl.ky;

          ctx.save();
          ctx.setTransform(dpr * sx, 0, 0, dpr * sy, dpr * tx, dpr * ty);
          for (const o of entry.draws) {
            const overrideColor = opts.ornamentLineArt ? inkColor : null;
            const col = overrideColor ?? css(o.color);
            if (o.stroke) {
              ctx.strokeStyle = col;
              ctx.lineWidth = o.strokeWidth;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.stroke(o.path);
            } else {
              ctx.fillStyle = col;
              ctx.fill(o.path, o.evenOdd ? 'evenodd' : 'nonzero');
            }
            const svgItem = dressDrawToSvg(o, sx, sy, tx, ty, overrideColor);
            if (svgItem) svgLayers.push(svgItem);
          }
          ctx.restore();
        }
      }
    }

    drawVectorPassageToCanvas(
      ctx,
      scaledPassage,
      loadedPages,
      pX,
      cursorY,
      dpr,
      inkColor,
      passageDraws,
      anyCustomStyles,
    );
    svgLayers.push(
      ...passageLayoutToSvgPaths(
        scaledPassage,
        loadedPages,
        pX,
        cursorY,
        inkColor,
        passageDraws,
        anyCustomStyles,
      ),
    );

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${targetW}" height="${targetH}" viewBox="0 0 ${targetW} ${targetH}">
${svgLayers.join('\n')}
</svg>`;

    const citation =
      fromAyah === toAyah
        ? `${surah}:${fromAyah}`
        : `${surah}:${fromAyah}-${toAyah}`;
    const text = passage.ayahs.map((a) => `${a.text} ﴿${a.ayah}﴾`).join(' ');
    const encoded = encodeCanvasImage(canvas, opts, isTransparent);
    const appliedOrnament =
      opts.includeSurahHeader || opts.includePageFrame || useDressedAyahMarks
        ? opts.ornamentStyle
        : null;
    const { filename, svgFilename } = buildRenderFilenames({
      mode: 'passage',
      surahNumber: surahInfo.number,
      surahLatin: surahInfo.latin,
      fromAyah,
      toAyah,
      ornamentStyle: appliedOrnament,
      extension: encoded.extension,
    });

    return {
      image: encoded.buffer,
      png: encoded.buffer,
      mimeType: encoded.mimeType,
      extension: encoded.extension,
      svg,
      metadata: {
        mode: 'passage',
        citation,
        surah: {
          number: surahInfo.number,
          arabic: surahInfo.arabic,
          latin: surahInfo.latin,
          english: surahInfo.english,
          place: surahInfo.place,
          ayahCount: surahInfo.ayahCount,
        },
        fromAyah,
        toAyah,
        pageNumbers: passagePageNums,
        width: targetW,
        height: targetH,
        dpr,
        pixelWidth: pixelW,
        pixelHeight: pixelH,
        format: opts.format,
        quality: opts.quality,
        fileSizeBytes: encoded.buffer.length,
        filename,
        svgFilename,
        transparent: opts.format === 'jpeg' ? false : isTransparent,
        tajweedScheme,
        ornamentStyle: appliedOrnament,
        text,
        notes,
        attribution: ATTRIBUTION_NOTICE,
      },
    };
  } finally {
    basmalah?.free();
    passage?.free();
    for (const p of loadedPages.values()) {
      p.free();
    }
  }
}
