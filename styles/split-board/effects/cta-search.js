// Split board · Comment-keyword CTA. A "COMMENT" pill, then a search bar types the keyword at chest
// height over the full-frame face; the freebie's result card drops in, gets tapped, and a green
// "Sent to your DMs" confirmation lands. Real marks only: a profile photo or the real Instagram mark, a cover image or a bare brand logo.
// Never an icon inside a coloured tile or disc.
export const meta = {
  name: 'Comment CTA search',
  category: 'Split board',
  description: 'End-of-video CTA: a COMMENT pill, a search bar that types the comment keyword, a result card for the freebie (cover image or bare brand logo, title, sub, FREE tag), a tap on it, then "Sent to your DMs". Sits at chest height over the full-frame face. For "comment X and I\'ll send you…". images[0] = profile photo for the avatar (else the Instagram mark in its own gradient), images[1] = the freebie\'s cover or a screenshot (else resultLogo, bare). Logos come from `npm run icon -- <brand>`; never put an icon in a tile.',
  props: {
    label: 'COMMENT',
    keyword: 'PHYSICAL',
    resultTitle: 'Physical AI starter guide',
    resultSub: '+ 100 use cases',
    resultLogo: {"name": "Claude", "kind": "fill", "color": "#D97757", "path": "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z"}, // the brand the freebie is about, drawn bare (no tile). images[1] = a real cover/screenshot instead
    tag: 'FREE',
    sent: 'Sent to your DMs',
    avatarIcon: {"name":"Instagram","kind":"fill","color":"#FF0069","path":"M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"},
    accent: '#D8613F',
    y: 0.78, // vertical centre of the search bar as a fraction of the frame; 'auto' = just under the face
    captionY: 0.685, // where the editor puts the caption while this is on screen: just above the COMMENT label
    typeSpeed: 9, // letters per second
  },
  fonts: ['Inter', 'JetBrains Mono'],
  duration: 3.8,
};

const SANS = 'Inter, -apple-system, "Helvetica Neue", sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, monospace';
const SEARCH = 'M21 21l-4.34-4.34M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0z';
const CHECK = 'M20 6 9 17l-5-5';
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

export default function draw(ctx, fx) {
  const p = fx.props || {};
  const { width: W, height: H, u, t, ease, clamp } = fx;
  const kw = String(p.keyword || '').toUpperCase();
  const acc = p.accent || '#D8613F';
  const speed = +p.typeSpeed || 9;
  const bw = W * 0.72, bh = 96 * u, bx = (W - bw) / 2;
  const f = fx.face;
  const yc = p.y !== 'auto' && +p.y ? H * +p.y : f ? clamp((f.y + f.h * 0.75) / H, 0.6, 0.78) * H : H * 0.72;
  const by = yc - bh / 2;

  // "COMMENT" pill above the bar, in the caption style.
  const lk = ease.outBack(clamp(t / 0.3));
  if (p.label && lk > 0) {
    ctx.save(); ctx.globalAlpha = clamp(lk * 2);
    ctx.font = `700 ${30 * u}px ${MONO}`; try { ctx.letterSpacing = `${2 * u}px`; } catch (e) { /* */ }
    const lw = ctx.measureText(p.label).width + 36 * u, lh = 52 * u;
    ctx.translate(bx + lw / 2, by - 44 * u); ctx.scale(0.85 + 0.15 * lk, 0.85 + 0.15 * lk);
    ctx.fillStyle = '#141414'; rr(ctx, -lw / 2, -lh / 2, lw, lh, 9 * u); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.label, 0, 2 * u);
    ctx.restore();
  }

  const k = ease.outBack(clamp((t - 0.1) / 0.35));
  if (k <= 0) return;
  ctx.save();
  ctx.translate(W / 2, by + bh / 2); ctx.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k); ctx.translate(-W / 2, -(by + bh / 2));
  ctx.globalAlpha = clamp(k * 2);
  ctx.shadowColor = 'rgba(0,0,0,0.24)'; ctx.shadowBlur = 34 * u; ctx.shadowOffsetY = 10 * u;
  ctx.fillStyle = '#fff'; rr(ctx, bx, by, bw, bh, bh / 2); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(0,0,0,0.06)'; ctx.lineWidth = 1.5 * u; rr(ctx, bx, by, bw, bh, bh / 2); ctx.stroke();
  // Avatar: profile photo, else the real Instagram mark in its own gradient (no backing disc).
  const av = 58 * u, avx = bx + 20 * u + av / 2, avy = by + bh / 2;
  const img = (fx.images || [])[0];
  if (img) {
    ctx.save(); ctx.beginPath(); ctx.arc(avx, avy, av / 2, 0, Math.PI * 2); ctx.clip();
    const s = Math.max(av / img.width, av / img.height); ctx.drawImage(img, avx - (img.width * s) / 2, avy - (img.height * s) / 2, img.width * s, img.height * s);
    ctx.restore();
  } else if (p.avatarIcon && p.avatarIcon.path) {
    const m = av * 0.78;
    ctx.save(); ctx.translate(avx - m / 2, avy - m / 2); ctx.scale(m / 24, m / 24);
    const g2 = ctx.createLinearGradient(0, 24, 24, 0);
    g2.addColorStop(0, '#FEDA75'); g2.addColorStop(0.3, '#FA7E1E'); g2.addColorStop(0.6, '#D62976'); g2.addColorStop(1, '#4F5BD5');
    ctx.fillStyle = g2; ctx.fill(new Path2D(p.avatarIcon.path)); ctx.restore();
  }
  // Typed keyword + caret.
  const n = Math.min(kw.length, Math.floor(Math.max(0, t - 0.4) * speed));
  const typed = kw.slice(0, n);
  ctx.fillStyle = '#141414'; ctx.font = `800 ${40 * u}px ${SANS}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  try { ctx.letterSpacing = `${0.5 * u}px`; } catch (e) { /* */ }
  const tx = avx + av / 2 + 22 * u;
  if (!typed) { ctx.fillStyle = '#A8A8A4'; ctx.font = `500 ${34 * u}px ${SANS}`; ctx.fillText('Comment a keyword…', tx, avy + 2 * u); ctx.fillStyle = '#141414'; }
  else ctx.fillText(typed, tx, avy + 2 * u);
  const done = n >= kw.length;
  const blink = done ? Math.floor(t * 2.4) % 2 === 0 : true;
  if (blink) { const cw = typed ? ctx.measureText(typed).width : 0; ctx.fillStyle = acc; ctx.fillRect(tx + cw + 5 * u, avy - 24 * u, 3.5 * u, 48 * u); }
  // Search glass on the right.
  drawIcon(ctx, { kind: 'stroke', path: SEARCH }, bx + bw - 54 * u, avy, 36 * u, '#8A8A86', 2.4);
  ctx.restore();

  // Result card, after the word is typed.
  const typedAt = 0.4 + kw.length / speed;
  const rk = ease.outBack(clamp((t - typedAt - 0.12) / 0.35));
  if (rk > 0 && p.resultTitle) {
    const tapAt = typedAt + 0.85;
    const press = clamp((t - tapAt) / 0.12) * (1 - clamp((t - tapAt - 0.16) / 0.18));
    const rw = bw * 0.95, rh = 116 * u, rx = (W - rw) / 2, ry = by + bh + 18 * u - (1 - rk) * 22 * u;
    ctx.save(); ctx.globalAlpha = clamp(rk * 2);
    ctx.translate(W / 2, ry + rh / 2); const sc = 1 - press * 0.035; ctx.scale(sc, sc); ctx.translate(-W / 2, -(ry + rh / 2));
    ctx.shadowColor = 'rgba(0,0,0,0.2)'; ctx.shadowBlur = 26 * u; ctx.shadowOffsetY = 8 * u;
    ctx.fillStyle = '#fff'; rr(ctx, rx, ry, rw, rh, 24 * u); ctx.fill();
    ctx.shadowColor = 'transparent';
    // Highlight sweep once it lands.
    const sw = clamp((t - typedAt - 0.4) / 0.5);
    if (sw > 0 && sw < 1) {
      ctx.save(); rr(ctx, rx, ry, rw, rh, 24 * u); ctx.clip();
      const gx = rx - rw * 0.3 + sw * rw * 1.6;
      const g = ctx.createLinearGradient(gx - 80 * u, 0, gx + 80 * u, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(216,97,63,0.10)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh); ctx.restore();
    }
    // Thumb: the freebie's real cover (images[1]) as a rounded photo, else the brand logo bare.
    const ic = 72 * u, ix = rx + 24 * u, iy = ry + (rh - ic) / 2;
    const cover = (fx.images || [])[1];
    if (cover) {
      ctx.save(); rr(ctx, ix, iy, ic, ic, 14 * u); ctx.clip();
      const s = Math.max(ic / cover.width, ic / cover.height);
      ctx.drawImage(cover, ix + ic / 2 - (cover.width * s) / 2, iy + ic / 2 - (cover.height * s) / 2, cover.width * s, cover.height * s);
      ctx.restore();
    } else drawIcon(ctx, p.resultLogo, ix + ic / 2, iy + ic / 2, ic * 0.9);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const textX = ix + ic + 20 * u;
    let tagW = 0;
    if (p.tag) {
      ctx.font = `800 ${20 * u}px ${SANS}`; try { ctx.letterSpacing = `${1.5 * u}px`; } catch (e) { /* */ }
      tagW = ctx.measureText(p.tag).width + 26 * u;
      const th = 38 * u, tgx = rx + rw - 22 * u - tagW, tgy = ry + rh / 2 - th / 2;
      ctx.fillStyle = 'rgba(31,157,69,0.12)'; rr(ctx, tgx, tgy, tagW, th, th / 2); ctx.fill();
      ctx.fillStyle = '#1F9D45'; ctx.textAlign = 'center'; ctx.fillText(p.tag, tgx + tagW / 2, tgy + th / 2 + u);
      ctx.textAlign = 'left'; try { ctx.letterSpacing = '0px'; } catch (e) { /* */ }
    }
    const maxT = rx + rw - textX - tagW - 36 * u;
    ctx.fillStyle = '#141414'; ctx.font = `700 ${30 * u}px ${SANS}`;
    ctx.fillText(p.resultTitle, textX, ry + rh / 2 - (p.resultSub ? 16 * u : 0), maxT);
    if (p.resultSub) { ctx.fillStyle = acc; ctx.font = `600 ${24 * u}px ${SANS}`; ctx.fillText(p.resultSub, textX, ry + rh / 2 + 21 * u, maxT); }
    // Tap ripple.
    const rp = clamp((t - tapAt) / 0.45);
    if (rp > 0 && rp < 1) {
      const px = rx + rw * 0.62, py = ry + rh / 2;
      ctx.save(); rr(ctx, rx, ry, rw, rh, 24 * u); ctx.clip();
      ctx.fillStyle = `rgba(20,20,20,${0.1 * (1 - rp)})`; ctx.beginPath(); ctx.arc(px, py, 30 * u + rp * rw * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = `rgba(255,255,255,${0.9 * (1 - rp)})`; ctx.strokeStyle = `rgba(20,20,20,${0.25 * (1 - rp)})`; ctx.lineWidth = 2 * u;
      ctx.beginPath(); ctx.arc(px, py, 26 * u * (1 - 0.3 * rp), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();

    // Sent confirmation.
    const sk = ease.outBack(clamp((t - tapAt - 0.3) / 0.35));
    if (p.sent && sk > 0) {
      ctx.save(); ctx.globalAlpha = clamp(sk * 2);
      ctx.font = `700 ${28 * u}px ${SANS}`;
      const sw2 = ctx.measureText(p.sent).width + 92 * u, sh = 62 * u, sy = ry + rh + 22 * u;
      ctx.translate(W / 2, sy + sh / 2); ctx.scale(0.8 + 0.2 * sk, 0.8 + 0.2 * sk);
      ctx.shadowColor = 'rgba(0,0,0,0.2)'; ctx.shadowBlur = 18 * u; ctx.shadowOffsetY = 5 * u;
      ctx.fillStyle = '#1F9D45'; rr(ctx, -sw2 / 2, -sh / 2, sw2, sh, sh / 2); ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.arc(-sw2 / 2 + 34 * u, 0, 18 * u, 0, Math.PI * 2); ctx.fill();
      const ck = clamp((t - tapAt - 0.45) / 0.25);
      ctx.save(); ctx.translate(-sw2 / 2 + 34 * u - 11 * u, -11 * u); ctx.scale(22 * u / 24, 22 * u / 24);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.setLineDash([24, 24]); ctx.lineDashOffset = 24 * (1 - ck); ctx.stroke(new Path2D(CHECK)); ctx.restore();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(p.sent, -sw2 / 2 + 64 * u, 2 * u);
      ctx.restore();
    }
  }
}

