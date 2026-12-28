'use strict';
// Episode IV. Sprite bounds are trimmed to the painted area, feet on the last row.
// Keep the original atlases intact so the same art can be used at cinematic scale.
const winterImages={};
function loadWinterArt(){
 const files={
  square:'art/grinch/square.webp',hall:'art/grinch/hall.webp',
  kozhin:'art/grinch/kozhin.webp',dance:'art/grinch/dance.webp',gosha:'art/grinch/gosha.webp',ikonostas:'art/grinch/ikonostas.webp',cast:'art/grinch/cast.webp',decor:'art/grinch/decor.webp',gear:'art/grinch/gear.webp',props:'art/grinch/props.webp',
  extras:'art/grinch/extras.webp',walls:'art/grinch/walls.webp',scenes:'art/grinch/scenes.webp'
 };
 return Promise.all(Object.entries(files).map(([name,src])=>new Promise((resolve,reject)=>{
  const img=winterImages[name]=new Image();
  img.onload=resolve;img.onerror=()=>reject(Error(name));img.src=src
 })))
}
const winterFrames={
 kozhin:[[0,0,724,712],[724,0,724,712],[1448,0,724,712]],
 // Misha, Igor, Voeslav, Lina, Gosha, Ikonostas. Point up, then clap or step.
 dance:[
  [14,0,269,437],[284,0,322,437],[607,0,262,437],[870,0,322,437],[1193,0,272,437],[1479,0,287,437],
  [14,454,255,427],[271,454,332,427],[605,454,265,427],[871,454,326,427],[1198,454,280,427],[1479,454,284,427]
 ],
 decor:[[30,5,450,460],[516,144,504,209],[1050,49,460,380],[52,470,423,544],[540,468,440,543],[1080,465,390,525]],
 cast:[
  [98,0,298,442],[500,0,325,444],[888,0,412,444],[1390,0,320,445],
  [89,445,280,442],[470,445,378,442],[911,455,392,432],[1350,454,353,433]
 ],
 gear:[
  [14,0,399,422],[454,0,404,422],[898,0,401,422],[1346,0,401,422],
  [74,449,353,438],[490,463,358,424],[899,446,396,441],[1350,444,424,443]
 ],
 props:[
  [37,0,294,369],[381,0,331,362],[753,46,300,310],[1194,3,155,357],
  [8,393,338,309],[365,390,358,322],[822,361,164,361],[1089,407,359,280],
  [4,750,368,301],[409,730,270,337],[719,748,366,321],[1117,766,308,278]
 ],
 extras:[
  [12,74,345,263],[391,18,305,335],[735,46,336,304],[1095,76,346,230],
  [31,447,302,210],[360,464,360,173],[732,449,350,193],[1125,404,283,275],
  [51,730,262,320],[399,738,295,312],[750,731,307,323],[1100,763,335,268]
 ]
};
function winterSprite(g,sheet,id,x,y,height,width){
 const crop=winterFrames[sheet][id];
 width??=height*crop[2]/crop[3];
 g.drawImage(winterImages[sheet],...crop,Math.round(x-width/2),Math.round(y-height),Math.round(width),Math.round(height))
}
function drawGosha(o){
 const ready=!!o.aim||o.flare>clock;
 const x=ready?961:112;
 if(o.aim)halo(-24,-72,23,'#ffb632',ctx);
 if(o.flash>0)ctx.filter='brightness(2.4)';
 // Same feet and belt anchor in the two poses.
 ctx.drawImage(winterImages.gosha,x,0,710,883,-40,-100+(o.flare>clock?2:0),80,100)
}
function drawCork(o){
 const age=clock-o.fired;
 ctx.translate(0,-48-max(0,24-age*72));
 ctx.rotate(age*11);
 halo(0,0,19,o.bounced?'#ff6735':'#ffd66c',ctx);
 box(ctx,'#401325',-6,-7,12,16);
 box(ctx,'#401325',-8,-10,16,8);
 box(ctx,'#bb5d25',-4,-3,8,10);
 box(ctx,'#ffeaa1',-6,-8,12,5);
 box(ctx,'#ffbd50',-3,-2,3,8);
 box(ctx,'#fff7dd',-5,-8,8,2);
 for(let i=0;i<4;i++)box(ctx,'#fff6b8',sin(i*1.57)*12,cos(i*1.57)*12,2,2)
}
function drawIkonostas(o){
 // Both 896px poses share a foot anchor (560,864); the raised hand already carries the web.
 const x=o.aim?896:0;
 if(o.flash>0)ctx.filter='brightness(2.4)';
 ctx.drawImage(winterImages.ikonostas,x,0,896,864,-64,-99,103,99)
}
function openWeb(g,x,y,size){
 // Reuse the fully open projectile painted next to his right palm.
 g.drawImage(winterImages.ikonostas,938,66,136,135,x-size/2,y-size/2,size,size)
}
function drawWebSnare(){
 const size=min(w*.38,h*.61);
 ctx.save();
 ctx.globalAlpha=min(.89,(player.webUntil-clock)*3);
 openWeb(ctx,w*.08,h*.69,size);
 openWeb(ctx,w*.91,h*.3,size*.82);
 ctx.restore()
}
function giftPile(){
 // Four boxes make up one target. The outer bows stay visible behind the top one.
 halo(0,-37,67,'#ffa933',ctx);
 for(const [x,y,size,tint] of [[-31,-5,48,124],[31,-3,51,207],[0,-32,50,310],[0,0,46,0]]){
  ctx.filter=tint?'hue-rotate('+tint+'deg)':'none';
  winterSprite(ctx,'props',2,x,y,size)
 }
 ctx.filter='none';
 for(let i=0;i<5;i++){
  const t=(clock*1.35+i*.62)%2;
  if(t>1)continue;
  const x=[-48,-20,15,41,0][i],y=[-54,-78,-86,-55,-94][i]-t*5,r=sin(t*PI)*4;
  box(ctx,'#ffe475',x-r,y,r*2,1);box(ctx,'#fffbe6',x,y-r,1,2*r)
 }
}
function winterCharacter(o,z){
 if(o===city.gosha)return drawGosha(o);
 if(o===city.ikonostas)return drawIkonostas(o);
 const boss=o.type==='host',final=o===city.king,runner=o.kind==='runner',shooter=o.kind==='gunner';
 const talking=o.distractedUntil>clock;
 const striking=!talking&&o.cool>.6&&z<1.2;
 const frame=boss?(final?2:1):runner?5:shooter?6:striking?7:4;
 const bounce=talking?0:abs(sin(clock*(runner?13:7)+o.x))*(runner?5:2);
 // Keep the crown and face clear of the health bar on wide phone screens.
 const size=o.kozhin?(touchUI?101:114):boss?104:runner?78:89;
 if(o.kozhin&&o.aim!==undefined)halo(-size*.24,-size*.7,46,'#b7ff3a',ctx);
 else if(boss&&o.aim!==undefined||o.flare>clock)halo(0,-54,53,final?'#ff602a':'#76cdff',ctx);
 if(o.flash>0)ctx.filter='brightness(2.6)';
 else if(boss&&o.second)ctx.filter='saturate(1.38) brightness(1.12)';
 if(o.kozhin)winterSprite(ctx,'kozhin',o.aim!==undefined?1:0,0,-bounce,size);
 else winterSprite(ctx,'cast',frame,0,-bounce,size);
 ctx.filter='none';
 if(!boss&&o.hp<o.maxHp){
  box(ctx,'#250614',-15,-size-8,30,3);box(ctx,'#ff5770',-15,-size-8,30*o.hp/o.maxHp,3)
 }
 if(talking)for(let i=0;i<3;i++)winterSprite(ctx,'extras',10,sin(i*2.1+clock*5)*17,-size-3+cos(i*2.1+clock*5)*3,8)
}
function winterWeapon(){
 const id=activeWeapon(),attack=kick/.11,flash=id&&attack>.65;
 const scale=min(1,w/395),height=[151,111,125,132][id]*scale;
 const width=height*[.81,.85,.9,.96][id];
 const x=floor(w/2+min(w*.205,[151,83,90,98][id])+sin(step)*4);
 ctx.save();
 ctx.translate(x,h+floor(abs(cos(step))*4+boost*18+attack*(id?7:-18)));
 if(!id){ctx.translate(-attack*min(96,w*.15),0);ctx.rotate(-attack*.65)}
 else ctx.rotate(attack*.045);
 if(flash){
  const u=-width*.41,v=-height+3;
  halo(u,v,38,'#ffb239',ctx);
  for(let i=0;i<8;i++){
   const k=i*PI/4+clock*7;
   for(let j=0;j<20;j+=3)box(ctx,j<10?'#ffffdd':'#ffb434',u+sin(k)*j,v+cos(k)*j,4,4)
  }
 }
 winterSprite(ctx,'gear',4+id,0,4,height,width);
 ctx.restore()
}
function santaPortrait(g,x,y,hgt){
 const sad=mood.react==='pain'||player.hp<=0;
 const index=sad?2:city.drunk?3:['grin','heal','power'].includes(mood.react)?1:0;
 const rim=sad?'#ff5954':city.drunk?'#f685ce':index===1?'#ffc942':'#9aa3bb';
 g.save();g.translate(x,y);
 box(g,rim,-hgt/2-2,-2,hgt+4,hgt+4);box(g,'#0e1221',-hgt/2,0,hgt,hgt);
 if(!player.hp)g.filter='grayscale(1)';
 g.translate(mood.look+(sad?sin(clock*50)*2:0),hgt/2);
 if(city.drunk)g.rotate(sin(clock*3)*.10);
 winterSprite(g,'gear',index,0,hgt/2,hgt);
 g.restore()
}
function winterPanel(){
 const g=bar,W=hud.width,p=player,id=activeWeapon(),small=touchUI||W<950;
 const fields=[['ПОДАРКИ',city.gifts+'/'+city.giftCount],['ЗДОРОВЬЕ',p.hp+'/'+p.maxHp],
  null,[weapons[id].name.toUpperCase(),id?p.ammo:'∞'],['БУТЫЛКИ',city.bottles+'/'+city.bottleCount]];
 const width=floor(W*(small?.207:.19));
 box(g,'#101427',0,0,W,100);
 for(let i=0;i<5;i++){
  const left=i<3?i*width:W-(5-i)*width,span=i===2?W-4*width:width,cx=left+span/2;
  for(const [inset,color] of [[1,'#858da5'],[4,'#43495e'],[7,'#222737']])box(g,color,left+inset,inset,span-2*inset,100-2*inset);
  for(const x of [left+11,left+span-15])for(const y of [12,84])box(g,'#737d96',x,y,4,4);
  function label(text,y,size,color){
   g.font='900 '+size+'px Arial';g.textAlign='center';g.fillStyle=color;
   g.fillText(text,cx,y,span-24)
  }
  if(i===2){
   santaPortrait(g,cx,7,small?85:63);
   if(!small)label('МИША ДИСКОТЕКА',89,17,'#bdff4f')
  }else{
   const [key,value]=fields[i];
   label(key,31,small?21:18,'#cdd3e4');
   const done=i===0&&city.gifts===city.giftCount||i===4&&city.bottles===city.bottleCount;
   label(value,79,i===3&&!id?55:41,i===1&&p.hp<30?'#ff6464':done?'#baff56':'#ffd350')
  }
 }
}

const winterProps={
 snowman:['decor',3,.97],shrub:['decor',2,.51],dessert:['decor',4,.78],
 tree:['props',1,1.08],palm:['props',0,1.21],table:['props',5,.62],
 lamp:['props',6,1.82],bench:['props',7,.49],car:['props',8,.55],
 stack:['props',9,.92],kbPallet:['props',10,.66],sofa:['extras',0,.46],
 tv:['extras',1,.76],bed:['extras',2,.49],rope:['extras',11,.62]
};
function winterStreet(o){
 if(o.ceiling){
  halo(0,-79,18,'#ffb74c',ctx);
  winterSprite(ctx,'decor',0,0,-66,32);return
 }
 const [sheet,id,ratio]=winterProps[o.kind];
 const height=100*o.width*ratio;
 if(o.kind==='lamp')halo(0,-height*.78,44,'#ffa540',ctx);
 winterSprite(ctx,sheet,id,0,0,height);
 if(o.kind==='palm')twinkleTree(height)
}
function twinkleTree(height){
 for(let i=0;i<18;i++){
  const y=.18+(i*13%19)/28,x=sin(i*6.92)*y*.38;
  const pulse=sin(i+clock*4);
  if(pulse>.45){
   halo(x*height,(y-1)*height,height*.05,'#ffc844',ctx);
   box(ctx,'#ffffcd',x*height-1,(y-1)*height-1,2,2)
  }
 }
}
function winterBurst(o){
 const t=min(1,(clock-o.fell)/.62),ribbon=o.broken==='gift',leaf=!o.broken;
 const colors=leaf?['#8dc51d','#efec9d','#37a438','#db3349']:ribbon?['#ffd234','#ff6c38','#fff4bd','#ba0a2b']:['#a8fdbe','#ffec80','#198263','#faffd6'];
 for(let i=0;i<(ribbon?56:20);i++){
  const x=sin(i*13.7)*(ribbon?24+t*50:t*54);
  const y=min(-1,-(leaf?42:25)-t*(92+i%7*18)+230*t*t);
  const a=i+t*10;
  ctx.save();ctx.translate(x,y);ctx.rotate(a);
  box(ctx,colors[i%4],-2,-3,leaf?5:3,ribbon?9:6);
  ctx.restore()
 }
}
function winterObject(o,z){
 const type=o.type;
 if(type==='street')return winterStreet(o);
 if(type==='voeslav')return drawVoeslav(o,z);
 if(type==='host'||type==='cabbage')return winterCharacter(o,z);
 if(type==='leaves'||type==='burst')return winterBurst(o);
 if(type==='bullet'){
  if(o.cork)return drawCork(o);
  if(o.web){
   const progress=min(1,(clock-o.fired)/o.flight);
   openWeb(ctx,0,-84+36*progress,23);return
  }
  ctx.translate(0,-48);
  if(o.cabbage){
   ctx.rotate(.26*sin(clock*9));
   halo(0,0,23,'#c7ff35',ctx);
   winterSprite(ctx,'props',4,0,11,22);
   box(ctx,'#7c0717',-2,-9,4,20);box(ctx,'#f53124',-1,-9,2,19);
   // Use the bow from the cabbage in the king's hand.
   ctx.drawImage(winterImages.kozhin,839,127,162,72,-9,-13,18,8);
   return
  }
  ctx.rotate(clock*5);
  halo(0,0,21,o.leaf?'#5adfff':'#ffb43f',ctx);
  const size=o.royal?20:o.leaf?18:13;
  winterSprite(ctx,'extras',o.leaf?9:o.royal?8:10,0,size/2,size);
  return
 }
 if(type==='fir'||type==='fire'){
  const t=type==='fire'?clock-o.fell:0;
  if(t<1.6){
   const H=108*(1-(t/1.6)**2);
   winterSprite(ctx,'props',0,0,0,H);
   twinkleTree(H)
  }
  if(type==='fire'){
   const k=1.6*min(1,2.6-t);
   ctx.scale(k,k);ctx.translate(-240,-208);campFire(t,ctx)
  }
  return
 }
 if(type==='bonfire'){halo(0,-54,50,'#ff7014',ctx);winterSprite(ctx,'decor',5,0,0,76+sin(clock*18)*2);return}
 const y=-3+sin(clock*3+o.x)*2;
 if(type==='gift')return giftPile();
 if(type==='bottle'){
  const size=53;
  halo(0,-28,39,'#ffe66e',ctx);
  winterSprite(ctx,'props',3,0,y,size);
  const t=(clock*1.1+o.y)%2;
  if(t<1){
   const x=5,f=sin(t*PI)*5;
   box(ctx,'#fffac9',x-f,y-size+6,2*f,1);box(ctx,'white',x,y-size+6-f,1,2*f)
  }
 }else if(type==='power'){
  halo(0,-28,36,'#ffb61a',ctx);winterSprite(ctx,'extras',10,0,y,42);
  ctx.font='900 11px Arial';ctx.textAlign='center';ctx.fillStyle='#fffbde';ctx.fillText('×2',0,y-16)
 }else if(type==='weapon'){
  halo(0,-16,20,'#79e5ff',ctx);winterSprite(ctx,'extras',3+o.id,0,y,o.id===1?26:29);
  box(ctx,'#94faff',-18,0,36,1)
 }else if(type==='leaf')winterSprite(ctx,'props',4,0,y,28);
 else if(type==='m')winterSprite(ctx,'props',11,0,y,28);
 else if(type==='a')winterSprite(ctx,'extras',7,0,y,24)
}
