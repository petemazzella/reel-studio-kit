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
