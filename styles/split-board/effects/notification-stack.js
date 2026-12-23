// Split board · Notification toasts. Phone-style notifications slide up over a photo (or graph
// paper), each new one pushing the last one up: "here's what it would actually send you".
export const meta = {
  name: 'Notification stack',
  category: 'Split board',
  description: 'Phone-style notifications slide up one by one over a product photo (images[0]) or graph paper. For "it texts you when…", alerts, leads coming in, sales, DMs, reminders, steps finishing. Each item\'s icon is the real app\'s logo from `npm run icon -- <brand>` (drawn bare, never in a tile), or an emoji only when there is no real app.',
  props: {
    items: [
      { app: 'FREEZERWATCH', icon: '🧊', title: 'Walk-in freezer: 41°F and rising', body: 'Was 34°F at 9:00 PM. Check the door seal.' },
      { app: 'TAPLINE', icon: '🍺', title: 'Keg #3: 10% left — reorder?', body: 'Hazy IPA · about 12 pints to go' },
    ],
    every: 1.0,
    max: 3,
    paper: true,
    top: 0.05,
    bottom: 0.445,
  },
  fonts: ['Inter'],
  layout: 'split', // the editor splits the frame (paper + face card) while this is on screen
  duration: 4,
};

const SANS = 'Inter, -apple-system, "Helvetica Neue", sans-serif';
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
function paper(ctx, x, y, w, h, u) {
  ctx.fillStyle = '#F3F3F0'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(20,20,20,0.07)'; ctx.lineWidth = Math.max(1, u);
  const s = 30 * u; ctx.beginPath();
  for (let gx = 0; gx < x + w; gx += s) { ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); }
  for (let gy = Math.ceil(y / s) * s; gy < y + h; gy += s) { ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); }
  ctx.stroke();
}
function drawIcon(ctx, ic, cx, cy, size) {
  if (!ic || !ic.path) return false;
  ctx.save(); ctx.translate(cx - size / 2, cy - size / 2); ctx.scale(size / 24, size / 24);
  const path = new Path2D(ic.path);
  if (ic.kind === 'stroke') { ctx.strokeStyle = ic.color || '#1A1A1A'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(path); }
  else { ctx.fillStyle = ic.color || '#1A1A1A'; ctx.fill(path); }
  ctx.restore(); return true;
}
function fit(ctx, s, max) {
  if (ctx.measureText(s).width <= max) return s;
  while (s.length > 1 && ctx.measureText(s + '…').width > max) s = s.slice(0, -1);
  return s + '…';
}

export default function draw(ctx, fx) {
  const p = fx.props || {};
  const { width: W, height: H, u, t, ease, clamp } = fx;
  const top = H * (+p.top || 0.05), bot = H * (+p.bottom || 0.445), PH = bot - top;
  ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, PH); ctx.clip();
  const img = (fx.images || [])[0];
  if (img) {
    const s = Math.max(W / img.width, PH / img.height) * (1 + 0.03 * t / Math.max(1, fx.duration));
    ctx.drawImage(img, (W - img.width * s) / 2, top + (PH - img.height * s) / 2, img.width * s, img.height * s);
  } else if (p.paper !== false) paper(ctx, 0, top, W, PH, u);

  const items = Array.isArray(p.items) ? p.items : [];
  const every = +p.every || 1.0, max = +p.max || 3;
  const nw = W * 0.88, nh = 172 * u, gap = 18 * u, x = (W - nw) / 2;
  // Over a photo the stack sits low (like a phone's lock screen); on paper it's centred in the panel.
  const nVis = Math.min(items.length, max);
  const baseY = img ? bot - PH * 0.1 - nh : top + PH / 2 + (nVis * (nh + gap) - gap) / 2 - nh;
  const arrived = items.map((_, i) => ease.outBack(clamp((t - 0.15 - i * every) / 0.42)));
  for (let i = 0; i < items.length; i++) {
    const k = arrived[i];
    if (k <= 0) continue;
    // How far later notifications have pushed this one up.
    let push = 0;
    for (let j = i + 1; j < items.length; j++) push += clamp(arrived[j]) * (nh + gap);
    const depth = push / (nh + gap);
    if (depth >= max) continue;
    const y = baseY - push + (1 - k) * 60 * u;
    const it = items[i] || {};
    ctx.save();
    ctx.globalAlpha = clamp(k * 2) * (1 - clamp(depth - (max - 1)));
    ctx.shadowColor = 'rgba(0,0,0,0.16)'; ctx.shadowBlur = 28 * u; ctx.shadowOffsetY = 8 * u;
    ctx.fillStyle = 'rgba(255,255,255,0.97)'; rr(ctx, x, y, nw, nh, 26 * u); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.globalAlpha = clamp(k * 2) * (1 - clamp(depth - (max - 1)));
    // The app's real logo, bare (no tile: a glyph in a box reads as AI). Emoji only when there's no app.
    const ic = 76 * u, ix = x + 28 * u, iy = y + (nh - ic) / 2;
    if (!drawIcon(ctx, it.icon, ix + ic / 2, iy + ic / 2, ic * 0.86)) {
      ctx.font = `${58 * u}px "Apple Color Emoji", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(typeof it.icon === 'string' ? it.icon : '🔔', ix + ic / 2, iy + ic / 2 + 3 * u);
    }
    const tx = ix + ic + 24 * u, tw = nw - (tx - x) - 30 * u;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#8A8A8E'; ctx.font = `600 ${24 * u}px ${SANS}`; try { ctx.letterSpacing = `${0.8 * u}px`; } catch (e) { /* */ }
    ctx.fillText(String(it.app || '').toUpperCase(), tx, y + 46 * u);
    try { ctx.letterSpacing = '0px'; } catch (e) { /* */ }
    ctx.textAlign = 'right'; ctx.font = `500 ${24 * u}px ${SANS}`; ctx.fillText(it.time || 'now', x + nw - 28 * u, y + 46 * u);
    ctx.textAlign = 'left'; ctx.fillStyle = '#111'; ctx.font = `700 ${36 * u}px ${SANS}`;
    ctx.fillText(fit(ctx, String(it.title || ''), tw), tx, y + 94 * u);
    ctx.fillStyle = '#4B4B50'; ctx.font = `500 ${30 * u}px ${SANS}`;
    ctx.fillText(fit(ctx, String(it.body || ''), tw), tx, y + 138 * u);
    ctx.restore();
  }
  ctx.restore();
}
