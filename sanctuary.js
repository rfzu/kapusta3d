'use strict';
// Each arena is a subset of the Tree. The grey passage through Da'at
// follows the central line from Tiferet to Keter.
const halls=[null,[17,5],[29,12],[5,12],[29,24],[5,24],[17,29],[29,37],[5,37],[17,43],[17,54],[17,17]];
const chamber=i=>({x:halls[i][0]+.5,y:halls[i][1]+.5});
const raids={
 10:{start:9,key:8,cache:7,rooms:[9,10,8,7]},
 9:{start:10,key:6,cache:8,rooms:[6,7,8,9,10]},
 8:{start:9,key:5,cache:7,rooms:[8,9,6,5,7]},
 7:{start:10,key:4,cache:8,rooms:[10,9,7,6,4,8]},
 6:{start:9,key:4,cache:5,rooms:[9,7,8,4,5,6]},
 5:{start:8,key:3,cache:4,rooms:[8,5,6,4,3,9]},
 4:{start:5,key:7,cache:9,rooms:[5,6,9,8,7,4]},
 3:{start:7,key:2,cache:5,rooms:[7,4,2,3,6,9,5]},
 2:{start:4,key:3,cache:1,rooms:[4,2,6,3,1,5]},
 11:{start:6,key:1,cache:3,rooms:[2,3,11,6,1]},
 1:{start:10,key:3,cache:2,rooms:[1,2,3,4,5,6,7,8,9,10]}
};
let raid;
function sphereLevel(id){
 const plan=raids[id],rooms=plan.rooms;
 const rows=Array.from({length:60},()=>Array(35).fill('#')),tiles=[],spawns=[];
 function disk(x,y,r){
 for(let j=Math.ceil(y-r);j<=y+r;j++)for(let i=Math.ceil(x-r);i<=x+r;i++)
 if(hypot(i-x,j-y)<=r)rows[j][i]='.'
 }
 const links=paths.filter(([i,j])=>rooms.includes(i)&&rooms.includes(j));
 for(const [i,j] of links){
 const [x,y]=halls[i],[u,v]=halls[j];
 const length=hypot(u-x,v-y);
 for(let t=0;t<=length;t+=.32)disk(x+(u-x)*t/length,y+(v-y)*t/length,1.58);
 if(length>10)spawns.push([Math.round((x+u)/2),Math.round((y+v)/2),'runner'])
 }
 for(const i of rooms){
 const [x,y]=halls[i];
 disk(x,y,i===id?4.8:4.15);
 if(i===plan.start)continue;
 spawns.push([x+2,y,'gunner'],[x-2,y+1,'guard']);
 if(i===plan.key||i===id)spawns.push([x-1,y-2,'runner']);
 rows[y+2][x]='m';rows[y-2][x]='a';
 // Paired pillars leave a clear line down the middle for a dash.
 const sign=(i+id)%2?1:-1;
 for(const d of [-1,1])rows[y+d*2][x+sign*d*2]='#';
 }
 const [kx,ky]=halls[plan.key];rows[ky][kx]='K';
 // The free wing has a breakable panel. Keep an unbroken wall behind it.
 const [cx,cy]=halls[plan.cache];
 let secret=null;
 for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){
 const x=cx+5*dx,y=cy+5*dy;
 if(rows[y]?.[x]==='#'&&rows[y+dy]?.[x+dx]==='#'&&rows[y+dx]?.[x+dy]==='#'&&rows[y-dx]?.[x-dy]==='#'){
 rows[y][x]='?';secret={x:x+.5,y:y+.5};break
 }
 }
 for(const i of rooms){
 const [x,y]=halls[i];
 for(let k=0;k<8;k++){
 const dx=Math.round(cos(k*PI/4)),dy=Math.round(sin(k*PI/4));
 for(let d=1;d<=5;d++){
 const a=x+d*dx,b=y+d*dy;
 if(rows[b]?.[a]==='#'){tiles.push({x:a,y:b,hall:i});break}
 }
 }
 }
 return {rows:rows.map(r=>r.join('')),tiles,spawns,title:spheres[id][0],plan,links,secret,key:[kx,ky]}
}
function populateTree(){
 const stage=cleared.size+1;
 const {start,key,cache}=routeInfo.plan;
 const first=chamber(start);
 // Start facing a real corridor, even when the key is around a corner.
 const exits=routeInfo.links.filter(edge=>edge.includes(start)).map(edge=>edge.find(i=>i!==start));
 const distance=i=>hypot(chamber(i).x-chamber(key).x,chamber(i).y-chamber(key).y);
 const front=chamber(exits.sort((a,b)=>distance(a)-distance(b))[0]);
 const a=Math.atan2(front.y-first.y,front.x-first.x);
 const gun=stage===1?0:stage<=3?1:stage<=5?2:3;
 Object.assign(player,first,{a,weapon:gun,ammo:gun?48:0});
 raid={stage,guidance:null,cache:null,combo:0,lastKill:-10,lastShot:-10,lastDash:-10,focus:null,hits:0};
 objects=objects.filter(o=>o.type!=='lamp');
 if([1,3,5].includes(stage))objects.push({type:'weapon',id:gun+1,x:first.x+cos(a)*1.05,y:first.y+sin(a)*1.05});
 objects.push({type:'power',...(routeInfo.secret||chamber(cache))});
 for(const [x,y,kind] of routeInfo.spawns)objects.push(cabbageGuard(x+.5,y+.5,kind));
 const hp=[0,138,88,102,84,84,76,32,34,19,18,144][branch];
 keeper={type:'keeper',boss:true,...chamber(branch),hp,maxHp:hp,flash:0,cool:1,round:0};
 setupHike();
}
function wakeKeeper(){
 const p=player;
 p.key=true;p.ammo+=raid.stage>=5?48:18;
 objects.push(keeper);
 for(const side of [-1,1])objects.push(cabbageGuard(keeper.x+side*2.7,keeper.y-1.3,side===1?'gunner':'runner'));
 say(spheres[branch][2]+' ждёт • '+spheres[branch][7]);startTrial();
 tone(165,52,.65,.1,'triangle')
}
function targetOfRaid(){return player.key?keeper:chamber(routeInfo.plan.key)}
function guardDown(o){
 if(o.type!=='cabbage')return;
 sendInspector(o);
 const p=player;
 raid.combo=clock-raid.lastKill<2.1?raid.combo+1:1;
 raid.lastKill=clock;
 if(raid.combo%3===0&&clock>raid.harvestUntil){
  raid.harvestUntil=clock+4;
  if(notice<=0&&!player.key)say('Осторожно, с верхней полки падают пассажиры!')
 }
 if(o.kind==='gunner')objects.push({type:'a',x:o.x,y:o.y});
 if(branch===7)charge=0;
 if(cleared.has(4))p.hp=min(p.maxHp,p.hp+4);
 if(branch===6){
 if(p.hp<60)p.hp=min(p.maxHp,p.hp+8);else p.ammo+=5
 }
 if(branch===1&&raid.combo%3===0)p.power=max(p.power,4);
 if(branch===9){
 // A fallen guard passes the blow to a second guard along a clear line.
 let next,range=4.5;
 for(const other of objects){
 if(other===o||other.type!=='cabbage'||other.hp<=0)continue;
 const dx=other.x-o.x,dy=other.y-o.y,d=hypot(dx,dy);
 if(d<range&&(!d||cast(o.x,o.y,dx,dy).z>=1)){range=d;next=other}
 }
 if(next){next.flash=.16;next.hp=max(1,next.hp-2)}
 }
}
function raidShot(target,damage){
 const gap=clock-raid.lastShot;
 raid.lastShot=clock;
 raid.hits=target&&target===raid.focus?raid.hits+1:1;raid.focus=target;
 if(!target)return damage;
 const d=hypot(player.x-target.x,player.y-target.y);
 const bonus=branch===10&&d<2.2||branch===8&&clock-raid.lastDash<1.1||
 branch===5&&gap>.32||branch===3&&raid.hits%3===0||
 branch===2&&gap>.75||branch===11&&raid.hits>=4;
 if(bonus){tone(600,280,.11,.05,'sine');return damage*(branch===2?4:2)}
 return damage
}
// Build a distance field from the destination. The compass points along
// the corridor, never straight through a wall when a turn is needed.
function guide(){
 const goal=targetOfRaid(),tx=floor(goal.x),ty=floor(goal.y);
 const px=floor(player.x),py=floor(player.y),cache=raid.cache;
 if(cache?.goal!==ty*35+tx){
 const field=new Int16Array(35*60).fill(-1),q=[ty*35+tx];field[q[0]]=0;
 for(let n=0;n<q.length;n++){
 const k=q[n];
 for(const a of [k+1,k-1,k+35,k-35])if(field[a]===-1&&!solid(a%35,floor(a/35))){
 field[a]=field[k]+1;q.push(a)
 }
 }
 raid.cache={goal:q[0],field}
 }
 const field=raid.cache.field;
 let k=py*35+px;
 if(raid.cache.from!==k){
  raid.cache.from=k;raid.cache.path=[];
  for(let n=0;n<140&&field[k]>0;n++){
   k=[k+1,k-1,k+35,k-35].find(a=>field[a]===field[k]-1);
   raid.cache.path.push({x:k%35+.5,y:floor(k/35)+.5})
  }
 }
 const path=raid.cache.path;
 let arrow=goal;
 if(!visible(goal))for(const point of path){
 if(!visible(point)||hypot(point.x-player.x,point.y-player.y)>4)break;
 arrow=point
 }
 raid.guidance={goal,path};
 const a=Math.atan2(arrow.y-player.y,arrow.x-player.x)-player.a;
 $('needle').style.transform='rotate('+(a+(raid.falseNorth?PI:0))+'rad)';
 const name=player.key?spheres[branch][2]:trips[branch].goal;
 setText('waypoint',name+' · '+Math.ceil(hypot(goal.x-player.x,goal.y-player.y))+' м');
 setHidden('compass',player.key&&visible(keeper)&&!showMap);
 setText('objective',spheres[branch][0]+' · '+teaching[branch].he+'\n'+(player.key?'Победи хранителя':trips[branch].task)+(ticketTime()>0?'\n119 см • '+Math.ceil(ticketTime())+' с':'')+(player.power>0?'\nУрон ×2 • '+Math.ceil(player.power)+' с':''));
 setHidden('message',showMap||notice<=0)
}
function drawTreeMap(){
 const {rooms}=routeInfo.plan,ys=rooms.map(i=>halls[i][1]);
 const start=min(...ys)-5,end=max(...ys)+6;
 const scale=min((h-58)/(end-start),(w-26)/35);
 ctx.save();ctx.translate(w/2-17.5*scale,(h-(start+end)*scale)/2);ctx.scale(scale,scale);
 box(ctx,'#050813f2',-2,start-.5,39,end-start+1);
 level.forEach((row,y)=>[...row].forEach((t,x)=>{if(t!=='#')box(ctx,'#343c55',x,y,1.04,1.04)}));
 const dot=(o,r,col)=>{ctx.beginPath();ctx.arc(o.x,o.y,r,0,2*PI);ctx.fillStyle=col;ctx.fill()};
 for(const point of raid.guidance?.path||[])dot(point,.26,'#ffec8b');
 for(const id of rooms){
 const c=chamber(id);dot(c,1.36,spheres[id][8]);
 ctx.fillStyle='#070926';ctx.textAlign='center';ctx.font='bold 1.9px Arial';ctx.fillText(id===11?'✧':id,c.x,c.y+.65);
 ctx.font='bold 2.2px Arial';ctx.fillStyle='#fff0c8';ctx.fillText(spheres[id][0],c.x,c.y+3.53)
 }
 for(const o of objects){
 if(o.type==='cabbage'&&o.hp)dot(o,.44,'#e76556');
 if(o.type==='weapon'||o.type==='power')dot(o,.62,'#5deaff');
 if(o.type==='echo')dot(o,.85,'#efcfff')
 }
 const t=targetOfRaid();ctx.lineWidth=.48;ctx.strokeStyle='#ffd770';ctx.beginPath();ctx.arc(t.x,t.y,2.1,0,2*PI);ctx.stroke();
 ctx.translate(player.x,player.y);ctx.rotate(player.a);
 ctx.fillStyle='#fff';ctx.fill(new Path2D('M2 0L-1.1 -1.05L-.6 0L-1.1 1.05Z'));ctx.restore();
 const powers=[...cleared].map(id=>trips[id].gift);
 if(powers.length){
  ctx.save();ctx.textAlign='center';ctx.font='bold 11px Arial';
  box(ctx,'#081126ec',0,h-31,w,31);ctx.fillStyle='#ffedbb';
  for(let i=0;i<2;i++)ctx.fillText(powers.slice(i*5,i*5+5).join('  ·  '),w/2,h-19+i*13,w-10);
  ctx.restore()
 }
}

// Decorative masonry, circular seals and lamps share the floor's colour.
function sacredWall(id){
 const c=canvas(128,128),g=c.getContext('2d'),accent=spheres[id][8];
 box(g,'#0b101e',0,0,128,128);
 for(let y=0;y<128;y+=16)for(let x=y%32?-16:0;x<128;x+=32){
 box(g,accent,x,y,31,15);box(g,'#070d1dce',x+1,y+1,30,14);
 box(g,'#0d1229a8',x,y,31,15);
 for(let k=0;k<34;k++)box(g,k%2?'#ffffff0d':'#00000023',x+Math.random()*30,y+Math.random()*14,2,1)
 }
 for(const v of [3,11,106,119,124])box(g,'#ae8545',0,v,128,1);
 for(let x=0;x<128;x+=16){
 g.fillStyle='#ffe092';g.beginPath();g.moveTo(x,7);g.lineTo(x+3,5);g.lineTo(x+6,7);g.lineTo(x+3,9);g.fill();
 box(g,accent,x+6,111,4,4)
 }
 g.strokeStyle='#b48a51';g.lineWidth=1.5;
 g.beginPath();g.moveTo(6,106);g.lineTo(6,57);g.quadraticCurveTo(6,31,64,13);g.quadraticCurveTo(122,31,122,57);g.lineTo(122,106);g.stroke();
 g.lineWidth=.6;g.strokeStyle=accent+'88';
 for(let i=0;i<8;i++){
 g.beginPath();g.arc(64+13*cos(i*PI/4),63+13*sin(i*PI/4),19,0,2*PI);g.stroke()
 }
 return c
}
function hallWall(id){
 const c=canvas(256,256),g=c.getContext('2d'),[x,y]=goldPoints[id];
 g.drawImage(textures['#'],0,0,256,256);g.save();
 g.beginPath();g.arc(128,116,76,0,2*PI);g.clip();
 g.drawImage(atlas,atlas.width*(x-9)/100,atlas.height*(y-6)/100,atlas.width*.18,atlas.width*.18,52,40,152,152);
 g.restore();g.strokeStyle='#ffce79';g.lineWidth=4;g.beginPath();g.arc(128,116,76,0,2*PI);g.stroke();
 box(g,'#100e1e',8,181,240,31);g.fillStyle='#ffe4a3';g.font='bold 22px Georgia';g.textAlign='center';g.fillText(spheres[id][0]+' · '+teaching[id].he,128,204,238);
 return c
}
function rays(g,x,y,r,n,a,c){
 g.strokeStyle=c;g.beginPath();
 for(let i=0;i<n;i++){
 const u=a+i*2*PI/n;
 g.moveTo(x+r*.75*cos(u),y+r*.75*sin(u));g.lineTo(x+r*cos(u),y+r*sin(u))
 }
 g.stroke()
}
function drawSpark(o){
 const t=clock-o.fell;
 if(t>1.3)return;
 ctx.fillStyle='#ffdf86';ctx.globalAlpha=1-t/1.3;
 for(let i=0;i<9;i++){
 const a=i*PI/4+t*3;
 ctx.fillRect(sin(a)*(3+12*t),-22-48*t+cos(a)*9,3,3)
 }
}
