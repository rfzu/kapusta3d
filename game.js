'use strict';
const $=id=>document.getElementById(id), scene=$('scene'),ctx=scene.getContext('2d'),hud=$('hud'),bar=hud.getContext('2d'),start=$('start');
const {sin,cos,hypot,floor,abs,min,max,PI}=Math;
const art=new Image(),keys=new Set();
function setText(id,value){
 const node=$(id);
 if(node.textContent!==value)node.textContent=value
}
function setHidden(id,value){
 const node=$(id);
 if(node.hidden!==!!value)node.hidden=!!value
}
let w,h,F,depth,player,objects,mode='intro',clock=0,step=0,shot=0,hurt=0,notice=0,showMap=false,sound=true,audio,guard,face,faceBuf;
const mood={look:0,lookTimer:1.4,blink:0,blinkTimer:3.2,react:'',reactTime:0,reactMax:.1,prevHp:100,prevWeapon:0,prevPower:false,prevDrunk:false,prevStrong:false,prevKey:false};
function syncMood(){
 const p=player||{hp:100,weapon:0,power:0,key:false};
 Object.assign(mood,{look:0,lookTimer:1.2,blink:0,blinkTimer:3,react:p.hp<=0?'dead':'',reactTime:0,reactMax:.1,
 prevHp:p.hp,prevWeapon:p.weapon,prevPower:p.power>0,prevDrunk:!!city?.drunk,prevStrong:!!city?.strong,prevKey:!!p.key})
}
function triggerMood(kind,duration){
 if(mood.react==='dead'&&kind!=='dead')return;
 const prio={grin:1,heal:2,power:3,pain:4,drunk:5,strong:5,dead:6};
 if(mood.reactTime>0&&(prio[mood.react]||0)>(prio[kind]||0))return;
 mood.react=kind;mood.reactTime=mood.reactMax=duration;
 if(kind==='pain')mood.look=0
}
function updatePortrait(dt){
 const p=player;
 if(!p)return;
 if(p.hp<=0){mood.react='dead';mood.reactTime=1;mood.prevHp=0;return}
 if(mood.react==='dead'){mood.react='';mood.reactTime=0}
 if(p.hp<mood.prevHp)triggerMood('pain',mood.prevHp-p.hp>=18?.95:.68);
 else if(p.hp>mood.prevHp)triggerMood('heal',.95);
 if(p.weapon>mood.prevWeapon)triggerMood('grin',1.35);
 const hasPower=p.power>0,isDrunk=!!city?.drunk,isStrong=!!city?.strong,hasKey=!!p.key;
 if(hasPower&&!mood.prevPower)triggerMood('power',1.25);
 if(isDrunk&&!mood.prevDrunk)triggerMood('drunk',1.65);
 if(isStrong&&!mood.prevStrong)triggerMood('strong',1.65);
 if(hasKey&&!mood.prevKey)triggerMood('grin',1);
 mood.prevHp=p.hp;mood.prevWeapon=p.weapon;mood.prevPower=hasPower;
 mood.prevDrunk=isDrunk;mood.prevStrong=isStrong;mood.prevKey=hasKey;
 if(mood.reactTime>0){
  mood.reactTime=max(0,mood.reactTime-dt);
  if(mood.reactTime<=0)mood.react=''
 }
 mood.lookTimer-=dt;
 if(mood.lookTimer<=0){
  const choices=[-1,0,0,1].filter(v=>v!==mood.look);
  mood.look=choices[floor(Math.random()*choices.length)];
  mood.lookTimer=.85+Math.random()*1.45
 }
 if(mood.blink>0)mood.blink=max(0,mood.blink-dt);
 else if((mood.blinkTimer-=dt)<=0){mood.blink=.11;mood.blinkTimer=2.6+Math.random()*3.2}
}
function renderPortrait(){
 if(!faceBuf)faceBuf=canvas(128,128);
 const g=faceBuf.getContext('2d'),p=player;
 const hpRatio=max(0,p.hp)/max(1,p.maxHp);
 const tier=p.hp<=0?5:hpRatio>.8?0:hpRatio>.6?1:hpRatio>.4?2:hpRatio>.2?3:4;
 const k=mood.reactTime>0?min(1,mood.reactTime/max(.01,mood.reactMax)):0;
 const drunk=!!city?.drunk,strong=!!city?.strong,powered=p.power>0;
 const t=performance.now()*.001;
 g.clearRect(0,0,128,128);
 g.save();
 let dx=mood.look*2,dy=0,rot=0;
 if(mood.react==='pain'){dx=sin(t*68)*4*k;dy=cos(t*54)*2.2*k}
 else if(drunk&&tier<5){rot=sin(t*2.4)*.055;dx+=sin(t*1.8)*2}
 if(tier===5)dy=5;
 g.translate(64+dx,64+dy);if(rot)g.rotate(rot);g.translate(-64,-64);
 if(tier===5)g.filter='grayscale(.88) brightness(.72)';
 else if(tier>=3)g.filter='contrast(1.08) brightness(.94)';
 g.drawImage(face,0,0);
 g.filter='none';
 const r=(c,...a)=>{g.fillStyle=c;g.fillRect(...a)};
 const ell=(c,x,y,rx,ry)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,PI*2);g.fill()};
 // Ongoing status cues (rosy tipsy cheeks / fierce brows).
 if(drunk&&tier<5){
  ell('rgba(255,68,108,.36)',41,66,9,5.5);ell('rgba(255,68,108,.36)',71,65,9,5.5)
 }
 if(strong&&tier<5){
  r('rgba(255,204,72,.16)',34,34,44,44);
  r('#4a2717',39,47,12,3);r('#4a2717',60,46,12,3)
 }
 // Eyes: glancing left/right, blinking, or special reaction eyes.
 const eyes=[[44,54],[67,53]];
 if(tier===5){
  for(const [ex,ey] of eyes){
   r('#b88266',ex-6,ey-3,12,7);
   g.strokeStyle='#180c0d';g.lineWidth=2.4;g.beginPath();
   g.moveTo(ex-4,ey-3);g.lineTo(ex+4,ey+3);g.moveTo(ex+4,ey-3);g.lineTo(ex-4,ey+3);g.stroke()
  }
 }else if(mood.react==='pain'){
  for(const [i,[ex,ey]] of eyes.entries()){
   r('#c78b6b',ex-6,ey-3,12,7);
   g.strokeStyle='#21100d';g.lineWidth=2.5;g.beginPath();
   if(!i){g.moveTo(ex-5,ey-2);g.lineTo(ex+3,ey);g.lineTo(ex-5,ey+3)}
   else{g.moveTo(ex+5,ey-2);g.lineTo(ex-3,ey);g.lineTo(ex+5,ey+3)}
   g.stroke()
  }
 }else if(mood.react==='strong'||mood.react==='power'||(powered&&!mood.blink)){
  const col=mood.react==='strong'?'#ffe85c':'#ff9824';
  for(const [ex,ey] of eyes){
   ell(col,ex,ey,6.5,4.2);ell('#ffffff',ex+mood.look*1.5,ey,3,2.2)
  }
 }else if(mood.react==='drunk'){
  for(const [i,[ex,ey]] of eyes.entries()){
   ell('#fff5ea',ex,ey,6,4.5);
   const a=t*8*(i?1:-1);
   ell('#27354a',ex+cos(a)*2.2,ey+sin(a)*1.6,2.4,2.4);
   r('#ffffff',ex-1,ey-2,2,2)
  }
 }else if(mood.blink>0){
  for(const [ex,ey] of eyes){r('#c48867',ex-6,ey-2,12,5);r('#331c17',ex-6,ey+1,12,2)}
 }else if(mood.look!==0){
  const shift=mood.look*3;
  for(const [ex,ey] of eyes){
   r('#e6dad0',ex-5,ey-2,10,5);r('#2d1b18',ex-6,ey-3,12,2);
   r('#2e4d63',ex+shift-2,ey-2,4,5);r('#0c1118',ex+shift-1,ey-1,2,3);
   r('#ffffff',ex+shift-2,ey-2,1,1)
  }
 }
 if(drunk&&tier<5&&mood.react!=='pain'&&mood.react!=='drunk'){
  for(const [ex,ey] of eyes){r('#c28567',ex-6,ey-3,12,3);r('#47241d',ex-6,ey-1,12,1)}
 }
 // Progressive Doom-style battle damage (tiers 1..4).
 if(tier>=1){
  // Forehead plaster & light cheek scratch.
  r('#9e7755',59,37,13,6);r('#ebd2ad',60,38,11,4);r('#fff4e0',63,38,5,4);
  r('#9a2229',39,64,6,2);r('#73121a',43,66,4,2)
 }
 if(tier>=2){
  // Right black eye (shiner), nosebleed & bruised left cheek.
  ell('rgba(70,30,92,.55)',67,54,10.5,6.8);ell('rgba(128,32,62,.42)',68,57,8,4);
  ell('rgba(104,38,76,.35)',42,66,8,5);
  r('#b81826',53,67,3,7);r('#780d17',54,71,2,4);r('#961422',59,75,4,3)
 }
 if(tier>=3){
  // Swollen drooping right eye, brow cut bleeding, deeper bruises.
  r('#a86359',61,49,13,4);r('#4d2138',61,52,13,2);
  r('#a81422',43,36,3,11);r('#6e0b14',44,41,2,8);
  ell('rgba(88,26,74,.45)',41,62,9,6);
  r('#a81624',51,76,4,8);r('#7a0f1a',53,80,3,6)
 }
 if(tier>=4){
  // Critical: both eyes bruised, heavy brow & lip blood.
  ell('rgba(64,22,82,.56)',44,56,10,6.5);
  r('#b81422',41,35,6,4);r('#9a101d',45,38,3,12);
  r('#c41928',52,66,4,10);r('#8f0e1c',56,75,5,9);r('#a81220',47,77,4,6)
 }
 // Mouth expressions for reactions / death.
 if(tier===5){
  r('#260b10',49,73,14,7);r('#591b22',51,74,10,5)
 }else if(mood.react==='pain'){
  r('#240a0e',47,73,18,8);r('#f5ead8',49,74,14,3);r('#e3d3bc',49,78,14,2);
  for(let x=52;x<=60;x+=3)r('#401b1e',x,74,1,6)
 }else if(mood.react==='grin'||mood.react==='power'){
  r('#260b10',46,73,20,7);r('#fff6e5',48,74,16,4);
  r('#260b10',45,72,3,3);r('#260b10',64,72,3,3);
  for(let x=51;x<=61;x+=3)r('#6e483c',x,74,1,4)
 }else if(mood.react==='strong'){
  r('#24080d',47,72,18,10);r('#fff5e0',49,73,14,3);r('#781c26',50,76,12,5)
 }else if(mood.react==='heal'){
  r('#5e2324',49,75,14,3);r('#fff4e0',51,75,10,2)
 }
 g.restore();
 // Brief state-change visual effects over the portrait frame.
 if(k>0&&mood.react!=='dead'){
  if(mood.react==='pain'){
   r('rgba(255,22,40,'+(k*.34)+')',0,0,128,128)
  }else if(mood.react==='heal'){
   r('rgba(64,255,128,'+(k*.26)+')',0,0,128,128);
   for(let i=0;i<4;i++){
    const x=18+i*30,y=110-((1-k)*92+i*18)%104;
    r('rgba(165,255,180,'+k+')',x-4,y-1,9,3);r('rgba(165,255,180,'+k+')',x-1,y-4,3,9)
   }
  }else if(mood.react==='grin'||mood.react==='power'){
   const col=mood.react==='power'?'rgba(255,140,36,':'rgba(255,235,120,';
   r(col+(k*.24)+')',0,0,128,128);
   const sx=(1-k)*180-40;
   g.fillStyle='rgba(255,255,220,'+(k*.38)+')';
   g.fill(new Path2D('M'+sx+' 0L'+(sx+24)+' 0L'+(sx-18)+' 128L'+(sx-42)+' 128Z'))
  }else if(mood.react==='drunk'){
   r('rgba(255,70,180,'+(k*.24)+')',0,0,128,128);
   for(let i=0;i<6;i++){
    const x=16+i*19+sin(t*5+i)*4,y=118-((1-k)*110+i*19)%116;
    g.strokeStyle='rgba(255,246,170,'+k+')';g.lineWidth=2;
    g.beginPath();g.arc(x,y,4+i%3,0,PI*2);g.stroke()
   }
  }else if(mood.react==='strong'){
   r('rgba(255,212,64,'+(k*.28)+')',0,0,128,128);
   for(let i=0;i<7;i++){
    const x=14+i*17,y=116-((1-k)*115+i*15)%112;
    r('rgba(255,244,140,'+k+')',x,y,4,10)
   }
  }
 }
 return {img:faceBuf,tier,k}
}
function drawPortrait(g,x,y,W,H){
 const {img,tier,k}=renderPortrait();
 const rimColor=k>0?({pain:'#ff384b',heal:'#66ff99',grin:'#ffdf59',power:'#ff912b',drunk:'#ff5cd6',strong:'#ffd947'})[mood.react]||'#687081':
  tier===4&&sin(performance.now()*.012)>0?'#ff3b4d':city?.strong?'#ffd559':city?.drunk?'#ff6ec7':'#687081';
 box(g,rimColor,x-2,y-2,W+4,H+4);
 box(g,'#101522',x,y,W,H);
 g.drawImage(img,x,y,W,H)
}
let level;
function canvas(x,y){const c=document.createElement('canvas');c.width=x;c.height=y;return c}
function cut(x,y,width,height,path){
 const c=canvas(width,height),g=c.getContext('2d');
 g.translate(-x,-y);g.clip(new Path2D(path));g.drawImage(art,0,0);return c
}
function texture(kind){
 const c=canvas(64,64),g=c.getContext('2d');
 function rect(color,...r){g.fillStyle=color;g.fillRect(...r)}
 rect('#030620',0,0,64,64);
 if(kind==='#'){
 for(let y=0;y<64;y+=16)for(let x=(y%32?-16:0);x<64;x+=32){
 rect('#3954c5',x,y,31,15);rect('#0b1254',x+1,y+1,30,14);
 rect(['#182e95','#112582','#152989'][floor(Math.random()*3)],x+1,y+1,29,12);
 for(let i=0;i<78;i++)rect(Math.random()<.5?'#00053642':'#6073ff38',x+1+floor(Math.random()*28),y+1+floor(Math.random()*12),2,1);
 }
 }else{
 for(let x=0;x<64;x+=8){rect('#067480',x,0,7,64);rect('#1bb5b8',x,0,2,64)}
 for(let y of [2,54]){rect('#152033',0,y,64,8);for(let x=0;x<64;x+=8)rect('#b2cdcc',x+2,y+2,3,3)}
 rect('#071021',8,20,48,20);g.fillStyle=kind==='E'?'#ffcd31':'#85ffba';g.font='900 11px Arial';g.textAlign='center';g.fillText(kind==='E'?'ВЫХОД':'» 01 »',32,34);
 }return c
}
const textures={'#':texture('#'),D:texture('D'),E:texture('E')};
const walls=['none','hue-rotate(-30deg)','hue-rotate(43deg)'].map(filter=>{
 const c=canvas(64,64),g=c.getContext('2d');
 g.filter=filter;g.drawImage(textures['#'],0,0);return c
});
let sceneDirty=true,lastPanel='';
function resize(){
 sceneDirty=true;lastPanel='';
 scene.classList.remove('still');
 if(mode==='movie')sizeFilm();
 h=scene.height=320;w=scene.width=Math.round(h*scene.clientWidth/scene.clientHeight);
 F=touchUI?max(w*.72,min(h*.76,w*.86)):max(h*.76,w*.72);depth=new Float32Array(w);ctx.imageSmoothingEnabled=false;
 hud.height=100;hud.width=max(740,Math.round(100*hud.clientWidth/hud.clientHeight));bar.imageSmoothingEnabled=false;
}
const dashTime=.18,dashCooldown=1.6;
let dash,charge,hit,kick,boost;
function reset(){
 player={stage:1,kills:0,hp:100,maxHp:100,ammo:0,weapon:0,power:0};
 enterFloor()
}
const kozhinArt=new Image();
let dictator=null;
function enterFloor(){
 clearTouch();
 keeper=null;
 const final=!branch&&player.stage===9;
 const layout=branch?sphereLevel(branch):episodeFloor(player.stage);
 routeInfo=layout;hiddenOpen=false;decor.clear();
 level=layout.rows;closedWalls=wallBounds();
 textures['#']=walls[(player.stage-1)%walls.length];
 if(branch)textures['#']=sacredWall(branch);
 textures['?']=specialTile('?');textures.S=specialTile('S');
 for(const item of layout.tiles||[])decor.set(item.y*level[0].length+item.x,item.hall?hallWall(item.hall):frameArt(item));
 dash=null;charge=hit=kick=boost=0;
 Object.assign(player,{x:2.5,y:4.5,a:0,key:false});
 objects=[];step=shot=hurt=notice=clock=0;showMap=false;
 syncMood();
 level.forEach((row,y)=>[...row].forEach((type,x)=>{
 if('Kam'.includes(type))objects.push({type,x:x+.5,y:y+.5});
 if(type==='.')if(x%4===0&&y%2===0)objects.push({type:'lamp',x:x+.5,y:y+.5});
 }));
 objects.push(...(layout.props||[]));
 if(branch){
 dictator=null;populateTree();say(layout.title+' • '+spheres[branch][2]);return
 }
 for(const [x,y,role] of layout.spawns)objects.push(makeEnemy(x+.5,y+.5,role));
 if(player.stage===8)objects.push(makeEnemy(layout.key[0]+.5,layout.key[1]+.5,6));
 dictator=null;
 if(final){
 Object.assign(player,{x:6.5,y:7.5,ammo:max(48,player.ammo)});
 dictator={type:'kozhin',boss:true,x:10.5,y:7.5,hp:36,maxHp:36,cool:1.55,flash:0,round:0};
 objects.push(dictator)
 }
 placeWeapons();
 if(mode!=='intro')say('Этаж '+player.stage+' • '+layout.title);
}
function tile(x,y){return level[floor(y)]?.[floor(x)]||'#'}
function solid(x,y){const t=tile(x,y);return t==='#'||t==='?'||t==='S'||t==='E'||t==='D'}

// Recess exposed faces only. Neighbouring wall blocks still meet at the seam.
const inset=.125, radius=.19;
function wallBounds(){
 const margin=(x,y)=>city||solid(x,y)?0:inset;
 return level.map((row,y)=>[...row].map((_,x)=>{
 if(!solid(x,y))return null;
 return {
 left:x+margin(x-1,y),right:x+1-margin(x+1,y),
 top:y+margin(x,y-1),bottom:y+1-margin(x,y+1)
 }
 }))
}
let closedWalls;
function wall(x,y){return closedWalls[y][x]}
function clear(x,y){
 for(let j=floor(y-radius);j<=floor(y+radius);j++)
 for(let i=floor(x-radius);i<=floor(x+radius);i++){
 if(city&&'~+'.includes(tile(i,j)))return false;
 const b=wall(i,j);
 if(b&&x+radius>b.left&&x-radius<b.right&&y+radius>b.top&&y-radius<b.bottom)return false
 }
 return true
}
function move(o,dx,dy){
 if(clear(o.x+dx,o.y))o.x+=dx;
 if(clear(o.x,o.y+dy))o.y+=dy;
}
const columnHit={};
function cast(px,py,dx,dy,lintel,result={}){
 let x=floor(px),y=floor(py);
 const sx=dx<0?-1:1,sy=dy<0?-1:1,ax=abs(1/dx),ay=abs(1/dy);
 let tx=(sx>0?x+1-px:px-x)*ax,ty=(sy>0?y+1-py:py-y)*ay;
 while(true){
 const crossedY=tx>ty;
 if(crossedY){ty+=ay;y+=sy}else{tx+=ax;x+=sx}
 const b=wall(x,y);
 if(!b){
  if(lintel&&!lintel.z){
   const off=y*townW+x;
   if(city.cells[off].lintel&&!city.cells[off-(crossedY?sy*townW:sx)].roof){
    lintel.x=x;lintel.y=y;lintel.side=crossedY;lintel.z=crossedY?ty-ay:tx-ax
   }
  }
  continue
 }
 const zx=dx?((sx>0?b.left:b.right)-px)/dx:-Infinity;
 const zy=dy?((sy>0?b.top:b.bottom)-py)/dy:-Infinity;
 const z=max(zx,zy),hx=px+dx*z,hy=py+dy*z;
 if(hx<b.left-1e-8||hx>b.right+1e-8||hy<b.top-1e-8||hy>b.bottom+1e-8)continue;
 result.x=x;result.y=y;result.z=z;result.side=zy>zx;
 return result
 }
}
function visible(o){
 const dx=o.x-player.x,dy=o.y-player.y;
 return (!dx&&!dy)||cast(player.x,player.y,dx,dy).z>=1
}
function tone(freq,end,length,volume=.07,type='square'){
 if(!sound||!audio)return;
 const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
 osc.type=type;osc.frequency.value=freq;osc.frequency.exponentialRampToValueAtTime(end,t+length);
 gain.gain.value=volume;gain.gain.exponentialRampToValueAtTime(.0001,t+length);
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+length)
}
function say(s){setText('message',s);notice=1.6}
function knockOut(o){
 if(o.sabotage)return sabotage(o);
 if(branch)guardDown(o);
 o.hp=0;o.type='leaves';o.fell=clock;
 player.kills++;hit=.17;tone(135,30,.25);
 if(o.boss||player.kills%3===0)triggerMood('grin',o.boss?1.1:.6);
 if(city)cityBossDown(o)
}
function direction(){
 const f=touchInput.forward+Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
 const r=touchInput.side+Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
 if(!f&&!r)return null;
 const a=player.a+Math.atan2(r,f);
 return {x:cos(a),y:sin(a),speed:min(1,hypot(f,r))}
}
function rush(){
 if(mode!=='playing'||charge>0)return;
 if(city?.grinch)player.webUntil=0;
 dash={...(direction()||{x:cos(player.a),y:sin(player.a)}),left:dashTime};
 if(branch)raid.lastDash=clock;
 charge=dashCooldown*(city?.strong?.65:1);tone(480,55,.21,.08,'sawtooth')
}
function fire(target){
 const p=player,id=activeWeapon(),weapon=weapons[id];
 shot=weapon.delay;kick=.11;
 target??=aimTarget(weapon.range);
 if(!target&&city?.grinch)target=objects.find(o=>o.sabotage&&hypot(o.x-p.x,o.y-p.y)<.65&&visible(o));
 if(id){
 p.ammo--;
 tone(weapon.pitch,24,weapon.delay,.18,'sawtooth');
 if(!p.ammo)say('Патроны кончились • Нож')
 }else tone(weapon.pitch,38,.13,.09,'triangle');
 const damage=((branch?raidShot(target,weapon.damage):weapon.damage)+(city?.strong?1:0))*(p.power>0?2:1);
 if(target){hit=.09;target.flash=.085;if(target===keeper)damageKeeper(damage);else if((target.hp-=damage)<=0)knockOut(target)}
}
function attackKozhin(o,dt,dx,dy,d){
 const angry=o.hp<=o.maxHp/2;
 if(angry&&!o.angry){
 o.angry=true;say('Капустный апокалипсис!');tone(160,50,.48)
 }
 if(o.cool>.55){
 const speed=d>3.1?1.55:d<1.6?-.95:0;
 const drift=Math.sin(clock*2)*.7;
 move(o,(dx*speed-dy*drift)*dt/max(.1,d),(dy*speed+dx*drift)*dt/max(.1,d));
 }else if(o.aim===undefined){
 o.aim=Math.atan2(dy,dx);tone(250,820,.52)
 }
 if(o.cool>0)return;
 const speed=angry?5.4:4.5;
 for(const offset of angry?[-.38,-.19,0,.19,.38]:[0]){
 const a=o.aim+offset;
 objects.push({type:'ball',x:o.x,y:o.y,vx:cos(a)*speed,vy:sin(a)*speed,round:o.round})
 }
 o.round++;o.aim=undefined;o.cool=angry?1.32:1.95;tone(170,40,.22)
}
function update(dt){
 const p=player,k=s=>+keys.has(s);
 if(city&&city.king?.hp<=0)return cityEncore(dt);
 if(branch&&keeper.hp<=0){
 clock+=dt;hurt=0;hit-=dt;kick=max(0,kick-dt);
 if(clock-keeper.fell>=.78)clearSphere();
 return
 }
 clock+=dt;p.power=max(0,p.power-dt);shot-=dt;hurt-=dt;notice-=dt;
 charge=max(0,charge-dt);kick=max(0,kick-dt);hit-=dt;
 p.a+=(k('ArrowRight')-k('ArrowLeft'))*3.35*dt;
 const dir=dash||direction();
 boost+=((dash?1:0)-boost)*(1-Math.exp(-dt*17));
 if(dir){
 const distance=dash?min(dt,dash.left)*12:dt*4.65*dir.speed*(p.webUntil>clock ? .48 : 1);
 const steps=Math.ceil(distance/.12);
 for(let i=0;i<steps;i++){
 move(p,dir.x*distance/steps,dir.y*distance/steps);
 for(let j=floor(p.y)-1;j<=floor(p.y)+1;j++)for(let i=floor(p.x)-1;i<=floor(p.x)+1;i++)
 if(tile(i,j)==='D'&&hypot(p.x-i-.5,p.y-j-.5)<1.4)openTile(i,j)

 if(dash)for(const o of objects){
 if(o.hp>0&&(o!==keeper||p.key)&&hypot(o.x-p.x,o.y-p.y)<.62&&visible(o)&&o.lastRush!==dash){
 o.lastRush=dash;o.flash=.1;
 if(o===keeper)damageKeeper(2);else if(!o.boss||(o.hp-=(city?.strong?4:2))<=0)knockOut(o)
 }
 }
 }
 step+=distance*3.5;
 if(dash&&(dash.left-=dt)<=0)dash=null
 }
 if(!city&&!branch&&p.stage===1&&hiddenOpen&&hypot(p.x-4.5,p.y-27.5)<1.28)return nextFloor(true);
 const [ex,ey]=routeInfo.exit||[1.5,14.5];
 if(!city&&!branch&&!dictator&&hypot(p.x-ex,p.y-ey)<1.28){
 if(p.key)return nextFloor()
 say('Нужен золотой ключ')
 }
 if(city?.grinch&&enterBanquet())return;
 fireInput();
 if(city&&city.king?.hp<=0)return cityEncore(0);
 if(keeper&&keeper.hp<=0){
 keys.clear();showMap=false;
 $('boss').hidden=$('objective').hidden=$('compass').hidden=true;
 $('message').hidden=false;say(spheres[branch][2]+' • Победа!');
 tone(98,32,.48,.17,'sawtooth');return
 }
 if(dictator&&dictator.hp<=0)return showClip('win');
 for(const o of objects){
 const dx=p.x-o.x,dy=p.y-o.y,d=hypot(dx,dy);
 if(o.type==='orb'){
 o.x+=dt*o.vx;o.y+=dt*o.vy;
 if(solid(o.x,o.y))o.type='spent';
 else if(hypot(p.x-o.x,p.y-o.y)<.31){
 o.type='spent';
 if(!dash&&keeper.lastHit!==o.round){
 keeper.lastHit=o.round;p.hp=max(0,p.hp-(branch===9?22:14));hurt=.24;
 if(!p.hp)return finish('lost')
 }
 }
 continue
 }
 if(o.type==='bullet'){
 if(o.cork)moveCork(o,dt);
 else{
  o.x+=dt*o.vx;o.y+=dt*o.vy;
  if(solid(o.x,o.y))o.type='spent'
 }
 if(o.type!=='spent'&&hypot(p.x-o.x,p.y-o.y)<.27){
 o.type='spent';
 const bossSrc=o.cork?city.gosha:o.royal?city?.king:o.weight?city?.kolos:o.bottle?city?.vladislav:o.metal?city?.svdBoss:null;
 if(!dash&&(!bossSrc||bossSrc.lastHit!==o.round)){
 if(bossSrc)bossSrc.lastHit=o.round;
 if(o.web){
  p.webUntil=clock+1.15;
  tone(750,140,.19,.09,'triangle')
 }
 const dmg=o.cork?11:o.web?9:o.royal?16:o.weight?15:o.bottle?11:o.metal?8:7;
 p.hp=max(0,p.hp-dmg);hurt=.24;
 if(o.bottle)tone(920,240,.14,.1,'triangle');
 if(!p.hp)return finish('lost')}
 }
 continue
 }
 if(o.type==='ball'){
 o.x+=dt*o.vx;o.y+=dt*o.vy;
 if(solid(o.x,o.y))o.type='spent';
 else if(hypot(p.x-o.x,p.y-o.y)<.34){
 o.type='spent';
 if(!dash&&dictator.lastHit!==o.round){
 dictator.lastHit=o.round;
 p.hp=max(0,p.hp-22);hurt=.34;tone(120,25,.2);
 if(!p.hp)return finish('lost')
 }
 }
 continue
 }
 if((o.type==='fire'&&clock-o.fell>2.6)||(o.type==='burst'&&clock-o.fell>.62))o.type='spent';
 if(o.sabotage){
  if(o.type==='bottle'&&d<.58&&visible(o)){
   sabotage(o,true);
   if(mode!=='playing')return
  }
  continue
 }
 if(o.hp>0){
 o.cool-=dt;o.flash-=dt;
 if(o.distractedUntil>clock)continue;
 if(o.type==='host'){holidayAttack(o,dt,dx,dy,d);continue}
 if(o.type==='svdBoss'){svdBossTurn(o,dt,dx,dy,d);continue}
 if(o.type==='vladislav'){vladislavTurn(o,dt,dx,dy,d);continue}
 if(o.type==='kolos'){kolosTurn(o,dt,dx,dy,d);continue}
 if(o.type==='king'){kingTurn(o,dt,dx,dy,d);continue}
 if(o===dictator){attackKozhin(o,dt,dx,dy,d);continue}
 if(o.boss&&o.pulse>0){
 o.pulse-=dt;
 if(o.pulse<=0){
 tone(160,28,.32,.18,'sawtooth');
 if(!dash&&hypot(p.x-o.aimX,p.y-o.aimY)<1.15&&visible(o)){
 p.hp=max(0,p.hp-30);hurt=.42;
 if(!p.hp)return finish('lost')
 }
 }
 continue
 }
 if(o===keeper){
 keeperTurn(o,dt,dx,dy,d);if(!p.hp)return finish('lost');continue
 }
 if(d<(branch||city?8:6)&&visible(o)){
 if((branch||city)&&shootGuard(o,dx,dy,d,dt))continue;
 if(actEnemy(o,dt,dx,dy,d)){
 if(!p.hp)return finish('lost');
 continue
 }
 if(o.boss&&o.cool<=0){
 o.aimX=p.x;o.aimY=p.y;o.pulse=.85;o.cool=2.8;
 tone(300,970,.8);continue
 }
 if(d>.84){
 const speed=o.speed;
 move(o,dx/d*dt*speed,dy/d*dt*speed)
 }
 else if(o.cool<=0&&!dash){p.hp=max(0,p.hp-o.damage);hurt=.32;o.cool=.78;tone(110,36,.19);if(!p.hp)return finish('lost')}
 }else{
 if(o.boss||o.role!==3)continue;
 if(solid(o.x+.3*o.dir,o.y))o.dir*=-1;
 move(o,dt*.75*o.dir,0)
 }
 }else if(d<.58){
 if(o.type==='bottle'){takeCityItem(o);continue}
 if(o.type==='leaf'&&(city.drunk||p.hp<p.maxHp)){
  city.streak=0;city.drunk=false;p.hp=min(p.maxHp,p.hp+25);say('Капуста • Голова ясная')
 }
 else if(o.type==='weapon')takeWeapon(o.id);
 else if(o.type==='power'&&!solid(o.x,o.y)){p.power=20;say('Двойной урон • 20 секунд')}
 else if(o.type==='K'){
 if(branch)wakeKeeper();
 else{
 if(objects.some(e=>e.boss&&e.hp>0)){say('Сначала победи Андрея');continue}
 p.key=true;say('Ключ найден! Зелёный выход на карте')
 }
 }
 else if(o.type==='a'){p.ammo+=16;say('+16 патронов')}
 else if(o.type==='m'&&p.hp<p.maxHp){p.hp=min(p.maxHp,p.hp+40);say('Аптечка')}
 else continue;
 o.type='taken';tone(440,1200,.24)
 }
 }
 let kept=0;
 for(const o of objects)if(o.type!=='spent')objects[kept++]=o;
 objects.length=kept;

 if(city){if(city.grinch)updateVoeslav(dt);cityGuide();return}
 if(branch){guide();return}
 const goal=dictator?'Победи Кожина':p.key?'Найди выход':objects.some(e=>e.boss&&e.hp>0)?'Одолей Короля готов':'Найди золотой ключ';
 if(!hiddenOpen&&!dictator&&hypot(p.x-routeInfo.sx-.5,p.y-24.5)<2.7){say('Выстрели в трещину');notice=.15}
 const pulse=objects.find(o=>o.boss&&o.hp>0&&o.pulse>0);
 if(pulse){
 const unsafe=hypot(p.x-pulse.aimX,p.y-pulse.aimY)<1.15;
 say((unsafe?'Удар! Уходи с места • ':'Вне удара • ')+pulse.pulse.toFixed(1));notice=.08
 }
 const target=objects.find(o=>{
 if(o.role===undefined||!o.hp)return false;
 const x=o.x-p.x,y=o.y-p.y,z=x*cos(p.a)+y*sin(p.a);
 return z>0&&z<5&&abs(x*sin(p.a)-y*cos(p.a))<.32&&visible(o)
 });
 setText('objective',goal+(p.power>0?'\nУрон ×2 • '+Math.ceil(p.power)+' с':'')+(target?'\n'+castNames[target.role]+' • '+target.hp+'/'+target.maxHp:''));
 setHidden('message',notice<=0)
}
function box(g,color,...r){g.fillStyle=color;g.fillRect(...r)}
const spritePool=[],visibleSprites=[];
const farFirst=(a,b)=>b.z-a.z;
let corridorBackground;
function world(){
 const focal=F*(1-.14*boost);
 const p=player,intro=mode==='intro',px=intro?5.5-F/296:p.x,py=intro?4.5-w*.235/296:p.y,a=p.a,c=cos(a),s=sin(a),mid=h/2;
 if(city?.grinch&&(mode==='win'||city.blackout&&mode==='lost')){
  if(!scene.classList.contains('still')){
   const square=mode==='win'&&city.entrance==='duo';
   const image=square?winterImages.square:winterImages.hall;
   scene.classList.add('still');
   scene.width=image.naturalWidth;scene.height=image.naturalHeight;
   winterBackdrop(ctx,square?3:2)
  }
  return
 }
 if(city)cityWorld(focal,px,py,c,s);
 else{
 if(corridorBackground?.height!==h){
  corridorBackground=canvas(1,h);
  const g=corridorBackground.getContext('2d');
  for(let y=0;y<mid;y++){
   const v=floor(y*.26);
   box(g,'rgb('+[16+v,21+v,38+v]+')',0,mid-y-1,1,1);
   box(g,'rgb('+[39+v,43+v,55+v]+')',0,mid+y,1,1)
  }
 }
 ctx.drawImage(corridorBackground,0,0,w,h);
 if(branch)treeSky();
 // Project floor joints before the walls so nearby tiles convey running speed.
 const near=focal/(2*mid);
 ctx.beginPath();
 function joint(x,y,dx,dy){
 const z=(x-px)*c+(y-py)*s, side=(y-py)*c-(x-px)*s;
 const dz=dx*c+dy*s, ds=dy*c-dx*s;
 if(max(z,z+dz)<near)return;
 for(const end of [0,1]){
 const t=z+end*dz<near?(near-z)/dz:end;
 const scale=focal/(z+t*dz);
 const X=w/2+(side+t*ds)*scale,Y=mid+scale*.5;
 if(end)ctx.lineTo(X,Y);else ctx.moveTo(X,Y)
 }
 }
 for(let i=0;i<level.length;i++)joint(0,i,level[0].length,0);
 for(let i=0;i<level[0].length;i++)joint(i,0,0,level.length);
 ctx.strokeStyle='#11162766';ctx.stroke();
 for(let i=0;i<w;i++){
 const u=(i-w/2)/focal,dx=c-u*s,dy=s+u*c;
 const {x,y,z,side}=cast(px,py,dx,dy,null,columnHit);
 depth[i]=z;
 const size=Math.ceil(focal/z),top=floor(mid-size/2),coord=side?px+dx*z:py+dy*z;
 const tex=decor.get(y*level[0].length+x)||textures[tile(x,y)];
 let slice=floor((coord-floor(coord))*tex.width);
 if(side?dy>0:dx<0)slice=tex.width-1-slice;
 ctx.drawImage(tex,slice,0,1,tex.height,i,top,1,size);
 box(ctx,'rgba(0,3,23,'+min(.87,(side?.15:0)+z*.085)+')',i,top,1,size);
 }
 }
 visibleSprites.length=0;
 for(const o of objects){
 if(o.type==='taken'||(city&&o.type==='leaves'&&clock-o.fell>2)||(branch&&o.type==='power'&&solid(o.x,o.y)))continue;
 const dx=o.x-px,dy=o.y-py,z=dx*c+dy*s;
 if(z<=.11)continue;
 const x=w/2+(dy*c-dx*s)*focal/z;
 const q=focal/z,half=q*(o.width?o.width*.5:.46),L=max(0,floor(x-half)),R=min(w,Math.ceil(x+half));
 if(L>=R)continue;
 let i=L;while(i<R&&depth[i]<z)i++;let j=i;while(j<R&&depth[j]>=z)j++;
 if(j<=i)continue;
 const item=spritePool[visibleSprites.length]??={};
 item.o=o;item.x=x;item.z=z;item.q=q;item.i=i;item.j=j;
 visibleSprites.push(item)
 }
 visibleSprites.sort(farFirst);
 for(const {o,x,z,q,i,j} of visibleSprites){
 ctx.save();ctx.beginPath();ctx.rect(i,0,j-i,h);ctx.clip();
 ctx.translate(Math.round(x),Math.round(mid+q*.47));ctx.scale(q/100,q/100);
 const rect=(...args)=>box(ctx,...args);
 if(o.type!=='lamp'&&!(city?.grinch&&(o.type==='bullet'||o.type==='burst'||o.ceiling))){ctx.fillStyle=city?.grinch?'#170c345e':'#02041480';ctx.beginPath();ctx.ellipse(0,0,o.type==='street'?min(60,o.width*32):o.type==='ball'?9:20,o.type==='street'?6:o.type==='ball'?2:4,0,0,PI*2);ctx.fill()}
 if(city?.grinch){winterObject(o,z);ctx.restore();continue}
 switch(o.type){
 case 'bottle':case 'cityMob':case 'svdBoss':case 'vladislav':case 'kolos':case 'king':case 'street':drawCityObject(o);break;
 case 'orb':case 'keeper':case 'cabbage':
 drawTreeActor(o);
 if(o.distractedUntil>clock){
  for(let n=0;n<3;n++)rect('#fff374',sin(n*2.1+clock*5)*15,-95+cos(n*2.1+clock*5)*3,4,4)
 }
 break;
 case 'kozhin':
 ctx.filter=o.flash>0?'brightness(2.4)':o.cool<.55?'brightness(1.45) saturate(1.6)':'none';
 ctx.drawImage(kozhinArt,-45,-102,90,103);break;
 case 'ball':
 ctx.translate(0,-48);ctx.rotate(clock*7);
 ctx.drawImage(guard,14,0,164,142,-10,-9,20,18);break;
 case 'scooter':case 'boots':case 'statue':case 'speaker':case 'projector':case 'candles':case 'bullet':
 if(o.bottle||o.weight||o.royal||o.metal)drawCityObject(o);else drawProp(o);break;
 case 'soldier':drawFighter(o);break;
 case 'power':case 'weapon':drawPickup(o);break;
 case 'lamp':
 rect('#111526',-10,-97,20,4);rect('#168d50',-8,-93,16,3);rect('#aaff75',-6,-90,12,2);rect('#fff',-4,-90,8,2);break;
 case 'm':
 rect('#ccc',-14,-19,28,19);rect('#ed2431',-3,-17,6,15);rect('#ed2431',-8,-12,16,5);break;
 case 'a':
 rect('#495329',-14,-15,28,15);rect('#909a62',-15,-16,30,4);for(let n=-7;n<=7;n+=7)rect('#ffe081',n-2,-10,4,8);break;
 case 'K':
 ctx.translate(0,sin(clock*4)*3);
 rect('#ffb400',-19,-29,16,16);rect('#62421b',-15,-25,8,8);rect('#ffe35b',-5,-24,24,6);rect('#ffc11e',14,-19,5,7);rect('#ffc11e',6,-19,4,5);break;
 case 'leaves':{
 if(branch)drawSpark(o);
 const t=min(1,(clock-o.fell)/.36);
 for(let n=0;n<12;n++){
 const y=(t-1)*(48+(n%4)*52*t)-4-n%3*2;
 rect(n%2?'#a1df34':'#427b16',sin(n*4)*(18+23*sin(PI*t)),y,7,5)
 }
 }
 }
 ctx.restore()
 }
 if(!intro){
 if(city?.encore){cityConfetti();return}
 if(city?.grinch){winterSnow();if(p.webUntil>clock)drawWebSnare()}
 if(city?.drunk&&!city.blackout)drunkOverlay();
 if(city?.grinch)winterWeapon();else drawWeapon();
 if(hit>0)for(const x of [-1,1])for(const y of [-1,1])for(let n=5;n<10;n++)
 box(ctx,branch||city?.strong?'#ffe89a':'#c2ff48',floor(w/2)+x*n-1,mid+y*n-1,2,2);
 box(ctx,'#070d1d',floor(w/2)-39,h-12,78,6);
 box(ctx,charge?'#6ac9ff':city?.strong?'#ffd954':'#bcff51',floor(w/2)-38,h-11,floor(76*(1-charge/(dashCooldown*(city?.strong?.65:1)))),4);
 for(const n of [-7,4]){box(ctx,'white',floor(w/2)+n,mid,4,1);box(ctx,'white',floor(w/2),mid+n,1,4)}
 if(hurt>0)box(ctx,'rgba(255,0,0,'+hurt+')',0,0,w,h);
 if(showMap)map()
 }
}
function map(){
 if(city)return cityMap();
 if(branch)return drawTreeMap();
 const cols=level[0].length,rows=level.length,size=floor(min(w/(cols+1),(h-40)/rows,14));
 ctx.save();ctx.translate(floor((w-size*cols)/2),floor((h-size*rows)/2));
 box(ctx,'#020617ee',-4,-4,size*cols+8,size*rows+8);
 level.forEach((row,y)=>[...row].forEach((t,x)=>{
 const color=!branch&&y>=24&&!hiddenOpen&&!dictator?'#3053b4':t==='S'?'#ff67e4':t==='D'?'#12adae':t==='#'?'#3053b4':t==='E'?'#76ff62':t==='K'&&!player.key?'gold':null;
 if(color)box(ctx,color,x*size,y*size,size,size)
 }));
 for(const o of objects)if(o.type==='weapon'||o.type==='power')box(ctx,o.id?'#71eaff':'#ff922f',o.x*size-3,o.y*size-3,6,6);
 for(const o of objects)if(o.boss&&o.hp>0)box(ctx,'#ff3159',o.x*size-3,o.y*size-3,6,6);
 ctx.translate(player.x*size,player.y*size);ctx.rotate(player.a);ctx.fillStyle='white';ctx.fill(new Path2D('M9 0L-5 -5L-3 0L-5 5Z'));ctx.restore()
}
function panel(){
 // Keep animated reactions and the low-health warning live even if the stats are unchanged.
 const state=[player.stage,player.hp,player.maxHp,player.weapon,player.ammo,player.key,player.power>0,
  branch,city?.grinch,city?.gifts,city?.bottles,city?.drunk,city?.strong,dictator?.angry,
  mood.look,mood.blink>0,mood.react].join('|');
 if(state===lastPanel&&!city?.drunk&&!mood.reactTime&&player.hp>player.maxHp*.2)return;
 lastPanel=state;
 if(city?.grinch)return winterPanel();
 const g=bar,W=hud.width,p=player;
 if(touchUI&&W<1050)return phonePanel(g,W,p);
 box(g,'#181e2a',0,0,W,100);
 function label(text,x,y,size,color='#e9edf4'){
 g.fillStyle=color;g.font='900 '+size+'px Arial';g.textAlign='center';g.fillText(text,x,y)
 }
 let x=0;
 for(const [portion,title,value] of [[.17,city?'ЭПИЗОД':branch?'ЗАЛ':'ЭТАЖ',city?'3':branch?raid.stage+'/11':p.stage===10?'★ 10':p.stage+'/9'],[.18,'ЗДОРОВЬЕ',p.hp+'/'+p.maxHp],[.3,'МИША ДИСКОТЕКА'],[.18,weapons[activeWeapon()].name.toUpperCase(),activeWeapon()?p.ammo:'∞'],[.17,city?'СТАТУС':dictator?'ФАЗА':'КЛЮЧ',city?(city.drunk&&city.strong?'ПЬЯН+СИЛ':city.drunk?'ПЬЯНЫЙ':city.strong?'СИЛЬНЫЙ':'—'):dictator?(dictator.angry?'II':'I'):p.key?'ЕСТЬ':'—']]){
 const width=Math.round(portion*W),cx=x+width/2;
 box(g,'#767f93',x+1,1,width-2,96);box(g,'#333b4e',x+4,5,width-8,90);box(g,'#252b39',x+7,8,width-14,84);
 for(const xx of [x+11,x+width-16])for(const yy of [12,83])box(g,'#687081',xx,yy,5,5);
 if(value!==undefined){label(title,cx,33,17,'#bfc8db');label(value,cx,78,title==='СТАТУС'?min(24,width/5.2):title==='ЗДОРОВЬЕ'?min(38,width/5):40,p.hp<30&&title==='ЗДОРОВЬЕ'?'#ff6464':'#ffce54')}
 else{drawPortrait(g,cx-33,7,66,64);label(title,cx,89,16,'#baff62')}
 x+=width
 }
}
function finish(state){
 $('boss').hidden=$('invite').hidden=true;
 clearTouch();mobileMenu(state==='paused');
 $('bookBtn').hidden=$('compass').hidden=true;
 mode=state;keys.clear();document.exitPointerLock?.();
 if(state==='paused')soundtrack();
 $('menu').hidden=false;$('touch').hidden=$('objective').hidden=$('message').hidden=true;
 $('episode').textContent={paused:'Пауза',win:'Колонка возвращена!',lost:'Побег сорвался'}[state];
 $('story').textContent={paused:'Миша переводит дух.',win:'Кожин повержен. Дискотека начинается!',lost:'Охрана окружила Мишу. Ещё попытка?'}[state];
 $('retryTree').hidden=!branch||state==='paused';
 if(branch){
 $('episode').textContent='Эпизод 2 • '+spheres[branch][0];
 $('story').textContent=state==='paused'?'Хранитель • '+spheres[branch][2]:'Попробуй ещё раз. Пройденные сферы сохранены.'
 }
 if(!branch&&!city&&state!=='paused'){
 best=max(best,score());
 try{localStorage.setItem('kapusta.best',best)}catch{}
 }
 if(!branch&&!city)$('story').textContent+='\nЭтаж '+player.stage+' • Очки '+score()+'\nРекорд '+best;

 $('menu').classList.toggle('cover',state==='win'&&!city?.grinch);
 start.textContent=state==='paused'?'▶ Продолжить':'▶ Эпизод 1';
 if(city)cityResult(state);
 if(state==='lost'){tone(300,35,.9);if(branch)$('retryTree').focus()}
}
function play(){
 if(start.disabled||mode==='playing')return;
 if(mode!=='paused'){city=null;resetEpisodeButtons();branch=0;$('retryTree').hidden=true;mode='playing';reset()}
 resume()
}
function resume(){
 if(scene.classList.contains('still'))resize();
 sceneDirty=true;lastPanel='';
 clearTouch();mobileMenu(false);
 document.querySelector('main').classList.toggle('ritual',!!branch);
 $('bookBtn').hidden=!branch;if(branch)guide();if(city)cityGuide();
 $('menu').classList.remove('titleScreen');
 mode='playing';$('menu').hidden=true;$('objective').hidden=$('touch').hidden=false;
 if(window.AudioContext){audio??=new AudioContext();audio.resume();tone(240,480,.15)}
 if(city?.grinch)soundtrack();
 if(!touchUI&&!document.pointerLockElement&&matchMedia('(pointer:fine)').matches)scene.requestPointerLock?.()?.catch(()=>{});
}
$('sound').onclick=e=>{sound=!sound;e.target.textContent='Эффекты '+(sound?'вкл':'выкл');e.target.blur();tone(440,660,.15)};
$('invite').onclick=inviteVoeslav;
$('pauseBtn').onclick=()=>finish('paused');
$('mapBtn').onclick=()=>showMap=!showMap;
window.onkeydown=e=>{
 if($('loading').open)return;
 if(mode==='ending'){
 if(e.code==='Escape'){e.preventDefault();leaveTree()}
 return
 }
 if(mode==='crossing'){
 e.preventDefault();
 if(e.code==='Escape'||e.code==='KeyP')pauseOnEntry=true;
 return
 }
 if(mode==='study'){
 if(e.code==='Escape'||(e.code==='KeyB'&&e.target.tagName!=='TEXTAREA')){e.preventDefault();if(!e.repeat)closeBook()}
 return
 }
 if(e.code==='KeyB'&&mode==='playing'&&branch&&keeper.hp>0&&!e.repeat)return openBook('chapter');
 if(mode==='tree'){
 if(e.code==='Escape')leaveTree();
 else if(e.code==='Enter'&&document.activeElement===document.body)$('enterSphere').click();
 return
 }
 if(e.code==='KeyN'&&!e.repeat){toggleMusic();return}
 if(mode==='movie'){
 e.preventDefault();
 if(!e.repeat&&['Enter','Escape'].includes(e.code))endClip();
 return
 }
 if(e.repeat)return;
 if(mode!=='playing'){if(e.code==='Enter'&&document.activeElement===document.body)(mode==='lost'&&branch?$('retryTree'):mode==='lost'&&city?$(city.grinch?'grinchButton':'cityButton'):start).click();return}
 e.preventDefault();
 if(e.code==='Escape'||e.code==='KeyP')return finish('paused');
 if(e.code==='KeyE'&&canInvite())return inviteVoeslav();
 if(e.code==='KeyM'||e.code==='Tab')showMap=!showMap;
 if(e.key==='Shift')rush();
 keys.add(e.code)
};
window.onkeyup=e=>keys.delete(e.code);
window.onblur=()=>{if(mode==='playing')finish('paused');if(mode==='crossing')pauseOnEntry=true};
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&mode==='playing')finish('paused')};
document.onmousemove=e=>{if(document.pointerLockElement&&mode==='playing')player.a+=e.movementX*.0035};
let drag;
scene.onpointerdown=e=>{
 if(mode==='movie'&&film.time>.55)return endClip();
 if(mode!=='playing'||e.pointerType==='touch')return;
 if(e.pointerType==='mouse')keys.add('Space');
 drag=e.clientX;if(!document.pointerLockElement)scene.setPointerCapture(e.pointerId)
};
scene.onpointermove=e=>{if(drag!=null&&!document.pointerLockElement&&mode==='playing'){player.a+=(e.clientX-drag)*.008;drag=e.clientX}};
window.onmouseup=()=>keys.delete('Space');
scene.onpointerup=scene.onpointercancel=()=>{keys.delete('Space');drag=null};
function bossBar(name,hp,total,warning){
 const life=$('life');
 setText('bossName',name);setText('warning',warning);
 if(life.max!==total)life.max=total;
 if(life.value!==hp)life.value=hp
}
let last=0;
function frame(t){
 const dt=min(.05,(t-last)/1000);last=t;
 if(mode==='paused'&&!sceneDirty){requestAnimationFrame(frame);return}
 if(mode==='playing')update(dt);
 setHidden('invite',!canInvite());
 if(mode==='playing'||mode==='lost'||mode==='win')updatePortrait(dt);
 soundtrack();
 if(mode==='crossing'){advanceCrossing(dt);requestAnimationFrame(frame);return}
 if(mode==='tree'||mode==='study'||mode==='ending'){requestAnimationFrame(frame);return}
 if(mode==='movie'){renderClip(dt);requestAnimationFrame(frame);return}
 const cityBoss=city&&!city.encore&&mode==='playing'&&!showMap?cityActiveBoss():null;
 const showKeeper=keeper&&keeper.hp>0&&player.key&&!showMap&&visible(keeper);
 setHidden('boss',mode!=='playing'||!(dictator||showKeeper||cityBoss));
 if(cityBoss){
 bossBar(cityBoss.name,cityBoss.hp,cityBoss.maxHp,city.grinch?holidayWarning(cityBoss):
 cityBoss.type==='vladislav'?(cityBoss.drink>0?'Пьёт из бутылки':cityBoss.cool<.5?'Летит бутылка!':'Магазин «КБ»'):
 cityBoss.type==='kolos'?(cityBoss.cool<.5?'Берегись блина!':cityBoss.second?'На пампе!':'Качалка • Колос'):
 cityBoss.type==='svdBoss'?(cityBoss.burst||cityBoss.cool<.42?'Пулемётная очередь!':cityBoss.second?'BLACK METAL НА ПОЛНУЮ!':'Козлобар • Black Metal'):
 (cityBoss.cool<.55?'Уклоняйся!':cityBoss.second?'Свита Короля':'Клуб «Relax»'))
 }else if(showKeeper){
 bossBar(spheres[branch][2],keeper.hp,keeper.maxHp,keeper.cool<.45?'Уклоняйся!':keeper.second?'Фаза II · '+teaching[branch].shadow[1]:spheres[branch][7])
 }else if(dictator){
 bossBar('Кожин',dictator.hp,36,dictator.cool<=.55?'Уклоняйся!':dictator.angry?'Капустный апокалипсис':'Капустный диктатор')
 }
 if(mode!=='intro'){world();panel();sceneDirty=false}requestAnimationFrame(frame)
}
