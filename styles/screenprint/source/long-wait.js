// Screenprint · Long wait. One person on a folding chair under a loading wheel the size of the moon.
export const meta = {
  name: 'Long wait',
  category: 'Screenprint',
  description: 'Full-page drawing with the speaker cut out inside it: a huge loading wheel in a night sky counts up while one tiny person waits on a folding chair in the snow. For slow websites, slow replies, or anything that keeps people waiting.',
  props: { from: 1, to: 12, unit: 'SECONDS', countAt: 0.3, countFor: 1.5, captionY: 0.443 },
  fonts: ['Barlow Condensed'],
  needs: ['person'],
  duration: 4,
};

export default function draw(ctx, fx) {
 page(ctx, fx, { shadow: BLUE, back: (p, t) => {
seed=22;P('M-5 -5H1085V1925H-5Z',BLUE);
 for(let i=0;i<150;i++){const x=rr(0,1080),y=rr(0,760);O(x,y,rr(1,3.2),PAPER)}
 const X=540,Y=395;for(let i=0;i<12;i++){const a=-Math.PI/2-i/12*6.283+Math.floor(t*10/2)/12*6.283,k=1-i/12,co=Math.cos(a),s=Math.sin(a);
  if(i<5){cut(X+co*196,Y+s*196,X+co*296,Y+s*296,44-i*1.5,PAPER);}else dry(X+co*196,Y+s*196,X+co*(292),Y+s*(292),34,PAPER,8,.12+.075*(i-5),6)}
 T(String(Math.round(+p.from+(p.to-p.from)*cl((t-p.countAt)/p.countFor))),X,Y+72,262,PAPER,'center',330);T(p.unit,X,Y+134,60,PAPER,'center',300);
 const back=ridge([[0,700],[260,640],[520,730],[800,690],[1080,610]]);land(back,GREEN);for(let i=0;i<90;i++){const x=rr(0,1080),y=back(x)+rr(8,100);cut(x,y,x+rr(-34,-10),y+rr(20,46),rr(3,7),PAPER)}
 const f=ridge([[0,790],[300,840],[560,800],[800,770],[1080,850]]);land(f,PAPER);
 for(let i=0;i<46;i++){const x=rr(0,1080),y=f(x)+rr(20,900);if(x<150||x>920||y<880)dry(x,y,x+rr(60,140),y+rr(14,40),16,BLUE,4,.45,4)}
 for(const[x,h]of[[40,250],[104,310],[176,210],[236,130]])pine(x,f(x)+30,h,GREEN);
 // one customer on a folding chair, waiting
 c.save();c.translate(800,772);c.scale(1.3,1.3);L('M-16 0L16 -40M16 0L-16 -40M-20 -40H18M-20 -40V-78',PLUM,6);
 P('M-14 -40L-16 -84Q-2 -98 10 -84L12 -46L36 -44L36 -34L-10 -34Z',RED);L('M34 -38L38 0L50 0M28 -38L26 0L38 0',RED,9);O(-1,-104,14,RED);P('M-16 -108Q0 -128 14 -108L26 -105L-14 -102Z',RED);L('M-2 -78L14 -58L30 -66',PAPER,10);L('M-2 -78L14 -58L30 -66',RED,6.5);P('M27 -80H37V-60H27Z',PLUM);c.restore();
 for(let i=0;i<9;i++)cut(790-i*3,782+i*4,700-i*8-t*75,790+i*5+t*3,6,BLUE,4);
  }, front: (p, t) => {
seed=6;const f=ridge([[0,1600],[420,1680],[1080,1620]]);land(f,PAPER);for(let i=0;i<70;i++){const x=rr(-30,1080),y=f(Math.max(0,x))+rr(16,150);dry(x,y,x+rr(60,170),y+rr(6,26),16,BLUE,4,.4,4)}
 for(const[x,h]of[[1000,230],[1052,300],[930,130]])pine(x,f(x)+40,h,GREEN);const g=ridge([[0,1770],[1080,1810]]);land(g,GREEN);for(let i=0;i<60;i++){const x=rr(0,1080),y=rr(1820,1915);cut(x,y,x+rr(20,70),y+rr(-4,6),4,PAPER)} } });
}
