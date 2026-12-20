import type { QvpPage } from '@quran.ws/engine';

export function rgbaIntToCss(c: number): string {
  const u = c >>> 0;
  const r = (u >>> 24) & 0xff;
  const g = (u >>> 16) & 0xff;
  const b = (u >>> 8) & 0xff;
  const a = u & 0xff;
  if (a === 255) return `rgb(${r},${g},${b})`;
  if (a === 0) return 'none';
  return `rgba(${r},${g},${b},${(a / 255).toFixed(3)})`;
}

export function normalizeHexColor(input: string): string {
  const s = input.trim();
  if (s.toLowerCase() === 'transparent') return 'transparent';
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
  }
  if (/^#[0-9a-fA-F]{6}$/.test(s) || /^#[0-9a-fA-F]{8}$/.test(s)) {
    return s;
  }
  throw new Error(`Invalid color "${input}". Expected "transparent" or hex (#RGB, #RRGGBB, #RRGGBBAA).`);
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '');
}

/**
 * Convert a single path index of a QvpPage into an SVG path `d` attribute string.
 */
export function pagePathToSvgD(page: QvpPage, pathIndex: number): string {
  const t = page.table;
  const ops = page.ops;
  const pts = page.pts;
  let o = t[pathIndex * 8];
  const oe = o + t[pathIndex * 8 + 1];
  let k = t[pathIndex * 8 + 2];
  const parts: string[] = [];

  for (; o < oe; o++) {
    switch (ops[o]) {
      case 0:
        parts.push(`M${fmt(pts[k])} ${fmt(pts[k + 1])}`);
        k += 2;
        break;
      case 1:
        parts.push(`L${fmt(pts[k])} ${fmt(pts[k + 1])}`);
        k += 2;
        break;
      case 2:
        parts.push(`Q${fmt(pts[k])} ${fmt(pts[k + 1])} ${fmt(pts[k + 2])} ${fmt(pts[k + 3])}`);
        k += 4;
        break;
      case 3:
        parts.push(
          `C${fmt(pts[k])} ${fmt(pts[k + 1])} ${fmt(pts[k + 2])} ${fmt(pts[k + 3])} ${fmt(pts[k + 4])} ${fmt(pts[k + 5])}`,
        );
        k += 6;
        break;
      case 4:
        parts.push('Z');
        break;
    }
  }
  return parts.join('');
}

export function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
