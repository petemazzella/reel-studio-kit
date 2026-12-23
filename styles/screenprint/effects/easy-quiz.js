// Built by build.mjs from source/easy-quiz.js. Edit that file, not this one.
// Screenprint · Easy quiz. Someone lying on top of a short quiz answers it with one lazy finger.
export const meta = {
  name: 'Easy quiz',
  category: 'Screenprint',
  description: 'Full-page drawing with the speaker cut out inside it: a bearded person lies on top of a quiz, tea beside them, and taps one answer; it slides to the next question. images[0] and images[1] = real screenshots of two steps, about 930 x 374 (drawn cards are used without them). For quizzes, easy booking, low effort.',
  props: { questions: ['WHAT DO YOU NEED?', 'WHEN?'], answers: [['Repair', 'New roof', 'Siding', 'Not sure'], ['This week', 'This month', 'Just looking']], tapAt: 2, captionY: 0.412 },
  fonts: ['Barlow Condensed'],
  needs: ['person'],
  duration: 5,
};

export default function draw(ctx, fx) {
 page(ctx, fx, { shadow: PLUM, x: 524, y: 1310, back: (p, t) => {
seed=55;
 const f=ridge([[0,560],[260,500],[600,560],[860,470],[1080,520]]);land(f,GREEN);for(let i=0;i<150;i++)tuft(rr(0,1070),rr(800,1650));for(let i=0;i<60;i++){const x=rr(0,1080),y=f(x)+rr(8,60);cut(x,y,x+rr(20,60),y+rr(8,20),5,PAPER)}for(const[x,h]of[[1050,190],[1010,120],[18,150]])pine(x,f(x)+20,h,GREEN);
 // the quiz: images[0] = the first question, images[1] = what a tap leads to. Drawn when there are none
 const go=ez((t-p.tapAt-.25)/.45)*930,F=F5;P(`M58 340h942v386h-942Z`,BLUE);P(`M50 332h942v386h-942Z`,PLUM);c.save();c.beginPath();c.rect(F.x,F.y,F.w,F.h);c.clip();
 for(let n=0;n<2;n++){const x=F.x+n*930-go,im=fx.images[n]||(n?fx.images[0]:null);P(`M${x} ${F.y}h930v${F.h}h-930Z`,CARD);if(im){c.drawImage(im,x,F.y,930,930*im.height/im.width);continue}
  T(p.questions[n]||'',x+465,F.y+104,66,PLUM,'center',620);const o=p.answers[n]||[],w=(930-60)/Math.max(1,o.length);
  o.forEach((s,i)=>{const bx=x+30+i*w+8,on=!n&&i==1&&t>p.tapAt;P(`M${bx} ${F.y+150}h${w-16}v190h${16-w}Z`,on?RED:PAPER);L(`M${bx} ${F.y+150}h${w-16}v190h${16-w}Z`,PLUM,5);T(s,bx+w/2-8,F.y+262,46,on?CARD:PLUM,'center',w-44)})}
 c.restore();
seed=56;const y=F5.y-6;
 // the same person, off duty: on his back, one knee up, head propped
 const out=(d,k,w)=>{L(d,PLUM,w+11);L(d,k,w)};
 out(`M610 ${y-26}L846 ${y-20}`,PAPER,24);P(`M838 ${y-30}C842 ${y-74} 858 ${y-88} 872 ${y-78}C876 ${y-50} 870 ${y-20} 868 ${y-4}H840Z`,PAPER);L(`M838 ${y-30}C842 ${y-74} 858 ${y-88} 872 ${y-78}C876 ${y-50} 870 ${y-20} 868 ${y-4}H840`,PLUM,5.5);L(`M842 ${y-44}L872 ${y-52}`,RED,8);
 out(`M694 ${y-150}L748 ${y-22}`,PAPER,24);P(`M734 ${y-26}L764 ${y-30}C796 ${y-26} 812 ${y-14} 810 ${y-2}H738Z`,PAPER);L(`M734 ${y-26}L738 ${y-2}H810C812 ${y-14} 796 ${y-26} 764 ${y-30}`,PLUM,5.5);L(`M770 ${y-28}L764 ${y-2}`,RED,8);
 P(`M352 ${y}C340 ${y-60} 372 ${y-112} 432 ${y-112}C500 ${y-112} 552 ${y-88} 588 ${y-74}L664 ${y-178}Q694 ${y-206} 716 ${y-172}L736 ${y-104}L696 ${y-92}L682 ${y-124}L650 ${y-50}L700 ${y-48}L704 ${y}Z`,GREEN);
 for(let i=0;i<9;i++)cut(424+i*24,y-96+i*4,440+i*26,y-14,rr(4,7),PAPER,9);cut(600,y-70,672,y-168,7,PAPER,-6);cut(622,y-58,690,y-160,5,PAPER,-6);
 c.save();c.translate(686,y-204);c.scale(.95,.95);P('M-24 0C-30 -26 -6 -40 14 -32C22 -46 44 -42 44 -26L58 -20L44 -16C42 6 10 14 -24 0L-50 10L-46 -8Z',BLUE);O(34,-28,3.4,PAPER);cut(-14,-10,16,-8,6,PAPER,-6);L('M4 6V18M14 5V17',PLUM,4);c.restore();
 c.save();c.translate(362,y-158);c.rotate(-.12);c.scale(.8,.8);man(30);c.restore();
 // one lazy arm down to the answer
 const k=+p.tapAt,tap=t>k&&t<k+.25?20:0,lift=t>k+.25?ez((t-k-.25)/.3)*180:0,ax=277,ay=F5.y+F5.h*.5+tap-lift;
 L(`M${ax} ${y-10}V${ay-40}`,PLUM,33);L(`M${ax} ${y-10}V${ay-40}`,PAPER,22);
 P(`M${ax-16} ${ay-46}C${ax-22} ${ay-30} ${ax-20} ${ay-16} ${ax-14} ${ay-10}L${ax-7} ${ay-8}V${ay+18}Q${ax} ${ay+28} ${ax+7} ${ay+18}V${ay-8}L${ax+14} ${ay-12}C${ax+20} ${ay-22} ${ax+18} ${ay-36} ${ax+16} ${ay-46}Z`,PAPER);
 L(`M${ax-16} ${ay-46}C${ax-22} ${ay-30} ${ax-20} ${ay-16} ${ax-14} ${ay-10}L${ax-7} ${ay-8}V${ay+18}Q${ax} ${ay+28} ${ax+7} ${ay+18}V${ay-8}L${ax+14} ${ay-12}C${ax+20} ${ay-22} ${ax+18} ${ay-36} ${ax+16} ${ay-46}`,PLUM,5.5);L(`M${ax-7} ${ay-10}V${ay-24}M${ax+7} ${ay-10}V${ay-22}`,PLUM,4);
 const sl=`M400 ${y-84}C340 ${y-84} 300 ${y-62} 286 ${y-28}L304 ${y+26}L250 ${y+30}C240 ${y-40} 268 ${y-116} 372 ${y-112}Z`;L(sl,PAPER,9);P(sl,GREEN);cut(268,y+8,300,y-66,6,PAPER,-8);cut(282,y+10,308,y-50,4,PAPER,-6);
 // tea on the corner
 P(`M916 ${y}L906 ${y-46}H964L954 ${y}Z`,RED);L(`M962 ${y-38}Q984 ${y-34} 976 ${y-18}Q970 ${y-10} 958 ${y-12}`,RED,8);cut(922,y-60,922,y-104,6,PLUM,7);cut(944,y-60,944,y-112,6,PLUM,7)
 }, front: (p, t) => {
seed=8;foot() } });
}
const F5 = { x: 56, y: 338, w: 930, h: 374 };
// ---------- the fisherman. Face centred on 0,0, about 110 wide. len = beard length
function man(len,sway=0){
 for(const k of[-1,1]){O(k*57,2,12,PLUM,17);O(k*57,2,6,PAPER,10)}
 P('M-58 -40V24C-56 66 -30 84 0 84C30 84 56 66 58 24V-40Z',PLUM);P('M-50 -40V22C-48 58 -26 76 0 76C26 76 48 58 50 22V-40Z',PAPER);
 // beard: same roots, it just keeps going
 const B=60+len,w=58,m=Math.min(1,len/300),e=w*(.62-.2*m);let d=`M-55 14C-58 50 ${-w} 70 ${-w} 84L${-e+sway} ${B-10}`;for(let i=0;i<=6;i++){const x=-e+sway+i*e/3;d+=`L${x} ${B+(i%2?26:6)}`}
 d+=`L${w} 84C${w} 70 58 50 55 14C40 26 24 26 0 26C-24 26 -40 26 -55 14Z`;P(d,PLUM);
 for(let i=0;i<9;i++){const x=(i-4)*11.5;cut(x,60+Math.abs(i-4)*-3,x*.62+sway,B-8-Math.abs(i-4)*4,5,PAPER,(i%2?1:-1)*(4+len*.02))}
 L('M-38 -14L-11 -12M11 -12L38 -14',PLUM,8);
 for(const k of[-1,1]){P(`M${k*24-13} 0Q${k*24} -4 ${k*24+13} 0Q${k*24} 15 ${k*24-13} 0Z`,PLUM);L(`M${k*24-15} -1H${k*24+15}`,PLUM,4)}
 P('M-9 -8L-15 20Q0 30 14 20L8 -8Z',PAPER);L('M-5 -8L-13 18Q0 28 12 18',PLUM,5);
 P('M-38 38Q-18 24 0 33Q18 24 38 38Q20 52 0 45Q-20 52 -38 38Z',PLUM);L('M-14 54H14',PAPER,5);
 // bucket hat with one fly stuck in it
 P('M-52 -44C-50 -112 50 -112 52 -44Z',RED);P('M-88 -28Q-70 -66 0 -66Q70 -66 88 -28Q0 -52 -88 -28Z',RED);L('M-54 -56Q0 -74 54 -56',PAPER,5);cut(26,-70,40,-92,6,PAPER);cut(28,-70,48,-80,5,PAPER);
 for(let i=0;i<7;i++)cut(-40+i*9,-64,-36+i*8,-92+Math.abs(i-3)*4,3.5,PAPER)}
const bird=(x,y,s=1)=>{c.save();c.translate(x,y);c.scale(s,s);P('M-24 0C-30 -26 -6 -40 14 -32C22 -46 44 -42 44 -26L58 -20L44 -16C42 6 10 14 -24 0L-50 10L-46 -8Z',BLUE);O(34,-28,3.4,PAPER);cut(-14,-10,16,-8,6,PAPER,-6);L('M4 6V18M14 5V17',PLUM,4);c.restore()};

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
