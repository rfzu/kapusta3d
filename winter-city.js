'use strict';
// A separate set of castle, shop and street materials for the same ray caster.
let winterTown;
function winterWall(id,sign='',lights=false){
 const key=id+':'+sign+':'+lights;
 if(winterTown.tiles.has(key))return winterTown.tiles.get(key);
 const {g,image,r,text}=cityPainter();
 const edge=313.5,tx=floor(id%4*edge)+4,ty=floor(floor(id/4)*edge)+4;
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(winterImages.walls,tx,ty,305,305,0,0,128,128);
 if(lights)winterSprite(g,'decor',1,64,37,43,132);
 if(sign){
  const y=id===3?10:4;
  r('#2d101a',9,y,110,24);r('#e39a49',11,y+2,106,20);r('#581222',12,y+3,104,18);
  text(sign,64,y+17,13,'#ffe7a4',99)
 }
 winterTown.tiles.set(key,image);
 return image
}
function mansionSign(){
 // Three adjacent wall columns form a single sign, even with the door open.
 const {g,r,image}=cityPainter(384,128);
 for(let i=0;i<3;i++)g.drawImage(winterWall(i===1?0:1),i*128,0);
 for(let i=0;i<4;i++)winterSprite(g,'decor',1,46+98*i,126,56,141);
 r('#2d0b17',78,71,228,48);r('#ecaa49',81,74,222,42);r('#56101c',84,77,216,36);
 g.font='900 30px Georgia';g.textAlign='center';g.fillStyle='#ffde94';
 g.fillText(loftName,192,106,140);
 for(const x of [112,272]){
  r('#ecaa49',x-8,94,17,3);r('#ecaa49',x-1,87,3,17);r('#ffedac',x-3,92,7,7)
 }
 return [0,1,2].map(i=>{
  const tile=cityPainter();
  tile.g.drawImage(image,-128*i,0);
  return tile.image
 })
}
function winterFacades(cell,x,y){
 const wall=cell.wall,home=x<=13&&y>=16&&y<=28,shop=x>=17&&x<=32&&y>=30&&y<=42;
 const gifts=x>=17&&x<=32&&y>=2&&y<=14;
 const mansion=x>=37&&x<=58&&y>=10&&y<=34;
 const n=(x+y)%6,door=wall==='flat'||wall==='exit'||wall==='kbDoor';
 let outside=0,inside=0,above=1,plaque='';
 if(door){
  if(x===47)plaque='БАНКЕТНЫЙ ЗАЛ';
  else if(home)plaque='ВО ДВОР';
  else if(shop)plaque='КБ';
  else if(x===42)plaque=y===34?'БАР':loftName;
  else if(gifts)plaque='ПОДАРКИ';
  else if(!mansion)plaque='ГАРАЖИ';
  inside=outside=3
 }else if(gifts){
  inside=wall==='giftShelf'?13:[8,13,11,13,8,10][n];
  outside=[0,1,2,0,1,0][n]
 }else if(mansion){
  outside=x===37&&abs(y-22)<3?[3,2,1][abs(y-22)]:[0,1,0,2,0,1][n];
  inside=wall==='kbCounter'||y>=31?15:wall==='neon'?11:[8,8,11,8,10,8][n]
 }else if(home){
  inside=[12,13,8,8,10,8][n];outside=above=4
 }else if(shop){
  outside=n%2?6:0;inside=wall==='kbShelf'||n!==2?15:6;above=6
 }else if(wall==='kiosk'){
  outside=n%2?14:6
 }else if(wall==='fence')outside=7;
 else if(wall==='panel')outside=above=4;
 else if(wall==='shutter'||y<=14&&x<33){
  outside=n%3?5:0;above=4;inside=n%3?14:0
 }else outside=n%2?1:0;
 if(cell.inside)inside=({window:10,poster:13,clock:9,kbFridge:6,kbCounter:15})[cell.inside]??inside;
 cell.outsideTile=winterWall(outside,plaque,!door&&(wall==='kiosk'||(mansion||gifts)&&outside===0));
 cell.insideTile=winterWall(inside,plaque,!door&&inside===8&&n%2===1);
 cell.upperTile=x===37&&abs(y-22)<=1?winterTown.sign[y-21]:winterWall(door&&home?4:above)
}
function winterSurface(kind,variant=0){
 const key=kind+variant;
 if(winterTown.floor.has(key))return winterTown.floor.get(key);
 const {g,r,ellipse}=cityPainter(64,64),rand=cityRandom(401+variant*71);
 const grain=(count,color,b=2)=>{
  for(let n=0;n<count;n++)r(color,floor(rand()*64),floor(rand()*64),1+floor(rand()*b),1)
 };
 if(kind==='snow'||kind==='road'||kind==='walk'){
  const road=kind==='road',walk=kind==='walk';
  r(road?'#8998ca':walk?'#aab5e0':'#c6cff3',0,0,64,64);
  if(walk)for(let y=0;y<64;y+=16){
   r('#646ca970',0,y,64,1);for(let x=y%32?8:24;x<64;x+=32)r('#6767a979',x,y,1,16)
  }
  for(let i=0;i<40;i++){
   const x=floor(rand()*64),y=floor(rand()*64),d=2+floor(rand()*7);
   r('#697ccc30',x,y,d,2);r('#ffffff49',x+2,y-1,d-2,1)
  }
  grain(260,'#eff8ff70');grain(175,'#5f6db733');
  if(road)for(const y of [10,48])for(let n=0;n<64;n+=4){
   r('#383d753f',n,y,3,7);r('#d6ddff8c',n,y+6,3,1)
  }
  if(variant===2&&!road){
   for(const [x,y] of [[11,16],[42,34]]){
    ellipse('#6472ab9a',x,y,6,3);r('#808eb8',x-11,y-2,4,4);r('#f2fdff',x-4,y+2,9,1)
   }
  }
 }else if(kind==='runner'){
  r('#9d1228',0,0,64,64);
  for(const s of [-1,1]){
   const edge=s<0?63:0;
   for(const [y,c,d] of [[0,'#4c1120',3],[3,'#ec9036',1],[4,'#661525',7],[11,'#ffb74b',1],[13,'#ce4535',1]])r(c,0,edge+y*s,64,d*s);
   for(let x=0;x<64;x+=8)for(let j=0;j<4;j++)r('#f1ae4e',x+3-j,edge+(5+j)*s,j*2+1,s)
  }
  for(let x=0;x<64;x++)r('#d5422b60',x,32-abs(32-x)*.5,1,abs(32-x));
  grain(480,'#ff974420');grain(500,'#510b2360')
 }else if(kind==='oak'){
  r('#522333',0,0,64,64);
  for(let y=0;y<64;y+=8)for(let x=y%16?-16:0;x<64;x+=32){
   r(['#ad5428','#b86331','#c47537','#954127'][floor(rand()*4)],x,y,31,7);
   r('#fca14b88',x,y,31,1);r('#69232887',x+1,y+6,30,1)
  }
  grain(300,'#63323536',7);grain(200,'#ffce7540',5)
 }else if(kind==='ceiling'||kind==='lamp'){
  for(const [pad,color] of [[0,'#592733'],[1,'#d39044'],[2,'#763628'],[4,'#c6753b'],[5,'#efb76d'],[6,'#a64e2e'],[8,'#da9554']])r(color,pad,pad,64-pad*2,64-pad*2);
  if(kind==='lamp'){
   ellipse('#ffdf9a',32,32,14);ellipse('#a55124',32,32,10);ellipse('#ffe09a',32,32,7)
  }
  grain(300,'#4718181c')
 }else{
  const marble=kind==='marble';
  r(marble?'#7b3738':'#433850',0,0,64,64);
  for(let x=0;x<64;x+=32)for(let y=0;y<64;y+=32){
   r(marble?(x===y?'#edd19f':'#9e4545'):'#70667a',x,y,31,31);r('#fff0d74d',x,y,31,1)
  }
  grain(340,'#33254a33');grain(185,'#f8e6e127')
 }
 const pixels=new Uint32Array(g.getImageData(0,0,64,64).data.buffer);
 winterTown.floor.set(key,pixels);
 return pixels
}

// Bake a continuous pool of lamplight across the snow, without a light pass per frame.
function litSnow(data,x,y,lights){
 const near=lights.filter(l=>abs(l.x-x-.5)<l.r+.5&&abs(l.y-y-.5)<l.r+.5);
 if(!near.length)return data;
 const lit=data.slice();
 for(let i=0;i<4096;i++){
  const u=x+(i%64)/64,v=y+(i>>6)/64;
  let brightness=0;
  for(const light of near){
   const f=max(0,1-((u-light.x)**2+(v-light.y)**2)/(light.r**2));
   brightness=max(brightness,f*f)
  }
  const value=data[i],r=value&255,g=value>>8&255,b=value>>16&255;
  lit[i]=0xff000000|(min(255,r+brightness*95))|(min(255,g+brightness*29)<<8)|((b-77*brightness)<<16)
 }
 return lit
}
function winterSky(){
 const {g,r,ellipse,gradient}=cityPainter(2048,160),rand=cityRandom(31);
 r(gradient(0,160,['#050b2c','#15215a','#453b84','#ed82a1']),0,0,2048,160);
 for(let n=0;n<960;n++)r(n%3?'#fff5b9aa':'#a2dbff',floor(rand()*2048),floor(rand()*135),n%12?1:2,1);
 halo(934,51,55,'#a4dfff',g);ellipse('#fff8d9',934,51,16,23);
 for(let layer=0;layer<2;layer++)for(let x=0;x<2048;){
  const b=13+floor(rand()*30),y=100+layer*26+floor(rand()*32);
  r(layer?'#181634':'#373364',x,y,b,160-y);r('#96a7ec',x,y,b,2);
  if(rand()>.74){r('#27234b',x+5,y-12,5,12);r('#bedcff',x+5,y-12,5,2)}
  for(let u=x+3;u<x+b-3;u+=6)for(let v=y+5;v<155;v+=8){
   if(rand()>.54)r(rand()>.3?'#ffbf6a':'#ffeeb9',u,v,3,4)
  }
  x+=b
 }
 return new Uint32Array(g.getImageData(0,0,2048,160).data.buffer)
}
function prepareWinterTown(){
 if(!winterTown){
  winterTown={tiles:new Map(),floor:new Map(),sky:winterSky()};
  winterTown.sign=mansionSign()
 }
 const lights=objects.filter(o=>o.kind==='lamp'||o.type==='bonfire').map(o=>({x:o.x,y:o.y,r:2.5}));
 lights.push({x:37,y:22.5,r:4.7},{x:13,y:22.5,r:2.5},{x:22.5,y:30,r:3.6},{x:22.5,y:14,r:3.2});
 city.cells.forEach((cell,k)=>{
  const x=k%townW,y=floor(k/townW);
  if(cell.lintel||solid(x,y))winterFacades(cell,x,y);
  const ceiling=cell.roof;
  const carpet=y===22&&(x>=32&&x<=57||x>=4&&x<=12);
  const stone=cell.floor==='stone',bar=cell.floor==='kbTile';
  if(carpet||cell.floor==='giftRug')cell.ground=winterSurface('runner');
  else if(ceiling)cell.ground=winterSurface(stone?'stone':bar?'marble':'oak');
  else{
   const kind=cell.floor==='asphalt'?'road':cell.floor==='path'||cell.floor==='zebraY'?'walk':'snow';
   const surface=winterSurface(kind,(x*7+y*13+x*y)%5);
   cell.ground=solid(x,y)?surface:litSnow(surface,x,y,lights)
  }
  if(ceiling&&!solid(x,y)){
   // Pools of light under chandeliers and darker edges against the walls.
   const wallX=solid(x-1,y)?-1:solid(x+1,y)?1:0;
   const wallY=solid(x,y-1)?-1:solid(x,y+1)?1:0;
   if(wallX||wallY||cell.floor==='wood'){
    const pixels=cell.ground.slice();
    for(let i=0;i<4096;i++){
     const u=(i%64)/64-.5,v=(i>>6)/64-.5;
     const shade=1-.28*max(wallX?.5+u*wallX:0,wallY?.5+v*wallY:0);
     const glow=cell.floor==='wood'?max(0,cos((y+v)*PI*.5)*cos((x+u)*PI*.5))**3:0;
     const value=pixels[i];
     pixels[i]=0xff000000|min(255,(value&255)*shade+38*glow)|
      (min(255,(value>>8&255)*shade+26*glow)<<8)|(((value>>16&255)*shade+10*glow)<<16)
    }
    cell.ground=pixels
   }
  }
  cell.ceiling=ceiling?winterSurface(ceiling==='landing'?'stone':x%4===0&&y%4===2?'lamp':'ceiling'):null
 })
}
function winterSnow(){
 if(city.cells[floor(player.y)*townW+floor(player.x)].roof)return;
 // Near flakes cross the screen faster. The view pans through the flurries.
 const t=clock*1.1;
 for(let i=0;i<w*.65;i++){
  const d=1+i%4,speed=14+d*10;
  const offset=i*137.24+sin(i+t)*10+t*8-player.a*F-player.y*d*2;
  const x=floor((offset%w+w)%w),y=floor((i*57+t*speed)%h);
  if(depth[x]<4/d)continue;
  const size=i%24?d>2?2:1:3;
  box(ctx,d<3?'#bddeffaf':'#fffaffed',x,y,size,size);
  if(size===3)box(ctx,'#ffffffaa',x+1,y-1,1,5)
 }
}

function winterMapColor(t,cell,x,y){
 if(t==='#')return '#18172d';
 if(t==='+')return '#302341';
 if(t==='S')return '#f44b57';
 if(t==='D')return '#93f4fc';
 if(y===22&&(x>=32&&x<=57||x>=4&&x<=12))return '#b03741';
 if(cell.floor==='giftRug')return '#b03741';
 if(!cell.roof)return cell.floor==='asphalt'?'#536997':'#7989b0';
 return cell.floor==='stone'?'#49415b':cell.floor==='kbTile'?'#64354c':'#714539'
}
function winterMapMarker(o,scale){
 const x=Math.round(o.x*scale),y=Math.round(o.y*scale),s=max(7,floor(scale*1.6));
 if(o.type==='voeslav'||o.type==='host'){
  const friend=o.type==='voeslav';
  if(friend&&city.entrance&&!o.joined)return true;
  const frame=friend?3:o===city.king?2:1;
  box(ctx,friend?'#70ffff':'#ff5161',x-s,y-s,2*s,2*s);
  box(ctx,'#12162e',x-s+1,y-s+1,2*s-2,2*s-2);
  const [u,v,width]=winterFrames.cast[frame];
  if(o.kozhin)ctx.drawImage(winterImages.kozhin,251,2,239,239,x-s+1,y-s+1,2*s-2,2*s-2);
  else if(o===city.gosha)ctx.drawImage(winterImages.gosha,369,8,225,225,x-s+1,y-s+1,2*s-2,2*s-2);
  else if(o===city.ikonostas)ctx.drawImage(winterImages.ikonostas,435,14,207,207,x-s+1,y-s+1,2*s-2,2*s-2);
  else ctx.drawImage(winterImages.cast,u+(width-202)/2,v,202,202,x-s+1,y-s+1,2*s-2,2*s-2)
 }else if(o.type==='leaf')box(ctx,'#bdff76',x-1,y-1,3,3);
 else if(o.sabotage){
  if(o.type==='bottle'){
   box(ctx,'#18112d',x-2,y-4,5,9);box(ctx,'#8eff8f',x-1,y-2,3,6);box(ctx,'#ffe355',x,y-4,1,3)
  }else if(o.type==='gift'){
   box(ctx,'#290d1e',x-4,y-4,9,9);box(ctx,'#ed384b',x-3,y-3,7,7);
   box(ctx,'#ffee64',x-3,y-2,7,2);box(ctx,'#ffee64',x,y-4,1,8)
  }else winterSprite(ctx,'props',0,x,y+s,2*s)
 }else return false;
 return true
}

