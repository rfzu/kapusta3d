'use strict';
// A punched ticket changes the height of the camera relative to the projectiles.
// The animation follows the music, but damage and movement use the simulation clock.
function sendInspector(o){
 if(raid.issued%4===0){
  objects.push({type:'inspector',x:o.x,y:o.y,born:clock,launch:o.giant?1.35:.86});
 }
 raid.issued++
}
function ticketTime(){return max(0,raid.smallUntil-clock)}
function checkTickets(dt){
 const p=player;
 for(const o of objects){
  if(o.type!=='inspector')continue;
  const age=clock-o.born;
  if(age>10){o.type='spent';continue}
  if(age<.64||!visible(o))continue;
  const dx=p.x-o.x,dy=p.y-o.y,d=hypot(dx,dy);
  if(d>.88){
   const step=min(d,dt*(age>2?4.6:2.9));
   move(o,step*dx/d,step*dy/d);
   continue
  }
  o.type='spent';
  raid.smallUntil=clock+5;
  raid.tickets++;
  if(raid.tickets===1){
   say('Контролёр • В вас 119 см. Пули пройдут выше!');notice=2.7
  }
  tone(1090,250,.1,.07,'triangle')
 }
 const target=ticketTime()>0?1:0;
 raid.small+=(target-raid.small)*(1-Math.exp(-dt*10))
}
function cabbageHead(g,x,y,r){
 g.drawImage(cabbage,13,0,148,125,x-r,y-r*.86,2*r,r*1.72)
}
function railwayCap(g,x,y,r){
 g.save();g.translate(x,y);g.scale(r/16,r/16);
 box(g,'#0c1026',-18,-10,36,9);box(g,'#175378',-16,-9,32,6);
 box(g,'#fc5d37',-14,-4,28,4);box(g,'#1c1027',-12,0,24,3);
 box(g,'#ffcf50',-3,-8,6,6);box(g,'#ffffb3',-1,-7,2,3);
 g.restore()
}
function walkingInspector(g,t,hop=0){
 const stride=sin(t*16);
 g.save();g.translate(0,-hop);
 for(const side of [-1,1]){
  const y=-max(0,side*stride)*7;
  box(g,'#141025',side*7-3,y-17,6,17);
  box(g,'#212139',side*9-6,y-5,12,5);box(g,'#e1edee',side*9-5,y-5,10,1)
 }
 g.translate(0,-24-abs(stride)*2);g.rotate(stride*.13);
 cabbageHead(g,0,0,19);
 railwayCap(g,0,-12,16);
 box(g,'#321a19',6,5,21,13);box(g,'#ffbc36',7,6,19,11);
 box(g,'#632e14',11,8,2,7);box(g,'#632e14',15,9,9,1);
 box(g,'#632e14',15,12,7,1);
 g.restore()
}
function drawInspector(o){
 const t=clock-o.born,u=min(1,t/.64);
 walkingInspector(ctx,t,(1-u)*o.launch*70+4*u*(1-u)*52)
}
// Each carriage has a local vertical offset so the whole train bends over the skyline.
function skyExpress(g,x,y,t,pulse){
 for(let i=3;i>=0;i--){
  const u=t*2-i*.61;
  g.save();g.translate(floor(x-i*58),floor(y+10*sin(u)));
  g.rotate(.12*cos(u));
  box(g,'#130f29',-31,0,59,5);box(g,'#100d22',-27,-12,56,25);
  box(g,'#16a19b',-26,-11,53,21);box(g,'#ffe297',-24,-10,48,2);
  box(g,'#e34539',-26,5,53,3);
  for(const a of [-23,-11,1,13]){
   box(g,'#0a1a31',a,-6,10,10);box(g,'#feb557',a+1,-5,8,8);
   cabbageHead(g,a+5,-1-2*pulse,4)
  }
  for(const a of [-18,16]){
   box(g,'#0c1327',a-4,10,9,6);box(g,'#b79562',a-2,12,4,2)
  }
  if(!i){
   box(g,'#ffef9f',25,2,5,4);
   cabbageHead(g,12,-16-pulse*2,11);
   railwayCap(g,12,-23-pulse*2,10)
  }
  g.restore()
 }
}
const quietSky=matchMedia('(prefers-reduced-motion: reduce)');
function drawExpress(){
 if(quietSky.matches)return;
 const span=max(w+310,940);
 const pos=w*.42+clock*91-(player.a-raid.facing)*span/(PI*2);
 const x=((pos+40)%span+span)%span-40;
 ctx.save();
 if(branch===11){ctx.translate(0,116);ctx.scale(1,-1)}
 skyExpress(ctx,x,branch===7?48:64,clock,raid.bass);
 ctx.restore();
 if(clock<raid.harvestUntil)parachutes(raid.harvestUntil-clock)
}
// Three quick kills send the next harvest down from the overhead luggage rack.
function parachutes(left){
 for(let i=0;i<9;i++){
  const t=4-left-i*.19;
  if(t<0)continue;
  const x=(i+.45)*w/9+sin(t*3+i)*12,y=t*68-16;
  if(y>159)continue;
  ctx.save();ctx.translate(x,y);ctx.rotate(sin(t*3+i)*.27);
  ctx.strokeStyle='#ffecb6';ctx.lineWidth=1;
  for(const s of [-1,1]){
   ctx.beginPath();ctx.moveTo(s*13,-18);ctx.lineTo(s*3,0);ctx.stroke()
  }
  for(let n=-2;n<=2;n++)box(ctx,n%2?'#fff5ce':'#f25432',n*6-3,-26+n*n,6,9-n*n);
  cabbageHead(ctx,0,0,9);ctx.restore()
 }
}
function growingGuard(o){
 const g=ctx,phase=o.seed,beat=raid.bass;
 const t=clock+phase,cycle=.5+.5*sin(t*2.35);
 const spring=clock-(o.sprout??-2);
 const surprise=spring<.7?sin(spring*PI/.7):0;
 // Feet stay planted. Grow the legs and stalk separately, preserving the face.
 let legs=1,stalk=0,bob=2*sin(t*10),tilt=0,head=16+beat*2;
 if(!o.stone){
  if(branch===10){
   legs=.62+cycle*(o.giant?1.85:1.04);
   stalk=cycle**3*(o.giant?52:32);
   head+=5*(1-cycle)
  }
  if(branch===9){legs=1.5-raid.phase*.86;stalk=raid.phase?4:28}
  if(branch===8)stalk=18+16*sin(t*4);
  if(branch===7){stalk=14+cycle**2*43;tilt=.2*sin(t*3)}
  if(branch===6)stalk=10+12*cycle;
  if(branch===5){bob=10*beat;tilt=sin(t*13)*.45;legs=1+beat*.38}
  if(branch===4){stalk=16+cycle*24;head+=6}
  if(branch===3){legs=.8+.42*floor(cycle*3);tilt=(floor(t*3)%2-.5)*.24}
  if(branch===2){legs=.65+beat*.86;head+=beat*10;tilt=sin(t*5)*.3}
  if(branch===1){stalk=18+beat*20;head+=5}
  if(branch===11){g.translate(0,-109);g.scale(1,-1);stalk=cycle*22}
  stalk+=surprise*38;head+=surprise*4
 }else g.filter='grayscale(1) contrast(1.6)';
 const hip=-35*legs,neck=hip-27;
 g.drawImage(cabbage,0,249,172,161,-19,hip,38,-hip);
 g.drawImage(cabbage,0,119,172,132,-19,neck-1,38,29);
 const cy=neck-11-stalk+bob;
 if(stalk>1){
  box(g,'#112820',-5,cy,10,neck-cy+1);
  box(g,'#77ad24',-3,cy,6,neck-cy);
  box(g,'#c7e65a',-3,cy,2,neck-cy);
  for(let i=0;i<stalk;i+=8){
   const side=i%16?1:-1;
   box(g,branch===9?'#b8bac8':'#85c937',side*6-6,neck-i-6,12,4);
   box(g,branch===9?'#5c596c':'#327c20',side*11-3,neck-i-9,6,3)
  }
 }
 g.save();g.translate(0,cy);g.rotate(tilt);
 if(branch===2||branch===3)for(const side of [-1,1]){
  g.save();g.globalAlpha=.42;g.translate(side*(19+beat*6),-10);
  cabbageHead(g,0,0,head*.83);g.restore()
 }
 if(branch===7)for(const side of [-1,1]){
  for(let j=0;j<4;j++)box(g,'#d3b075',side*(10+j*3)-2,-15-j*5,5,7);
  box(g,'#ffdf97',side*13-1,-30,3,11)
 }
 if(branch===4||branch===6)for(let i=0;i<12;i++){
  const a=i*PI/6+t*.43;
  box(g,branch===6?'#ffc943':i%2?'#ff8daa':'#ffedd7',cos(a)*head-5,sin(a)*head-5,10,10)
 }
 if(branch===5)for(let j=-4;j<=4;j++)box(g,j%2?'#fb3241':'#ff9029',j*3,-28+abs(j)*3,3,18);
 cabbageHead(g,0,0,head);
 if(branch===10&&o.kind!=='gunner')railwayCap(g,0,-head*.61,head*.9);
 if(branch===8){
  box(g,'#100b20',-12,-31,24,23);box(g,'#ac255e',-12,-18,24,6);
  box(g,'#21152f',-18,-13,36,5);box(g,'#f3c677',-13,-32,25,1)
 }
 if(branch===2||branch===5){
  box(g,'#100f1c',-head,-4,head*2,3);
  for(const side of [-1,1]){box(g,'#100f1c',side*7-6,-4,12,9);box(g,'#8de1ff',side*7-4,-3,6,2)}
 }
 if(branch===1)for(let i=0;i<3;i++){
  const a=t*3+i*PI*2/3;cabbageHead(g,cos(a)*31,sin(a)*18,6)
 }
 g.restore();g.filter='none';
 g.translate(0,hip+35)
}
