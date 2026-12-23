// Built by build.mjs from source/line-out-the-door.js. Edit that file, not this one.
// Screenprint · Line out the door. A queue winds from a small shop up over the hill and keeps walking.
export const meta = {
  name: 'Line out the door',
  category: 'Screenprint',
  description: 'Full-page drawing with the speaker cut out inside it: a small shop, customers queueing out of the door and away over the hill, and more of them crossing in front of the speaker. Headline readable on the first frame. For more demand, inquiries or customers.',
  props: { title: ['MORE CUSTOMERS', 'THAN CHAIRS'], shop: 'BAKERY', sign: 'OPEN', captionY: 0.443 },
  fonts: ['Barlow Condensed'],
  needs: ['person'],
  duration: 5,
};

export default function draw(ctx, fx) {
 page(ctx, fx, { shadow: PLUM, back: (p, t) => {
seed=11;
 // sun
 O(880,425,70,RED);for(let i=0;i<17;i++){const a=i/17*6.283+t*.25;cut(880+Math.cos(a)*88,425+Math.sin(a)*88,880+Math.cos(a)*rr(114,136),425+Math.sin(a)*rr(114,136),10,RED)}
 p.title.slice(0,2).forEach((s,i)=>T(s,64,333+i*84,90,PLUM,'left',700));
 const far=ridge([[0,560],[300,500],[620,440],[860,430],[1080,470]]),mid=ridge([[0,640],[420,640],[640,560],[900,540],[1080,600]]),near=ridge([[0,790],[1080,790]]);
 land(far,BLUE);for(let i=0;i<60;i++){const x=rr(300,1080),y=far(x)+rr(6,90);dry(x,y,x+rr(30,90),y+rr(12,30),10,PAPER,3,.4,4)}
 land(mid,GREEN);for(let i=0;i<50;i++){const x=rr(560,1080),y=mid(x)+rr(10,240);cut(x,y,x+rr(20,60),y+rr(-4,12),4,PAPER)}
 for(const[x,h]of[[1010,110],[1058,150],[590,90],[960,70]])pine(x,mid(x)+18,h,GREEN);
 // path: a cream ribbon winding from the shop to the hill
 P('M0 800L1080 800L1080 716C1020 690 760 706 700 672C660 640 820 622 930 606C1000 592 960 560 868 545L842 545C900 566 930 578 860 590C720 606 560 634 600 690C620 730 700 742 520 752L0 752Z',PAPER);
 // bakery
 c.save();c.translate(56,790);c.scale(.94,.84);c.translate(-56,-790);
 const x0=56,x1=500;P(`M${x0} 790V440L${x0+20} 420H${x1-20}L${x1} 440V790Z`,PAPER);
 P(`M${x0} 442H${x1}V500H${x0}Z`,PLUM);T(p.shop,(x0+x1)/2,490,56,PAPER,'center',410);
 P(`M${x0-8} 442L${x0+14} 404H${x1-14}L${x1+8} 442Z`,RED);for(let i=0;i<20;i++)cut(x0+20+i*21,410,x0+14+i*21,438,4,PAPER);
  // awning
 for(let i=0;i<9;i++){const w=(x1-x0+24)/9,a=x0-12+i*w;P(`M${a+6} 508H${a+w+ (i<8?0:-6)}L${a+w} 566A${w/2} 22 0 0 1 ${a} 566Z`,i%2?PAPER:GREEN)}L(`M${x0-12} 566V566M${x0-6} 508H${x1+6}`,PLUM,5);
 // cakes on show, door
 P('M84 604H318V740H84Z',PLUM);P('M94 614H308V730H94Z',PAPER);
 const ck=(x,y,s,k)=>{P(`M${x-34*s} ${y}V${y-26*s}H${x+34*s}V${y}Z M${x-22*s} ${y-30*s}V${y-52*s}H${x+22*s}V${y-30*s}Z`,k);O(x,y-60*s,6*s,RED);L(`M${x-34*s} ${y-16*s}q8 9 17 0t17 0t17 0t17 0`,PAPER,3)};
 ck(140,724,1,BLUE);ck(210,724,1.25,PLUM);ck(272,724,.9,GREEN);
 P('M350 604H462V790H350Z',RED);P('M368 622H444V690H368Z',PAPER);O(452,712,6,PAPER);T(p.sign,406,668,34,PLUM,'center',70);
 for(let i=0;i<34;i++){const x=R()<.5?rr(62,80):rr(468,494),y=rr(610,780);cut(x-8,y,x+8,y,4,PLUM)}
 L(`M${x0} 500V790M${x1} 500V790`,PLUM,6);
 c.restore();
 // the queue walks: every person keeps their id, colour and shape while they move along the path
 const q=[[838,540,26],[856,548,30],[876,554,32],[900,562,34],[922,572,36],[936,584,39],[915,598,42],[880,606,45],[842,612,47],[802,620,50],[760,630,53],[718,642,57],[684,658,61],[664,682,67],[688,706,73],[732,722,79],[784,732,85],[842,742,92],[902,754,99],[964,768,106],[1026,786,114],[970,792,122],[890,796,124],[806,794,126],[722,792,126],[640,792,128],[560,790,128],[480,790,128],[392,788,126]];
 const go=t*1.5,n=q.length-1;
 for(let id=-14;id<=n;id++){const u=id+go;if(u<0||u>=n)continue;const a=Math.floor(u),f=u-a,A=q[a],B=q[a+1],x=A[0]+(B[0]-A[0])*f,h=A[2]+(B[2]-A[2])*f,y=A[1]+(B[1]-A[1])*f-Math.abs(Math.sin(u*6.28+id))*h*.035;
  const front=id>=21,ink=front?[PLUM,RED,BLUE,RED,PLUM,RED,PLUM][id-21]:id%7==4?PLUM:RED;person(x,y,h,ink,{v:((id*5+30)%6),gap:8,flip:B[0]<A[0]})}
 seed=77;
 // ground round the card
 land(ridge([[0,800],[1080,800]]),GREEN);for(let i=0;i<120;i++)tuft(R()<.5?rr(0,140):rr(930,1070),rr(840,1640));
 }, front: (p, t) => {
seed=5;foot(GREEN,BLUE,1);
 // more customers crossing in front of the speaker's shoulders
 for(let i=0;i<9;i++){const x=1190+i*150-t*95-i%2*30,h=[190,176,200,184,196,180,192,186,198][i];if(x<-80||x>1160)continue;person(x,1835+i%3*8-Math.abs(Math.sin(t*5+i))*6,h,[RED,PLUM,RED,RED,PLUM,RED,RED,RED,PLUM][i],{v:[0,3,1,5,2,3,0,1,5][i],gap:12,flip:1})}
 for(let i=0;i<5;i++){const x=60+i*190-t*95,h=[186,198,180,194,188][i];if(x<-80)continue;person(x,1838-Math.abs(Math.sin(t*5+i+2))*6,h,[RED,RED,PLUM,RED,RED][i],{v:[5,0,1,3,2][i],gap:12,flip:1})} } });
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
