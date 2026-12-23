// A full-frame cutaway painted like an old epic movie poster: sunset bands, a skyline of browser
// windows rising, a rust bolt that strikes and spreads, and a slab title stamped below. Hard cut out.
export const meta = {
  name: 'Painted Poster',
  category: 'B-roll',
  description: 'Full-frame epic-poster cutaway: sunset bands, a skyline of browser windows, a lightning strike that spreads, and a stamped slab title. For a big dramatic statement.',
  props: {
    kicker: 'WORDPRESS',
    title: 'JUST GOT HACKED',
    note: 'millions of sites affected',
    paper: '#EFE3CB',
    ink: '#2A1A12',
    gold: '#F4CF5A',
    amber: '#F0A030',
    rust: '#E2582B',
    sepia: '#8A6A4A',
    titleFont: 'Alfa Slab One',
    noteFont: 'Kalam',
    kickerFont: 'Courier Prime',
  },
  fonts: ['Alfa Slab One', 'Kalam', 'Courier Prime'],
  duration: 4.5,
};

const STEP = 1 / 12;

function setFont(ctx, weight, px, family, spacing = 0) {
  ctx.font = `${weight} ${Math.max(1, px)}px "${String(family).replace(/"/g, '')}", serif`;
  try { ctx.letterSpacing = `${spacing}px`; } catch (e) { /* older canvas */ }
}

export default function draw(ctx, fx) {
  const p = fx.props || {};
  const { width: W, height: H, u, ease, clamp } = fx;
  const t = Math.floor(fx.t / STEP) * STEP; // painted frames move on twos
  const ink = p.ink || '#2A1A12', rust = p.rust || '#E2582B', amber = p.amber || '#F0A030';
  const horizon = H * 0.42;
  const cx = W * 0.45, tw = W * 0.76; // words stay in the safe box: clear of the app's buttons and the captions

  ctx.fillStyle = p.paper || '#EFE3CB';
  ctx.fillRect(0, 0, W, H);

  // Sky: four bands drop in from the top one after another.
  const bands = [[p.gold || '#F4CF5A', 3], [amber, 2], [rust, 2], [p.sepia || '#8A6A4A', 3]];
  const unit = horizon / 10;
  let by = 0;
  bands.forEach(([c, n], i) => {
    const k = ease.outCubic(clamp((t - 0.05 - i * 0.08) / 0.25));
    ctx.fillStyle = c;
    ctx.fillRect(0, by - (1 - k) * horizon, W, unit * n + 1);
    by += unit * n;
  });

  // The sun rises slowly behind the skyline.
  const sun = ease.inOutQuad(clamp(t / 2.2));
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, horizon);
  ctx.clip();
  ctx.fillStyle = p.gold || '#F4CF5A';
  ctx.beginPath();
  ctx.arc(W / 2, horizon + W * 0.12 - sun * W * 0.2, W * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Skyline: a row of browser windows as buildings, rising, lit amber. The bolt turns them rust.
  const n = 12, gap = 8 * u, bw = (W - gap * (n + 1)) / n;
  const hit = 1.6, struck = 6;
  for (let i = 0; i < n; i++) {
    const h = horizon * (0.18 + fx.random(i + 1) * 0.32);
    const k = ease.outBack(clamp((t - 0.3 - Math.abs(i - n / 2) * 0.04) / 0.3));
    if (k <= 0) continue;
    const x = gap + i * (bw + gap), top = horizon - h * k;
    ctx.fillStyle = ink;
    ctx.fillRect(x, top, bw, horizon - top);
    ctx.fillStyle = 'rgba(243,233,214,0.25)';
    ctx.fillRect(x + 6 * u, top + 6 * u, bw - 12 * u, 6 * u); // browser bar
    const infected = t >= hit + Math.abs(i - struck) * 0.12;
    ctx.fillStyle = infected ? rust : amber;
    for (let wy = top + 22 * u; wy < horizon - 14 * u; wy += 22 * u) {
      for (let wx = x + 8 * u; wx < x + bw - 14 * u; wx += 16 * u) {
        if (fx.random(i * 977 + Math.round(wy) + Math.round(wx)) > 0.35) ctx.fillRect(wx, wy, 8 * u, 10 * u);
      }
    }
  }

  // The strike: a jagged bolt for three drawings and a flash for one.
  if (t >= hit && t < hit + STEP * 3) {
    const bx = gap + struck * (bw + gap) + bw / 2;
    ctx.save();
    ctx.strokeStyle = '#FFF6DC';
    ctx.shadowColor = amber;
    ctx.shadowBlur = 30 * u;
    ctx.lineWidth = 10 * u;
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    ctx.moveTo(bx + 60 * u, 0);
    for (let s = 1; s <= 7; s++) ctx.lineTo(bx + (s % 2 ? -40 : 40) * u + (7 - s) * 8 * u, (horizon * 0.7 * s) / 7);
    ctx.stroke();
    ctx.restore();
    if (t < hit + STEP) {
      ctx.fillStyle = 'rgba(255,246,220,0.45)';
      ctx.fillRect(0, 0, W, H);
    }
  }
  ctx.fillStyle = ink;
  ctx.fillRect(0, horizon - 2 * u, W, 6 * u);

  // Kicker, then the slab title stamped in, then the handwritten note.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  if (t >= 0.7) {
    setFont(ctx, 700, 34 * u, p.kickerFont, 12 * u);
    ctx.fillStyle = ink;
    ctx.fillText(String(p.kicker ?? ''), cx, horizon + 70 * u);
  }
  const title = String(p.title ?? '');
  if (t >= 0.9 && title) {
    const words = title.split(' ');
    const lines = words.length > 2 ? [words.slice(0, -1).join(' '), words[words.length - 1]] : [title];
    const k = t < 0.9 + STEP * 2 ? 1.2 : 1;
    ctx.save();
    ctx.translate(cx, horizon + 96 * u);
    ctx.scale(k, k);
    let ly = 0;
    lines.forEach((line) => {
      setFont(ctx, 400, 100 * u, p.titleFont);
      const px = Math.min(128 * u, (tw / Math.max(1, ctx.measureText(line).width)) * 100 * u);
      setFont(ctx, 400, px, p.titleFont);
      ly += px * 0.95;
      ctx.lineWidth = 12 * u;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = ink;
      ctx.strokeText(line, 0, ly);
      ctx.fillStyle = rust;
      ctx.fillText(line, 0, ly);
    });
    ctx.restore();
  }
  const note = String(p.note ?? '');
  const nk = clamp((t - 2.0) / 0.6);
  if (note && nk > 0) {
    setFont(ctx, 700, 46 * u, p.noteFont);
    const w = ctx.measureText(note).width;
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - w / 2 - 6 * u, 0, (w + 12 * u) * nk, H);
    ctx.clip();
    ctx.fillStyle = ink;
    ctx.fillText(note, cx, H * 0.17);
    ctx.restore();
  }

  // Poster stripe across the foot, sliding in from the right.
  const sk = ease.outCubic(clamp((t - 0.5) / 0.4));
  ctx.save();
  ctx.translate(W * 0.5 + (1 - sk) * W, H * 0.95);
  ctx.rotate(-0.07);
  [rust, amber, p.gold || '#F4CF5A'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(-W * 0.8, i * 16 * u, W * 1.6, 12 * u);
  });
  ctx.restore();

  // Print grain and a warm vignette.
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(42,26,18,0.08)' : 'rgba(255,246,220,0.08)';
    ctx.fillRect(fx.random(fx.frame * 1000 + i) * W, fx.random(fx.frame * 1000 + i + 500) * H, 2 * u, 2 * u);
  }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, 'rgba(42,26,18,0)');
  v.addColorStop(1, 'rgba(42,26,18,0.4)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}
