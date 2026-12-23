// Split board · App wall + counter chip. A wall of app-store style tiles fills the panel while a
// black mono chip counts up ("3 → 15 → 30 AI note takers"): "there are so many of these".
export const meta = {
  name: 'App wall + counter',
  category: 'Split board',
  description: 'Wall of app tiles filling in while a black mono chip counts up. For "there are thousands of these", crowded markets, "everyone is building X". Put real screenshots in images, or it draws clean placeholder tiles from items.',
  props: {
    label: 'AI note takers',
    steps: [3, 15, 30],
    stepEvery: 1.1,
    items: ['Otter', 'Notely', 'Fathom', 'Granola', 'Fireflies', 'tl;dv', 'Notta', 'Krisp', 'Avoma', 'Tactiq', 'Jamie', 'Bluedot', 'Read', 'Supernormal', 'MeetGeek', 'Sembly', 'Rewatch', 'Equal Time'],
    colors: ['#2563EB', '#7C3AED', '#0EA5E9', '#111827', '#F97316', '#10B981', '#E11D48', '#6366F1', '#0F766E'],
    paper: true,
    top: 0.05,
    bottom: 0.445,
  },
  fonts: ['Inter', 'JetBrains Mono'],
  layout: 'split', // the editor splits the frame (paper + face card) while this is on screen
  duration: 4,
};

const SANS = 'Inter, -apple-system, "Helvetica Neue", sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }

function tile(ctx, x, y, w, h, u, name, color, img, rnd) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.10)'; ctx.shadowBlur = 14 * u; ctx.shadowOffsetY = 4 * u;
  ctx.fillStyle = '#fff'; rr(ctx, x, y, w, h, 14 * u); ctx.fill();
  ctx.restore();
  ctx.save(); rr(ctx, x, y, w, h, 14 * u); ctx.clip();
  const hh = h * 0.62;
  if (img) {
    const s = Math.max(w / img.width, hh / img.height);
    ctx.drawImage(img, x + (w - img.width * s) / 2, y + (hh - img.height * s) / 2, img.width * s, img.height * s);
  } else {
    const g = ctx.createLinearGradient(x, y, x + w, y + hh);
    g.addColorStop(0, color); g.addColorStop(1, shade(color, rnd > 0.5 ? 0.35 : -0.25));
    ctx.fillStyle = g; ctx.fillRect(x, y, w, hh);
    // A simple waveform or blob motif so the tiles don't all look the same.
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    if (rnd < 0.5) {
      const bars = 9, bw = w * 0.04;
      for (let i = 0; i < bars; i++) {
        const bh = hh * (0.15 + 0.45 * Math.abs(Math.sin(i * 1.7 + rnd * 9)));
        rr(ctx, x + w * 0.22 + i * bw * 1.7, y + hh / 2 - bh / 2, bw, bh, bw / 2); ctx.fill();
      }
    } else {
      ctx.font = `800 ${w * 0.17}px ${SANS}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(name, x + w * 0.08, y + hh * 0.5, w * 0.84);
    }
  }
  ctx.restore();
  // Icon + name row under the banner.
  const ic = h * 0.17, iy = y + hh + (h - hh - ic) / 2;
  ctx.fillStyle = color; rr(ctx, x + w * 0.06, iy, ic, ic, ic * 0.24); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `800 ${ic * 0.55}px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(name[0].toUpperCase(), x + w * 0.06 + ic / 2, iy + ic / 2 + u);
  ctx.textAlign = 'left'; ctx.fillStyle = '#111'; ctx.font = `600 ${h * 0.085}px ${SANS}`;
  ctx.fillText(name, x + w * 0.06 + ic + 10 * u, iy + ic * 0.32, w * 0.6);
  ctx.fillStyle = '#6B7280'; ctx.font = `500 ${h * 0.07}px ${SANS}`;
  ctx.fillText(`${(4.1 + rnd * 0.8).toFixed(1)} ★`, x + w * 0.06 + ic + 10 * u, iy + ic * 0.78);
}
function shade(hex, k) {
  const n = parseInt(String(hex).replace('#', ''), 16);
  const f = (c) => Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

export default function draw(ctx, fx) {
  const p = fx.props || {};
  const { width: W, height: H, u, t, ease, clamp, random } = fx;
  const top = H * (+p.top || 0.05), bot = H * (+p.bottom || 0.445), PH = bot - top;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, top, W, PH); ctx.clip();
  ctx.fillStyle = '#F3F3F0'; ctx.fillRect(0, top, W, PH);

  const steps = Array.isArray(p.steps) && p.steps.length ? p.steps.map(Number) : [3, 15, 30];
  const every = +p.stepEvery || 1.1;
  const si = Math.min(steps.length - 1, Math.floor(Math.max(0, t - 0.15) / every));
  const count = steps[si];
  const items = Array.isArray(p.items) && p.items.length ? p.items : ['App'];
  const colors = Array.isArray(p.colors) && p.colors.length ? p.colors : ['#2563EB'];
  const imgs = fx.images || [];

  // The wall zooms out a little each step, so more tiles come into view.
  const cols = [3, 4, 5][Math.min(2, si)];
  const zoomT = ease.outCubic(clamp((t - 0.15 - si * every) / 0.45));
  const prevCols = [3, 4, 5][Math.max(0, Math.min(2, si - 1))];
  const c = si === 0 ? cols : prevCols + (cols - prevCols) * zoomT;
  const gap = 16 * u;
  const tw = (W - gap * (c + 1)) / c, th = tw * 0.95;
  const rows = Math.ceil(PH / (th + gap)) + 1;
  const drift = t * 10 * u;
  let k = 0;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < Math.ceil(c) + 1; col++, k++) {
      const x = gap + col * (tw + gap) - (r % 2 ? tw * 0.25 : 0);
      const y = top + gap + r * (th + gap) - drift;
      const appear = ease.outCubic(clamp((t - random(k + 3) * 0.5) / 0.3));
      if (appear <= 0) continue;
      ctx.globalAlpha = appear;
      tile(ctx, x, y + (1 - appear) * 20 * u, tw, th, u * (tw / 260), items[k % items.length], colors[k % colors.length], imgs.length ? imgs[k % imgs.length] : null, random(k * 7 + 1));
    }
  }
  ctx.globalAlpha = 1;

  // Counter chip, top-left of the panel, in the same black mono as the captions.
  const pop = ease.outBack(clamp((t - si * every - 0.15) / 0.25));
  const txt = `${count} ${p.label || ''}`;
  ctx.font = `600 ${30 * u}px ${MONO}`;
  const w = ctx.measureText(txt).width + 36 * u, h = 56 * u;
  const cx = W * 0.07, cy = top + PH * 0.14;
  ctx.save();
  ctx.translate(cx + w / 2, cy + h / 2); const s = si === 0 ? clamp(pop) : 1 + 0.08 * (1 - clamp(pop)); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 16 * u;
  ctx.fillStyle = '#141414'; rr(ctx, -w / 2, -h / 2, w, h, 10 * u); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(txt, 0, 2 * u);
  ctx.restore();
  ctx.restore();
}
