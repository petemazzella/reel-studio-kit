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
