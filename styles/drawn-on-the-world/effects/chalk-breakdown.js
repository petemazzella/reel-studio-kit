// A full-frame chalkboard cutaway: a word drawn in a chalk box, a rust crack runs through it, and the
// two halves fall apart. A handwritten label points at the break and a typed verdict sits below.
export const meta = {
  name: 'Chalk Breakdown',
  category: 'B-roll',
  description: 'Full-frame chalkboard: a word boxed in chalk cracks and falls apart, with a handwritten label and a typed verdict. For something old, broken or failing.',
  props: {
    word: 'PHP',
    label: 'outdated',
    footer: ['FRAMEWORK: PHP', 'STATUS: OUTDATED'],
    board: '#2A1A12',
    chalk: '#F3E9D6',
    accent: '#E2582B',
    label_color: '#F0A030',
    wordFont: 'Alfa Slab One',
    labelFont: 'Kalam',
    footerFont: 'Courier Prime',
  },
  fonts: ['Alfa Slab One', 'Kalam', 'Courier Prime'],
  duration: 4.2,
};

function setFont(ctx, weight, px, family) {
  ctx.font = `${weight} ${Math.max(1, px)}px "${String(family).replace(/"/g, '')}", serif`;
}

// Grease pencil / chalk: a path written on up to fraction k of its length, with a thinner grain pass.
function pencil(ctx, pts, k, color, width) {
  if (k <= 0 || pts.length < 2) return;
  const segs = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segs.push(d);
    total += d;
  }
  const pass = (w, alpha, off) => {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0] + off, pts[0][1] + off);
    let rem = total * Math.min(1, k);
    for (let i = 1; i < pts.length && rem > 0; i++) {
      const f = Math.min(1, rem / (segs[i - 1] || 1));
      ctx.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f + off, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f + off);
      rem -= segs[i - 1];
    }
    ctx.stroke();
    ctx.restore();
  };
  pass(width, 0.9, 0);
  pass(width * 0.45, 0.4, width * 0.35);
}

export default function draw(ctx, fx) {
  const p = fx.props || {};
  const { width: W, height: H, u, ease, clamp, t } = fx;
  const chalk = p.chalk || '#F3E9D6', accent = p.accent || '#E2582B';

  // Board with chalk dust and old smudges.
  ctx.fillStyle = p.board || '#2A1A12';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) {
    const sx = fx.random(i + 11) * W, sy = fx.random(i + 21) * H, r = (160 + fx.random(i + 31) * 240) * u;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
    g.addColorStop(0, 'rgba(243,233,214,0.06)');
    g.addColorStop(1, 'rgba(243,233,214,0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
  }
  ctx.fillStyle = 'rgba(243,233,214,0.07)';
  for (let i = 0; i < 400; i++) ctx.fillRect(fx.random(i + 100) * W, fx.random(i + 600) * H, 2 * u, 2 * u);

  // The box and the word, as one slab that can be split along the crack.
  const cx = W * 0.45; // centre of the safe box (the app's buttons cover the right edge)
  const bx = W * 0.07, bw = W * 0.76, by = H * 0.17, bh = H * 0.2;
  const boxPts = [[bx, by + 4 * u], [bx + bw, by - 2 * u], [bx + bw + 4 * u, by + bh], [bx - 2 * u, by + bh + 3 * u], [bx + 3 * u, by - 10 * u]];
  const word = String(p.word ?? '');
  setFont(ctx, 400, 100 * u, p.wordFont);
  const ww = Math.max(1, ctx.measureText(word).width);
  const wpx = Math.min(bh * 0.8, ((bw * 0.8) / ww) * 100 * u);
  const slab = () => {
    pencil(ctx, boxPts, ease.outQuad(clamp((t - 0.15) / 0.45)), chalk, 9 * u);
    const wk = clamp((t - 0.5) / 0.35);
    if (wk <= 0) return;
    setFont(ctx, 400, wpx, p.wordFont);
    const w = (ww * wpx) / (100 * u);
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - w / 2 - 10 * u, by, (w + 20 * u) * Math.floor(wk * 6) / 6, bh);
    ctx.clip();
    ctx.fillStyle = chalk;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(word, cx, by + bh / 2 + wpx * 0.06);
    ctx.restore();
  };

  // The crack: a jagged line through the middle of the slab.
  const crack = [];
  for (let i = 0; i <= 8; i++) crack.push([cx + (fx.random(i + 300) - 0.5) * 70 * u, by - 30 * u + ((bh + 60 * u) * i) / 8]);
  const fall = ease.inCubic(clamp((t - 1.6) / 0.6));
  if (fall <= 0) {
    slab();
  } else {
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(cx + side * fall * W * 0.06, by + bh / 2 + fall * H * 0.05);
      ctx.rotate(side * fall * 0.09);
      ctx.translate(-cx, -(by + bh / 2));
      ctx.beginPath();
      ctx.moveTo(side < 0 ? 0 : W, 0);
      crack.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineTo(crack[crack.length - 1][0], H);
      ctx.lineTo(side < 0 ? 0 : W, H);
      ctx.closePath();
      ctx.clip();
      slab();
      ctx.restore();
    });
  }
  if (fall < 0.3) pencil(ctx, crack, ease.outQuad(clamp((t - 1.25) / 0.2)), accent, 8 * u);

  // Label with an arrow at the break.
  const lk = clamp((t - 1.85) / 0.4);
  if (lk > 0) {
    const lx = W * 0.5, ly = by + bh + H * 0.11;
    setFont(ctx, 700, 72 * u, p.labelFont);
    const lw = ctx.measureText(String(p.label ?? '')).width;
    ctx.save();
    ctx.beginPath();
    ctx.rect(lx - 6 * u, ly - 80 * u, (lw + 12 * u) * lk, 120 * u);
    ctx.clip();
    ctx.fillStyle = p.label_color || '#F0A030';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(String(p.label ?? ''), lx, ly);
    ctx.restore();
    const ak = ease.outQuad(clamp((t - 2.1) / 0.3));
    pencil(ctx, [[lx - 20 * u, ly - 40 * u], [lx - 90 * u, ly - 90 * u], [cx + 10 * u, by + bh + 50 * u]], ak, p.label_color || '#F0A030', 7 * u);
  }

  // Typed verdict.
  const lines = Array.isArray(p.footer) ? p.footer.map(String) : [];
  let budget = Math.floor(Math.max(0, t - 2.2) * 36);
  setFont(ctx, 700, 36 * u, p.footerFont);
  ctx.fillStyle = chalk;
  ctx.textAlign = 'left';
  lines.forEach((line, i) => {
    ctx.fillText(line.slice(0, Math.max(0, budget)), W * 0.07, H * 0.53 + i * 52 * u);
    budget -= line.length;
  });
}
