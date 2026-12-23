// Built by build.mjs from source/patient-fisherman.js. Edit that file, not this one.
// Screenprint · Patient fisherman. Days race past overhead, the beard grows, the float never moves.
export const meta = {
  name: 'Patient fisherman',
  category: 'Screenprint',
  description: 'Full-page drawing with the speaker cut out inside it: a fisherman waits in a rowing boat while sun and moon race round overhead and their beard grows into the lake; the float never moves. For patience, waiting forever, or a strategy that never gets a bite.',
  props: { growFor: 4.2, captionY: 0.443 },
  fonts: ['Barlow Condensed'],
  needs: ['person'],
  duration: 5,
};

export default function draw(ctx, fx) {
 page(ctx, fx, { shadow: PLUM, back: (p, t) => {
seed=44;const g=cl((t-.3)/p.growFor);
 // sun and moon go round and round overhead
 const cx=540,cy=640,rx=430,ry=330,spin=-2.15+g*9.4;
 for(let k=0;k<2;k++){const a=spin+k*Math.PI,x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;if(k){O(x,y,50,PLUM);O(x+22,y-12,42,PAPER)}else{O(x,y,52,RED);for(let i=0;i<14;i++){const q=i/14*6.283+t*.5;cut(x+Math.cos(q)*66,y+Math.sin(q)*66,x+Math.cos(q)*90,y+Math.sin(q)*90,9,RED)}}}
 seed=45;
 const m=ridge([[0,540],[170,480],[380,570],[640,560],[880,470],[1080,520]]);land(m,GREEN,700);for(let i=0;i<70;i++){const x=rr(0,1080),y=m(x)+rr(6,60);cut(x,y,x+rr(-26,-8),y+rr(16,38),rr(3,6),PAPER)}
 for(const[x,h]of[[40,150],[92,110],[1000,140],[1050,190],[950,90]])pine(x,628,h,GREEN);
 P('M-10 622H1090V1925H-10Z',BLUE);for(let i=0;i<190;i++){const x=rr(-40,1080)+Math.sin(t*1.6+i)*9,y=rr(634,1640);cut(x,y,x+rr(40,130),y,rr(3,7),PAPER)}
 const bob=Math.sin(t*2)*4;c.save();c.translate(0,bob);
 // coat and rod arm
 P('M330 700C322 590 340 500 392 482H488C540 500 560 590 552 700Z',GREEN);for(let i=0;i<10;i++){const k=i%2?-1:1,q=rr(.4,1);cut(440+k*(50+q*26),530+rr(0,20),440+k*(60+q*40),690,rr(4,7),PAPER,k*-6)}
 L('M516 540C556 590 580 606 622 600',GREEN,46);L('M536 552C560 590 584 604 610 602',PAPER,5);O(634,594,19,PLUM);O(634,594,13,PAPER);
 L('M600 622L872 410',PLUM,10);O(640,596,8,PLUM);
 // cobweb between the rod and the line
 L('M872 410V700M872 480L786 477M872 540L712 534M872 440L820 451M848 429Q836 470 872 500M800 466Q800 520 872 566M752 503Q770 580 872 622',PLUM,3.5);
 // rowing boat
 P('M196 654L236 744Q246 762 270 762H640Q668 762 680 744L730 646L716 640Q640 676 460 676Q280 676 210 646Z',PLUM);L('M222 682Q300 702 460 702Q630 702 704 676',RED,12);for(let i=0;i<9;i++)cut(262+i*42,730+rr(-4,8),300+i*42,730+rr(-4,8),5,PAPER);
 c.save();c.translate(440,404);man(ez(g*.9)*390+8*g,Math.sin(t*1.3)*7);c.restore();bird(452,284,1.15);
 c.restore();
 // the float never moves
 O(872,704,13,PAPER);P('M859 704A13 13 0 0 1 885 704Z',RED);L('M872 690V676',PLUM,4);c.strokeStyle=PAPER;c.lineWidth=4;for(const r of[26,46]){c.beginPath();c.ellipse(872,712,r,r*.22,0,0,7);c.stroke()}
 for(let i=0;i<8;i++)cut(200+i*66,772+i%2*8,262+i*66,772+i%2*8,7,PAPER);
 }, front: (p, t) => {
seed=46;const f=ridge([[0,1630],[300,1690],[700,1700],[1080,1620]]);land(f,GREEN);for(let i=0;i<70;i++){const x=rr(0,1070);tuft(x,f(x)+rr(36,190))}
 // reeds, close to the camera
 for(let i=0;i<16;i++){const x=i<8?rr(-10,120):rr(960,1090),h=rr(170,330),k=rr(-24,24)+Math.sin(t*1.4+i)*5;L(`M${x} 1760Q${x} ${1760-h*.5} ${x+k} ${1760-h}`,PLUM,7);if(i%2)L(`M${x+k} ${1760-h}L${x+k*1.2} ${1700-h}`,RED,18)} } });
}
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
