// Split board · Revenue card. A dashboard-style metric card: the number counts up, the line chart
// draws in beside a dotted "previous period" line, and the % change lands last.
export const meta = {
  name: 'Revenue card',
  category: 'Split board',
  description: 'Clean dashboard card for a money or growth number: count-up, line chart drawing in, green % change. For "I went from X to Y", MRR, revenue, followers, leads.',
  props: {
    brand: 'Stripe', // name in the header row ('' hides the row)
    brandColor: '#635BFF',
    brandLetter: 'S',
    label: 'MRR',
    previous: 31599.98, // the "previous period" number, also where the count starts
    value: 45026.7,
    prefix: '$',
    suffix: '',
    decimals: 2,
    previousLabel: 'previous period',
    startLabel: 'Jul 8',
    endLabel: 'Oct 8',
    lineColor: '#7A5AF8',
    showAxis: true, // false hides the $K scale (for multiples like 1× → 3×)
    textScale: 1, // 1.8 = phone-size text for a short number ("3×")
    showPct: true, // false hides the % change
    seed: 7,
    paper: true, // paint graph paper behind the panel
    top: 0.05, // panel band, as fractions of the frame height
    bottom: 0.445,
  },
  fonts: ['Inter'],
  layout: 'split', // the editor splits the frame (paper + face card) while this is on screen
  duration: 4.5,
};

const SANS = 'Inter, -apple-system, "Helvetica Neue", sans-serif';
function font(ctx, w, px) { ctx.font = `${w} ${Math.max(1, px)}px ${SANS}`; }
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
function paper(ctx, x, y, w, h, u) {
  ctx.fillStyle = '#F3F3F0'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(20,20,20,0.07)'; ctx.lineWidth = Math.max(1, u);
  const s = 30 * u; ctx.beginPath();
  for (let gx = x + ((-x) % s + s) % s; gx < x + w; gx += s) { ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); }
  for (let gy = Math.ceil(y / s) * s; gy < y + h; gy += s) { ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); }
  ctx.stroke();
}
function money(v, d, pre, suf) {
  return pre + Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) + suf;
}

export default function draw(ctx, fx) {
  const p = fx.props || {};
  const { width: W, height: H, u, t, ease, clamp, lerp, random } = fx;
  const top = H * (+p.top || 0.05), bot = H * (+p.bottom || 0.445);
  if (p.paper !== false) paper(ctx, 0, top, W, bot - top, u);

  const enter = ease.outCubic(clamp(t / 0.35));
  const grow = ease.outCubic(clamp((t - 0.25) / 1.5));
  ctx.globalAlpha = enter;

  // Header: brand mark + name.
  let y = top + (bot - top) * 0.1;
  const cardW = W * 0.8, cardX = (W - cardW) / 2;
  if (p.brand) {
    const m = 40 * u;
    font(ctx, 700, 36 * u);
    const tw = ctx.measureText(p.brand).width;
    const bx = W / 2 - (m + 14 * u + tw) / 2;
    ctx.fillStyle = p.brandColor || '#635BFF';
    rr(ctx, bx, y, m, m, 9 * u); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    font(ctx, 800, 26 * u); ctx.fillText(p.brandLetter || p.brand[0], bx + m / 2, y + m / 2 + u);
    ctx.fillStyle = '#1A1A1A'; ctx.textAlign = 'left'; font(ctx, 700, 36 * u);
    ctx.fillText(p.brand, bx + m + 14 * u, y + m / 2 + u);
    y += m + 26 * u;
  }

  // Card.
  const cardH = bot - y - (bot - top) * 0.07;
  const cy = y + (1 - enter) * 24 * u;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.08)'; ctx.shadowBlur = 30 * u; ctx.shadowOffsetY = 8 * u;
  ctx.fillStyle = '#fff'; rr(ctx, cardX, cy, cardW, cardH, 18 * u); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.06)'; ctx.lineWidth = u; rr(ctx, cardX, cy, cardW, cardH, 18 * u); ctx.stroke();

  const pad = 44 * u, k = +p.textScale || 1;
  const prev = +p.previous || 0, val = +p.value || 0, d = p.decimals ?? 2;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#6B7280'; font(ctx, 600, 20 * u * k); ctx.fillText(p.label || '', cardX + pad, cy + pad + 14 * u * k);
  const shown = lerp(prev, val, grow);
  ctx.fillStyle = '#111'; font(ctx, k > 1 ? 800 : 600, 64 * u * k);
  const numStr = money(shown, d, p.prefix ?? '$', p.suffix ?? '');
  ctx.fillText(numStr, cardX + pad, cy + pad + 84 * u * k);
  const nw = ctx.measureText(money(val, d, p.prefix ?? '$', p.suffix ?? '')).width;
  const dk = ease.outBack(clamp((t - 1.7) / 0.35));
  if (prev > 0 && dk > 0 && p.showPct !== false) {
    const pct = ((val - prev) / prev) * 100;
    ctx.save(); ctx.globalAlpha *= clamp(dk);
    ctx.fillStyle = pct >= 0 ? '#16A34A' : '#DC2626'; font(ctx, 700, 26 * u);
    ctx.fillText(`${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`, cardX + pad + nw + 16 * u, cy + pad + 82 * u - (1 - dk) * 8 * u);
    ctx.restore();
  }
  ctx.fillStyle = '#9CA3AF'; font(ctx, 500, 20 * u * k);
  ctx.fillText(`${money(prev, d, p.prefix ?? '$', p.suffix ?? '')} ${p.previousLabel || ''}`, cardX + pad, cy + pad + 116 * u * k);

  // Chart.
  const chX = cardX + pad, chY = cy + pad + 150 * u * (k > 1 ? 1.2 : 1), chW = cardW - pad * 2 - (p.showAxis === false ? 0 : 70 * u), chH = cy + cardH - pad - 30 * u * k - chY;
  if (chH < 40 * u) return;
  const lo = prev * 0.62, hi = val * 1.03;
  const Y = (v) => chY + chH - ((v - lo) / (hi - lo)) * chH;
  ctx.fillStyle = '#9CA3AF'; font(ctx, 500, 16 * u); ctx.textAlign = 'left';
  for (let i = 0; i <= 5 && p.showAxis !== false; i++) {
    const v = lo + ((hi - lo) * i) / 5;
    ctx.fillText(`${p.prefix ?? '$'}${Math.round(v / 1000)}K`, chX + chW + 16 * u, Y(v) + 5 * u);
  }
  ctx.fillStyle = '#9CA3AF'; font(ctx, 500, 16 * u * k);
  ctx.fillText(p.startLabel || '', chX, chY + chH + 28 * u * k);
  ctx.textAlign = 'right'; ctx.fillText(p.endLabel || '', chX + chW, chY + chH + 28 * u * k);

  const N = 24, seed = +p.seed || 7;
  const series = (from, to, s, wob) => Array.from({ length: N }, (_, i) => {
    const k = i / (N - 1);
    const base = from + (to - from) * (k * k * 0.35 + k * 0.65);
    return i === N - 1 ? to : base + (random(s + i) - 0.5) * (to - from) * wob;
  });
  const prevLine = series(prev * 0.68, prev * 0.98, seed * 101, 0.12);
  const curLine = series(prev * 0.72, val, seed * 211, 0.05);
  ctx.setLineDash([3 * u, 5 * u]); ctx.strokeStyle = '#C4C7CF'; ctx.lineWidth = 2.5 * u;
  ctx.beginPath(); prevLine.forEach((v, i) => { const x = chX + (chW * i) / (N - 1); i ? ctx.lineTo(x, Y(v)) : ctx.moveTo(x, Y(v)); }); ctx.stroke();
  ctx.setLineDash([]);
  const upto = grow * (N - 1);
  ctx.strokeStyle = p.lineColor || '#7A5AF8'; ctx.lineWidth = 4 * u; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  let ex = chX, ey = Y(curLine[0]);
  for (let i = 0; i <= Math.floor(upto); i++) { ex = chX + (chW * i) / (N - 1); ey = Y(curLine[i]); i ? ctx.lineTo(ex, ey) : ctx.moveTo(ex, ey); }
  const f = upto - Math.floor(upto);
  if (f > 0 && Math.floor(upto) < N - 1) {
    const i = Math.floor(upto);
    ex = chX + (chW * (i + f)) / (N - 1); ey = lerp(Y(curLine[i]), Y(curLine[i + 1]), f); ctx.lineTo(ex, ey);
  }
  ctx.stroke();
  ctx.fillStyle = p.lineColor || '#7A5AF8'; ctx.beginPath(); ctx.arc(ex, ey, 7 * u, 0, Math.PI * 2); ctx.fill();
}
