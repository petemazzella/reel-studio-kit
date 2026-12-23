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
