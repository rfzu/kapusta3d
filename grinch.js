'use strict';
// Episode IV. The prototype uses the existing district tiles and character sheets.
const grinchTitle='Эпизод 4 • Гринч';
function resetEpisodeButtons(){
 $('cityButton').textContent=cityTitle;
 $('grinchButton').textContent=grinchTitle
}
function buildGrinch(){
 const {rows,cells,at,block,room,door,floorArea,prop,put}=cityGrid();
 const labels=[[7,20,'ДОМ'],[24,8,'СКЛАД'],[24,37,'КБ'],[48,15,'УЗКИЙ КРУГ']];
 block(0,0,59,0,'panel',4);block(0,45,59,45,'panel',4);
 block(0,1,1,44,'brick',3);block(59,1,59,44,'fence');
 block(2,1,11,13,'panel',5);block(2,31,11,44,'brick',3);
 block(37,1,58,6,'brick',3);block(37,39,58,44,'panel',4);
 floorArea(12,19,36,25,'asphalt');floorArea(14,19,16,25,'zebraY');
 floorArea(31,19,33,25,'zebraY');floorArea(34,1,36,44,'path');
 for(const y of [16,28])for(const x of [17,30,35])prop('lamp',x,y,.95);
 for(const [x,y] of [[15,4],[12,14],[18,26],[28,18],[14,36],[32,43],[42,8],[42,36],[55,36]])prop('tree',x,y,2.4);
 for(const [x,y] of [[25,20],[20,25],[34,14],[34,30]])prop('car',x,y,2);
 for(const y of [17,27])prop('bench',25,y,1.5);
 room(2,16,13,28,'panel','wood','plaster',4);
 door(13,22,'exit','stone','landing');
 floorArea(4,21,11,23,'carpet');
 at(13,19).inside='window';at(13,21).inside='clock';at(13,23).inside='poster';at(13,25).inside='window';
 prop('sofa',11,20,2);prop('tv',11,24,1.2);prop('palm',10,26,.8);
 prop('table',5,18,1.35);prop('bed',4,26,2);
 put('weapon',7,22,1);put('a',12,22);

 // Both wings are open from the start. Second exits lead back to the mansion.
 room(17,2,32,14,'brick','stone','landing',2);
 door(22,14,'exit','stone','landing');door(32,9,'exit','stone','landing');
 room(17,30,32,42,'kb','kbTile','kbRoof',2);
 door(22,30,'kbDoor','kbTile','kbRoof');door(32,35,'kbDoor','kbTile','kbRoof');
 for(const x of [21,26,29]){
  block(x,5,x,7,'shutter');block(x,10,x,11,'shutter');
  block(x,33,x,34,'kbShelf');block(x,37,x,39,'kbShelf')
 }
 for(const [x,y] of [[19,6],[24,4],[28,12],[30,4]])prop('kbPallet',x,y,.95);
 at(32,38).inside='kbFridge';at(17,33).inside='kbCounter';
 function target(type,x,y){
  objects.push({type,sabotage:true,hp:1,x:x+.5,y:y+.5,width:type==='fir'?1.5:1})
 }
 for(const [x,y] of [[19,12],[19,4],[23,7],[24,11],[26,4],[28,8],[30,6],[30,11]])target('gift',x,y);
 for(const [x,y] of [[19,32],[19,39],[23,34],[24,38],[26,40],[28,35],[30,32],[30,40]])target('bottle',x,y);
 for(const y of [13,31])put('weapon',22,y,2);
 for(const [x,y] of [[30,9],[30,35],[34,22],[43,26],[53,25]])put('a',x,y);
 for(const [x,y] of [[24,9],[24,36],[36,22],[45,22],[50,22]])put('leaf',x,y);
 put('m',19,8);put('m',19,36);

 // Lounge and banquet hall share a locked partition.
 room(37,10,58,34,'brick','wood','plaster',2);
 block(38,11,57,14,'paper');block(38,30,57,33,'paper');
 block(47,15,47,29,'paper');
 door(37,22,'flat','carpet','plaster',true);door(47,22,'flat','carpet','plaster',true);
 floorArea(38,21,56,23,'carpet');
 for(const x of [40,44,50,54]){
  at(x,14).inside='window';at(x,30).inside='poster';
  prop('table',x,16,1.35);prop('table',x,28,1.35)
 }
 for(const y of [18,26]){
  prop('stack',56,y,1.3);prop('palm',39,y,.95);at(58,y).inside='window';
  at(37,y).inside='window'
 }
 at(58,22).inside='clock';
 put('weapon',38,22,3);put('m',45,18);put('m',55,24);put('a',48,22);
 target('fir',54,19);
 for(const [kind,points] of [
  ['guard',[[18,22],[24,16],[22,9],[30,7],[18,28],[25,32],[30,38],[35,26],[35,18],[42,19]]],
  ['runner',[[27,23],[16,8],[23,4],[20,37],[34,36],[42,25]]],
  ['gunner',[[30,19],[27,6],[24,40],[35,11],[35,32]]]
 ])for(const [x,y] of points)objects.push(cabbageGuard(x+.5,y+.5,kind));
 const lina=holidayBoss('Лина',44,25,54);
 objects.push(lina);
 level=rows.map(row=>row.join(''));
 return {grinch:true,cells,labels,lina,king:null,out:false,drunk:false,soberAt:0,
  gifts:0,bottles:0,drinks:0,burned:false,checkpoint:null,
  giftCount:objects.filter(o=>o.type==='gift').length,bottleCount:objects.filter(o=>o.type==='bottle').length}
}
function holidayBoss(name,x,y,hp){
 return {type:'host',boss:true,name,x:x+.5,y:y+.5,hp,maxHp:hp,cool:1.55,flash:0,width:1.18,round:0}
}
function startGrinch(saved){
 if(!saved){
  Object.assign(player,{x:5.5,y:22.5});
  say('Игорь не позвал Мишу. Отмени Новый год!');notice=3.6;
  return
 }
 const snapshot=structuredClone(saved);
 ({level,player,objects,clock}=snapshot);
 Object.assign(city,snapshot.progress,{checkpoint:saved,lina:objects.find(o=>o.name==='Лина'),king:objects.find(o=>o.name==='Игорь')});
 player.hp=player.maxHp;
 if(player.weapon)player.ammo=max(player.ammo,48);
 say('Контрольная точка')
}
function saveGrinch(){
 const {out,gifts,bottles,drinks,burned,drunk,soberAt}=city;
 const progress={out,gifts,bottles,drinks,burned,drunk,soberAt};
 city.checkpoint=structuredClone({level,player,clock,progress,objects:objects.filter(o=>o.type!=='bullet')})
}
function holidayMood(){
 const left=100-25*city.gifts/city.giftCount-25*city.bottles/city.bottleCount
  -(city.lina.hp<=0?15:0)-(city.burned?25:0)-(city.king?.hp<=0?10:0);
 return Math.ceil(left)+'%'
}
function sabotage(o,drink=false){
 if(!o.sabotage)return;
 const type=o.type;
 o.sabotage=false;o.type='taken';o.hp=0;hit=.12;
 if(type==='fir'){
  city.burned=true;o.type='fire';o.fell=clock;
  city.king=holidayBoss('Игорь',55,24,90);objects.push(city.king);
  say('Ёлка сгорела! Игорь идёт за тобой');tone(160,28,.7,.18,'sawtooth');
  saveGrinch();return
 }
 let complete=false;
 if(type==='gift'){
  complete=++city.gifts===city.giftCount;
  say('Подарки разбиты • '+city.gifts+'/'+city.giftCount);
  tone(155,35,.18)
 }else{
  complete=++city.bottles===city.bottleCount;
  if(drink){
   city.drinks++;city.drunk=true;city.soberAt=clock+12;
   say('Выпито • Капуста поможет протрезветь')
  }else say('Бутылки убраны • '+city.bottles+'/'+city.bottleCount);
  tone(1030,210,.17,.08,'triangle')
 }
 if(!complete)return;
 if(city.gifts===city.giftCount&&city.bottles===city.bottleCount){
  openTile(37,22);city.cache=null;say('«Узкий круг» открыт • Победи Лину')
 }else say((type==='gift'?'Подарков':'Бутылок')+' больше нет • Контрольная точка');
 saveGrinch()
}
function grinchBossDown(o){
 if(o!==city.lina)return;
 openTile(47,22);city.cache=null;
 player.hp=min(100,player.hp+30);
 say('Лина побеждена • Зал открыт!');saveGrinch()
}
function holidayAttack(o,dt,dx,dy,d){
 const igor=o===city.king;
 if(!visible(o)||d>14){o.cool=1.05;o.aim=undefined;return}
 o.active=true;
 const phase=o.hp<=o.maxHp/2;
 if(phase&&!o.second){
  o.second=true;
  say(igor?'Игорь вызывает охрану!':'Лина • «Вы мне весь праздник испортили!»');
  if(igor)for(const y of [18.5,26.5])objects.push(cabbageGuard(51.5,y,'runner'))
 }
 if(o.cool>.55){
  const speed=d>4?1.65:d<2?-1:0,side=sin(clock*2)*(igor?1.15:2.35);
  move(o,(dx*speed-dy*side)*dt/max(.1,d),(dy*speed+dx*side)*dt/max(.1,d));
 }else if(o.aim===undefined){
  o.aim=Math.atan2(dy,dx);tone(250,780,.42)
 }
 if(o.cool>0)return;
 const spread=igor?(phase?[-2,-1,0,1,2]:[-1,0,1]):(phase?[-1,0,1]:[0]);
 for(const k of spread){
  const a=o.aim+k*.18,speed=igor?5.8:4.7;
  objects.push({type:'bullet',royal:igor,leaf:!igor,x:o.x,y:o.y,round:o.round,vx:cos(a)*speed,vy:sin(a)*speed})
 }
 o.round++;o.cool=igor?(phase?1.15:1.65):(phase?.92:1.3);o.aim=undefined;tone(140,32,.16)
}

function grinchGoal(){
 if(!city.out)return {x:14.5,y:22.5,name:'Двор',task:'Выйди из дома'};
 const {gifts,giftCount,bottles,bottleCount}=city;
 if(gifts<giftCount||bottles<bottleCount){
  const warehouse=gifts<giftCount&&(bottles===bottleCount||player.y<=23);
  const type=warehouse?'gift':'bottle';
  const d=o=>hypot(player.x-o.x,player.y-o.y);
  const nearest=objects.filter(o=>o.type===type).sort((a,b)=>d(a)-d(b))[0];
  return {x:nearest.x,y:nearest.y,name:warehouse?'Склад':'КБ',task:warehouse?'Разбей подарки':'Выпей или разбей'}
 }
 if(city.lina.hp>0)return {x:city.lina.x,y:city.lina.y,name:'Лина',task:'Победи Лину'};
 if(!city.burned)return {x:54.5,y:19.5,name:'Ёлка',task:'Подожги ёлку • Огонь'};
 return {x:city.king.x,y:city.king.y,name:'Игорь',task:'Победи Игоря'}
}
function guideGrinch(){
 if(!city.out&&player.x>=14){
  city.out=true;saveGrinch();say('Склад на севере • Магазин на юге')
 }
 if(city.drunk&&clock>=city.soberAt)city.drunk=false;
 const goal=grinchGoal();
 city.guidance=cityRoute(goal);
 const {path,arrow}=city.guidance;
 $('needle').style.transform='rotate('+(Math.atan2(arrow.y-player.y,arrow.x-player.x)-player.a)+'rad)';
 $('waypoint').textContent=goal.name+' · '+path.length+' м';
 city.fighting=!!cityActiveBoss()&&!showMap;
 $('compass').hidden=city.fighting;
 const counts='Подарки '+city.gifts+'/'+city.giftCount+'\nБутылки '+city.bottles+'/'+city.bottleCount;
 $('objective').textContent=goal.task+'\n'+counts+(city.drunk?'\nХмель • '+Math.ceil(city.soberAt-clock)+' с':'');
 $('message').hidden=notice<=0||showMap;
 if(tile(37,22)==='S'&&hypot(player.x-37.5,player.y-22.5)<2)say('Сначала разбери подарки и алкоголь');
 if(!path.length&&city.out&&!city.fighting&&!showMap)say('Нажми «Огонь»')
}
function grinchResult(state){
 const win=state==='win',paused=state==='paused';
 $('episode').textContent=win?'23:59:59 • Новый год отменён':paused?'Гринч • Пауза':'Игорь спас Новый год';
 $('story').textContent=(win?'Миша остановил куранты. «Ну что, с наступающим?»':paused?grinchGoal().task:'Ещё одна попытка?')+
  '\nПодарки '+city.gifts+'/'+city.giftCount+' • Выпито '+city.drinks+' • Разбито бутылок '+(city.bottles-city.drinks)+
  '\nВрагов побеждено '+player.kills+' • Время '+floor(clock/60)+':'+String(floor(clock%60)).padStart(2,'0');
 $('grinchButton').textContent=state==='lost'&&city.checkpoint?'С контрольной точки':paused?'Заново • Эпизод 4':grinchTitle;
 if(!paused)$('grinchButton').focus()
}
function drawHolidayItem(o){
 if(o.type==='host'){
  ctx.filter=o.flash>0?'brightness(2.5)':'none';
  const igor=o===city.king;
  ctx.drawImage(...sprite(igor?10:6),-55,-105+sin(clock*6)*2,110,106);
  return
 }
 if(o.type==='fire'){
  const t=clock-o.fell;
  if(t>2.6)return;
  ctx.save();ctx.scale(1,max(.01,1-t*.58));
  drawCityObject({type:'street',kind:'tree',width:1.14});
  ctx.restore();
  const size=1.7*min(1,2.6-t);
  ctx.scale(size,size);ctx.translate(-240,-208);campFire(t,ctx);
  return
 }
 if(o.type==='leaf'||o.leaf){
  ctx.translate(0,o.leaf?-48:-22+sin(clock*3)*2);
  if(o.leaf)ctx.rotate(clock*6);
  ctx.drawImage(guard,-16,-13,32,26);
  return
 }
 if(o.type==='bottle'){drawCityObject(o);return}
 const tree=o.type==='fir';
 drawCityObject({type:'street',kind:tree?'tree':'kbCrate',width:tree?1.14:.84});
 ctx.fillStyle='#231329';ctx.fillRect(-34,tree?-69:-48,68,16);
 ctx.fillStyle='#ffde71';ctx.font='bold 12px Arial';ctx.textAlign='center';
 ctx.fillText(tree?'ЁЛКА':'ПОДАРОК',0,tree?-57:-36)
}
