// Screenprint · Tune-up ticket. A contractor's work order for a website: each job gets ticked
// in red, then the approval line is stamped.
export const meta = {
  name: 'Tune-up ticket',
  category: 'Screenprint',
  description: 'A printed work order: title, interval tag, up to four jobs ticked off in red one by one, and a rubber stamp at the end. For "here is what it does every time". images[0] = an optional spot picture.',
  props: { title: 'SITE TUNE-UP', tag: 'EVERY 2 WEEKS', rows: ['Search Console issues', 'Meta descriptions', 'Page headers', 'New keywords'], stamp: 'FIXED', step: 0.55, top: 0, bottom: 0.505 },
  fonts: ['Barlow Condensed', 'Barlow'],
  layout: 'split',
  duration: 5,
};

const PLUM = '#3A1840', RED = '#E2482F', CARD = '#FFF8EA', GREEN = '#1E4A35';

export default function draw(ctx, fx) {
  const p = fx.props, { width: W, height: H, u, t, ease, clamp } = fx;
  const rise = (1 - ease.outCubic(clamp(t / 0.5))) * 90 * u;
  const x = W * 0.075, y = H * 0.075 + rise, w = W * 0.835, h = H * 0.365, r = 10 * u;
  const box = (dx, dy) => { ctx.beginPath(); ctx.roundRect(x + dx, y + dy, w, h, r); };
  ctx.save(); ctx.globalAlpha = clamp(t / 0.15);
  ctx.fillStyle = GREEN; box(16 * u, 16 * u); ctx.fill();
  ctx.fillStyle = CARD; box(0, 0); ctx.fill(); ctx.strokeStyle = PLUM; ctx.lineWidth = 6 * u; ctx.stroke();
  // Head: title, tag, icon.
  const pad = 44 * u, L = x + pad, R = x + w - pad;
  ctx.fillStyle = PLUM; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  ctx.font = `800 ${112 * u}px "Barlow Condensed", sans-serif`; ctx.fillText(p.title, L, y + 124 * u);
  ctx.font = `800 ${42 * u}px "Barlow Condensed", sans-serif`;
  const tw = ctx.measureText(p.tag).width + 32 * u;
  ctx.fillStyle = PLUM; ctx.beginPath(); ctx.roundRect(L, y + 146 * u, tw, 58 * u, 4 * u); ctx.fill();
  ctx.fillStyle = CARD; ctx.fillText(p.tag, L + 16 * u, y + 190 * u);
  const img = fx.images[0], s = 196 * u;
  if (img) ctx.drawImage(img, R - s + 12 * u, y + 22 * u, s, s);
  // Perforated rule.
  const rule = y + 236 * u;
  ctx.strokeStyle = PLUM; ctx.lineWidth = 4 * u; ctx.setLineDash([14 * u, 12 * u]); ctx.beginPath(); ctx.moveTo(L, rule); ctx.lineTo(R, rule); ctx.stroke(); ctx.setLineDash([]);
  // Jobs.
  const rows = p.rows.slice(0, 4), rh = (y + h - rule - 24 * u) / rows.length;
  rows.forEach((row, i) => {
    const cy = rule + 14 * u + rh * (i + 0.5), b = 54 * u;
    ctx.strokeStyle = PLUM; ctx.lineWidth = 5 * u; ctx.strokeRect(L, cy - b / 2, b, b);
    ctx.fillStyle = PLUM; ctx.textBaseline = 'middle'; ctx.font = `600 ${54 * u}px "Barlow", sans-serif`; ctx.fillText(row, L + b + 30 * u, cy + 3 * u);
    const k = ease.outCubic(clamp((t - 0.5 - i * +p.step) / 0.3));
    if (k > 0) {
      const a = [L + 6 * u, cy - 2 * u], c = [L + 25 * u, cy + 22 * u], d = [L + 74 * u, cy - 40 * u];
      ctx.strokeStyle = RED; ctx.lineWidth = 13 * u; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(...a);
      const k1 = clamp(k / 0.35), k2 = clamp((k - 0.35) / 0.65);
      ctx.lineTo(a[0] + (c[0] - a[0]) * k1, a[1] + (c[1] - a[1]) * k1);
      if (k2 > 0) ctx.lineTo(c[0] + (d[0] - c[0]) * k2, c[1] + (d[1] - c[1]) * k2);
      ctx.stroke(); ctx.lineCap = 'butt';
    }
  });
  // Rubber stamp: eases down into place, with worn ink.
  const st = ease.outCubic(clamp((t - 0.7 - rows.length * +p.step) / 0.35));
  if (p.stamp && st > 0) {
    ctx.font = `800 ${92 * u}px "Barlow Condensed", sans-serif`;
    const sw = Math.ceil(ctx.measureText(p.stamp).width + 56 * u), sh = Math.ceil(120 * u), m = Math.ceil(8 * u);
    const c = fx.canvas('stamp', sw + 2 * m, sh + 2 * m), g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height); g.strokeStyle = g.fillStyle = RED; g.lineWidth = 9 * u; g.beginPath(); g.roundRect(m, m, sw, sh, 10 * u); g.stroke();
    g.font = ctx.font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.stamp, m + sw / 2, m + sh / 2 + 5 * u);
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 260; i++) { g.globalAlpha = 0.7; g.fillRect(fx.random(i) * c.width, fx.random(i + 0.5) * c.height, (1 + 4 * fx.random(i + 0.2)) * u, (1 + 2 * fx.random(i + 0.8)) * u); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.globalAlpha = st; ctx.globalCompositeOperation = 'multiply';
    ctx.translate(R - sw / 2 + 6 * u, y + h - 118 * u); ctx.rotate(-0.14); ctx.scale(1.12 - 0.12 * st, 1.12 - 0.12 * st); ctx.drawImage(c, -c.width / 2, -c.height / 2); ctx.restore();
  }
  ctx.restore();
}
