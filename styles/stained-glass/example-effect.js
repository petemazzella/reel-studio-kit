// A strip of cobalt and ruby glass assembles pane by pane along its lead, lights up from behind and
// is sealed with a gold weld spark. The title is set in the dark inscription band under the glass,
// the way memorial windows carry their words. At the end the light goes out and the glass lifts away.
export const meta = {
  name: 'Leaded Title',
  category: 'Title',
  description: 'A band of stained glass assembles, lights from behind and seals with a gold spark, with a carved-caps title in the inscription band below. Use it to name an idea or open a section.',
  props: {
    title: 'The Window',
    kicker: 'Chapter one',
    y: 0.2, // preferred vertical centre (0–1); moves clear of the face and captions if needed
    captionsY: 0.72,
    width: 0.86,
    columns: 7,
    seed: 3, // changes the cut of the glass
    lead: '#15110E',
    cobalt: '#1F3E9A',
    ruby: '#9E1B2C',
    gold: '#E8B64C',
    text: '#F3E6C4',
    titleFont: 'Cinzel',
    kickerFont: 'IM Fell English',
  },
  presets: {
    'Cobalt only': { ruby: '#1F3E9A' },
    'No kicker': { kicker: '' },
  },
  fonts: ['Cinzel', 'IM Fell English'],
  duration: 3.8,
};

function setFont(ctx, weight, px, family, spacing = 0) {
  ctx.font = `${weight} ${Math.max(1, px)}px "${String(family).replace(/"/g, '')}", Georgia, serif`;
  try { ctx.letterSpacing = `${spacing}px`; } catch (e) { /* older canvas */ }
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

function mix(hex, to, k) {
  const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
  const c = (sh) => Math.round(((a >> sh) & 255) * (1 - k) + ((b >> sh) & 255) * k);
  return `rgb(${c(16)},${c(8)},${c(0)})`;
}

export default function draw(ctx, fx) {
  const p = fx.props || {};
  const { width: W, u, ease, clamp, duration, t } = fx;
  const lead = p.lead || '#15110E';
  const gold = p.gold || '#E8B64C';
  const n = Math.round(clamp(+p.columns || 7, 3, 12));
  const seed = (+p.seed || 0) * 100;
  const title = String(p.title ?? '').toUpperCase();
  const kicker = String(p.kicker ?? '').trim();

  // Layout: glass on top, inscription band below.
  const bw = W * clamp(+p.width || 0.86, 0.5, 0.95);
  const gh = bw * 0.3;
  const pad = 40 * u;
  setFont(ctx, 700, 100 * u, p.titleFont, 4 * u);
  const tw = Math.max(1, ctx.measureText(title).width);
  const tpx = Math.min(150 * u, ((bw - pad * 2) / tw) * 100 * u);
  const kpx = 34 * u;
  const ih = pad * 0.8 + (kicker ? kpx * 1.4 : 0) + tpx * 0.75 + pad;
  const bh = gh + ih;
  const { cy, s } = place(fx, bh, p.y ?? 0.2, p.captionsY ?? 0.72);

  // Panes: slanted column cuts and one wavy cross cut. Each pane gets its colour from the seed.
  const cutX = (i, y) => {
    if (i === 0 || i === n) return (i / n) * bw;
    const jt = (fx.random(seed + i) - 0.5) * 0.5, jb = (fx.random(seed + 50 + i) - 0.5) * 0.5;
    return ((i + jt + (jb - jt) * (y / gh)) / n) * bw;
  };
  const crossY = (i) => gh * (0.42 + (fx.random(seed + 80 + i) - 0.5) * 0.22);
  const panes = [];
  for (let c = 0; c < n; c++) {
    const yl = crossY(c), yr = crossY(c + 1);
    const pts = [
      [[cutX(c, 0), 0], [cutX(c + 1, 0), 0], [cutX(c + 1, yr), yr], [cutX(c, yl), yl]],
      [[cutX(c, yl), yl], [cutX(c + 1, yr), yr], [cutX(c + 1, gh), gh], [cutX(c, gh), gh]],
    ];
    pts.forEach((poly, row) => {
      const r = fx.random(seed + 200 + c * 2 + row);
      const color = c === 1 && row === 0 ? gold : r < 0.55 ? p.cobalt || '#1F3E9A' : p.ruby || '#9E1B2C';
      const mx = poly.reduce((a, q) => a + q[0], 0) / 4, my = poly.reduce((a, q) => a + q[1], 0) / 4;
      panes.push({ poly, color, mx, my, rank: Math.abs(c - (n - 1) / 2) * 2 + row });
    });
  }
  panes.sort((a, b) => a.rank - b.rank);

  // Timing: panes set centre-out, light comes on, spark, title. Exit is quicker than the entrance.
  const set0 = 0.15, gap = 0.04;
  const lightOn = set0 + panes.length * gap + 0.12;
  const out = duration - 0.35;
  const light = clamp((t - lightOn) / 0.35) * (1 - clamp((t - out) / 0.12));
  const lift = ease.inCubic(clamp((t - out - 0.08) / 0.27));
  if (t < set0 || lift >= 1) return;

  ctx.translate(W / 2, cy);
  ctx.scale(s, s);
  ctx.translate(-bw / 2, -bh / 2 - lift * (bh + cy / s));

  const path = (poly) => {
    ctx.beginPath();
    poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  };

  // The frame (outer lead and the inscription band) opens from the centre as the first panes set.
  const fw = (bw + 20 * u) * ease.outCubic(clamp((t - set0) / 0.3));
  ctx.fillStyle = lead;
  ctx.fillRect(bw / 2 - fw / 2, -10 * u, fw, bh + 20 * u);

  panes.forEach((q, i) => {
    const k = clamp((t - set0 - i * gap) / 0.22);
    if (k <= 0) return;
    const sc = 0.55 + 0.45 * ease.outBack(k);
    ctx.save();
    ctx.translate(q.mx, q.my);
    ctx.scale(sc, sc);
    ctx.translate(-q.mx, -q.my);
    path(q.poly);
    // Unlit glass is dark and milky; lit glass glows from its centre.
    ctx.fillStyle = mix(q.color, lead, 0.62);
    ctx.fill();
    if (light > 0) {
      const g = ctx.createRadialGradient(q.mx, q.my - gh * 0.1, 0, q.mx, q.my, gh * 0.7);
      g.addColorStop(0, mix(q.color, '#FFF6DC', 0.45));
      g.addColorStop(0.55, q.color);
      g.addColorStop(1, mix(q.color, lead, 0.35));
      ctx.globalAlpha *= light;
      ctx.fillStyle = g;
      ctx.fill();
    }
    ctx.restore();
    // Lead came on every edge once the pane is set.
    ctx.save();
    path(q.poly);
    ctx.strokeStyle = lead;
    ctx.lineWidth = 9 * u;
    ctx.lineJoin = 'round';
    ctx.globalAlpha *= clamp(k * 2);
    ctx.stroke();
    ctx.restore();
  });

  // Weld spark at the centre joint as the light comes on.
  const sk = clamp((t - lightOn) / 0.3);
  if (sk > 0 && sk < 1) {
    const c = Math.floor(n / 2);
    const sx = cutX(c, crossY(c)), sy = crossY(c);
    const r = 46 * u * Math.sin(sk * Math.PI);
    ctx.save();
    ctx.fillStyle = '#FFF6DC';
    ctx.shadowColor = gold;
    ctx.shadowBlur = 30 * u;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3, rr = i % 2 ? r * 0.18 : r;
      ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Inscription: kicker in gold italic, then the title tightening into place in carved caps.
  let y = gh + pad * 0.8;
  const tk = clamp((t - lightOn - 0.1) / 0.45);
  if (tk > 0) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    if (kicker) {
      const kk = ease.inOutQuad(clamp(tk / 0.6));
      ctx.globalAlpha *= kk;
      setFont(ctx, 400, kpx, p.kickerFont, 1 * u);
      ctx.fillStyle = gold;
      ctx.fillText(kicker, bw / 2, y + (1 - kk) * 10 * u);
      ctx.globalAlpha = 1;
      y += kpx * 1.4;
    }
    const e = ease.outCubic(tk);
    ctx.globalAlpha *= clamp(tk * 1.6);
    setFont(ctx, 700, tpx, p.titleFont, (4 + 10 * (1 - e)) * u);
    ctx.fillStyle = p.text || '#F3E6C4';
    ctx.fillText(title, bw / 2, y);
    ctx.restore();
  }
}
