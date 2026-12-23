// Split board · Hook pill. The opening title: a white card with the hook in heavy black type in the top
// panel. Built for the first 1.5 s: everything but the accent word is on screen at frame 0 (people
// decide before anything could animate in), the card settles, and the *accent* word punches in at
// accentAt, timed to when it is said. Optional: a big real logo above the card (from `npm run icon`)
// that jolts when the accent lands, or a screenshot / clip still in images[0] filling the panel.
export const meta = {
  name: 'Hook pill',
  category: 'Split board',
  description: 'Opening hook title for the split board: a white card with the hook line in heavy black type in the top panel, readable on frame 0. Wrap the key word in *asterisks*: it punches in, in the accent colour, at accentAt (set it to when the word is said, or a beat before). Fill logo with `npm run icon -- <brand>` for a big real logo above the card, or put a screenshot / headline still in images[0] to fill the panel behind it (the strongest opener). Use for the first 1.5–3 seconds.',
  props: {
    text: 'The next wave of *vibe coding*',
    accent: '#D8613F',
    accentAt: 0.35, // seconds; when the *accent* word lands
    size: 58,
    logo: null, // optional {name, kind, color, path} from `npm run icon`
    logoSize: 300,
    jolt: true, // the logo / card jolts when the accent lands
    y: 'auto', // card centre as a fraction of the frame; 'auto' = under the logo, mid-panel, or near the top over an image
    top: 0.05,
    bottom: 0.445,
  },
  fonts: ['Inter'],
  layout: 'split', // the editor splits the frame (paper + face card) while this is on screen
  duration: 2.5,
};

const SANS = 'Inter, -apple-system, "Helvetica Neue", sans-serif';
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
function drawIcon(ctx, ic, cx, cy, size) {
  if (!ic || !ic.path) return false;
  ctx.save(); ctx.translate(cx - size / 2, cy - size / 2); ctx.scale(size / 24, size / 24);
  const path = new Path2D(ic.path);
  if (ic.kind === 'stroke') { ctx.strokeStyle = ic.color || '#1A1A1A'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(path); }
  else { ctx.fillStyle = ic.color || '#1A1A1A'; ctx.fill(path); }
  ctx.restore(); return true;
}

export default function draw(ctx, fx) {
  const p = fx.props || {};
  const { width: W, height: H, u, t, ease, clamp } = fx;
  const top = H * (p.top == null ? 0.05 : +p.top), bot = H * (p.bottom == null ? 0.445 : +p.bottom), PH = bot - top;
  const img = (fx.images || [])[0];
  const logo = p.logo && p.logo.path ? p.logo : null;
  const at = p.accentAt == null ? 0.35 : +p.accentAt;

  // The accent lands: a quick punch (0.22 s) and, if jolt, a short damped shake of the whole thing.
  const hk = clamp((t - at) / 0.22);
  const shake = p.jolt !== false && t >= at && t < at + 0.35 ? Math.sin((t - at) * 70) * (1 - (t - at) / 0.35) * 9 * u : 0;

  // Optional panel image: full-bleed from the top of the frame to the panel's bottom edge. On at frame 0.
  if (img) {
    const ph = bot, s = Math.max(W / img.width, ph / img.height) * (1.04 - 0.04 * ease.outCubic(clamp(t / 1.2)));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, ph); ctx.clip();
    ctx.drawImage(img, (W - img.width * s) / 2 + shake, (ph - img.height * s) / 2, img.width * s, img.height * s);
    ctx.restore();
  }

  // Words, with *accent* markup.
  let on = false;
  const toks = String(p.text || '').split(/\s+/).filter(Boolean).map((w) => {
    const open = w.startsWith('*'), close = w.endsWith('*') && w.length > 1;
    if (open) on = true;
    const tok = { w: w.replace(/\*/g, ''), accent: on };
    if (close) on = false;
    return tok;
  });
  const size = (+p.size || 58) * u, lh = size * 1.16, padX = 36 * u, padY = 26 * u;
  ctx.font = `800 ${size}px ${SANS}`;
  try { ctx.letterSpacing = `${-0.015 * size}px`; } catch (e) { /* */ }
  const space = ctx.measureText(' ').width, maxW = W * 0.84 - padX * 2;
  const lines = [[]]; let lw = 0;
  for (const tk of toks) {
    tk.width = ctx.measureText(tk.w).width;
    const cur = lines[lines.length - 1];
    if (cur.length && lw + space + tk.width > maxW) { lines.push([tk]); lw = tk.width; } else { lw += (cur.length ? space : 0) + tk.width; cur.push(tk); }
  }
  const lineW = lines.map((l) => l.reduce((n, tk, i) => n + tk.width + (i ? space : 0), 0));
  const cw = Math.max(...lineW) + padX * 2, ch = lines.length * lh + padY * 2;

  // Logo above the card, already there at frame 0; it drifts up a touch and jolts on the accent.
  const ls = (+p.logoSize || 300) * u;
  let cy;
  if (p.y !== 'auto' && +p.y) cy = H * +p.y;
  else if (img) cy = top + ch / 2 + 40 * u;
  else if (logo) {
    const block = ls + 56 * u + ch; // logo, gap, card
    const y0 = top + (PH - block) / 2;
    cy = y0 + ls + 56 * u + ch / 2;
    const lk = ease.outCubic(clamp(t / 0.5));
    ctx.save();
    ctx.translate(W / 2 + shake, y0 + ls / 2 + (1 - lk) * 10 * u);
    const pop = hk > 0 && hk < 1 ? 1 + Math.sin(hk * Math.PI) * 0.06 : 1;
    ctx.scale(pop, pop);
    drawIcon(ctx, logo, 0, 0, ls);
    ctx.restore();
  } else cy = (top + bot) / 2;

  // Card: full size and opaque at frame 0, settling from 1.04 over the first 0.25 s.
  const settle = 1 + 0.04 * (1 - ease.outCubic(clamp(t / 0.25)));
  ctx.save();
  ctx.translate(W / 2 + shake * 0.6, cy); ctx.scale(settle, settle);
  ctx.shadowColor = 'rgba(0,0,0,0.16)'; ctx.shadowBlur = 30 * u; ctx.shadowOffsetY = 8 * u;
  ctx.fillStyle = '#FFFFFF'; rr(ctx, -cw / 2, -ch / 2, cw, ch, 20 * u); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  lines.forEach((line, li) => {
    let x = -lineW[li] / 2;
    const y = -ch / 2 + padY + lh * li + lh / 2;
    for (const tk of line) {
      if (!tk.accent) { ctx.fillStyle = '#111111'; ctx.fillText(tk.w, x, y); }
      else if (hk > 0) {
        // Punch: lands big (1.3×, growing from its left edge so it never covers the word before) and snaps to size.
        const s = 1 + 0.3 * (1 - ease.outBack(hk));
        ctx.save(); ctx.globalAlpha = clamp(hk * 3);
        ctx.translate(x, y); ctx.scale(s, s);
        ctx.fillStyle = p.accent || '#D8613F'; ctx.fillText(tk.w, 0, 0);
        ctx.restore();
      } else {
        // Before it lands: a faint underline holds its place, so the line reads as unfinished.
        ctx.fillStyle = 'rgba(17,17,17,0.12)'; rr(ctx, x, y + size * 0.32, tk.width, 7 * u, 3.5 * u); ctx.fill();
      }
      x += tk.width + space;
    }
  });
  ctx.restore();
  try { ctx.letterSpacing = '0px'; } catch (e) { /* */ }
}
