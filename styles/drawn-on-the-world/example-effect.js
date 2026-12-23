// A full-frame cutaway on paper: a field of tiny browser windows pops in from the centre, then rust
// spreads through them from one spot. A slab headline tightens into place over the top.
export const meta = {
  name: 'Field of Millions',
  category: 'B-roll',
  description: 'Full-frame paper cutaway: hundreds of tiny browser windows fill the frame, then rust spreads through them, under a big slab word. For scale, spread or "millions of them".',
  props: {
    title: 'MILLIONS',
    note: 'of sites affected',
    paper: '#EFE3CB',
    ink: '#2A1A12',
    rust: '#E2582B',
    amber: '#F0A030',
    spread: true, // false = no rust, just the field
    right: 0.85, // words and the field stay left of this (the app's buttons)
    bottom: 0.6, // and above this (the captions)
    titleFont: 'Alfa Slab One',
    noteFont: 'Kalam',
  },
  fonts: ['Alfa Slab One', 'Kalam'],
  duration: 4.5,
};

function setFont(ctx, weight, px, family, spacing = 0) {
  ctx.font = `${weight} ${Math.max(1, px)}px "${String(family).replace(/"/g, '')}", serif`;
  try { ctx.letterSpacing = `${spacing}px`; } catch (e) { /* older canvas */ }
}

export default function draw(ctx, fx) {
  const p = fx.props || {};
  const { width: W, height: H, u, ease, clamp, t } = fx;
  const ink = p.ink || '#2A1A12', rust = p.rust || '#E2582B';

  ctx.fillStyle = p.paper || '#EFE3CB';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(42,26,18,0.06)';
  for (let y = 0; y < H; y += 8 * u) for (let x = (y / (8 * u)) % 2 ? 4 * u : 0; x < W; x += 8 * u) ctx.fillRect(x, y, 2 * u, 2 * u);

  // The field: browser windows in a grid, popping in by distance from the centre.
  const left = W * 0.05, right = W * (+p.right || 0.85), cx = (left + right) / 2;
  const cols = 11, top = H * 0.29, bottom = H * (+p.bottom || 0.6);
  const cw = (right - left) / cols, ch = cw * 0.78;
  const pad = left;
  const rows = Math.floor((bottom - top) / ch);
  const src = [3, Math.floor(rows * 0.35)];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const d = Math.hypot(c - (cols - 1) / 2, r - (rows - 1) / 2) / Math.hypot(cols / 2, rows / 2);
      const k = ease.outBack(clamp((t - 0.15 - d * 0.7) / 0.18));
      if (k <= 0) continue;
      const x = pad + c * cw + cw / 2, y = top + r * ch + ch / 2;
      const w = cw * 0.8 * k, h = ch * 0.78 * k;
      const ds = Math.hypot(c - src[0], r - src[1]);
      const hit = p.spread !== false && t >= 1.8 + ds * 0.09;
      ctx.fillStyle = hit ? rust : ink;
      ctx.fillRect(x - w / 2, y - h / 2, w, h);
      ctx.fillStyle = hit ? '#F3E9D6' : p.amber || '#F0A030';
      for (let i = 0; i < 3; i++) ctx.fillRect(x - w / 2 + (5 + i * 7) * u * k, y - h / 2 + 4 * u * k, 4 * u * k, 4 * u * k);
      if (hit) {
        ctx.strokeStyle = '#F3E9D6';
        ctx.lineWidth = 3 * u;
        ctx.beginPath();
        ctx.moveTo(x - w * 0.15, y - h * 0.05);
        ctx.lineTo(x + w * 0.15, y + h * 0.3);
        ctx.moveTo(x + w * 0.15, y - h * 0.05);
        ctx.lineTo(x - w * 0.15, y + h * 0.3);
        ctx.stroke();
      }
    }
  }

  // Headline: wide letter-spacing that tightens in, then a handwritten note under it.
  const title = String(p.title ?? '');
  const tk = ease.outCubic(clamp((t - 0.25) / 0.6));
  if (tk > 0 && title) {
    setFont(ctx, 400, 100 * u, p.titleFont);
    const px = Math.min(200 * u, (((right - left) * 0.95) / Math.max(1, ctx.measureText(title).width)) * 100 * u);
    setFont(ctx, 400, px, p.titleFont, (1 - tk) * 40 * u);
    ctx.save();
    ctx.globalAlpha *= clamp(tk * 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineWidth = 10 * u;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = p.paper || '#EFE3CB';
    ctx.strokeText(title, cx, H * 0.19);
    ctx.fillStyle = ink;
    ctx.fillText(title, cx, H * 0.19);
    ctx.restore();
  }
  const note = String(p.note ?? '');
  const nk = clamp((t - 0.9) / 0.5);
  if (note && nk > 0) {
    setFont(ctx, 700, 54 * u, p.noteFont);
    const w = ctx.measureText(note).width;
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - w / 2 - 6 * u, 0, (w + 12 * u) * nk, H);
    ctx.clip();
    ctx.fillStyle = rust;
    ctx.textAlign = 'center';
    ctx.fillText(note, cx, H * 0.245);
    ctx.restore();
  }

  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, 'rgba(42,26,18,0)');
  v.addColorStop(1, 'rgba(42,26,18,0.3)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}
