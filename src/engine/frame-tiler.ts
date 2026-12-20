import { Path2D, type SKRSContext2D } from '@napi-rs/canvas';
import { escapeXml, rgbaIntToCss } from './svg-utils.js';

const ORNAMENTS_MAGIC = 'QVO1';
const OP_MOVE = 0;
const OP_LINE = 1;
const OP_QUAD = 2;
const OP_CUBIC = 3;
const OP_CLOSE = 4;
const OPF_EVENODD = 1;
const OPF_STROKE = 2;
const LINE_ART_WIDTH = 1.25;

interface QvoPart {
  name: string;
  color: number;
  stroke: boolean;
}

interface QvoAsset {
  viewBox: [number, number, number, number];
  slot: [number, number, number, number] | null;
  firstPath: number;
  nPaths: number;
}

interface QvoSlices {
  cornerW: number;
  cornerH: number;
  repeatH: number;
  repeatV: number;
  rotate: boolean;
  corner: QvoAsset;
  edgeH: QvoAsset;
  edgeV: QvoAsset;
}

interface QvoOrnament {
  kind: number;
  lineage: number;
  style: string;
  parts: QvoPart[];
  asset: QvoAsset;
  slices: QvoSlices | null;
}

interface QvoPath {
  part: number;
  flags: number;
  strokeWidth: number;
  opOff: number;
  opLen: number;
}

type Cmd =
  | { t: 0; x: number; y: number }
  | { t: 1; x: number; y: number }
  | { t: 2; x1: number; y1: number; x: number; y: number }
  | { t: 3; x1: number; y1: number; x2: number; y2: number; x: number; y: number }
  | { t: 4 };

interface QvoSet {
  quant: number;
  ornaments: QvoOrnament[];
  paths: QvoPath[];
  ops: Uint8Array;
  decodedPaths: Array<Cmd[] | null>;
}

class BinaryReader {
  pos = 0;
  private dv: DataView;
  private td = new TextDecoder('utf-8');

  constructor(readonly bytes: Uint8Array) {
    this.dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }

  u8(): number {
    return this.bytes[this.pos++];
  }

  u16(): number {
    const v = this.dv.getUint16(this.pos, true);
    this.pos += 2;
    return v;
  }

  u32(): number {
    const v = this.dv.getUint32(this.pos, true);
    this.pos += 4;
    return v;
  }

  f32(): number {
    const v = this.dv.getFloat32(this.pos, true);
    this.pos += 4;
    return v;
  }

  varint(): number {
    let val = 0;
    let shift = 0;
    while (true) {
      const b = this.u8();
      val |= (b & 0x7f) << shift;
      if ((b & 0x80) === 0) return val >>> 0;
      shift += 7;
    }
  }

  unzigzag(n: number): number {
    return (n >>> 1) ^ -(n & 1);
  }

  str(): string {
    const len = this.varint();
    const slice = this.bytes.subarray(this.pos, this.pos + len);
    this.pos += len;
    return this.td.decode(slice);
  }

  asset(): QvoAsset {
    const viewBox: [number, number, number, number] = [
      this.f32(),
      this.f32(),
      this.f32(),
      this.f32(),
    ];
    const hasSlot = this.varint() !== 0;
    const slot: [number, number, number, number] | null = hasSlot
      ? [this.f32(), this.f32(), this.f32(), this.f32()]
      : null;
    const firstPath = this.varint();
    const nPaths = this.varint();
    return { viewBox, slot, firstPath, nPaths };
  }
}

export function decodeQvoSet(bytes: Uint8Array): QvoSet {
  const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (magic !== ORNAMENTS_MAGIC) {
    throw new Error(`Invalid QVO1 magic: ${magic}`);
  }
  const r = new BinaryReader(bytes);
  r.pos = 4;
  const quant = r.u16();
  const nOrnaments = r.varint();
  const ornaments: QvoOrnament[] = [];

  for (let i = 0; i < nOrnaments; i++) {
    const kind = r.u8();
    const lineage = r.u8();
    const style = r.str();
    r.str(); // riwayah
    r.str(); // license.id
    r.str(); // license.status
    r.varint(); // license.redistributable
    r.str(); // license.attribution

    const nParts = r.varint();
    const parts: QvoPart[] = [];
    for (let p = 0; p < nParts; p++) {
      const name = r.str();
      const color = r.u32();
      const stroke = r.varint() !== 0;
      parts.push({ name, color, stroke });
    }

    const asset = r.asset();
    const hasSlices = r.varint() !== 0;
    let slices: QvoSlices | null = null;
    if (hasSlices) {
      const cornerW = r.f32();
      const cornerH = r.f32();
      const repeatH = r.f32();
      const repeatV = r.f32();
      const rotate = r.varint() !== 0;
      slices = {
        cornerW,
        cornerH,
        repeatH,
        repeatV,
        rotate,
        corner: r.asset(),
        edgeH: r.asset(),
        edgeV: r.asset(),
      };
    }
    ornaments.push({ kind, lineage, style, parts, asset, slices });
  }

  const nPaths = r.varint();
  const paths: QvoPath[] = [];
  for (let i = 0; i < nPaths; i++) {
    const part = r.varint();
    const flags = r.u8();
    const strokeWidth = r.unzigzag(r.varint());
    const opOff = r.varint();
    const opLen = r.varint();
    paths.push({ part, flags, strokeWidth, opOff, opLen });
  }

  const nOps = r.varint();
  const ops = bytes.subarray(r.pos, r.pos + nOps);
  return {
    quant,
    ornaments,
    paths,
    ops,
    decodedPaths: new Array(nPaths).fill(null),
  };
}

function getPathCmds(set: QvoSet, idx: number): Cmd[] {
  const cached = set.decodedPaths[idx];
  if (cached) return cached;

  const p = set.paths[idx];
  const ops = set.ops.subarray(p.opOff, p.opOff + p.opLen);
  const r = new BinaryReader(ops);
  const out: Cmd[] = [];
  let cx = 0;
  let cy = 0;

  const pt = () => {
    cx += r.unzigzag(r.varint());
    cy += r.unzigzag(r.varint());
    return [cx / set.quant, cy / set.quant] as const;
  };

  while (r.pos < ops.length) {
    const op = r.u8();
    if (op === OP_MOVE) {
      const [x, y] = pt();
      out.push({ t: 0, x, y });
    } else if (op === OP_LINE) {
      const [x, y] = pt();
      out.push({ t: 1, x, y });
    } else if (op === OP_QUAD) {
      const [x1, y1] = pt();
      const [x, y] = pt();
      out.push({ t: 2, x1, y1, x, y });
    } else if (op === OP_CUBIC) {
      const [x1, y1] = pt();
      const [x2, y2] = pt();
      const [x, y] = pt();
      out.push({ t: 3, x1, y1, x2, y2, x, y });
    } else if (op === OP_CLOSE) {
      out.push({ t: 4 });
    }
  }

  set.decodedPaths[idx] = out;
  return out;
}

type Matrix = [number, number, number, number, number, number]; // a, b, c, d, e, f

function mul(m1: Matrix, m2: Matrix): Matrix {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ];
}

function translate(tx: number, ty: number): Matrix {
  return [1, 0, 0, 1, tx, ty];
}

function scale(sx: number, sy: number): Matrix {
  return [sx, 0, 0, sy, 0, 0];
}

function applyPt(m: Matrix, x: number, y: number): [number, number] {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

function fitAssetToRect(
  vb: [number, number, number, number],
  tx: number,
  ty: number,
  tw: number,
  th: number,
): Matrix {
  const sx = tw / (vb[2] || 1);
  const sy = th / (vb[3] || 1);
  return [sx, 0, 0, sy, tx - vb[0] * sx, ty - vb[1] * sy];
}

export interface RenderedFramePiece {
  path: Path2D;
  svgD: string;
  color: string;
  evenOdd: boolean;
  stroke: boolean;
  strokeWidth: number;
}

export interface TiledFrameLayout {
  /** Frame border thickness in canvas px on each side (left, top, right, bottom). */
  borderLeft: number;
  borderTop: number;
  borderRight: number;
  borderBottom: number;
  /** Safe inner window for content in canvas px. */
  innerX: number;
  innerY: number;
  innerW: number;
  innerH: number;
  drawCanvas(ctx: SKRSContext2D, dpr: number): void;
  toSvgString(): string;
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '');
}

function buildPiece(
  set: QvoSet,
  orn: QvoOrnament,
  pathIdx: number,
  tf: Matrix,
  lineArt: boolean,
  inkColor: string,
): RenderedFramePiece | null {
  const p = set.paths[pathIdx];
  const part = orn.parts[p.part];
  if (!part || part.name === 'slot') return null;

  const hasLinePart = orn.parts.some((pt) => pt.name === 'line');
  const outlined = lineArt && !hasLinePart;
  if (lineArt && !outlined && part.name !== 'line') return null;

  const ownAlpha = part.color & 0xff;
  if (ownAlpha === 0) return null;

  const color = lineArt ? inkColor : rgbaIntToCss(part.color);
  const cmds = getPathCmds(set, pathIdx);
  if (!cmds.length) return null;

  const path = new Path2D();
  const dParts: string[] = [];

  for (const c of cmds) {
    if (c.t === 0) {
      const [x, y] = applyPt(tf, c.x, c.y);
      path.moveTo(x, y);
      dParts.push(`M${fmt(x)} ${fmt(y)}`);
    } else if (c.t === 1) {
      const [x, y] = applyPt(tf, c.x, c.y);
      path.lineTo(x, y);
      dParts.push(`L${fmt(x)} ${fmt(y)}`);
    } else if (c.t === 2) {
      const [x1, y1] = applyPt(tf, c.x1, c.y1);
      const [x, y] = applyPt(tf, c.x, c.y);
      path.quadraticCurveTo(x1, y1, x, y);
      dParts.push(`Q${fmt(x1)} ${fmt(y1)} ${fmt(x)} ${fmt(y)}`);
    } else if (c.t === 3) {
      const [x1, y1] = applyPt(tf, c.x1, c.y1);
      const [x2, y2] = applyPt(tf, c.x2, c.y2);
      const [x, y] = applyPt(tf, c.x, c.y);
      path.bezierCurveTo(x1, y1, x2, y2, x, y);
      dParts.push(`C${fmt(x1)} ${fmt(y1)} ${fmt(x2)} ${fmt(y2)} ${fmt(x)} ${fmt(y)}`);
    } else {
      path.closePath();
      dParts.push('Z');
    }
  }

  const det = Math.abs(tf[0] * tf[3] - tf[1] * tf[2]);
  const strokeScale = Math.sqrt(det) || 1;
  const stroke = (p.flags & OPF_STROKE) !== 0 || outlined;
  const strokeWidth =
    (p.flags & OPF_STROKE) !== 0
      ? (p.strokeWidth / set.quant) * strokeScale
      : outlined
        ? LINE_ART_WIDTH * strokeScale
        : 0;

  return {
    path,
    svgD: dParts.join(''),
    color,
    evenOdd: (p.flags & OPF_EVENODD) !== 0,
    stroke,
    strokeWidth,
  };
}

/**
 * Computes the inset margins of the frame's transparent slot (in canvas pixels) so we know
 * the exact safe inner rectangle before laying out the passage content.
 */
export function measureFrameBorders(
  set: QvoSet,
  style: string,
  targetW: number,
  outerPad: number,
): { borderLeft: number; borderTop: number; borderRight: number; borderBottom: number; unitScale: number } | null {
  const orn = set.ornaments.find((o) => o.kind === 2 && o.style === style);
  if (!orn || !orn.asset.slot) return null;

  const [vx, vy, vw, vh] = orn.asset.viewBox;
  const [sx, sy, sw, sh] = orn.asset.slot;
  const rawLeft = Math.max(0, sx - vx);
  const rawTop = Math.max(0, sy - vy);
  const rawRight = Math.max(0, vx + vw - (sx + sw));
  const rawBottom = Math.max(0, vy + vh - (sy + sh));

  const availW = Math.max(120, targetW - outerPad * 2);
  // Proportionate border width: crisp and balanced across widths (360px .. 2000px)
  const targetBorderPx = Math.max(24, Math.min(54, availW * 0.052));
  const refSide = Math.max(rawLeft, rawRight, 1);
  const unitScale = targetBorderPx / refSide;

  return {
    borderLeft: rawLeft * unitScale,
    borderTop: rawTop * unitScale,
    borderRight: rawRight * unitScale,
    borderBottom: rawBottom * unitScale,
    unitScale,
  };
}

/**
 * Builds tiled KFGQPC ornate frame geometry around [outerPad, outerPad, targetW - outerPad*2, targetH - outerPad*2].
 */
export function buildTiledPageFrame(
  set: QvoSet,
  style: string,
  targetW: number,
  targetH: number,
  outerPad: number,
  lineArt: boolean,
  inkColor: string,
): TiledFrameLayout | null {
  const orn = set.ornaments.find((o) => o.kind === 2 && o.style === style);
  if (!orn || !orn.asset.slot) return null;

  const m = measureFrameBorders(set, style, targetW, outerPad);
  if (!m) return null;

  const frameX = outerPad;
  const frameY = outerPad;
  const frameW = Math.max(80, targetW - outerPad * 2);
  const frameH = Math.max(80, targetH - outerPad * 2);
  const pieces: RenderedFramePiece[] = [];

  if (orn.slices) {
    const sl = orn.slices;
    const unitW = frameW / m.unitScale;
    const unitH = frameH / m.unitScale;
    const frameTf: Matrix = [m.unitScale, 0, 0, m.unitScale, frameX, frameY];

    const put = (asset: QvoAsset, local: Matrix) => {
      const fit = fitAssetToRect(asset.viewBox, 0, 0, asset.viewBox[2], asset.viewBox[3]);
      const tf = mul(frameTf, mul(local, fit));
      for (let i = asset.firstPath; i < asset.firstPath + asset.nPaths; i++) {
        const piece = buildPiece(set, orn, i, tf, lineArt, inkColor);
        if (piece) pieces.push(piece);
      }
    };

    const cw = sl.cornerW;
    const ch = sl.cornerH;
    // 4 corners
    put(sl.corner, [1, 0, 0, 1, 0, 0]);
    put(
      sl.corner,
      sl.rotate
        ? [-1, 0, 0, -1, unitW, ch]
        : mul(translate(unitW, 0), scale(-1, 1)),
    );
    put(
      sl.corner,
      sl.rotate
        ? [-1, 0, 0, -1, cw, unitH]
        : mul(translate(0, unitH), scale(1, -1)),
    );
    put(
      sl.corner,
      sl.rotate
        ? translate(unitW - cw, unitH - ch)
        : mul(translate(unitW, unitH), scale(-1, -1)),
    );

    const run = (total: number, u: number): [number, number] => {
      if (!Number.isFinite(total) || total <= 0) return [0, 0];
      const n = Math.max(1, Math.round(total / Math.max(u, 1e-4)));
      return [n, total / n];
    };

    const [nh, stepH] = run(unitW - 2 * cw, sl.repeatH);
    for (let i = 0; i < nh; i++) {
      const x = cw + i * stepH;
      const k = stepH / Math.max(sl.repeatH, 1e-4);
      put(sl.edgeH, mul(translate(x, 0), scale(k, 1)));
      put(sl.edgeH, mul(translate(x, unitH), scale(k, -1)));
    }

    const [nv, stepV] = run(unitH - 2 * ch, sl.repeatV);
    for (let i = 0; i < nv; i++) {
      const y = ch + i * stepV;
      const k = stepV / Math.max(sl.repeatV, 1e-4);
      put(sl.edgeV, mul(translate(0, y), scale(1, k)));
      put(sl.edgeV, mul(translate(unitW, y), scale(-1, k)));
    }
  } else {
    // Non-sliced frame (e.g. mushaf-hafs-madinah-kabir): fit asset cleanly to frame rect
    const tf = fitAssetToRect(orn.asset.viewBox, frameX, frameY, frameW, frameH);
    for (let i = orn.asset.firstPath; i < orn.asset.firstPath + orn.asset.nPaths; i++) {
      const piece = buildPiece(set, orn, i, tf, lineArt, inkColor);
      if (piece) pieces.push(piece);
    }
  }

  return {
    borderLeft: m.borderLeft,
    borderTop: m.borderTop,
    borderRight: m.borderRight,
    borderBottom: m.borderBottom,
    innerX: frameX + m.borderLeft,
    innerY: frameY + m.borderTop,
    innerW: Math.max(40, frameW - m.borderLeft - m.borderRight),
    innerH: Math.max(40, frameH - m.borderTop - m.borderBottom),
    drawCanvas(ctx: SKRSContext2D, dpr: number) {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const p of pieces) {
        if (p.stroke) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.strokeWidth;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke(p.path);
        } else {
          ctx.fillStyle = p.color;
          ctx.fill(p.path, p.evenOdd ? 'evenodd' : 'nonzero');
        }
      }
      ctx.restore();
    },
    toSvgString() {
      const elems = pieces.map((p) => {
        if (p.stroke) {
          return `<path d="${p.svgD}" fill="none" stroke="${escapeXml(p.color)}" stroke-width="${p.strokeWidth.toFixed(3)}" stroke-linecap="round" stroke-linejoin="round"/>`;
        }
        const fr = p.evenOdd ? ' fill-rule="evenodd"' : '';
        return `<path d="${p.svgD}" fill="${escapeXml(p.color)}"${fr}/>`;
      });
      return `<g data-ornament-frame="${escapeXml(style)}">${elems.join('')}</g>`;
    },
  };
}
