// Split board · Map with route traced. A detailed, quiet street map drawn in code (or a real map
// screenshot in images[0]): blocks of buildings, a park with trees, a lake and river, a highway with
// a shield, street names and a few places. A navigation arrow drives the route from A to B, the end
// pin lands, and an ETA card counts up with the drive.
export const meta = {
  name: 'Map route',
  category: 'Split board',
  description: 'Detailed grey street map; a navigation arrow drives a route from A to B, start pulse, end pin with an icon, ETA card counting up. For local stories: "drove 40 minutes to…", service areas, "from my house to the course". Put a real map screenshot in images[0], or it draws a detailed generic one. toIcon comes from `npm run icon -- <name>`.',
  props: {
    from: 'Home',
    to: 'The course',
    toIcon: {"name":"flag","kind":"stroke","color":"#1A1A1A","path":"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"},
    minutes: 22, // ETA card counts up to this (0 hides the card)
    etaSub: '9.4 mi · fastest route',
    route: [[0.14, 0.6], [0.28, 0.56], [0.38, 0.46], [0.55, 0.43], [0.63, 0.28], [0.82, 0.22]], // x,y as fractions of the panel
    accent: '#E4366B',
    highway: '95',
    streets: ['MAIN ST', 'OAK AVE'],
    areas: ['NORTH END', 'RIVERSIDE', 'OLD TOWN', 'WEST PARK'],
    park: 'Riverside Park',
    water: 'Mill Lake',
    seed: 4,
    top: 0.05,
    bottom: 0.445,
  },
  fonts: ['Inter'],
  layout: 'split', // the editor splits the frame (paper + face card) while this is on screen
  duration: 4.5,
};

const SANS = 'Inter, -apple-system, "Helvetica Neue", sans-serif';
const CAR = {"name":"car","kind":"stroke","color":"#1A1A1A","path":"M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2M5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM9 17h6M15 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z"};
const POI = [
  { ic: {"name":"coffee","kind":"stroke","color":"#1A1A1A","path":"M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1M6 2v2"}, c: '#A0714F', at: [0.27, 0.3] },
  { ic: {"name":"fuel","kind":"stroke","color":"#1A1A1A","path":"M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0v-6.998a2 2 0 0 0-.59-1.42L18 5M14 21V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16M2 21h13M3 9h11"}, c: '#3D7BD9', at: [0.7, 0.62] },
  { ic: {"name":"shopping-cart","kind":"stroke","color":"#1A1A1A","path":"m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25M16 20a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM6 20a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z"}, c: '#7A5AF8', at: [0.46, 0.8] },
];
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
// Draws a logo/icon from scripts/icon.ts ({kind, color, path} in a 24-unit box), centred at cx,cy.
function drawIcon(ctx, ic, cx, cy, size, color, width) {
  if (!ic || !ic.path) return false;
  ctx.save(); ctx.translate(cx - size / 2, cy - size / 2); ctx.scale(size / 24, size / 24);
  const path = new Path2D(ic.path);
  if (ic.kind === 'stroke') { ctx.strokeStyle = color || ic.color || '#1A1A1A'; ctx.lineWidth = width || 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(path); }
  else { ctx.fillStyle = color || ic.color || '#1A1A1A'; ctx.fill(path); }
  ctx.restore(); return true;
}
function pill(ctx, x, y, text, u, bg, fg) {
  ctx.font = `700 ${26 * u}px ${SANS}`;
  const w = ctx.measureText(text).width + 32 * u, h = 50 * u;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.18)'; ctx.shadowBlur = 14 * u; ctx.shadowOffsetY = 4 * u;
  ctx.fillStyle = bg; rr(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.restore();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y + u);
}
// Catmull-Rom through pts → dense polyline + cumulative lengths.
function spline(pts, steps) {
  const d = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const q = s / steps, q2 = q * q, q3 = q2 * q;
      d.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (-p0[a] + p2[a]) * q + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * q2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * q3)));
    }
  }
  d.push(pts.at(-1));
  const lens = [0];
  for (let i = 1; i < d.length; i++) lens.push(lens[i - 1] + Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]));
  return { d, lens, total: lens.at(-1) };
}
function stroke(ctx, pts, w, c) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }

function drawMap(ctx, p, W, top, PH, u, random) {
  const sd = (+p.seed || 4) * 37;
  const P = (x, y) => [x * W, top + y * PH];
  ctx.fillStyle = '#ECEBE6'; ctx.fillRect(0, top - PH * 0.1, W, PH * 1.2);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  // Street grid (rotated): blocks of buildings first, then the streets between them.
  const rot = -0.18, cx = W / 2, cy = top + PH / 2;
  const xs = [], ys = [];
  for (let x = -W; x < W; x += 62 * u + random(sd + xs.length) * 34 * u) xs.push(x);
  for (let y = -PH; y < PH; y += 56 * u + random(sd + 50 + ys.length) * 30 * u) ys.push(y);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  ctx.fillStyle = '#E1E0DA';
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
    const bx = xs[i] + 6 * u, by = ys[j] + 6 * u, bw = xs[i + 1] - xs[i] - 12 * u, bh = ys[j + 1] - ys[j] - 12 * u;
    const r = random(sd + i * 31 + j * 7);
    if (r < 0.18) continue; // empty lot
    if (r < 0.55) { rr(ctx, bx, by, bw, bh, 3 * u); ctx.fill(); continue; }
    // Split into two or three buildings.
    const n = r < 0.8 ? 2 : 3;
    for (let k = 0; k < n; k++) { rr(ctx, bx + (bw / n) * k + (k ? 3 * u : 0), by, bw / n - 3 * u, bh * (0.6 + 0.4 * random(sd + i + j + k)), 3 * u); ctx.fill(); }
  }
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6 * u; ctx.beginPath();
  xs.forEach((x) => { ctx.moveTo(x, -PH); ctx.lineTo(x, PH); });
  ys.forEach((y) => { ctx.moveTo(-W, y); ctx.lineTo(W, y); });
  ctx.stroke();
  ctx.restore();

  // Park with trees.
  const park = [P(0.04, 0.08), P(0.3, 0.05), P(0.36, 0.2), P(0.22, 0.27), P(0.06, 0.24)];
  ctx.fillStyle = '#D3E4C5'; ctx.beginPath(); park.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = '#BCD6A9';
  for (let i = 0; i < 46; i++) { ctx.beginPath(); ctx.arc(W * (0.04 + random(sd + 300 + i) * 0.32), top + PH * (0.05 + random(sd + 400 + i) * 0.22), (6 + random(sd + 500 + i) * 6) * u, 0, Math.PI * 2); ctx.fill(); }
  stroke(ctx, [P(0.06, 0.22), P(0.14, 0.15), P(0.25, 0.17), P(0.33, 0.1)], 3 * u, 'rgba(255,255,255,0.8)');
  ctx.restore();
  if (p.park) { ctx.fillStyle = '#5C8A47'; ctx.font = `italic 600 ${19 * u}px ${SANS}`; ctx.textAlign = 'center'; ctx.fillText(p.park, W * 0.19, top + PH * 0.17); }

  // Lake + river.
  ctx.fillStyle = '#CFDDE8';
  ctx.beginPath(); ctx.ellipse(W * 0.88, top + PH * 0.86, W * 0.16, PH * 0.12, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#CFDDE8'; ctx.lineWidth = 30 * u; ctx.beginPath();
  ctx.moveTo(-20 * u, top + PH * 0.36); ctx.bezierCurveTo(W * 0.3, top + PH * 0.3, W * 0.5, top + PH * 0.95, W * 0.8, top + PH * 0.85); ctx.stroke();
  if (p.water) { ctx.fillStyle = '#6E93B3'; ctx.font = `italic 600 ${19 * u}px ${SANS}`; ctx.textAlign = 'center'; ctx.fillText(p.water, W * 0.88, top + PH * 0.88); }

  // Avenues (with casing), then the highway.
  const av1 = [P(-0.05, 0.53), P(0.5, 0.46), P(1.05, 0.38)], av2 = [P(0.52, -0.05), P(0.56, 0.5), P(0.66, 1.05)];
  for (const a of [av1, av2]) { stroke(ctx, a, 17 * u, '#D8D7D0'); stroke(ctx, a, 12 * u, '#FFFFFF'); }
  const hw = [P(-0.05, 0.95), P(0.25, 0.86), P(0.6, 0.66), P(0.85, 0.42), P(1.05, 0.05)];
  const hs = spline(hw, 10);
  stroke(ctx, hs.d, 22 * u, '#E3C46A'); stroke(ctx, hs.d, 15 * u, '#F7E2A2');

  // Street names along the avenues.
  const sn = Array.isArray(p.streets) ? p.streets : [];
  ctx.fillStyle = '#9B9A94'; ctx.font = `700 ${15 * u}px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  try { ctx.letterSpacing = `${1.5 * u}px`; } catch (e) { /* */ }
  if (sn[0]) { ctx.save(); ctx.translate(W * 0.2, top + PH * 0.505); ctx.rotate(Math.atan2(-0.07 * PH, 0.55 * W)); ctx.fillText(sn[0], 0, 0); ctx.restore(); }
  if (sn[1]) { ctx.save(); ctx.translate(W * 0.55, top + PH * 0.15); ctx.rotate(Math.atan2(0.55 * PH, 0.04 * W)); ctx.fillText(sn[1], 0, 0); ctx.restore(); }
  // Neighbourhoods.
  ctx.fillStyle = 'rgba(80,80,80,0.5)'; ctx.font = `700 ${17 * u}px ${SANS}`; try { ctx.letterSpacing = `${3 * u}px`; } catch (e) { /* */ }
  const ar = Array.isArray(p.areas) ? p.areas : [];
  const spots = [[0.15, 0.38], [0.4, 0.62], [0.56, 0.9], [0.4, 0.07]];
  ar.slice(0, 4).forEach((n, i) => ctx.fillText(n, W * spots[i][0], top + PH * spots[i][1]));
  try { ctx.letterSpacing = '0px'; } catch (e) { /* */ }
  // Highway shield.
  if (p.highway) {
    const [sx, sy] = P(0.72, 0.56), s = 34 * u;
    ctx.save(); ctx.translate(sx, sy);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2E5AAC'; ctx.lineWidth = 3 * u;
    ctx.beginPath(); ctx.moveTo(-s / 2, -s / 2); ctx.lineTo(s / 2, -s / 2); ctx.lineTo(s / 2, 0); ctx.quadraticCurveTo(s / 2, s * 0.45, 0, s * 0.62); ctx.quadraticCurveTo(-s / 2, s * 0.45, -s / 2, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2E5AAC'; ctx.font = `800 ${16 * u}px ${SANS}`; ctx.fillText(String(p.highway), 0, 2 * u);
    ctx.restore();
  }
  // Places.
  for (const q of POI) {
    const [x, y] = P(q.at[0], q.at[1]);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.15)'; ctx.shadowBlur = 6 * u; ctx.shadowOffsetY = 2 * u;
    ctx.fillStyle = q.c; ctx.beginPath(); ctx.arc(x, y, 19 * u, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5 * u; ctx.beginPath(); ctx.arc(x, y, 19 * u, 0, Math.PI * 2); ctx.stroke();
    drawIcon(ctx, q.ic, x, y, 20 * u, '#fff', 2.4);
  }
}

export default function draw(ctx, fx) {
  const p = fx.props || {};
  const { width: W, height: H, u, t, ease, clamp, random } = fx;
  const top = H * (+p.top || 0.05), bot = H * (+p.bottom || 0.445), PH = bot - top;
  const acc = p.accent || '#E4366B';
  ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, PH); ctx.clip();
  const zoom = 1.1 - 0.1 * ease.outCubic(clamp(t / Math.max(1, fx.duration)));
  ctx.translate(W / 2, top + PH / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -(top + PH / 2));

  const img = (fx.images || [])[0];
  if (img) {
    const s = Math.max(W / img.width, PH / img.height);
    ctx.filter = 'grayscale(1) contrast(0.9) brightness(1.05)';
    ctx.drawImage(img, (W - img.width * s) / 2, top + (PH - img.height * s) / 2, img.width * s, img.height * s);
    ctx.filter = 'none';
  } else drawMap(ctx, p, W, top, PH, u, random);

  // Route: casing + colour up to progress k, the driven part slightly darker.
  const pts = (Array.isArray(p.route) && p.route.length > 1 ? p.route : [[0.15, 0.8], [0.85, 0.2]]).map(([x, y]) => [x * W, top + y * PH]);
  const { d: dense, lens, total } = spline(pts, 16);
  const k = ease.inOutCubic(clamp((t - 0.5) / 2.0));
  const upto = total * k;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  let head = dense[0], dir = 0;
  const path = () => {
    ctx.beginPath(); ctx.moveTo(dense[0][0], dense[0][1]);
    for (let i = 1; i < dense.length; i++) {
      if (lens[i] <= upto) { ctx.lineTo(dense[i][0], dense[i][1]); head = dense[i]; dir = Math.atan2(dense[i][1] - dense[i - 1][1], dense[i][0] - dense[i - 1][0]); } else {
        const f = (upto - lens[i - 1]) / (lens[i] - lens[i - 1]);
        head = [dense[i - 1][0] + (dense[i][0] - dense[i - 1][0]) * f, dense[i - 1][1] + (dense[i][1] - dense[i - 1][1]) * f];
        dir = Math.atan2(dense[i][1] - dense[i - 1][1], dense[i][0] - dense[i - 1][0]);
        ctx.lineTo(head[0], head[1]); break;
      }
    }
  };
  // Faint preview of the whole route before the drive.
  ctx.save(); ctx.globalAlpha = 0.35 * clamp((t - 0.2) / 0.3); ctx.setLineDash([2 * u, 16 * u]); ctx.strokeStyle = acc; ctx.lineWidth = 7 * u;
  ctx.beginPath(); dense.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore();
  if (k > 0) {
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.18)'; ctx.shadowBlur = 8 * u; ctx.shadowOffsetY = 2 * u;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 20 * u; path(); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = acc; ctx.lineWidth = 10 * u; path(); ctx.stroke();
  }

  // Start: pulsing dot + label.
  const s0 = ease.outBack(clamp((t - 0.1) / 0.35));
  if (s0 > 0) {
    const [sx, sy] = pts[0];
    ctx.save(); ctx.globalAlpha = clamp(s0);
    const pulse = (t * 1.2) % 1;
    ctx.fillStyle = `rgba(20,20,20,${0.18 * (1 - pulse)})`; ctx.beginPath(); ctx.arc(sx, sy, (18 + 34 * pulse) * u, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx, sy, 17 * u * s0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#141414'; ctx.beginPath(); ctx.arc(sx, sy, 10 * u * s0, 0, Math.PI * 2); ctx.fill();
    if (p.from) pill(ctx, sx, sy + 54 * u, p.from, u, '#141414', '#fff');
    ctx.restore();
  }
  // Navigation arrow at the head of the route while driving.
  if (k > 0 && k < 1) {
    ctx.save(); ctx.translate(head[0], head[1]);
    ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 10 * u; ctx.shadowOffsetY = 3 * u;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 22 * u, 0, Math.PI * 2); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.rotate(dir + Math.PI / 2); ctx.fillStyle = acc;
    ctx.beginPath(); ctx.moveTo(0, -13 * u); ctx.lineTo(10 * u, 11 * u); ctx.lineTo(0, 5 * u); ctx.lineTo(-10 * u, 11 * u); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // End pin with icon + label.
  const e0 = ease.outBack(clamp((t - 2.45) / 0.4));
  if (e0 > 0) {
    const [ex, ey] = pts.at(-1);
    ctx.save(); ctx.globalAlpha = clamp(e0); ctx.translate(ex, ey); ctx.scale(e0, e0);
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(0, 2 * u, 14 * u, 5 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = 'rgba(0,0,0,0.22)'; ctx.shadowBlur = 10 * u; ctx.shadowOffsetY = 4 * u;
    ctx.fillStyle = acc; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-34 * u, -38 * u, -34 * u, -84 * u, 0, -84 * u); ctx.bezierCurveTo(34 * u, -84 * u, 34 * u, -38 * u, 0, 0); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -56 * u, 19 * u, 0, Math.PI * 2); ctx.fill();
    if (!drawIcon(ctx, p.toIcon, 0, -56 * u, 22 * u, acc, 2.4)) { ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(0, -56 * u, 7 * u, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    if (p.to) { ctx.save(); ctx.globalAlpha = clamp(e0); pill(ctx, Math.min(ex, W - 140 * u), ey - 122 * u, p.to, u, acc, '#fff'); ctx.restore(); }
  }
  ctx.restore();

  // ETA card (outside the zoom so it stays crisp), counting up with the drive.
  const mins = +p.minutes || 0;
  const ck = ease.outBack(clamp((t - 0.6) / 0.35));
  if (mins && ck > 0) {
    const cw = 330 * u, ch = 112 * u, cx = 44 * u, cy = bot - ch - 34 * u;
    ctx.save(); ctx.globalAlpha = clamp(ck * 2); ctx.translate(cx, cy + (1 - ck) * 20 * u);
    ctx.shadowColor = 'rgba(0,0,0,0.18)'; ctx.shadowBlur = 22 * u; ctx.shadowOffsetY = 6 * u;
    ctx.fillStyle = '#fff'; rr(ctx, 0, 0, cw, ch, 22 * u); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = acc; rr(ctx, 18 * u, 18 * u, ch - 36 * u, ch - 36 * u, 16 * u); ctx.fill();
    drawIcon(ctx, CAR, 18 * u + (ch - 36 * u) / 2, ch / 2, 40 * u, '#fff', 2.2);
    const m = Math.max(1, Math.round(mins * k));
    ctx.fillStyle = '#141414'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = `800 ${44 * u}px ${SANS}`; ctx.fillText(`${m}`, ch + 2 * u, ch / 2 + 8 * u);
    const mw = ctx.measureText(`${m}`).width;
    ctx.font = `700 ${26 * u}px ${SANS}`; ctx.fillText('min', ch + 10 * u + mw, ch / 2 + 8 * u);
    if (p.etaSub) { ctx.fillStyle = '#7A7A76'; ctx.font = `500 ${19 * u}px ${SANS}`; ctx.fillText(p.etaSub, ch + 2 * u, ch / 2 + 36 * u, cw - ch - 16 * u); }
    ctx.restore();
  }
  // Compass.
  const nk = clamp((t - 0.3) / 0.4);
  if (nk > 0) {
    const nx = W - 64 * u, ny = bot - 64 * u;
    ctx.save(); ctx.globalAlpha = nk;
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.arc(nx, ny, 30 * u, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = acc; ctx.beginPath(); ctx.moveTo(nx, ny - 20 * u); ctx.lineTo(nx + 8 * u, ny); ctx.lineTo(nx - 8 * u, ny); ctx.fill();
    ctx.fillStyle = '#B5B5B0'; ctx.beginPath(); ctx.moveTo(nx, ny + 20 * u); ctx.lineTo(nx + 8 * u, ny); ctx.lineTo(nx - 8 * u, ny); ctx.fill();
    ctx.restore();
  }
}
