// Split board · Use-case chip wall, full page. A drifting wall of emoji + text chips covers the whole
// frame: the front ones sharp, the rest small
// and blurred behind them, with a slow push-in. "There are thousands of these waiting."
export const meta = {
  name: 'Chip wall',
  category: 'Split board',
  description: 'Full-page wall of emoji + text chips with depth: up to 10 big, readable ones up front, many blurred behind, slow drift and push-in, fades back to the face at the end. For lists of use cases, ideas, customers, "thousands of businesses waiting". Each item is "emoji text".',
  props: {
    items: ['🏋️ Live count of how busy a gym is', '🎾 Instant replays on a tennis court', '🧊 Walk-in freezer temperature alerts', '🍺 Keg level tracker for bars',
      '🚨 Shop mic that hears a smoke alarm after close', '👵 Fall alerts for elderly parents', '🅿️ Open spots in a small parking lot', '🐝 Beehive weight and health tracker',
      '🏭 Conveyor jam detector', '📦 Package arrival and porch theft alerts', '🐔 Chicken coop egg counter', '🔥 Stove left-on alert',
      '🚲 Bike rack availability', '🏊 Pool drowning alert for lifeguards', '🧺 Supply closet restock alerts', '🥊 Punch speed tracker for boxing gyms',
      '🚪 Garage door left-open alert', '🍽️ Table turnover tracker', '⚾ Swing analysis for batting cages', '🐈 Litter box usage tracker'],
    front: 10, // how many sharp chips up front (two staggered columns)
    paper: true,
    top: 0, // full page by default; set 0.05 / 0.445 to keep it in the top panel
    bottom: 1,
    captionY: 0.46, // full page only: the caption line (fraction of the frame), kept clear
    captionGap: 140,
    fadeOut: 0.35, // seconds to fade back to the video at the end
  },
  fonts: ['Inter'],
  duration: 4,
};

const SANS = 'Inter, -apple-system, "Helvetica Neue", sans-serif';
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
function split(s) {
  const m = /^(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*️?)\s*(.*)$/u.exec(String(s));
  return m ? [m[1], m[2]] : ['', String(s)];
}
function wrap(ctx, s, max, maxLines) {
  const words = s.split(/\s+/); const out = []; let line = '';
  for (const w of words) { const n = line ? line + ' ' + w : w; if (ctx.measureText(n).width > max && line) { out.push(line); line = w; } else line = n; }
  if (line) out.push(line);
  const L = maxLines || 2, last = L - 1;
  if (out.length > L) { out[last] = out.slice(last).join(' '); out.length = L; while (ctx.measureText(out[last] + '…').width > max) out[last] = out[last].slice(0, -1); out[last] += '…'; }
  return out;
}
// size = text px. Front chips use 34u text (Ben's read at phone size); back chips are small.
function chip(ctx, x, y, w, h, u, item, size, maxLines) {
  const [emo, txt] = split(item);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.10)'; ctx.shadowBlur = 18 * u; ctx.shadowOffsetY = 5 * u;
  ctx.fillStyle = '#fff'; rr(ctx, x, y, w, h, 22 * u); ctx.fill();
  ctx.restore();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const fs = size || h * 0.2, es = fs * 1.75;
  let tx = x + fs * 0.75;
  if (emo) { ctx.font = `${es}px "Apple Color Emoji", sans-serif`; ctx.fillText(emo, tx, y + h / 2 + fs * 0.05); tx += es + fs * 0.6; }
  ctx.fillStyle = '#141414'; ctx.font = `600 ${fs}px ${SANS}`;
  try { ctx.letterSpacing = `${-0.01 * fs}px`; } catch (e) { /* */ }
  const lines = wrap(ctx, txt, x + w - fs * 0.6 - tx, maxLines || 2);
  const lh = fs * 1.18;
  lines.forEach((l, i) => ctx.fillText(l, tx, y + h / 2 + (i - (lines.length - 1) / 2) * lh));
  try { ctx.letterSpacing = '0px'; } catch (e) { /* */ }
}

export default function draw(ctx, fx) {
  const p = fx.props || {};
  const { width: W, height: H, u, t, ease, clamp, random } = fx;
  const top = H * (p.top == null ? 0 : +p.top), bot = H * (p.bottom == null ? 1 : +p.bottom), PH = bot - top;
  const fo = +p.fadeOut || 0, out = fo ? clamp((fx.duration - t) / fo) : 1;
  if (out <= 0) return;
  const items = Array.isArray(p.items) && p.items.length ? p.items : ['✨ Idea'];
  ctx.save(); ctx.globalAlpha = out; ctx.beginPath(); ctx.rect(0, top, W, PH); ctx.clip();
  if (p.paper !== false) {
    ctx.fillStyle = '#F3F3F0'; ctx.fillRect(0, top, W, PH);
    ctx.strokeStyle = 'rgba(20,20,20,0.07)'; ctx.lineWidth = Math.max(1, u); ctx.beginPath();
    for (let gx = 0; gx < W; gx += 30 * u) { ctx.moveTo(gx, top); ctx.lineTo(gx, bot); }
    for (let gy = Math.ceil(top / (30 * u)) * 30 * u; gy < bot; gy += 30 * u) { ctx.moveTo(0, gy); ctx.lineTo(W, gy); }
    ctx.stroke();
  }
  // Slow push-in on the whole wall.
  const zoom = 1 + 0.04 * ease.inOutQuad(clamp(t / Math.max(1, fx.duration)));
  ctx.translate(W / 2, top + PH / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -(top + PH / 2));

  // Back layer: small blurred chips, drifting left.
  const bw = 330 * u, bh = 104 * u, drift = t * 16 * u;
  // Drawn sharp onto a scratch canvas, then blurred once: a blur filter on every chip (hundreds on a
  // full page) is slow enough to lose the canvas.
  const scratch = typeof fx.canvas === 'function' ? fx.canvas('back', W, H) : null;
  const bctx = scratch ? scratch.getContext('2d') : ctx;
  if (scratch) bctx.clearRect(0, 0, W, H); else { ctx.save(); ctx.globalAlpha = 0.45 * out; }
  let k = 0;
  for (let y = top - bh; y < bot + bh; y += bh + 22 * u) {
    const row = Math.round((y - top) / (bh + 22 * u));
    for (let x = -bw + ((row * 97 * u) % bw) - drift; x < W + bw; x += bw + 22 * u, k++) {
      chip(bctx, x, y, bw, bh, u * 0.8, items[(k * 7 + 3) % items.length], 23 * u, 2);
    }
  }
  if (scratch) { ctx.save(); ctx.filter = `blur(${2.5 * u}px)`; ctx.globalAlpha = 0.55 * out; ctx.drawImage(scratch, 0, 0); }
  ctx.restore();

  // Soft white wash so the front chips separate from the back.
  const cx = W / 2, cy = top + PH / 2;
  const g = ctx.createRadialGradient(cx, cy, PH * 0.1, cx, cy, PH * 0.75);
  g.addColorStop(0, 'rgba(243,243,240,0.8)'); g.addColorStop(1, 'rgba(243,243,240,0.15)');
  ctx.fillStyle = g; ctx.fillRect(0, top, W, PH);

  // Front: two columns of sharp chips, popping in from the centre out.
  const n = Math.min(items.length, +p.front || 12);
  // Sized like Ben's: ~34px text on a 1080 frame, chips ~40% wide, up to 3 lines, rows staggered.
  const rows = Math.ceil(n / 2), fw = W * 0.405, gx = 40 * u, gy = 22 * u;
  const fh = Math.min(158 * u, (PH * 0.86 - (rows - 1) * gy) / rows), fs = Math.min(34 * u, fh * 0.23);
  // Full page: leave a gap at the caption line so the caption pill sits between rows, not on a chip.
  const full = PH > H * 0.8, half = Math.ceil(rows / 2);
  const capY = H * (+p.captionY || 0.46), gap = (+p.captionGap || 140) * u, lift = t * 6 * u;
  const totalH = rows * fh + (rows - 1) * gy;
  const y0 = top + (PH - totalH) / 2 - lift;
  const rowY = (r) => !full ? y0 + r * (fh + gy)
    : r < half ? capY - gap / 2 - (half - r) * fh - (half - r - 1) * gy - lift
    : capY + gap / 2 + (r - half) * (fh + gy) - lift;
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / 2), c = i % 2;
    const d = Math.abs(r - (rows - 1) / 2) / Math.max(1, rows / 2);
    const kk = ease.outBack(clamp((t - 0.1 - d * 0.45 - c * 0.06 - random(i + 11) * 0.12) / 0.35));
    if (kk <= 0) continue;
    const stag = (r % 2 ? 1 : -1) * 12 * u; // odd rows spread out, even rows tuck in (as in the reference)
    const x = W / 2 + (c ? gx / 2 + stag : -gx / 2 - fw - stag), y = rowY(r);
    ctx.save(); ctx.globalAlpha = clamp(kk * 2) * out;
    ctx.translate(x + fw / 2, y + fh / 2); ctx.scale(0.85 + 0.15 * kk, 0.85 + 0.15 * kk); ctx.translate(-fw / 2, -fh / 2);
    chip(ctx, 0, 0, fw, fh, u, items[i], fs, 3);
    ctx.restore();
  }
  ctx.restore();
}
