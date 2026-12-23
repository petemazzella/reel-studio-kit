// Built by build.mjs from source/behemoth-form.js. Edit that file, not this one.
// Screenprint · Behemoth form. A form climbs out of the ground until the tiny customer drops their hat.
export const meta = {
  name: 'Behemoth form',
  category: 'Screenprint',
  description: 'Full-page drawing with the speaker cut out inside it: a giant form rises out of the ground over one tiny person whose hat falls off. images[0] = a tall screenshot of the real form (a drawn one is used without it). For long forms, paperwork, or anything overwhelming.',
  props: { captionY: 0.443 },
  fonts: ['Barlow Condensed'],
  needs: ['person'],
  duration: 4,
};

export default function draw(ctx, fx) {
 page(ctx, fx, { shadow: PLUM, x: 492, back: (p, t) => {
seed=33;
 for(let k=0;k<5;k++){const y=[230,280,500,560,700][k],x=[-40,-120,-90,-30,-60][k]-t*10;dry(x,y,x+[330,300,330,300,280][k],y,[44,40,48,34,30][k],BLUE,9,.2,9)}
 for(let k=0;k<3;k++)dry(820+t*10,210+k*190,1130+t*10,200+k*190,46,BLUE,10,.3,7);
 const m=ridge([[0,800],[200,700],[420,820],[760,850],[960,700],[1080,740]]);land(m,BLUE);for(let i=0;i<70;i++){const x=rr(0,1080),y=m(x)+rr(4,80);cut(x,y,x+rr(-30,30),y+rr(26,60),rr(4,9),PAPER)} // the form climbs out of the ground and does not stop. images[0] = a tall screenshot of the real one
 const img=fx.images[0],h=img?620*img.height/img.width:2200,top=980-890*ez(t/1.35)-Math.min(400*Math.max(0,t-1)/2.1,Math.max(0,h-890));
 P(`M258 ${top+14}h632v${h+12}h-632Z`,PLUM);P(`M234 ${top-6}h632v${h+12}h-632Z`,PLUM);
 if(img)c.drawImage(img,240,top,620,h);else{P(`M240 ${top}h620v${h}h-620Z`,CARD);
  for(let y=top+30,i=0;y<Math.min(top+h-60,1000);i++){L(`M272 ${y+10}h${rr(120,300)}`,PLUM,9);y+=40;if(i%3==2){for(let j=0;j<2;j++){L(`M272 ${y}h540v48h-540Z`,PLUM,4);y+=66}}else for(let j=0;j<4;j++){for(let q=0;q<3;q++){L(`M${272+q*186} ${y}h20v20h-20Z`,PLUM,3.5);L(`M${304+q*186} ${y+11}h${rr(50,118)}`,PLUM,5)}y+=36}y+=16}}
 seed=34;const f=ridge([[0,862],[130,838],[260,866],[540,930],[1080,900]]);land(f,GREEN);for(let i=0;i<230;i++){const x=rr(0,1070);tuft(x,f(x)+rr(40,760))}
 for(const[x,h]of[[1050,220],[992,130]])pine(x,f(x)+30,h,GREEN);
 for(let i=0;i<20;i++)cut(258+i*30,900+i%3*5,214+i*30,960,15,PLUM);
 c.save();c.translate(122,846);c.scale(1.55,1.55);const g=(k,e)=>{c.fillStyle=k;c.strokeStyle=k;L('M-7 -36L-10 0L0 0M6 -36L8 0L18 0',k,9+e);const b=new Path2D('M-15 -76Q-2 -86 11 -76L17 -30H-19Z');c.fill(b);if(e){c.lineWidth=e;c.stroke(b)}c.beginPath();c.ellipse(-6,-94,13+e/2,12+e/2,-.6,0,7);c.fill();L('M8 -72L24 -60L30 -44M-12 -72L-24 -58L-26 -40',k,7+e)};g(PAPER,9);g(RED,0);cut(-1,-74,0,-36,4,PAPER);
 // the hat tips back, then drops behind them
 const d=cl((t-1.4)/.8),hx=-6-d*40,hy=-104+d*d*98-Math.sin(d*3.14)*26;c.translate(hx,hy);c.rotate(-.35-d*2.7);P('M-22 4L-14 4L-12 -14H12L14 4L22 4V10H-22Z',PLUM);c.restore()
 }, front: (p, t) => {
seed=5;foot(GREEN,BLUE,0,1) } });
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
