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
