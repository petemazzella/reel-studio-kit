// Looks up real logos and icons for effect props, so graphics never fall back to letter boxes or emoji.
//   npm run icon -- raspberrypi claude camera "google cloud"
// Brand marks come from Simple Icons (CC0), plain icons from Lucide (ISC). Each result is
//   { name, kind: 'fill' | 'stroke', color, path }   (path is SVG path data in a 24×24 box)
// which split-board effects draw with Path2D (see drawIcon in styles/split-board/effects/*.js).
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const si: Record<string, { title: string; slug: string; hex: string; path: string }> = require('simple-icons');
const lucide: Record<string, [string, Record<string, string>][]> = require('lucide-static/icon-nodes.json');

export type Icon = { name: string; kind: 'fill' | 'stroke'; color: string; path: string };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const brands = new Map<string, (typeof si)[string]>();
for (const v of Object.values(si)) if (v && v.slug) { brands.set(norm(v.slug), v); brands.set(norm(v.title), v); }

// Real marks Simple Icons has since dropped at the owner's request (Slack: from its v11, CC0).
const extra: Record<string, Icon> = {
  slack: { name: 'Slack', kind: 'fill', color: '#4A154B', path: 'M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zM15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z' },
};

// Lucide icons are several shapes; turn them all into one path string.
function toPath([tag, a]: [string, Record<string, string>]): string {
  const n = (k: string) => +(a[k] ?? 0);
  switch (tag) {
    case 'path': return a.d;
    case 'circle': case 'ellipse': {
      const rx = tag === 'circle' ? n('r') : n('rx'), ry = tag === 'circle' ? n('r') : n('ry'), cx = n('cx'), cy = n('cy');
      return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
    }
    case 'rect': {
      const x = n('x'), y = n('y'), w = n('width'), h = n('height'), r = Math.min(n('rx') || n('ry'), w / 2, h / 2);
      if (!r) return `M${x} ${y}h${w}v${h}h${-w}z`;
      return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
    }
    case 'line': return `M${a.x1} ${a.y1}L${a.x2} ${a.y2}`;
    case 'polyline': case 'polygon': return `M${a.points.trim().split(/[\s,]+/).join(' ')}${tag === 'polygon' ? 'z' : ''}`;
    default: return '';
  }
}

export function findIcon(query: string): Icon | null {
  const b = brands.get(norm(query));
  if (b) return { name: b.title, kind: 'fill', color: `#${b.hex}`, path: b.path };
  if (extra[norm(query)]) return extra[norm(query)];
  const key = query.toLowerCase().trim().replace(/\s+/g, '-');
  const l = lucide[key];
  if (l) return { name: key, kind: 'stroke', color: '#1A1A1A', path: l.map(toPath).join('') };
  return null;
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const out: Record<string, Icon | null> = {};
  for (const q of process.argv.slice(2)) out[q] = findIcon(q);
  console.log(JSON.stringify(out, null, 2));
  const missing = Object.keys(out).filter((k) => !out[k]);
  if (missing.length) { console.error(`Not found: ${missing.join(', ')} (brands: simpleicons.org, icons: lucide.dev)`); process.exitCode = 1; }
}
