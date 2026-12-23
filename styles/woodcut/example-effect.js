// A title carved into a torn paper slip pinned to one edge of the frame. The slip slides in, the
// words are cut stroke by stroke (coarse cuts first), a copper plate stamps the kicker, and the
// slip peels away. Woodcut moves on twos, so time steps at 12 drawings a second.
export const meta = {
  name: 'Carved Title',
  category: 'Title',
  description: 'A big title carved into a torn paper slip pinned to one edge, with a copper kicker plate. Use it to name the idea that is about to be explained.',
  props: {
    title: 'The Fix',
    kicker: 'Step one',
    side: 'left', // edge the slip is pinned to: left | right
    y: 0.2, // preferred vertical centre (0–1); moves clear of the face and captions if needed
    captionsY: 0.72,
    width: 0.82, // slip width (0–1 of the frame)
    paper: '#EFE6D2',
    paperDark: '#D9CBB0',
    ink: '#1A1612',
    plate: '#B4572A',
    titleFont: 'IM Fell English SC',
    kickerFont: 'IM Fell English',
  },
  presets: {
    'Right edge': { side: 'right' },
    'No kicker': { kicker: '' },
  },
  fonts: ['IM Fell English SC', 'IM Fell English'],
  duration: 3.5,
};

const STEP = 1 / 12;

function setFont(ctx, px, family) {
  ctx.font = `400 ${Math.max(1, px)}px "${String(family).replace(/"/g, '')}", Georgia, serif`;
}

// Centre and scale for a block of height h: above or below the face, clear of the caption band.
function place(fx, h, prefY, capY) {
  const { height: H, u, face } = fx;
  const m = 28 * u;
  const lo = H * 0.08, hi = H * (capY - 0.08);
  const bands = face ? [[lo, face.y - face.h * 0.65 - m], [face.y + face.h * 0.65 + m, hi]] : [[lo, hi]];
  const fits = bands.find((b) => b[1] - b[0] >= h && prefY * H >= b[0] && prefY * H <= b[1]);
  const b = fits || bands.reduce((x, y) => (y[1] - y[0] > x[1] - x[0] ? y : x));
  const s = fx.clamp((b[1] - b[0]) / h, 0.5, 1);
  return { cy: fx.clamp(prefY * H, b[0] + (h * s) / 2, b[1] - (h * s) / 2), s };
}

// A ragged edge to (x1, y1), jittered sideways by up to `amp`. Seeded, so it's the same every frame.
function tear(ctx, fx, x0, y0, x1, y1, amp, seed, step) {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const n = Math.max(2, Math.round(len / step));
  const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
  for (let i = 1; i <= n; i++) {
    const k = i / n;
    const j = i === n ? 0 : (fx.random(seed + i) - 0.5) * 2 * amp;
    ctx.lineTo(x0 + (x1 - x0) * k + nx * j, y0 + (y1 - y0) * k + ny * j);
  }
}

export default function draw(ctx, fx) {
  const p = fx.props || {};
  const { width: W, u, ease, clamp, duration } = fx;
  const t = Math.floor(fx.t / STEP) * STEP;
  const tin = clamp((t - 0.15) / 0.33);
  const tout = clamp((t - (duration - 0.3)) / 0.3);
  if (tin <= 0 || tout >= 1) return;

  const right = p.side === 'right';
  const dir = right ? 1 : -1;
  const ink = p.ink || '#1A1612';
  const paper = p.paper || '#EFE6D2';
  const title = String(p.title ?? '');
  const kicker = String(p.kicker ?? '').trim();

  // The title fills the slip.
  const sw = W * clamp(+p.width || 0.82, 0.4, 0.95);
  const pad = 52 * u;
  setFont(ctx, 100 * u, p.titleFont);
  const tw = Math.max(1, ctx.measureText(title).width);
  const tpx = Math.min(240 * u, ((sw - pad * 2) / tw) * 100 * u);
  const titleW = (tw * tpx) / (100 * u);
  const capH = tpx * 0.72;
  const kpx = 34 * u;
  const kh = kicker ? kpx * 1.7 : 0;
  const sh = pad + (kicker ? kh + 22 * u : 0) + capH + pad;
  const { cy, s } = place(fx, sh, p.y ?? 0.2, p.captionsY ?? 0.72);

  // Pinned edge at x = 0 in local units. Slide in from it; peel up and back off it at the end.
  const peel = ease.inCubic(tout);
  ctx.translate(right ? W : 0, cy);
  ctx.scale(s, s);
  ctx.translate(((1 - ease.outCubic(tin)) + peel) * (sw + 60 * u) * dir, 0);
  ctx.translate(0, -sh / 2);
  ctx.rotate(dir * 0.12 * peel);
  ctx.translate(0, sh / 2);

  const a = right ? -sw : -30 * u, b = right ? 30 * u : sw;
  const top = -sh / 2, bot = sh / 2;
  const slip = () => {
    ctx.beginPath();
    ctx.moveTo(a, top);
    tear(ctx, fx, a, top, b, top, 2.5 * u, 10, 22 * u);
    tear(ctx, fx, b, top, b, bot, (right ? 2.5 : 9) * u, 40, 14 * u);
    tear(ctx, fx, b, bot, a, bot, 2.5 * u, 70, 22 * u);
    tear(ctx, fx, a, bot, a, top, (right ? 9 : 2.5) * u, 100, 14 * u);
    ctx.closePath();
  };

  // Hard print shadow, fibrous torn edge, then the sheet with its laid and chain lines.
  ctx.save();
  ctx.translate(8 * u, 10 * u);
  slip();
  ctx.fillStyle = 'rgba(26,22,18,0.3)';
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(-dir * 5 * u, 0);
  slip();
  ctx.fillStyle = p.paperDark || '#D9CBB0';
  ctx.fill();
  ctx.restore();
  slip();
  ctx.fillStyle = paper;
  ctx.fill();
  ctx.save();
  slip();
  ctx.clip();
  ctx.fillStyle = ink;
  ctx.globalAlpha *= 0.05;
  for (let y = top; y < bot; y += 9 * u) ctx.fillRect(a, y, b - a, 1.2 * u);
  for (let x = a + 60 * u; x < b; x += 120 * u) ctx.fillRect(x, top, 1.5 * u, sh);
  ctx.restore();

  const cx = right ? -sw + pad : pad;
  let y = top + pad;

  // The copper plate stamps down: two drawings oversized, then it sits.
  if (kicker) {
    const ts = 0.5;
    if (t >= ts) {
      setFont(ctx, kpx, p.kickerFont);
      const kw = ctx.measureText(kicker).width + 34 * u;
      const k = t < ts + STEP * 2 ? 1.18 : 1;
      ctx.save();
      ctx.translate(cx + kw / 2, y + kh / 2);
      ctx.rotate(-0.02);
      ctx.scale(k, k);
      ctx.fillStyle = p.plate || '#B4572A';
      ctx.fillRect(-kw / 2, -kh / 2, kw, kh);
      ctx.fillStyle = paper;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(kicker, 0, kpx * 0.06);
      ctx.restore();
    }
    y += kh + 22 * u;
  }

  // The title is carved in bands, every third band first so the coarse cuts read before the fine.
  const order = [1, 4, 7, 0, 3, 6, 9, 2, 5, 8];
  const y0 = y - tpx * 0.08, band = (capH + tpx * 0.3) / order.length;
  ctx.save();
  ctx.beginPath();
  order.forEach((i, rank) => {
    const len = ease.outQuad(clamp((t - 0.45 - rank * 0.045) / 0.28)) * (titleW + 40 * u);
    if (len <= 0) return;
    const by = y0 + i * band, bh = band * 1.2, x0 = cx - 12 * u;
    ctx.moveTo(x0, by);
    ctx.lineTo(x0 + len, by + bh * 0.12);
    ctx.lineTo(x0 + len + bh * 0.7, by + bh * 0.55);
    ctx.lineTo(x0 + len, by + bh);
    ctx.lineTo(x0, by + bh);
    ctx.closePath();
  });
  ctx.clip();
  setFont(ctx, tpx, p.titleFont);
  ctx.fillStyle = ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, cx, y + capH);
  ctx.restore();
}
