// Split board · One word in the accent colour. A short line in heavy, tight sans lands word by word;
// the one word that matters is in the accent colour and gets a small punch.
export const meta = {
  name: 'Accent word',
  category: 'Split board',
  description: 'Big heavy title, word by word, with one key word in the accent colour (optionally in italic serif). For the punchline of a sentence: "with NO personality", "it took 3 DAYS". Light (graph paper) or dark panel.',
  props: {
    text: 'WITH NO PERSONALITY',
    accent: 'NO', // the word(s) to colour; must appear in text
    accentColor: '#E4366B',
    serifAccent: false, // true = accent word in italic serif, like the RUPTURE titles
    theme: 'light', // 'light' (graph paper) or 'dark'
    size: 120, // in 1080-px units; shrinks to fit
    stagger: 0.12,
    crosshair: true, // thin guide lines through the panel
    top: 0.05,
    bottom: 0.445,
  },
  fonts: ['Inter', 'Instrument Serif'],
  layout: 'split', // the editor splits the frame (paper + face card) while this is on screen
  duration: 3,
};

const SANS = 'Inter, -apple-system, "Helvetica Neue", sans-serif';
const SERIF = '"Instrument Serif", "Times New Roman", serif';

export default function draw(ctx, fx) {
  const p = fx.props || {};
  const { width: W, height: H, u, t, ease, clamp } = fx;
  const top = H * (+p.top || 0.05), bot = H * (+p.bottom || 0.445), PH = bot - top;
  const dark = p.theme === 'dark';
  const ink = dark ? '#FFFFFF' : '#141414';
  ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, PH); ctx.clip();
  ctx.fillStyle = dark ? '#0B0B0C' : '#F3F3F0'; ctx.fillRect(0, top, W, PH);
  if (!dark) {
    ctx.strokeStyle = 'rgba(20,20,20,0.07)'; ctx.lineWidth = Math.max(1, u); ctx.beginPath();
    for (let gx = 0; gx < W; gx += 30 * u) { ctx.moveTo(gx, top); ctx.lineTo(gx, bot); }
    for (let gy = Math.ceil(top / (30 * u)) * 30 * u; gy < bot; gy += 30 * u) { ctx.moveTo(0, gy); ctx.lineTo(W, gy); }
    ctx.stroke();
  }
  if (p.crosshair !== false) {
    const g = ease.inOutCubic(clamp(t / 0.6));
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.16)' : 'rgba(20,20,20,0.16)'; ctx.lineWidth = 1.5 * u; ctx.beginPath();
    ctx.moveTo(W / 2 - (W / 2) * g, top + PH / 2); ctx.lineTo(W / 2 + (W / 2) * g, top + PH / 2);
    ctx.moveTo(W * 0.2, top + PH / 2 - (PH / 2) * g); ctx.lineTo(W * 0.2, top + PH / 2 + (PH / 2) * g);
    ctx.moveTo(W * 0.8, top + PH / 2 - (PH / 2) * g); ctx.lineTo(W * 0.8, top + PH / 2 + (PH / 2) * g);
    ctx.stroke();
  }

  const words = String(p.text || '').split(/\s+/).filter(Boolean);
  const acc = new Set(String(p.accent || '').toUpperCase().split(/\s+/).filter(Boolean));
  const isAcc = (w) => acc.has(w.toUpperCase().replace(/[^\p{L}\p{N}%$]/gu, ''));
  const maxW = W * 0.82;
  let size = (+p.size || 120) * u;
  const fontFor = (w, s) => (isAcc(w) && p.serifAccent ? `italic 400 ${s * 1.12}px ${SERIF}` : `900 ${s}px ${SANS}`);
  const layout = (s) => {
    const lines = [[]]; let lw = 0; const space = s * 0.24;
    for (const w of words) {
      ctx.font = fontFor(w, s); const ww = ctx.measureText(w).width;
      if (lines.at(-1).length && lw + space + ww > maxW) { lines.push([]); lw = 0; }
      lines.at(-1).push({ w, ww }); lw += (lines.at(-1).length > 1 ? space : 0) + ww;
    }
    return { lines, space };
  };
  try { ctx.letterSpacing = `${-0.03 * size}px`; } catch (e) { /* */ }
  let L = layout(size);
  while ((L.lines.length * size * 0.98 > PH * 0.7 || L.lines.length > 3) && size > 40 * u) { size *= 0.92; try { ctx.letterSpacing = `${-0.03 * size}px`; } catch (e) { /* */ } L = layout(size); }

  const lh = size * 0.98, y0 = top + PH / 2 - ((L.lines.length - 1) * lh) / 2;
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let idx = 0;
  L.lines.forEach((line, li) => {
    const total = line.reduce((a, b) => a + b.ww, 0) + L.space * (line.length - 1);
    let x = (W - total) / 2;
    for (const { w, ww } of line) {
      const k = ease.outCubic(clamp((t - 0.15 - idx * (+p.stagger || 0.12)) / 0.28));
      if (k > 0) {
        const a = isAcc(w);
        const punch = a ? 1 + Math.min(0.12, (L.space * 1.4) / ww) * Math.sin(Math.PI * clamp((t - 0.15 - idx * (+p.stagger || 0.12) - 0.12) / 0.3)) : 1;
        ctx.save(); ctx.globalAlpha = k;
        ctx.translate(x + ww / 2, y0 + li * lh + (1 - k) * 0.25 * size); ctx.scale(punch, punch);
        ctx.font = fontFor(w, size); ctx.fillStyle = a ? p.accentColor || '#E4366B' : ink;
        ctx.fillText(w, -ww / 2, 0);
        ctx.restore();
      }
      x += ww + L.space; idx++;
    }
  });
  ctx.restore();
}
