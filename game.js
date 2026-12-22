'use strict';
const $=id=>document.getElementById(id), scene=$('scene'),ctx=scene.getContext('2d'),hud=$('hud'),bar=hud.getContext('2d'),start=$('start');
const {sin,cos,hypot,floor,abs,min,max,PI}=Math;
const art=new Image(),keys=new Set();
let w,h,F,depth,player,objects,mode='intro',clock=0,step=0,shot=0,hurt=0,notice=0,showMap=false,sound=true,audio,guard,face;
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
function resize(){
 h=scene.height=320;w=scene.width=Math.round(h*scene.clientWidth/scene.clientHeight);
 F=max(h*.76,w*.72);depth=new Float32Array(w);ctx.imageSmoothingEnabled=false;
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
 const margin=(x,y)=>solid(x,y)?0:inset;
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
 const b=wall(i,j);
 if(b&&x+radius>b.left&&x-radius<b.right&&y+radius>b.top&&y-radius<b.bottom)return false
 }
 return true
}
function move(o,dx,dy){
 if(clear(o.x+dx,o.y))o.x+=dx;
 if(clear(o.x,o.y+dy))o.y+=dy;
}
function cast(px,py,dx,dy){
 let x=floor(px),y=floor(py);
 const sx=dx<0?-1:1,sy=dy<0?-1:1,ax=abs(1/dx),ay=abs(1/dy);
 let tx=(sx>0?x+1-px:px-x)*ax,ty=(sy>0?y+1-py:py-y)*ay;
 while(true){
 if(tx>ty){ty+=ay;y+=sy}else{tx+=ax;x+=sx}
 const b=wall(x,y);
 if(!b)continue;
 const zx=dx?((sx>0?b.left:b.right)-px)/dx:-Infinity;
 const zy=dy?((sy>0?b.top:b.bottom)-py)/dy:-Infinity;
 const z=max(zx,zy),hx=px+dx*z,hy=py+dy*z;
 if(hx<b.left-1e-8||hx>b.right+1e-8||hy<b.top-1e-8||hy>b.bottom+1e-8)continue;
 return {x,y,z,side:zy>zx}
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
function say(s){$('message').textContent=s;notice=1.6}
function knockOut(o){
 if(branch)guardDown(o);
 o.hp=0;o.type='leaves';o.fell=clock;
 player.kills++;hit=.17;tone(135,30,.25)
}
function direction(){
 const f=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
 const r=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
 if(!f&&!r)return null;
 const a=player.a+Math.atan2(r,f);
 return {x:cos(a),y:sin(a)}
}
function rush(){
 if(mode!=='playing'||charge>0)return;
 dash={...(direction()||{x:cos(player.a),y:sin(player.a)}),left:dashTime};
 if(branch)raid.lastDash=clock;
 charge=dashCooldown;tone(480,55,.21,.08,'sawtooth')
}
function fire(){
 const p=player,id=activeWeapon(),weapon=weapons[id];
 shot=weapon.delay;kick=.11;
 let target,range=weapon.range;
 if(id){
 p.ammo--;
 tone(weapon.pitch,24,weapon.delay,.18,'sawtooth');
 if(!p.ammo)say('Патроны кончились • Нож')
 }else tone(weapon.pitch,38,.13,.09,'triangle');
 for(const o of objects)if(o.hp>0&&(o!==keeper||p.key)){
 const dx=o.x-p.x,dy=o.y-p.y,z=dx*cos(p.a)+dy*sin(p.a);
 if(z>0&&z<range&&abs(dy*cos(p.a)-dx*sin(p.a))<(o===dictator||o===keeper ? .43 : .24)+z*.022&&visible(o)){target=o;range=z}
 }
 const damage=(branch?raidShot(target,weapon.damage):weapon.damage)*(p.power>0?2:1);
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
 const distance=dash?min(dt,dash.left)*12:dt*4.65;
 const steps=Math.ceil(distance/.12);
 for(let i=0;i<steps;i++){
 move(p,dir.x*distance/steps,dir.y*distance/steps);
 for(let j=floor(p.y)-1;j<=floor(p.y)+1;j++)for(let i=floor(p.x)-1;i<=floor(p.x)+1;i++)
 if(tile(i,j)==='D'&&hypot(p.x-i-.5,p.y-j-.5)<1.4)openTile(i,j)

 if(dash)for(const o of objects){
 if(o.hp>0&&(o!==keeper||p.key)&&hypot(o.x-p.x,o.y-p.y)<.62&&visible(o)&&o.lastRush!==dash){
 o.lastRush=dash;o.flash=.1;
 if(o===keeper)damageKeeper(2);else if(!o.boss||(o.hp-=2)<=0)knockOut(o)
 }
 }
 }
 step+=distance*3.5;
 if(dash&&(dash.left-=dt)<=0)dash=null
 }
 if(!branch&&p.stage===1&&hiddenOpen&&hypot(p.x-4.5,p.y-27.5)<1.28)return nextFloor(true);
 const [ex,ey]=routeInfo.exit||[1.5,14.5];
 if(!branch&&!dictator&&hypot(p.x-ex,p.y-ey)<1.28){
 if(p.key)return nextFloor()
 say('Нужен золотой ключ')
 }
 if(k('Space')&&shot<=0&&!secretShot())fire();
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
 o.x+=dt*o.vx;o.y+=dt*o.vy;
 if(solid(o.x,o.y))o.type='spent';
 else if(hypot(p.x-o.x,p.y-o.y)<.27){
 o.type='spent';
 if(!dash){p.hp=max(0,p.hp-7);hurt=.24;if(!p.hp)return finish('lost')}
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
 if(o.hp>0){
 o.cool-=dt;o.flash-=dt;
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
 if(d<(branch?8:6)&&visible(o)){
 if(branch&&shootGuard(o,dx,dy,d,dt))continue;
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
 if(o.type==='weapon')takeWeapon(o.id);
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
 objects=objects.filter(o=>o.type!=='spent');

 const goal=dictator?'Победи Кожина':p.key?'Найди выход':objects.some(e=>e.boss&&e.hp>0)?'Одолей Короля готов':'Найди золотой ключ';
 if(!branch&&!hiddenOpen&&!dictator&&hypot(p.x-routeInfo.sx-.5,p.y-24.5)<2.7){say('Выстрели в трещину');notice=.15}
 const pulse=objects.find(o=>o.boss&&o.hp>0&&o.pulse>0);
 if(pulse){
 const unsafe=hypot(p.x-pulse.aimX,p.y-pulse.aimY)<1.15;
 say((unsafe?'Удар! Уходи с места • ':'Вне удара • ')+pulse.pulse.toFixed(1));notice=.08
 }
 if(branch){guide();return}
 const target=objects.find(o=>{
 if(o.role===undefined||!o.hp)return false;
 const x=o.x-p.x,y=o.y-p.y,z=x*cos(p.a)+y*sin(p.a);
 return z>0&&z<5&&abs(x*sin(p.a)-y*cos(p.a))<.32&&visible(o)
 });
 $('objective').textContent=goal+(p.power>0?'\nУрон ×2 • '+Math.ceil(p.power)+' с':'')+(target?'\n'+castNames[target.role]+' • '+target.hp+'/'+target.maxHp:'');
 $('message').hidden=notice<=0
}
function box(g,color,...r){g.fillStyle=color;g.fillRect(...r)}
function world(){
 const focal=F*(1-.14*boost);
 const p=player,intro=mode==='intro',px=intro?5.5-F/296:p.x,py=intro?4.5-w*.235/296:p.y,a=p.a,c=cos(a),s=sin(a),mid=h/2;
 for(let y=0;y<mid;y++){
 const v=floor(y*.26);
 box(ctx,'rgb('+[16+v,21+v,38+v]+')',0,mid-y-1,w,1);
 box(ctx,'rgb('+[39+v,43+v,55+v]+')',0,mid+y,w,1)
 }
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
 const {x,y,z,side}=cast(px,py,dx,dy);
 depth[i]=z;
 const size=Math.ceil(focal/z),top=floor(mid-size/2),coord=side?px+dx*z:py+dy*z;
 const tex=decor.get(y*level[0].length+x)||textures[tile(x,y)];
 let slice=floor((coord-floor(coord))*tex.width);
 if(side?dy>0:dx<0)slice=tex.width-1-slice;
 ctx.drawImage(tex,slice,0,1,tex.height,i,top,1,size);
 box(ctx,'rgba(0,3,23,'+min(.87,(side?.15:0)+z*.085)+')',i,top,1,size);
 }
 const items=[];
 for(const o of objects){
 if(o.type==='taken'||(branch&&o.type==='power'&&solid(o.x,o.y)))continue;
 const dx=o.x-px,dy=o.y-py,z=dx*c+dy*s;
 if(z>.11)items.push({o,z,x:w/2+(dy*c-dx*s)*focal/z})
 }
 items.sort((a,b)=>b.z-a.z);
 for(const {o,z,x} of items){
 const q=focal/z,L=max(0,floor(x-q*.46)),R=min(w,Math.ceil(x+q*.46));
 let i=L;while(i<R&&depth[i]<z)i++;let j=i;while(j<R&&depth[j]>=z)j++;
 if(j<=i)continue;
 ctx.save();ctx.beginPath();ctx.rect(i,0,j-i,h);ctx.clip();
 ctx.translate(Math.round(x),Math.round(mid+q*.47));ctx.scale(q/100,q/100);
 const rect=(...args)=>box(ctx,...args);
 if(o.type!=='lamp'){ctx.fillStyle='#02041480';ctx.beginPath();ctx.ellipse(0,0,o.type==='ball'?9:20,o.type==='ball'?2:4,0,0,PI*2);ctx.fill()}
 switch(o.type){
 case 'orb':case 'keeper':case 'cabbage':drawTreeActor(o);break;
 case 'kozhin':
 ctx.filter=o.flash>0?'brightness(2.4)':o.cool<.55?'brightness(1.45) saturate(1.6)':'none';
 ctx.drawImage(kozhinArt,-45,-102,90,103);break;
 case 'ball':
 ctx.translate(0,-48);ctx.rotate(clock*7);
 ctx.drawImage(guard,14,0,164,142,-10,-9,20,18);break;
 case 'scooter':case 'boots':case 'statue':case 'speaker':case 'projector':case 'candles':case 'bullet':
 drawProp(o);break;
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
 drawWeapon();
 if(hit>0)for(const x of [-1,1])for(const y of [-1,1])for(let n=5;n<10;n++)
 box(ctx,branch?'#ffe89a':'#c2ff48',floor(w/2)+x*n-1,mid+y*n-1,2,2);
 box(ctx,'#070d1d',floor(w/2)-39,h-12,78,6);
 box(ctx,charge?'#6ac9ff':'#bcff51',floor(w/2)-38,h-11,floor(76*(1-charge/dashCooldown)),4);
 for(const n of [-7,4]){box(ctx,'white',floor(w/2)+n,mid,4,1);box(ctx,'white',floor(w/2),mid+n,1,4)}
 if(hurt>0)box(ctx,'rgba(255,0,0,'+hurt+')',0,0,w,h);
 if(showMap)map()
 }
}
function map(){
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
 const g=bar,W=hud.width,p=player;
 box(g,'#181e2a',0,0,W,100);
 function label(text,x,y,size,color='#e9edf4'){
 g.fillStyle=color;g.font='900 '+size+'px Arial';g.textAlign='center';g.fillText(text,x,y)
 }
 let x=0;
 for(const [portion,title,value] of [[.17,branch?'ЗАЛ':'ЭТАЖ',branch?raid.stage+'/11':p.stage===10?'★ 10':p.stage+'/9'],[.18,'ЗДОРОВЬЕ',p.hp+'/'+p.maxHp],[.3,'МИША ДИСКОТЕКА'],[.18,weapons[activeWeapon()].name.toUpperCase(),activeWeapon()?p.ammo:'∞'],[.17,dictator?'ФАЗА':'КЛЮЧ',dictator?(dictator.angry?'II':'I'):p.key?'ЕСТЬ':'—']]){
 const width=Math.round(portion*W),cx=x+width/2;
 box(g,'#767f93',x+1,1,width-2,96);box(g,'#333b4e',x+4,5,width-8,90);box(g,'#252b39',x+7,8,width-14,84);
 for(const xx of [x+11,x+width-16])for(const yy of [12,83])box(g,'#687081',xx,yy,5,5);
 if(value!==undefined){label(title,cx,33,17,'#bfc8db');label(value,cx,78,title==='ЗДОРОВЬЕ'?min(38,width/5):40,p.hp<30&&title==='ЗДОРОВЬЕ'?'#ff6464':'#ffce54')}
 else{g.drawImage(face,cx-34,8,68,61);label(title,cx,87,17,'#baff62')}
 x+=width
 }
}
function finish(state){
 $('bookBtn').hidden=$('compass').hidden=true;
 mode=state;keys.clear();document.exitPointerLock?.();
 $('menu').hidden=false;$('touch').hidden=$('objective').hidden=$('message').hidden=true;
 $('episode').textContent={paused:'Пауза',win:'Колонка возвращена!',lost:'Побег сорвался'}[state];
 $('story').textContent={paused:'Миша переводит дух.',win:'Кожин повержен. Дискотека начинается!',lost:'Охрана окружила Мишу. Ещё попытка?'}[state];
 $('retryTree').hidden=!branch||state==='paused';
 if(branch){
 $('episode').textContent='Эпизод 2 • '+spheres[branch][0];
 $('story').textContent=state==='paused'?'Хранитель • '+spheres[branch][2]:'Попробуй ещё раз. Пройденные сферы сохранены.'
 }
 if(!branch&&state!=='paused'){
 best=max(best,score());
 try{localStorage.setItem('kapusta.best',best)}catch{}
 }
 if(!branch)$('story').textContent+='\nЭтаж '+player.stage+' • Очки '+score()+'\nРекорд '+best;

 $('menu').classList.toggle('cover',state==='win');
 start.textContent=state==='paused'?'▶ Продолжить':'▶ Эпизод 1';
 if(state==='lost'){tone(300,35,.9);if(branch)$('retryTree').focus()}
}
function play(){
 if(start.disabled||mode==='playing')return;
 if(mode!=='paused'){branch=0;$('retryTree').hidden=true;mode='playing';reset()}
 resume()
}
function resume(){
 document.querySelector('main').classList.toggle('ritual',!!branch);
 $('bookBtn').hidden=!branch;if(branch)guide();
 $('menu').classList.remove('titleScreen');
 mode='playing';$('menu').hidden=true;$('objective').hidden=$('touch').hidden=false;
 if(window.AudioContext){audio??=new AudioContext();audio.resume();tone(240,480,.15)}
 if(!document.pointerLockElement&&matchMedia('(pointer:fine)').matches)scene.requestPointerLock?.()?.catch(()=>{});
}
start.onclick=play;
$('sound').onclick=e=>{sound=!sound;e.target.textContent='Эффекты '+(sound?'вкл':'выкл');e.target.blur();tone(440,660,.15)};
$('pauseBtn').onclick=()=>finish('paused');
$('mapBtn').onclick=()=>showMap=!showMap;
window.onkeydown=e=>{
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
 if(mode!=='playing'){if(e.code==='Enter'&&document.activeElement===document.body)(mode==='lost'&&branch?$('retryTree'):start).click();return}
 e.preventDefault();
 if(e.code==='Escape'||e.code==='KeyP')return finish('paused');
 if(e.code==='KeyM'||e.code==='Tab')showMap=!showMap;
 if(e.key==='Shift')rush();
 keys.add(e.code)
};
window.onkeyup=e=>keys.delete(e.code);
window.onblur=()=>{if(mode==='playing')finish('paused');if(mode==='crossing')pauseOnEntry=true};
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&mode==='playing')finish('paused')};
$('dashBtn').onpointerdown=rush;
document.onmousemove=e=>{if(document.pointerLockElement&&mode==='playing')player.a+=e.movementX*.0035};
let drag;
scene.onpointerdown=e=>{
 if(mode==='movie'&&film.time>.55)return endClip();
 if(mode!=='playing')return;
 if(e.pointerType==='mouse')keys.add('Space');
 drag=e.clientX;if(!document.pointerLockElement)scene.setPointerCapture(e.pointerId)
};
scene.onpointermove=e=>{if(drag!=null&&!document.pointerLockElement&&mode==='playing'){player.a+=(e.clientX-drag)*.008;drag=e.clientX}};
window.onmouseup=()=>keys.delete('Space');
scene.onpointerup=scene.onpointercancel=()=>{keys.delete('Space');drag=null};
document.querySelectorAll('[data-key]').forEach(b=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)};
 b.onlostpointercapture=()=>keys.delete(b.dataset.key)
});
let last=0;
function frame(t){
 const dt=min(.05,(t-last)/1000);last=t;
 if(mode==='playing')update(dt);
 soundtrack();
 if(mode==='crossing'){advanceCrossing(dt);requestAnimationFrame(frame);return}
 if(mode==='tree'||mode==='study'||mode==='ending'){requestAnimationFrame(frame);return}
 if(mode==='movie'){renderClip(dt);requestAnimationFrame(frame);return}
 $('boss').hidden=mode!=='playing'||(!dictator&&!(keeper&&keeper.hp>0&&player.key&&visible(keeper)&&!showMap));
 if(keeper&&player.key){
 $('bossName').textContent=spheres[branch][2];$('life').max=keeper.maxHp;$('life').value=keeper.hp;
 $('warning').textContent=keeper.cool<.45?'Уклоняйся!':keeper.second?'Фаза II · '+teaching[branch].shadow[1]:spheres[branch][7]
 }
 if(dictator){
 $('bossName').textContent='Кожин';$('life').max=36;
 $('life').value=dictator.hp;
 $('warning').textContent=dictator.cool<=.55?'Уклоняйся!':dictator.angry?'Капустный апокалипсис':'Капустный диктатор'
 }
 if(mode!=='intro'){world();panel()}requestAnimationFrame(frame)
}
function ready(){
 // Embedded images can finish before the browser reaches the cinema script.
 if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',ready,{once:true});return}
 art.id='titleArt';art.alt='Капустайн 3Д • Миша и солдат-капуста';$('menu').prepend(art);
 guard=cut(764,493,178,142,'M779 566L792 535L812 509L844 500L865 493L890 500L923 520L930 546L941 547L937 576L920 611L893 628L856 631L824 621L791 594Z');
  face=canvas(128,128);face.getContext('2d').drawImage(heroSheet,1248,522,148,158,0,0,128,128);
 $('menu').style.setProperty('--hike','url('+pictures['sleero-hike'].src+')');
 if(best)$('episode').textContent+=' • Рекорд '+best;
 initTree();reset();resize();window.onresize=resize;start.disabled=false;requestAnimationFrame(frame)
};
let loaded=0;
art.onload=kozhinArt.onload=()=>{if(++loaded===3)ready()};
Promise.all([loadArt(),loadTree()]).then(()=>{if(++loaded===3)ready()}).catch(err=>{$('story').textContent='Ошибка загрузки • '+err.message});
art.src='cast.png';
kozhinArt.src='kozhin.png';
