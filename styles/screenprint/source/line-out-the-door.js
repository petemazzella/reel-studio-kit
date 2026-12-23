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
