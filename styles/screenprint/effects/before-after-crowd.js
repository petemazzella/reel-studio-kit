// Built by build.mjs from source/before-after-crowd.js. Edit that file, not this one.
// Screenprint · Before and after crowd. Two numbers shown as people hopping onto a cake, one each.
export const meta = {
  name: 'Before and after crowd',
  category: 'Screenprint',
  description: 'Full-page drawing with the speaker cut out inside it: two numbers shown as crowds of little customers hopping onto a small and a big tiered cake, one person each, counting up. For a real before and after. Only use numbers the speaker says.',
  props: { before: 12, beforeLabel: 'BEFORE', after: 31, afterLabel: 'AFTER', beforeAt: 0.3, afterAt: 1.5, captionY: 0.445 },
  fonts: ['Barlow Condensed'],
  needs: ['person'],
  duration: 5,
};

export default function draw(ctx, fx) {
 page(ctx, fx, { shadow: PLUM, back: (p, t) => {
seed=66;
 const f=ridge([[0,730],[340,690],[700,660],[1080,560]]);land(f,BLUE);for(let i=0;i<150;i++){const x=rr(0,1080),y=f(x)+rr(8,220);dry(x,y,x+rr(40,110),y+rr(14,34),14,PAPER,3,.45,5)}
 land(ridge([[0,838],[1080,838]]),GREEN);for(let i=0;i<120;i++)tuft(R()<.5?rr(0,140):rr(930,1070),rr(880,1640));
 const tier=(X,w,top,bot,drip)=>{P(`M${X-w/2-6} ${top}H${X+w/2+6}V${bot}H${X-w/2-6}Z`,PLUM);P(`M${X-w/2+2} ${top+6}H${X+w/2-2}V${bot-5}H${X-w/2+2}Z`,CARD);
  let d=`M${X-w/2-6} ${top-3}H${X+w/2+6}V${top+18}`;const n=Math.round(w/34),s=(w+12)/n;for(let i=n;i>0;i--){const x=X-w/2-6+i*s,l=rr(14,38);d+=`C${x} ${top+20+l} ${x-s} ${top+20+l} ${x-s} ${top+20}`}P(d+'Z',drip);
  for(let i=0;i<w/16;i++){const x=X-w/2+8+i*16;cut(x,bot-8,x+rr(2,6),bot-rr(18,34),4,PLUM)}};
 const plate=(X,w,y)=>{P(`M${X-w/2} ${y}H${X+w/2}L${X+w/2-26} ${y+18}H${X-w/2+26}Z`,PLUM)};
 const split=(n,w)=>{const s=w.reduce((a,x)=>a+x,0);let left=n;return w.map((x,i)=>{const k=i===w.length-1?left:Math.min(left,Math.round(n*x/s));left-=k;return k})};
 const crowd=(X,w,y,n,h,ink,from,all,t0,t1)=>{for(let i=0;i<n;i++){const at=t0+(t1-t0)*(from+i)/all,k=(t-at)/.16;if(k<0){R();R();R();R();continue}
  person(X-w/2+(i+.5)*w/n,y+rr(-2,1)+(1-ez(k))*-46,h*rr(.93,1.07),ink,{v:(i*7+n)%6,gap:6,gapInk:CARD,flip:R()<.5})}};
 const count=(v,t0,t1)=>Math.round(v*cl((t-t0)/(t1-t0)+.02));
 const X2=700,X1=196,a=+p.before,z=+p.after,A=Math.min(a,24),Z=Math.min(z,50),b0=+p.beforeAt,b1=b0+.7,a0=+p.afterAt,a1=a0+.95;
 tier(X2,250,520,632,RED);tier(X2,440,628,736,RED);tier(X2,610,732,832,RED);plate(X2,680,830);
 // One person per customer, up to 24 and 50. The bottom step fills first.
 const [r0,r1,r2]=split(Z,[21,14,8]);
 crowd(X2,236,520,r2,74,RED,r0+r1,Z,a0,a1);crowd(X2,436,630,r1,74,PLUM,r0,Z,a0,a1);crowd(X2,606,734,r0,74,RED,0,Z,a0,a1);seed=99;
 tier(X1,150,690,770,GREEN);tier(X1,262,764,832,GREEN);plate(X1,310,830);
 const [l0,l1]=split(A,[11,6]);crowd(X1,146,690,l1,68,GREEN,l0,A,b0,b1);crowd(X1,262,766,l0,68,GREEN,0,A,b0,b1);
 if(t>=b0)T(String(count(a,b0,b1)),X1,562,116,PLUM,'center',280);T(p.beforeLabel,X1,606,46,PLUM,'center',290);
 if(t>=a0)T(String(count(z,a0,a1)),X2,378,178,RED,'center',560);T(p.afterLabel,X2,434,58,PLUM,'center',560);
 }, front: (p, t) => {
seed=7;foot() } });
}

// ---------- ink kit: the page, the carving and the people shared by every Screenprint scene ----------
const PLUM = '#3A1840', BLUE = '#1F5FA8', GREEN = '#1E4A35', RED = '#E2482F', CARD = '#FFF8EA', PAPER = '#F8E9CA', W = 1080, H = 1920;
let c, seed = 1;
const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; // same marks every time
const rr = (a, b) => a + (b - a) * R();
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ez = (x) => 1 - Math.pow(1 - cl(x), 3);
const P=(d,ink)=>{c.fillStyle=ink;c.fill(new Path2D(d))};
const L=(d,ink,w)=>{c.strokeStyle=ink;c.lineWidth=w;c.stroke(new Path2D(d))};
const O=(x,y,r,ink,r2)=>{c.fillStyle=ink;c.beginPath();c.ellipse(x,y,r,r2||r,0,0,7);c.fill()};
const clip=(d,fn)=>{c.save();c.clip(new Path2D(d));fn();c.restore()};
// Heavy capitals, shrunk to fit max pixels wide.
const T=(s,x,y,size,ink,al='left',max=960)=>{const f=(z)=>`800 ${z}px "Barlow Condensed", sans-serif`;c.font=f(size);const w=c.measureText(s).width;if(w>max)c.font=f(size*max/w);c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=ink;c.fillText(s,x,y)};

// The whole look: drawing, then the speaker cut out with a printed edge, then more drawing in front.
function page(ctx, fx, { back, front, shadow, x: px = 540, y: py = 1262 }) {
  const { u, width: w, height: h, props: p } = fx, t = Math.floor(fx.t * 10 + 1e-6) / 10; // redrawn 10 times a second, like stop motion
  ctx.save();
  // Paper with a little grain.
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 0.5; ctx.drawImage(grain(fx, 'paper'), 0, 0); ctx.globalAlpha = 1;
  const z = 1.012 + 0.012 * fx.t / Math.max(1, fx.duration);
  const layer = (name, fn, k, dy = 0) => {
    const cv = fx.canvas(name); c = cv.getContext('2d'); c.save(); c.clearRect(0, 0, w, h); c.scale(u, u); c.lineCap = c.lineJoin = 'round'; fn(p, t); c.restore();
    c.save(); c.globalCompositeOperation = 'destination-out'; c.drawImage(grain(fx, 'holes'), 0, 0); c.restore(); // ink that didn't take
    ctx.drawImage(cv, w / 2 * (1 - k), h * 0.47 * (1 - k) + dy, w * k, h * k);
  };
  layer('back', back, z);
  const face = fx.face, who = fx.person();
  if (face) {
    const low = (1800 - py) * u / Math.max(1, h - face.y); // the footage has to reach down behind the front drawing
    const s = Math.max(cl(560 * u / face.h, 0.7, 1.3), Math.min(low, 1.6)), X = px * u - face.x * s, Y = py * u - face.y * s;
    if (who) {
      const tint = (name, ink) => { const cv = fx.canvas(name), g = cv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.drawImage(who, X, Y, w * s, h * s); g.globalCompositeOperation = 'source-in'; g.fillStyle = ink; g.fillRect(0, 0, w, h); return cv; };
      const sh = tint('shadow', shadow), edge = tint('edge', PLUM);
      for (let i = 0; i < 12; i++) ctx.drawImage(sh, 17 * u + Math.cos(i * Math.PI / 6) * 6 * u, 13 * u + Math.sin(i * Math.PI / 6) * 6 * u);
      for (let i = 0; i < 16; i++) ctx.drawImage(edge, Math.cos(i * Math.PI / 8) * 6 * u, Math.sin(i * Math.PI / 8) * 6 * u);
      ctx.drawImage(who, X, Y, w * s, h * s);
    } else if (fx.video()) { // no cut-out available: a printed card
      const b = [160 * u, 880 * u, 760 * u, 900 * u];
      ctx.fillStyle = shadow === PLUM ? BLUE : shadow; fx.roundRect(b[0] + 16 * u, b[1] + 16 * u, b[2], b[3], 16 * u); ctx.fill();
      ctx.save(); fx.roundRect(...b, 16 * u); ctx.clip(); ctx.drawImage(fx.video(), X, Y, w * s, h * s); ctx.restore();
      ctx.strokeStyle = PLUM; ctx.lineWidth = 7 * u; fx.roundRect(...b, 16 * u); ctx.stroke();
    }
  }
  // The front rises into place, except on a video's first frame.
  const up = fx.outTime - fx.t < 0.05 ? 1 : ez((fx.t - 0.1) / 0.43);
  layer('front', front, z + 0.012, (85 + 620 * (1 - up)) * u);
  ctx.restore();
}
// Print wear, drawn once per size: specks and dry streaks, thicker in some areas than others.
function grain(fx, kind) {
  const cv = fx.canvas(`grain-${kind}`); if (cv.inked === cv.width) return cv;
  const g = cv.getContext('2d'), u = fx.u; seed = kind === 'holes' ? 7 : 19; g.clearRect(0, 0, cv.width, cv.height); cv.inked = cv.width;
  if (kind === 'paper') { for (let i = 0; i < 9000; i++) { g.fillStyle = i % 2 ? 'rgba(120,80,30,.13)' : 'rgba(255,255,255,.3)'; g.fillRect(rr(0, W) * u, rr(0, H) * u, rr(1, 3) * u, rr(1, 3) * u); } return cv; }
  const thin = (x, y) => 0.5 + 0.5 * Math.sin(x / 210 + 1.3 * Math.sin(y / 260)) * Math.sin(y / 180 + 2);
  g.fillStyle = 'rgba(0,0,0,.85)';
  for (let i = 0; i < 26000; i++) { const x = rr(0, W), y = rr(0, H), k = thin(x, y), r = rr(0.5, 1.6); if (R() < 0.25 + 0.75 * k) g.fillRect(x * u, y * u, r * u * 1.3, r * u); }
  for (let i = 0; i < 3600; i++) { const x = rr(-20, W), y = rr(0, H), k = thin(x, y); if (R() < 0.15 + 0.7 * k) { g.beginPath(); g.ellipse(x * u, y * u, rr(4, 17) * u, rr(0.5, 1.4) * u, 0, 0, 7); g.fill(); } }
  return cv;
}
// One carved/brushed stroke: swells in the middle, tapers at the ends, wobbles.
function cut(x0,y0,x1,y1,w,ink,bend=0){const n=8,dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,a=[],b=[];
 for(let i=0;i<=n;i++){const t=i/n,h=w*.5*Math.pow(Math.sin(Math.PI*(.04+.92*t)),.7)*rr(.7,1.2),q=Math.sin(Math.PI*t)*bend+rr(-.5,.5)*w*.25;a.push([x0+dx*t+nx*(q+h),y0+dy*t+ny*(q+h)]);b.unshift([x0+dx*t+nx*(q-h),y0+dy*t+ny*(q-h)])}
 c.fillStyle=ink;c.beginPath();[...a,...b].forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.fill()}
// Dry brush: a bundle of broken bristle lines along a direction.
function dry(x0,y0,x1,y1,width,ink,n=14,gap=.35,w=5){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l;
 for(let i=0;i<n;i++){const o=(i/(n-1)-.5)*width+rr(-3,3);let t=rr(0,.12);while(t<1){const e=Math.min(1,t+rr(.08,.4));if(R()>gap)cut(x0+dx*t+nx*o,y0+dy*t+ny*o,x0+dx*e+nx*o,y0+dy*e+ny*o,rr(.4,1.3)*w,ink,rr(-3,3));t=e+rr(.01,.08)}}}
// A ridge line as a function of x, plus its filled path.
const ridge=(pts)=>x=>{for(let i=1;i<pts.length;i++)if(x<=pts[i][0]){const [a,b]=[pts[i-1],pts[i]],t=(x-a[0])/(b[0]-a[0]),s=t*t*(3-2*t);return a[1]+(b[1]-a[1])*s}return pts.at(-1)[1]};
const land=(f,ink,to=H)=>{let d=`M-10 ${to}`;for(let x=-10;x<=1090;x+=10)d+=`L${x} ${f(Math.max(0,Math.min(1080,x)))+rr(-2,2)}`;d+=`L1090 ${to}Z`;P(d,ink);return d};
function pine(x,y,h,ink){const w=h*.36;L(`M${x} ${y}V${y-h}`,ink,h*.035);for(let i=0;i<26;i++){const t=i/25,yy=y-h*.08-t*h*.9,s=w*(1-t)*rr(.7,1.15)+2;for(const k of[-1,1])for(let j=0;j<2;j++)cut(x,yy-h*.03,x+k*s*rr(.6,1),yy+h*rr(.02,.07),h*.045,ink,k*3)}}
// Small customer. h = height, y = feet. Cream halo of bare paper separates overlaps.
function person(x,y,h,ink,o={}){const s=h/100,f=o.flip?-1:1;c.save();c.translate(x,y);c.scale(s*f,s);const v=o.v??Math.floor(R()*6);
 const body=v%3==0?'M-13 -68Q0 -78 13 -68L20 -26Q0 -20 -20 -26Z':v%3==1?'M-15 -67Q0 -78 15 -67L15 -30L-15 -30Z':'M-12 -68Q0 -78 12 -68L16 -44L13 -28L-13 -28L-16 -44Z';
 const legs=v%2?'M-7 -32L-9 0L-2 0M7 -32L8 0L15 0':'M-6 -32L-13 -2L-6 0M6 -32L12 -2L19 0';
 const arm=v==1?'M12 -62L24 -46L20 -34':v==2?'M11 -62L24 -74L30 -86':v==4?'M-12 -62L-20 -40':'M12 -62L20 -42L14 -34';
 const draw=(k,g)=>{c.fillStyle=k;c.strokeStyle=k;const b=new Path2D(body);c.fill(b);if(g){c.lineWidth=g;c.stroke(b)}c.lineWidth=8+(g||0);c.stroke(new Path2D(legs));c.lineWidth=6.5+(g||0);c.stroke(new Path2D(arm));c.beginPath();c.ellipse(1,-86,10+(g||0)/2,12+(g||0)/2,0,0,7);c.fill();
  if(v==0){c.beginPath();c.ellipse(-8,-86,7+(g||0)/2,13+(g||0)/2,.2,0,7);c.fill()} if(v==3){c.fillRect(-15-(g||0)/2,-93,32+(g||0),5);c.fillRect(-9,-104,19,13)} if(v==5){c.beginPath();c.ellipse(-4,-100,7+(g||0)/2,6+(g||0)/2,0,0,7);c.fill()}};
 if(o.gap!==0){draw(o.gapInk||PAPER,o.gap||7)}draw(ink);
 if(h<80){c.restore();return}c.strokeStyle=o.gapInk||PAPER;c.lineWidth=2.6;if(v%3!=2)c.stroke(new Path2D('M-3 -66L-2 -32'));c.stroke(new Path2D('M-9 -73Q1 -69 10 -73'));c.restore()}
const tuft=(x,y)=>{const k=rr(-6,6);for(let j=0;j<3;j++)cut(x+j*7,y,x+j*7+k+(j-1)*5,y-rr(14,30),rr(3,5.5),PAPER)};
function foot(a=GREEN,b=BLUE,road,left){const f=ridge([[0,1610],[300,1655],[640,1690],[1080,1630]]);land(f,a);for(let i=0;i<70;i++){const x=rr(0,1070);tuft(x,f(x)+rr(36,130))}
 for(const[x,h]of left?[[50,330],[124,230]]:[[60,230],[120,160],[1000,200],[1050,260]])pine(x,f(x)+40,h,a);
 const w=ridge([[0,1790],[1080,1775]]);land(w,road?PAPER:b);for(let i=0;i<(road?0:46);i++){const x=rr(0,1080),y=rr(1800,1910);cut(x,y,x+rr(40,130),y,rr(3,7),PAPER)}}
