'use strict';
// Episode IV. Sprite bounds are trimmed to the painted area, feet on the last row.
// Keep the original atlases intact so the same art can be used at cinematic scale.
const winterImages={};
function loadWinterArt(){
 const files={
  cast:'art/grinch/cast.png',gear:'art/grinch/gear.png',props:'art/grinch/props.png',
  extras:'art/grinch/extras.png',walls:'art/grinch/walls.png',scenes:'art/grinch/scenes.png'
 };
 return Promise.all(Object.entries(files).map(([name,src])=>new Promise((resolve,reject)=>{
  const img=winterImages[name]=new Image();
  img.onload=resolve;img.onerror=()=>reject(Error(name));img.src=src
 })))
}
const winterFrames={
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
function winterCharacter(o,z){
 const boss=o.type==='host',igor=o===city.king,runner=o.kind==='runner',shooter=o.kind==='gunner';
 const talking=o.distractedUntil>clock;
 const striking=!talking&&o.cool>.6&&z<1.2;
 const frame=boss?(igor?2:1):runner?5:shooter?6:striking?7:4;
 const bounce=talking?0:abs(sin(clock*(runner?13:7)+o.x))*(runner?5:2);
 const size=boss?104:runner?78:89;
 if(boss&&o.aim!==undefined||o.flare>clock)halo(0,-54,53,igor?'#ff602a':'#76cdff',ctx);
 if(o.flash>0)ctx.filter='brightness(2.6)';
 else if(boss&&o.second)ctx.filter='saturate(1.38) brightness(1.12)';
 winterSprite(ctx,'cast',frame,0,-bounce,size);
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
