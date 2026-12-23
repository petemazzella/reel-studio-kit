// Split board · Migrate. "Move it from X to Y with Z": the old logo on the left, the tool in the middle,
// the new one waiting ghosted on the right. A prompt types out under them, then a line runs from old to
// new through the tool; the new logo lights up with a green outcome line, the old one greys out.
// Real logos only (`npm run icon -- <brand>`), drawn bare: never inside a tile or disc.
export const meta = {
  name: 'Migrate',
  category: 'Split board',
  description: 'Old → tool → new: three real logos on a line, a prompt typing under them, then the line fills from the old logo through the tool to the new one, which lights up with a green outcome ("✓ more secure") while the old greys out. For migrations, rebuilds, "I moved X to Y", "put it into Claude and…". Fill from / via / to with `npm run icon -- <brand>`.',
  props: {
    from: null, // {name, kind, color, path} from `npm run icon`
    via: null, // optional: the tool doing it (drawn smaller, in the middle)
    to: null,
    fromName: 'WordPress',
    toName: 'Astro',
    prompt: 'Transfer this site to Astro',
    outcome: '✓ more secure',
    color: '#1F9D45',
    typeAt: 0.5, // seconds; the prompt starts typing
    cps: 24, // characters per second
    run: 1.1, // seconds the line takes from old to new
    paper: true,
    top: 0.05,
    bottom: 0.445,
  },
  fonts: ['Inter', 'JetBrains Mono'],
  layout: 'split', // the editor splits the frame (paper + face card) while this is on screen
  duration: 5,
};

const SANS = 'Inter, -apple-system, "Helvetica Neue", sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
function paper(ctx, x, y, w, h, u) {
  ctx.fillStyle = '#F3F3F0'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(20,20,20,0.07)'; ctx.lineWidth = Math.max(1, u);
  const s = 30 * u; ctx.beginPath();
  for (let gx = 0; gx < x + w; gx += s) { ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); }
  for (let gy = Math.ceil(y / s) * s; gy < y + h; gy += s) { ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); }
  ctx.stroke();
}
function drawIcon(ctx, ic, cx, cy, size, color) {
  if (!ic || !ic.path) return false;
  ctx.save(); ctx.translate(cx - size / 2, cy - size / 2); ctx.scale(size / 24, size / 24);
  const path = new Path2D(ic.path);
  if (ic.kind === 'stroke') { ctx.strokeStyle = color || ic.color || '#1A1A1A'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(path); }
  else { ctx.fillStyle = color || ic.color || '#1A1A1A'; ctx.fill(path); }
  ctx.restore(); return true;
}

export default function draw(ctx, fx) {
  const p = fx.props || {};
  const { width: W, height: H, u, t, ease, clamp } = fx;
  const top = H * (+p.top || 0.05), bot = H * (+p.bottom || 0.445), PH = bot - top;
  if (p.paper !== false) paper(ctx, 0, top, W, PH, u);
  const green = p.color || '#1F9D45';
  const ly = top + PH * 0.3, size = 170 * u, vsize = 104 * u;
  const ax = W * 0.2, bx = W * 0.8, mx = W / 2;

  const prompt = String(p.prompt || '');
  const typeAt = +p.typeAt || 0, cps = Math.max(4, +p.cps || 24), run = Math.max(0.3, +p.run || 1.1);
  const typed = Math.max(0, Math.min(prompt.length, Math.floor((t - typeAt) * cps)));
  const runAt = typeAt + prompt.length / cps + 0.15;
  const rk = ease.inOutCubic(clamp((t - runAt) / run)); // the line's progress, old → new
  const done = clamp((t - runAt - run) / 0.35); // the new logo lighting up

  // Track: a dashed grey line under the logos' centres, filling green from the old logo.
  const tx0 = ax + size * 0.62, tx1 = bx - size * 0.62;
  const ink = ease.outCubic(clamp(t / 0.4));
  ctx.save(); ctx.globalAlpha = ink;
  if (p.via) { ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(mx, ly, vsize * 0.66, 0, Math.PI * 2); ctx.clip('evenodd'); } // a gap for the tool, so no disc
  ctx.strokeStyle = 'rgba(20,20,20,0.22)'; ctx.lineWidth = 5 * u; ctx.lineCap = 'round';
  ctx.setLineDash([2 * u, 16 * u]); ctx.beginPath(); ctx.moveTo(tx0, ly); ctx.lineTo(tx1, ly); ctx.stroke(); ctx.setLineDash([]);
  if (rk > 0) {
    const hx = tx0 + (tx1 - tx0) * rk;
    ctx.strokeStyle = green; ctx.lineWidth = 7 * u; ctx.beginPath(); ctx.moveTo(tx0, ly); ctx.lineTo(hx, ly); ctx.stroke();
    if (rk < 1) { ctx.fillStyle = green; ctx.beginPath(); ctx.arc(hx, ly, 11 * u, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();

  const name = (s, x, y, color, a) => {
    if (!s || a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = color; ctx.font = `800 ${46 * u}px ${SANS}`;
    try { ctx.letterSpacing = `${-1.2 * u}px`; } catch (e) { /* */ }
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y, W * 0.36); ctx.restore();
  };

  // Old logo: in first, greys out once the new one lights up.
  const ak = ease.outCubic(clamp(t / 0.35));
  if (ak > 0) {
    ctx.save(); ctx.translate(ax, ly + (1 - ak) * 24 * u); ctx.globalAlpha = ak * (1 - 0.6 * done);
    drawIcon(ctx, p.from, 0, 0, size, done > 0.5 ? '#9A9A96' : null);
    ctx.restore();
    name(p.fromName, ax, ly + size / 2 + 66 * u, done > 0.5 ? '#9A9A96' : '#141414', ak * (1 - 0.5 * done));
  }
  // Tool in the middle, sitting on the line.
  const vk = ease.outCubic(clamp((t - 0.15) / 0.35));
  if (vk > 0 && p.via) {
    ctx.save(); ctx.globalAlpha = vk;
    const pulse = rk > 0.35 && rk < 0.75 ? 1 + Math.sin((rk - 0.35) / 0.4 * Math.PI) * 0.1 : 1;
    ctx.translate(mx, ly + (1 - vk) * 20 * u); ctx.scale(pulse, pulse);
    drawIcon(ctx, p.via, 0, 0, vsize);
    ctx.restore();
  }
  // New logo: ghosted (grey) until the line arrives, then colours in with a soft lift.
  const bk = ease.outCubic(clamp((t - 0.25) / 0.35));
  if (bk > 0) {
    const lift = done > 0 && done < 1 ? Math.sin(done * Math.PI) * 0.07 : 0;
    ctx.save(); ctx.translate(bx, ly + (1 - bk) * 24 * u); ctx.scale(1 + lift, 1 + lift);
    ctx.globalAlpha = bk * 0.28 * (1 - done); drawIcon(ctx, p.to, 0, 0, size, '#9A9A96');
    if (done > 0) { ctx.globalAlpha = done; drawIcon(ctx, p.to, 0, 0, size); }
    ctx.restore();
    name(p.toName, bx, ly + size / 2 + 66 * u, '#141414', bk * (0.35 + 0.65 * done));
    if (p.outcome && done > 0) {
      ctx.save(); ctx.globalAlpha = done; ctx.fillStyle = green; ctx.font = `800 ${34 * u}px ${SANS}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(p.outcome, bx, ly + size / 2 + 116 * u + (1 - done) * 12 * u, W * 0.4); ctx.restore();
    }
  }

  // Prompt card: a white input line, mono text typing with a caret.
  const pk = ease.outCubic(clamp((t - typeAt + 0.25) / 0.3));
  if (pk > 0 && prompt) {
    const fs = 38 * u, ph = 104 * u, pw = W * 0.84, px = (W - pw) / 2, py = top + PH * 0.74 - ph / 2 + (1 - pk) * 20 * u;
    ctx.save(); ctx.globalAlpha = pk;
    ctx.shadowColor = 'rgba(0,0,0,0.12)'; ctx.shadowBlur = 24 * u; ctx.shadowOffsetY = 6 * u;
    ctx.fillStyle = '#FFFFFF'; rr(ctx, px, py, pw, ph, 22 * u); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(20,20,20,0.10)'; ctx.lineWidth = 2 * u; rr(ctx, px, py, pw, ph, 22 * u); ctx.stroke();
    ctx.font = `500 ${fs}px ${MONO}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillStyle = '#9A9A96'; ctx.fillText('>', px + 34 * u, py + ph / 2);
    const s = prompt.slice(0, typed), x0 = px + 34 * u + ctx.measureText('> ').width;
    ctx.fillStyle = '#141414'; ctx.fillText(s, x0, py + ph / 2, pw - (x0 - px) - 30 * u);
    const blink = typed < prompt.length || Math.floor(t * 2.4) % 2 === 0;
    if (blink && rk < 1) {
      const cx = x0 + Math.min(ctx.measureText(s).width, pw - (x0 - px) - 30 * u) + 4 * u;
      ctx.fillStyle = green; ctx.fillRect(cx, py + ph / 2 - fs * 0.55, 4 * u, fs * 1.1);
    }
    ctx.restore();
  }
}
