'use strict';
// Episode III. One continuous district, with the apartment on the west side.
let city=null;
const townW=60,townH=46;
const cityChars={
 // Brand-new street mobs from Chat_tree (none are Episode III bosses or Ep1/Ep2 mobs).
 olegovich:{name:'Дмитрий Олегович',kind:'guard',hp:4,speed:1.95,damage:11,fresh:true},
 gosha:{name:'Гоша',kind:'guard',hp:3,speed:2.05,damage:10,fresh:true},
 ment:{name:'Мент',kind:'gunner',hp:4,speed:1.65,damage:8,fresh:true},
 nastya:{name:'Настя Девяточка',kind:'runner',hp:3,speed:3.05,damage:9,fresh:true},
 grechanka:{name:'Вика Гречанка',kind:'gunner',hp:3,speed:1.8,damage:8,fresh:true},
 masha:{name:'Маша Шмель',kind:'runner',hp:2,speed:3.1,damage:8,fresh:true},
 nalari:{name:'Налари',kind:'gunner',hp:3,speed:1.75,damage:8,fresh:true},
 olga:{name:'Olga',kind:'runner',hp:3,speed:2.75,damage:10,fresh:true},
 // Club Relax is staffed exclusively by female characters from Chat_tree.
 alisa:{name:'Алиса',kind:'runner',hp:3,speed:3.1,damage:9,girl:true},
 skazka:{name:'Вика Сказка',kind:'runner',hp:2,speed:2.9,damage:8,girl:true},
 kitai:{name:'Вика Китай Город',kind:'gunner',hp:3,speed:1.7,damage:8,girl:true},
 eshka:{name:'Ешка Мутаборова',kind:'gunner',hp:3,speed:1.8,damage:8,girl:true},
 lina:{name:'Лина',kind:'gunner',hp:3,speed:1.8,damage:8,girl:true}
};
function cityMob(x,y,char){
 const c=cityChars[char];
 return {type:'cityMob',char,name:c.name,kind:c.kind,girl:!!c.girl,fresh:!!c.fresh,x,y,hp:c.hp,maxHp:c.hp,cool:.65,flash:0,damage:c.damage,speed:c.speed}
}
function cityGrid(){
 const rows=Array.from({length:townH},()=>Array(townW).fill('.'));
 const cells=Array.from({length:townW*townH},()=>({floor:'paving',roof:'',wall:'brick',height:1}));
 const at=(x,y)=>cells[y*townW+x];
 function fill(x,y,r,b,props,tile){
  for(let j=y;j<=b;j++)for(let i=x;i<=r;i++){
   Object.assign(at(i,j),props);
   if(tile)rows[j][i]=tile
  }
 }
 function block(x,y,r,b,wall,height=1){fill(x,y,r,b,{wall,height},'#')}
 function room(x,y,r,b,wall,ground,roof,height=1){
  block(x,y,r,b,wall,height);
  fill(x+1,y+1,r-1,b-1,{floor:ground,roof},'.')
 }
 function door(x,y,name,ground,roof='plaster',locked=false){
  const lintel=at(x,y).height>1;
  fill(x,y,x,y,{wall:name,floor:ground,roof,lintel},locked?'S':'D')
 }
 function floorArea(x,y,r,b,ground){fill(x,y,r,b,{floor:ground})}
 function prop(kind,x,y,width=1){
  objects.push({type:'street',kind,x:x+.5,y:y+.5,width});
  if(!['lamp','crossing'].includes(kind))rows[floor(y+.5)][floor(x+.5)]='+'
 }
 function put(type,x,y,id){objects.push({type,x:x+.5,y:y+.5,id})}
 return {rows,cells,at,fill,block,room,door,floorArea,prop,put}
}
function buildCity(){
 const {rows,cells,at,fill,block,room,door,floorArea,prop,put}=cityGrid();
 // Neighbourhood silhouette, main roads and pedestrian crossings.
 block(0,0,59,0,'panel',4);block(0,45,59,45,'fence');
 block(0,1,0,44,'brick',3);block(59,1,59,44,'panel',5);
 block(22,1,30,3,'panel',5);block(38,1,57,3,'brick',3);
 block(1,28,1,44,'brick',2);block(54,16,58,18,'panel',4);
 floorArea(32,1,37,44,'asphalt');floorArea(1,20,58,25,'asphalt');
 for(let y=1;y<45;y++)if(y<19||y>26)at(34,y).floor=y%3?'stripeY':'asphalt';
 for(let x=1;x<59;x++)if(x<31||x>38)at(x,22).floor=x%3?'stripeX':'asphalt';
 for(const y of [8,17,28,38])floorArea(32,y-1,37,y,'zebraY');
 for(const x of [18,30,39,48])floorArea(x,20,x+1,25,'zebraX');
 // Misha's flat, kitchen and the communal landing.
 room(0,0,16,12,'panel','wood','plaster',5);
 block(1,4,10,4,'paper');block(11,1,11,11,'paper');
 block(1,1,4,3,'paper');floorArea(5,1,10,3,'tile');
 fill(12,1,15,11,{floor:'stone',roof:'landing'});
 block(12,1,15,4,'landing');block(12,11,15,11,'landing');
 door(8,4,'kitchen','wood');door(11,8,'flat','wood');door(16,8,'exit','stone','landing');
 floorArea(4,7,8,9,'carpet');
 for(const [x,y,inside] of [[11,5,'window'],[11,7,'clock'],[11,9,'poster'],[11,11,'window'],[7,12,'rug'],[5,4,'poster'],[6,0,'window'],[9,0,'window'],[13,4,'lift'],[14,11,'lift'],[16,6,'mail'],[16,10,'number']])at(x,y).inside=inside;
 prop('sofa',10,6,2.15);prop('palm',9,11,.9);prop('tv',10,10,1.2);
 prop('bed',2,6,2.05);prop('palm',2,10.9,.9);prop('fridge',5.2,1.5,.95);prop('table',9.4,2,1.35);
 put('m',6,2);put('weapon',6,8,1);
 // Courtyard, Козлобар (Satanist/metalhead bar with boss СВД), avenues & landmarks.
 floorArea(18,2,20,6,'grass');floorArea(19,10,27,15,'grass');floorArea(24,5,28,6,'grass');
 room(2,14,15,19,'kozlo','kozloFloor','kozloRoof',2);
 door(15,16,'kozloDoor','kozloFloor','kozloRoof');door(8,19,'kozloDoor','kozloFloor','kozloRoof');
 floorArea(6,16,10,17,'pentagram');
 for(const [x,y,inside] of [[5,14,'blackMetal'],[8,14,'kozloBar'],[11,14,'blackMetal'],[2,16,'blackMetal'],[2,17,'kozloBar'],[11,19,'blackMetal'],[5,19,'kozloWall']])at(x,y).inside=inside;
 prop('candelabra',3,15,1.05);prop('candelabra',3,18,1.05);prop('barTable',13,15,1.35);prop('ampWall',13,18,1.35);
 put('power',4,17);put('m',12,15);put('a',12,18);
 prop('fountain',23,12,2.1);prop('busStop',22,19,2.15);prop('busStop',45,19,2.15);prop('vending',39,12,1.15);
 for(const [x,y] of [[19,4],[20,12],[26,14],[25,5],[28,11],[18,18],[15,26],[28,30],[43,15],[53,26],[57,22],[57,5],[39,43]])prop('tree',x,y,2.75);
 for(const [x,y] of [[18,6],[24,11],[30,6],[30,17],[39,9],[39,18],[49,18],[16,19],[10,26],[29,27],[39,27],[39,38],[31,41],[51,26],[56,11]])prop('lamp',x,y,.92);
 for(const [x,y] of [[21,10],[27,6],[12,27],[41,17],[19,40],[9,32],[25,30]])prop('bench',x,y,1.65);
 for(const [x,y] of [[31,9],[38,19],[31,26],[38,37]])prop('crossing',x,y,.75);
 for(const [x,y] of [[33,4],[36,14],[34,32],[11,21],[25,24],[45,21],[52,24],[53,17]])prop('car',x,y,2.15);
 // Магазин «КБ» («Красное & Белое»): Владислав Андреев пьёт и кидается бутылками.
 room(41,3,55,13,'kb','kbTile','kbRoof',2);
 door(41,8,'kbDoor','kbTile','kbRoof');door(48,13,'kbDoor','kbTile','kbRoof');
 for(const x of [44,48,52]){
  block(x,5,x,6,'kbShelf');block(x,10,x,11,'kbShelf')
 }
 for(const y of [5,11])at(55,y).inside='kbFridge';
 at(55,8).inside='kbCounter';
 put('bottle',53,8);put('weapon',42,8,2);put('weapon',48,12,2);put('a',53,11);put('m',46,5);
 prop('kbPallet',54,6,1.1);prop('kbCrate',54,10,1.05);prop('kbPallet',46,11,1.05);
 // Park with canal, two footbridges, fountain, and the Gym (Качалка) with Вася Колос.
 floorArea(2,28,29,43,'grass');floorArea(11,34,30,36,'path');
 floorArea(18,27,19,43,'path');floorArea(8,28,9,32,'path');
 floorArea(11,40,28,41,'path');
 for(let y=29;y<=43;y++){
  const x=y<32?14:y>37?12:13;
  if(y===34||y===35||y===36||y===40)floorArea(x,y,x+2,y,'bridge');
  else fill(x,y,x+2,y,{floor:'water'},'~')
 }
 for(const [x,y] of [[6,30],[11,29],[17,32],[21,30],[27,33],[23,38],[28,41],[26,42],[17,38],[10,43],[6,43],[21,42]])prop('tree',x,y,2.95);
 for(const [x,y] of [[12,33],[16,33],[16,37],[11,34],[20,36],[28,37],[11,39]])prop('lamp',x,y,.92);
 room(2,33,10,42,'gym','rubber','gymRoof',2);
 door(10,35,'gymDoor','rubber','gymRoof');door(6,33,'gymDoor','rubber','gymRoof');
 for(const y of [35,38,40])at(2,y).inside='mirror';
 for(const x of [4,8])at(x,42).inside='mirror';
 at(6,42).inside='gymPoster';
 prop('barbell',3,34,1.45);prop('barbell',3,41,1.45);prop('rack',9,41,1.25);prop('punchBag',9,34,1.05);
 put('m',20,35);put('a',8,30);put('power',11,40);put('m',4,38);put('a',9,39);
 // Night kiosks and Club «Relax». Unlocks when Misha is both Drunk and Strong.
 block(21,17,25,18,'kiosk');block(45,16,48,17,'kiosk');
 block(22,28,24,31,'kiosk');block(27,38,29,40,'kiosk');
 room(41,29,58,44,'club','disco','club',2);
 door(41,36,'clubDoor','disco','club',true);door(49,29,'clubDoor','disco','club',true);
 prop('neonArch',40,34,1.15);prop('neonArch',40,38,1.15);
 for(const x of [45,52])for(const y of [32,40])block(x,y,x,y,'neon');
 for(const y of [31,34,38,41])prop('stack',56,y,1.45);
 for(const y of [32,36,40])at(58,y).inside='clubSign';
 put('weapon',42,36,3);put('weapon',49,30,3);put('a',47,42);put('m',55,32);put('m',43,40);
 for(const [x,y] of [[23,9],[31,16],[50,19],[26,28],[38,34]])put('a',x,y);
 for(const [x,y] of [[17,15],[39,14],[29,18],[19,28],[39,35]])put('m',x,y);
 // Street & district mobs — 100% NEW Chat_tree characters (no bosses, no Ep1/Ep2 repeats).
 const streetSpawns=[
  [22,8,'olegovich'],[28,7,'gosha'],[20,14,'olga'],[17,17,'olegovich'],[39,7,'olegovich'],
  [45,9,'gosha'],[50,4,'ment'],[49,16,'olga'],[17,22,'gosha'],[39,24,'olegovich'],
  [21,28,'gosha'],[27,35,'olga'],[11,32,'olegovich'],
  [27,12,'nastya'],[36,11,'masha'],[42,18,'nastya'],[28,21,'masha'],[17,34,'nastya'],[7,31,'masha'],[15,41,'olga'],[32,37,'nastya'],
  [29,5,'ment'],[34,16,'grechanka'],[51,22,'nalari'],[25,19,'ment'],[20,32,'grechanka'],[23,41,'nalari'],[38,31,'ment']
 ];
 for(const [x,y,char] of streetSpawns)objects.push(cityMob(x+.5,y+.5,char));
 // Club «Relax» mobs — exclusively female characters from Chat_tree.
 const clubSpawns=[
  [43,33,'alisa'],[50,38,'skazka'],[48,41,'kitai'],[46,35,'eshka'],
  [54,41,'lina'],[43,39,'alisa'],[51,33,'skazka']
 ];
 for(const [x,y,char] of clubSpawns)objects.push(cityMob(x+.5,y+.5,char));
 // Unique bosses of Episode III.
 const svdBoss={type:'svdBoss',boss:true,name:'СВД • Козлобар',x:6.5,y:16.5,hp:45,maxHp:45,flash:0,cool:1.2,burst:0,flare:0,round:0,width:1.15};
 const vladislav={type:'vladislav',boss:true,name:'Владислав Андреев',x:50.5,y:8.5,hp:30,maxHp:30,flash:0,cool:1.35,drink:.9,round:0,width:1.15};
 const kolos={type:'kolos',boss:true,name:'Вася Колос',x:6.5,y:38.5,hp:38,maxHp:38,flash:0,cool:1.35,melee:0,round:0,width:1.25};
 const king={type:'king',boss:true,name:'Король Андрей',x:54.5,y:36.5,hp:90,maxHp:90,flash:0,cool:1.55,round:0,width:1.35};
 objects.push(svdBoss,vladislav,kolos,king);
 level=rows.map(row=>row.join(''));
 return {cells,svdBoss,vladislav,kolos,king,drunk:false,strong:false,metal:false,out:false,checkpoint:null}
}

function launchCity(retry=false,grinch=false){
 const saved=retry&&grinch===!!city?.grinch&&city?.checkpoint;
 keys.clear();branch=0;keeper=dictator=null;mode='playing';clearTouch();
 objects=[];city=grinch?buildGrinch():buildCity();routeInfo={};hiddenOpen=false;decor.clear();
 player={stage:1,x:4.5,y:8.5,a:0,kills:0,hp:100,maxHp:100,ammo:0,weapon:0,power:0};
 dash=null;step=shot=hurt=charge=hit=kick=boost=notice=clock=0;showMap=false;
 if(grinch)startGrinch(saved);
 else if(saved){
  ({level,player,objects,clock}=structuredClone(saved));
  Object.assign(city,{
   checkpoint:saved,out:true,drunk:saved.drunk,strong:saved.strong,metal:!!saved.metal,
   svdBoss:objects.find(o=>o.type==='svdBoss'),
   vladislav:objects.find(o=>o.type==='vladislav'),
   kolos:objects.find(o=>o.type==='kolos'),
   king:objects.find(o=>o.type==='king')
  });
  player.hp=player.maxHp;
  if(player.weapon)player.ammo=max(player.ammo,32);
  say('Контрольная точка')
 }
 closedWalls=wallBounds();prepareCityArt();syncMood();
 $('retryTree').hidden=true;resetEpisodeButtons();
 resume()
}
const cityTitle='Эпизод 3 • Ночной город';
function saveCity(){
 const {drunk,strong,metal}=city;
 city.checkpoint=structuredClone({level,player,objects:objects.filter(o=>o.type!=='bullet'),clock,drunk,strong,metal})
}
function unlockRelax(){
 if(city.drunk&&city.strong&&tile(41,36)==='S'){
  openTile(41,36);openTile(49,29);
  say('Пьяный и Сильный • Клуб «Relax» открыт!')
 }
}
function takeCityItem(o){
 if(o.type!=='bottle')return;
 city.drunk=true;o.type='taken';
 tone(320,760,.22,.1,'triangle');
 if(city.strong)unlockRelax();
 else say('Бутылка выпита • Статус: Пьяный!');
 saveCity()
}
function cityBossDown(o){
 if(city.grinch)return grinchBossDown(o);
 if(o===city.kolos&&!city.strong){
  city.strong=true;
  player.hp=min(player.maxHp,player.hp+30);
  tone(440,1180,.42,.12,'triangle');
  if(city.drunk)unlockRelax();
  else say('Колос повержен • Статус: Сильный!');
  saveCity();
  if(mode==='playing')showClip('gymWin')
 }else if(o===city.vladislav){
  objects.push({type:'m',x:o.x,y:o.y},{type:'a',x:o.x+.3,y:o.y});
  say('Владислав отдыхает • Забирай бутылку!');
  saveCity();
  if(mode==='playing')showClip('kbWin')
 }else if(o===city.svdBoss){
  city.metal=true;
  player.power=max(player.power,20);
  if(player.weapon)player.ammo+=48;
  objects.push({type:'m',x:o.x,y:o.y},{type:'a',x:o.x+.35,y:o.y});
  tone(110,55,.45,.15,'sawtooth');
  say('СВД повержен • Black Metal! Урон ×2 и патроны');
  saveCity();
  if(mode==='playing')showClip('svdWin')
 }
}
function cityDistrict(){
 const {x,y}=player;
 if(x<17&&y<13)return x<11.5?(y<4.5?'Кухня':'Квартира № 42'):'Подъезд';
 if(x>41&&x<56&&y>3&&y<14)return 'Магазин «КБ»';
 if(x>41&&x<59&&y>29&&y<45)return 'Клуб «Relax»';
 if(x>=2&&x<=10&&y>=33&&y<=42)return 'Качалка';
 if(y>27&&x<30)return 'Липовый парк';
 if(y>=14&&y<=19&&x>=2&&x<=15)return 'Козлобар';
 if(y<19&&x<31)return 'Двор';
 return y>19&&y<27?'Проспект Мира':'Улица Радио'
}
function cityTrack(){
 if(city.grinch&&player.x<12&&player.y<15)return 'metal';
 if(city.grinch)return city.encore?'disco':city.fighting?'battle':player.x>37?'club':player.x<14&&player.y>16&&player.y<29?'home':'night';
 if(city.encore)return 'disco';
 const {x,y}=player;
 if(x<17&&y<13)return 'home';
 if(x>=2&&x<=15&&y>=14&&y<=19)return 'metal';
 if(x>=41&&x<=55&&y>=3&&y<=13)return 'kb';
 if(x>=2&&x<=10&&y>=33&&y<=42)return 'gym';
 if(x>=41&&x<=58&&y>=29&&y<=44)return 'club';
 if(y>27&&x<30)return 'park';
 return 'night'
}
function cityGoal(){
 if(!city.out)return {x:17.5,y:8.5,name:'Двор',task:'Выйди из дома'};
 if(!city.drunk)return {x:53.5,y:8.5,name:'КБ',task:'Выпей бутылку в «КБ»'};
 if(!city.strong){
  const k=city.kolos?.hp>0?city.kolos:{x:6.5,y:38.5};
  return {x:k.x,y:k.y,south:true,name:'Качалка',task:'Победи Колоса в Качалке'}
 }
 const king=city.king||{x:54.5,y:36.5};
 return {x:king.x,y:king.y,name:'Relax',task:king.active?'Победи Короля':'Иди в клуб «Relax»'}
}
function cityActiveBoss(){
 if(!city||city.encore)return null;
 for(const o of city.grinch?[city.king,city.lina]:[city.king,city.kolos,city.vladislav,city.svdBoss]){
  if(o&&o.hp>0&&o.active&&visible(o))return o
 }
 return null
}
function cityDistances(dest,tiles='.D'){
 const field=new Int16Array(townW*townH).fill(-1),q=[dest];
 field[dest]=0;
 for(let n=0;n<q.length;n++){
  const k=q[n];
  for(const a of [k+1,k-1,k+townW,k-townW]){
   if(field[a]!==-1||!tiles.includes(level[floor(a/townW)][a%townW]))continue;
   field[a]=field[k]+1;q.push(a)
  }
 }
 return {dest,field}
}
function cityRoute(goal){
 const dest=floor(goal.y)*townW+floor(goal.x);
 if(city.cache?.dest!==dest)city.cache=cityDistances(dest);
 const field=city.cache.field,path=[];
 const southFirst=goal.south;
 let k=floor(player.y)*townW+floor(player.x);
 while(field[k]>0){
  const options=southFirst?[k+townW,k-1,k+1,k-townW]:[k+1,k-1,k+townW,k-townW];
  k=options.find(a=>field[a]===field[k]-1);
  path.push({x:k%townW+.5,y:floor(k/townW)+.5})
 }
 // Keep the arrow on a walkable segment, even when the goal is visible across water.
 let arrow=path[0]||goal;
 for(const pt of path.slice(0,7)){
  const dx=pt.x-player.x,dy=pt.y-player.y,n=Math.ceil(hypot(dx,dy)*6);
  let ok=true;
  for(let i=1;i<=n;i++)if(!clear(player.x+dx*i/n,player.y+dy*i/n)){ok=false;break}
  if(!ok)break;
  arrow=pt
 }
 return {path,arrow,goal}
}
function cityStatusLine(){
 const list=[];
 if(city.drunk)list.push('Пьяный');
 if(city.strong)list.push('Сильный');
 if(city.metal)list.push('Black Metal');
 return list.length?'\nСтатус: '+list.join(' · '):''
}
function cityGuide(){
 if(city.grinch)return guideGrinch();
 if(!city.out&&player.x>=17){
  city.out=true;saveCity();say('На улицу! • Контрольная точка')
 }
 const goal=cityGoal();
 city.guidance=cityRoute(goal);
 const {path,arrow}=city.guidance;
 const angle=Math.atan2(arrow.y-player.y,arrow.x-player.x)-player.a;
 $('needle').style.transform='rotate('+angle+'rad)';
 $('waypoint').textContent=goal.name+' · '+path.length+' м';
 const boss=cityActiveBoss();
 city.fighting=!!boss&&!showMap;
 $('compass').hidden=!!city.fighting;
 const target=objects.find(o=>{
  if(!o.name||!(o.hp>0)||o.boss)return false;
  const x=o.x-player.x,y=o.y-player.y,z=x*cos(player.a)+y*sin(player.a);
  return z>0&&z<6&&abs(x*sin(player.a)-y*cos(player.a))<.35&&visible(o)
 });
 $('objective').textContent=cityDistrict()+'\n'+goal.task+cityStatusLine()+(player.power?'\nУрон ×2 • '+Math.ceil(player.power)+' с':'')+(target?'\n'+target.name+' • '+target.hp+'/'+target.maxHp:'');
 $('message').hidden=notice<=0||showMap;
 if(!(city.drunk&&city.strong)&&((abs(player.x-41.5)<2&&abs(player.y-36.5)<1.5)||(abs(player.y-29.5)<2&&abs(player.x-49.5)<1.5)))say('Клуб «Relax» закрыт • Нужны статусы Пьяный и Сильный')
}
function svdBossTurn(o,dt,dx,dy,d){
 if(!visible(o)||d>13){o.cool=1.15;o.aim=undefined;o.burst=0;return}
 o.active=true;
 const second=o.hp<=o.maxHp/2;
 if(second&&!o.second){
  o.second=true;say('СВД • BLACK METAL НА ПОЛНУЮ!');tone(92,42,.45,.16,'sawtooth');
  if(clear(10.5,16.5))objects.push(cityMob(10.5,16.5,'olga'))
 }
 if(!o.burst&&o.cool>.42){
  const speed=d>4.5?1.55:d<2.1?-1:0,drift=sin(clock*2.4)*1.6;
  move(o,(dx*speed-dy*drift)*dt/max(.1,d),(dy*speed+dx*drift)*dt/max(.1,d))
 }else if(o.aim===undefined){
  o.aim=Math.atan2(dy,dx);tone(160,340,.22,.08,'sawtooth')
 }
 if(o.cool>0)return;
 const shots=second?5:3;
 const spread=(o.burst-(shots-1)/2)*.08;
 const a=(o.aim??Math.atan2(dy,dx))+spread;
 objects.push({type:'bullet',metal:true,round:o.round*10+o.burst,x:o.x,y:o.y,vx:cos(a)*6.8,vy:sin(a)*6.8});
 o.flare=clock+.09;tone(290,48,.09,.12,'sawtooth');
 if(++o.burst<shots){o.cool=.11}
 else{o.burst=0;o.round++;o.aim=undefined;o.cool=second?1.15:1.55}
}
function vladislavTurn(o,dt,dx,dy,d){
 if(!visible(o)||d>12){o.cool=1.2;o.aim=undefined;return}
 o.active=true;
 const angry=o.hp<=o.maxHp/2;
 if(o.drink>0){
  o.drink-=dt;
  const drift=sin(clock*2.5)*1.1;
  move(o,(-dy*drift)*dt/max(.2,d),(dx*drift)*dt/max(.2,d));
  return
 }
 if(o.cool>.5){
  const speed=d>4?1.5:d<1.8?-.9:0,drift=sin(clock*2.2)*1.8;
  move(o,(dx*speed-dy*drift)*dt/max(.1,d),(dy*speed+dx*drift)*dt/max(.1,d))
 }else if(o.aim===undefined){
  o.aim=Math.atan2(dy,dx);tone(240,620,.32,.07,'triangle')
 }
 if(o.cool>0)return;
 for(const k of angry?[-1,0,1]:[0]){
  const a=o.aim+k*.18;
  objects.push({type:'bullet',bottle:true,round:o.round,x:o.x,y:o.y,vx:cos(a)*5.9,vy:sin(a)*5.9})
 }
 o.round++;o.aim=undefined;o.drink=angry?.6:.95;o.cool=angry?1.15:1.55;
 if(o.hp<o.maxHp&&o.round%2===0)o.hp=min(o.maxHp,o.hp+1);
 tone(520,160,.16,.12,'sawtooth')
}
function kolosTurn(o,dt,dx,dy,d){
 if(!visible(o)||d>12){o.cool=1.35;o.aim=undefined;return}
 o.active=true;
 o.melee=max(0,(o.melee||0)-dt);
 const second=o.hp<=o.maxHp/2;
 if(second&&!o.second){
  o.second=true;say('Вася Колос на пампе!');tone(150,48,.42,.14,'sawtooth')
 }
 if(d<1.05&&o.melee<=0&&!dash){
  o.melee=.95;player.hp=max(0,player.hp-14);hurt=.32;tone(95,32,.22,.14);
  if(!player.hp)return finish('lost')
 }
 if(o.cool>.5){
  const speed=d>2.8?(second?2.45:1.95):d<1.15?-.6:.8,drift=sin(clock*2.4)*(second?2:1.2);
  move(o,(dx*speed-dy*drift)*dt/max(.1,d),(dy*speed+dx*drift)*dt/max(.1,d))
 }else if(o.aim===undefined){
  o.aim=Math.atan2(dy,dx);tone(140,420,.36,.09,'sawtooth')
 }
 if(o.cool>0)return;
 for(const k of second?[-1,0,1]:[0]){
  const a=o.aim+k*.2;
  objects.push({type:'bullet',weight:true,round:o.round,x:o.x,y:o.y,vx:cos(a)*5.4,vy:sin(a)*5.4})
 }
 o.round++;o.aim=undefined;o.cool=second?1.1:1.55;tone(110,36,.22,.15)
}
function kingTurn(o,dt,dx,dy,d){
 if(!city.drunk||!city.strong||!visible(o)||d>15){o.cool=1.55;o.aim=undefined;return}
 o.active=true;
 const second=o.hp<=o.maxHp/2;
 if(second&&!o.second){
  o.second=true;say('Король созывает свиту!');
  objects.push(cityMob(55.5,33.5,'alisa'),cityMob(55.5,39.5,'skazka'))
 }
 if(o.cool>.55){
  const speed=d>5?1.8:d<3?-1:0,drift=sin(clock*2)*2.4;
  move(o,(dx*speed-dy*drift)*dt/max(.1,d),(dy*speed+dx*drift)*dt/max(.1,d))
 }else if(o.aim===undefined){
  o.aim=Math.atan2(dy,dx);tone(130,720,.44,.08,'sawtooth')
 }
 if(o.cool>0)return;
 for(const k of second?[-2,-1,0,1,2]:[-1,0,1]){
  const a=o.aim+k*.18;
  objects.push({type:'bullet',royal:true,round:o.round,x:o.x,y:o.y,vx:cos(a)*6,vy:sin(a)*6})
 }
 o.round++;o.cool=second?1.05:1.55;o.aim=undefined;tone(105,37,.25,.16)
}
function cityEncore(dt){
 const king=city.king;
 clock+=dt;hurt=0;hit-=dt;kick=max(0,kick-dt);
 const t=clock-king.fell;
 if(!city.encore){
  city.encore=true;clearTouch();keys.clear();showMap=false;
  $('boss').hidden=$('objective').hidden=$('compass').hidden=true;
  $('message').hidden=false;say(city.grinch?'Игорь повержен!':'Король повержен • Relax наш!');
  tone(415,830,.42)
 }
 if(city.grinch){if(t>=.85)showClip(city.entrance==='duo'?'eternalEve':'archiveInvite')}
 else if(t>=1.2)showClip('relax')
}
function cityResult(state){
 if(city.grinch)return grinchResult(state);
 const win=state==='win',paused=state==='paused';
 $('episode').textContent=win?'Эпизод 3 пройден':paused?'Пауза • '+cityDistrict():'Эпизод 3 • Вечер сорвался';
 $('story').textContent=(win?'Король повержен! Пьяный и сильный Миша захватывает пульт клуба «Relax». Весь район танцует до утра.':paused?cityGoal().task:city.checkpoint?'Продолжи с контрольной точки.':'Попробуй ещё раз.')+
  '\nПобеждено врагов • '+player.kills+'   Время • '+floor(clock/60)+':'+String(floor(clock%60)).padStart(2,'0');
 $('cityButton').textContent=state==='lost'&&city.checkpoint?'Продолжить с точки':paused?'Заново • Эпизод 3':cityTitle;
 if(!paused)$('cityButton').focus()
}
function cityMap(){
 const scale=min((w-10)/townW,(h-68)/townH),{goal,path}=city.guidance;
 ctx.save();ctx.translate(floor((w-townW*scale)/2),floor((h-townH*scale)/2)+9);
 box(ctx,'#070a1cf7',-4,-4,scale*townW+8,scale*townH+8);
 const colors={grass:'#245a49',water:'#368cc3',path:'#ac8b65',bridge:'#d9a95e',paving:'#454560',disco:'#611965',kbTile:'#b62a3a',rubber:'#2c3040',kozloFloor:'#36131c',pentagram:'#8a1426',wood:'#663b35'};
 for(let y=0;y<townH;y++)for(let x=0;x<townW;x++){
  const t=level[y][x],cell=city.cells[y*townW+x];
  const color=t==='+'?'#28223c':t==='#'?'#161631':t==='S'?'#f23656':t==='D'?'#61e5ff':colors[cell.floor]||(cell.roof?'#534062':'#303044');
  box(ctx,color,x*scale,y*scale,Math.ceil(scale),Math.ceil(scale))
 }
 ctx.fillStyle='#ffdc55';
 for(const p of path)ctx.fillRect(p.x*scale-1,p.y*scale-1,2,2);
 for(const o of objects){
  if(o.type==='voeslav'){
   box(ctx,'#051827',o.x*scale-4,o.y*scale-4,8,8);
   box(ctx,'#5ffbff',o.x*scale-3,o.y*scale-3,6,6)
  }
  else if(o.type==='leaf')box(ctx,'#baff52',o.x*scale-1,o.y*scale-1,2.5,2.5);
  else if(city.grinch&&o.boss&&o.hp>0)box(ctx,'#ff4962',o.x*scale-2,o.y*scale-2,5,5);
  else if(o.sabotage&&o.hp>0)box(ctx,o.type==='bottle'?'#65ff99':'#ffd350',o.x*scale-2,o.y*scale-2,4,4);
  else if(o.type==='weapon'||o.type==='m'||o.type==='power'||o.type==='bottle')
   box(ctx,o.type==='bottle'?'#57ff89':o.type==='m'?'#ff5369':o.id?'#71eaff':'#ff922f',o.x*scale-1.6,o.y*scale-1.6,3,3)
 }
 ctx.textAlign='center';ctx.font='bold '+max(7,floor(scale*1.95))+'px Arial';
 ctx.lineWidth=2;ctx.strokeStyle='#090922';
 for(const [x,y,text] of city.labels||[[8,7,'ДОМ'],[48,7,'КБ'],[8,17,'КОЗЛОБАР'],[22,33,'ПАРК'],[49,40,'RELAX'],[6,38,'КАЧАЛКА']]){
  ctx.strokeText(text,x*scale,y*scale);ctx.fillStyle='#f9ecdc';ctx.fillText(text,x*scale,y*scale)
 }
 ctx.strokeStyle='#ffe459';ctx.beginPath();ctx.arc(goal.x*scale,goal.y*scale,5+sin(clock*6),0,2*PI);ctx.stroke();
 ctx.translate(player.x*scale,player.y*scale);ctx.rotate(player.a);
 ctx.fillStyle='white';ctx.fill(new Path2D('M8 0L-5 -5L-3 0L-5 5Z'));ctx.restore()
}
