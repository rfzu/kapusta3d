'use strict';
// Episode IV. Three district bosses and a final opponent chosen by the companion route.
const grinchTitle='Эпизод 4 • Гринч',loftName='ЛОФТ';
function resetEpisodeButtons(){
 document.querySelector('main').classList.toggle('winter',!!city?.grinch);
 $('eveClock').hidden=true;
 $('replayNewYear').hidden=true;
 $('cityButton').textContent=cityTitle;
 $('grinchButton').textContent=grinchTitle
}
function buildGrinch(){
 const {rows,cells,at,block,room,door,floorArea,prop,put}=cityGrid();
 const labels=[[7,5,'ГАРАЖИ'],[7,20,'ДОМ'],[24,4,'ПОДАРКИ'],[24,37,'КБ'],[49,13,loftName],[43,34,'БАР'],[25,21,'ЯРМАРКА']];
 block(0,0,59,0,'panel',4);block(0,45,59,45,'panel',4);
 block(0,1,1,44,'brick',3);block(59,1,59,44,'fence');
 block(2,1,11,13,'panel',5);block(2,31,11,44,'brick',3);
 // A walk-through garage off the warehouse alley.
 room(2,2,11,13,'shutter','stone','landing');
 door(11,9,'exit','stone','landing');door(8,13,'exit','stone','landing');
 block(3,6,6,6,'brick');prop('car',5,4,2);prop('stack',4,8,1.15);
 prop('car',4,14,1.8);prop('lamp',10,14,.82);
 put('bonfire',6,14);
 prop('bench',5,11,1.35);prop('table',9,7,1.2);
 put('weapon',8,12,2);put('a',9,4);put('m',3,10);
 const voeslav={type:'voeslav',x:7.5,y:9.5,width:1.04,joined:false,arrived:false,
  ready:0,speech:0,talkingUntil:0,stuck:0,bottles:0};
 objects.push(voeslav);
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

 // A staggered market in the square splits the line of fire. Its west side
 // leads into the two shops, the other side offers a dash to the front door.
 block(22,19,24,20,'kiosk');block(27,24,29,25,'kiosk');
 floorArea(21,21,30,23,'path');
 prop('table',28,21,1.3);prop('table',23,24,1.3);
 put('m',29,22);
 // A central display with open sight lines and cover on both flanks.
 room(17,2,32,14,'brick','wood','plaster',2);
 door(22,14,'exit','wood');door(32,9,'exit','wood');door(17,9,'exit','wood');
 for(const x of [20,28]){
  block(x,5,x,6,'giftShelf');block(x,11,x,12,'giftShelf')
 }
 floorArea(22,7,26,10,'giftRug');
 at(24,2).inside='clock';
 prop('palm',18,3,.84);prop('palm',31,3,.84);
 room(17,30,32,42,'kb','kbTile','kbRoof',2);
 door(22,30,'kbDoor','kbTile','kbRoof');door(32,35,'kbDoor','kbTile','kbRoof');
 door(17,35,'kbDoor','kbTile','kbRoof');
 for(const x of [21,26,29]){
  block(x,33,x,34,'kbShelf');block(x,37,x,39,'kbShelf')
 }
 // Only the central stack should read as breakable gifts.
 prop('dessert',19,6,.87);prop('palm',24,4,.85);
 prop('stack',27,12,.76);prop('dessert',30,4,.83);
 at(32,38).inside='kbFridge';at(17,33).inside='kbCounter';
 function target(type,x,y){
  objects.push({type,sabotage:true,hp:type==='fir'?0:1,x:x+.5,y:y+.5,width:type==='fir'||type==='gift'?1.5:1})
 }
 target('gift',24,8);
 for(const [x,y] of [[19,32],[19,39],[23,34],[28,35],[30,40],[39,32],[43,31],[45,33]])target('bottle',x,y);
 for(const y of [13,31])put('weapon',22,y,2);
 for(const [x,y] of [[30,9],[30,35],[33.64,21.64],[43,27],[53,25]])put('a',x,y);
 for(const [x,y] of [[27,9],[19,37],[25,32],[28,38],[35.64,22.34],[45,22],[41,33],[50,22]])put('leaf',x,y);
 put('m',19,8);put('m',19,36);

 // Three approaches to Lina. North armory, central carpet, and south bar.
 // Only the final banquet hall is locked.
 room(37,10,58,34,'brick','wood','plaster',2);
 block(47,11,57,14,'paper');block(47,30,57,33,'paper');
 block(47,15,47,29,'paper');
 block(38,14,40,14,'paper');block(43,14,46,14,'paper');
 block(38,30,41,30,'kbCounter');block(44,30,46,30,'kbCounter');
 floorArea(38,31,46,33,'kbTile');floorArea(38,11,46,13,'stone');
 door(42,10,'exit','stone');door(42,34,'kbDoor','kbTile');
 door(37,22,'flat','carpet','plaster');door(47,22,'flat','carpet','plaster',true);
 prop('kbPallet',38,31,1.1);prop('table',45,32,1.4);
 prop('stack',39,11,1.2);prop('stack',45,11,1.2);
 put('power',42,12);put('a',44,12);put('weapon',41,12,2);put('weapon',42,32,2);
 block(41,19,42,19,'paper');block(43,26,44,26,'paper');
 block(50,19,50,20,'neon');block(53,26,54,26,'neon');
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
 put('m',45,18);put('m',55,24);
 put('weapon',51,21,3);
 // Keep the tree out of the firing line until the entrance scene.
 target('fir',54,19);
 for(const [kind,points] of [
  ['guard',[[18,22],[24,16],[22,9],[30,7],[18,28],[25,32],[30,38],[35,26],[35,18],[43,18]]],
  ['runner',[[27,23],[16,8],[23,4],[20,37],[34,36],[42,25]]],
  ['gunner',[[30,19],[27,6],[24,40],[35,11],[35,32],[40,12],[46,31]]]
 ])for(const [x,y] of points)objects.push(cabbageGuard(x+.5,y+.5,kind));
 const lina=holidayBoss('Лина',44,25,54),gosha=holidayBoss('Гоша',24,35,34);
 objects.push(lina,gosha);
 // Nonblocking details stay out of navigation and the target list.
 for(const [kind,x,y,width] of [
  ['rope',35.9,21.36,.86],['rope',35.9,23.4,.86],['table',36.35,24.04,1.28],
  ['snowman',36.4,20.55,.93],['snowman',14.25,24.35,1],['snowman',30.7,23.4,1.1],
  ['shrub',36.5,19,1.48],['shrub',35.8,25.7,1.35],['shrub',21.4,19.5,1.5],
  ['shrub',20.5,29.4,1.2],['shrub',18.5,14.6,1.3],['shrub',13.9,20.6,1.2],
  ['dessert',12.15,21.35,.82],['palm',12,25.9,.8],['dessert',40,23.8,.94],
  ['dessert',49,24.4,.95],['dessert',57.2,22.6,.96]
 ])objects.push({type:'street',kind,x,y,width});
 for(const [x,y] of [[10,22.5],[24.5,6.5],[39.5,22.5],[44,22.5],[50,22.5],[55.5,22.5],[43,32],[25,36]])
  objects.push({type:'street',kind:'chandelier',x,y,width:.6,ceiling:true});
 level=rows.map(row=>row.join(''));
 return {grinch:true,cells,labels,voeslav,lina,gosha,ikonostas:null,king:null,entrance:null,out:false,drunk:false,streak:0,
  gifts:0,bottles:0,drinks:0,burned:false,checkpoint:null,
  giftCount:4,bottleCount:objects.filter(o=>o.type==='bottle').length}
}
function holidayBoss(name,x,y,hp){
 return {type:'host',boss:true,name,x:x+.5,y:y+.5,hp,maxHp:hp,cool:1.55,flash:0,width:1.18,round:0}
}
function startGrinch(saved){
 winterSongFailed=false;
 if(!saved){
  winterSong.currentTime=0;
  Object.assign(player,{x:5.5,y:22.5});
  say('Игорь не позвал Мишу. Отмени Новый год!');notice=3.6;
  return
 }
 const snapshot=structuredClone(saved);
 ({level,player,objects,clock}=snapshot);
 const boss=name=>objects.find(o=>o.name===name);
 Object.assign(city,snapshot.progress,{
  checkpoint:saved,voeslav:objects.find(o=>o.type==='voeslav'),
  lina:boss('Лина'),ikonostas:boss('Иконостас'),gosha:boss('Гоша'),king:boss(snapshot.progress.entrance==='duo'?'Кожин':'Игорь')
 });
 player.hp=player.maxHp;player.webUntil=0;
 if(player.weapon)player.ammo=max(player.ammo,48);
 say('Контрольная точка')
}
function saveGrinch(){
 const {out,gifts,bottles,drinks,burned,drunk,streak,entrance}=city;
 const progress={out,gifts,bottles,drinks,burned,drunk,streak,entrance};
 city.checkpoint=structuredClone({level,player,clock,progress,objects:objects.filter(o=>o.type!=='bullet')})
}
function holidayMood(){
 if(city.entrance==='duo'&&(mode==='win'||film?.id==='newYear'&&film.time>=midnight))return '100%';
 const left=100-20*city.gifts/city.giftCount-15*city.bottles/city.bottleCount-(city.gosha.hp<=0?5:0)
  -(city.voeslav.arrived?25:0)-(city.lina.hp<=0?10:0)-(city.burned?15:0)-(city.king?.hp<=0?(city.entrance==='duo'?25:35):0);
 return Math.ceil(left)+'%'
}
function sabotage(o,drink=false,helper=null){
 if(!o.sabotage||(o.type==='fir'&&city.entrance!=='solo')||(helper&&o.type==='gift'))return;
 const type=o.type;
 o.sabotage=false;o.type='taken';o.hp=0;hit=.12;
 if(type==='fir'){
  city.burned=true;o.type='fire';o.fell=clock;
  city.king=holidayBoss('Игорь',55,24,90);objects.push(city.king);
  say('Ёлка сгорела! Игорь идёт за тобой');tone(160,28,.7,.18,'sawtooth');
  saveGrinch();return
 }
 if(!drink)objects.push({type:'burst',x:o.x,y:o.y,broken:type,width:1.2,fell:clock});
 if(type==='gift'){
  city.gifts=city.giftCount;
  summonIkonostas(o);
  saveGrinch();return
 }
 const complete=++city.bottles===city.bottleCount;
 if(drink){
  city.drinks++;city.drunk=true;city.streak++;
  if(city.streak===3){
   city.blackout=true;showMap=false;showClip('blackout');return
  }
  say(city.streak===2?'Ещё бутылка — и отбой! Найди капусту':'Хмель 1/3 • Закуси капустой')
 }else{
  if(helper)helper.bottles++;
  say((helper?'Воеслав разбил бутылку':'Бутылки убраны')+' • '+city.bottles+'/'+city.bottleCount)
 }
 tone(1030,210,.17,.08,'triangle');
 if(complete)checkBanquet('Бутылок больше нет')
}
function grinchBossDown(o){
 if(o===city.gosha){
  for(const cork of objects)if(cork.type==='bullet'&&cork.cork)cork.type='spent';
  player.hp=min(player.maxHp,player.hp+20);
  checkBanquet('Гоша побеждён');return
 }
 if(o===city.ikonostas){
  player.webUntil=0;
  for(const web of objects)if(web.type==='bullet'&&web.web)web.type='spent';
  player.hp=min(player.maxHp,player.hp+20);
  checkBanquet('Иконостас побеждён');return
 }
 if(o!==city.lina)return;
 player.hp=min(100,player.hp+30);
 checkBanquet('Лина побеждена')
}
function banquetReady(){
 return city.ikonostas?.hp<=0&&city.gosha.hp<=0&&city.lina.hp<=0&&city.gifts===city.giftCount&&city.bottles===city.bottleCount
}
function enterBanquet(){
 // The front doors open as the player reaches the red carpet. The banquet gate stays locked.
 if(tile(37,22)==='D'&&player.x>32.75&&player.x<37&&abs(player.y-22.5)<1.25)openTile(37,22);
 if(city.entrance||player.x<48||player.x>=58||player.y<15||player.y>=30||!banquetReady())return false;
 // The companion may be a few steps behind after a dash.
 const v=city.voeslav;
 city.entrance=v.joined?'duo':'solo';
 if(v.joined){
  v.arrived=true;
  city.king=holidayBoss('Кожин',54,22,108);
  Object.assign(city.king,{kozhin:true,width:1.55,cool:2.1,active:true});
  objects.push(city.king)
 }else objects.find(o=>o.type==='fir').hp=1;
 showMap=false;dash=null;notice=0;
 saveGrinch();
 showClip(v.joined?'kozhinDuo':'igorSolo');
 return true
}
function checkBanquet(message){
 if(tile(47,22)==='S'&&banquetReady()){
  openTile(47,22);city.cache=city.walkField=null;
  say(city.voeslav.joined?'Зал открыт • Входите вдвоём':'Зал открыт • Можно войти одному')
 }else say(message+' • Контрольная точка');
 saveGrinch()
}
function summonIkonostas(pile){
 // A melee strike needs room for the first volley. Spawn beyond the pile.
 const angle=Math.atan2(pile.y-player.y,pile.x-player.x);
 const offset=hypot(player.x-pile.x,player.y-pile.y)<2.4?2.4:0;
 const boss=holidayBoss('Иконостас',pile.x-.5+cos(angle)*offset,pile.y-.5+sin(angle)*offset,36);
 boss.active=true;boss.width=1.36;boss.cool=1.35;
 objects.push(boss);city.ikonostas=boss;
 say('Все подарки разбиты! Иконостас • «Лови свой!»');notice=2.2;
 tone(170,55,.24,.14,'sawtooth')
}
function ikonostasAttack(o,dt,dx,dy,d){
 if(d>14||!visible(o)){
  o.aim=undefined;o.cool=1.05;return
 }
 const fast=o.hp<=o.maxHp/2;
 if(o.cool>.55){
  const approach=d>4.5?1.5:d<2.8?-1.35:0;
  const strafe=sin(clock*2.35)*(fast?1.9:1.3);
  const x=o.x,y=o.y;
  move(o,(dx*approach-dy*strafe)*dt/max(.1,d),(dy*approach+dx*strafe)*dt/max(.1,d));
  if(o.x<18.4||o.x>31.6||o.y<3.4||o.y>13.6){o.x=x;o.y=y}
  return
 }
 if(!o.aim){
  // The hand is on screen left. Lock the target now so a sidestep will dodge.
  const side=.5/max(.01,d),x=o.x-dy*side,y=o.y+dx*side;
  const room=clear(x,y);
  o.aim={x:room?x:o.x,y:room?y:o.y,tx:player.x,ty:player.y};
  tone(450,965,.4,.06,'triangle')
 }
 if(o.cool>0)return;
 const {x,y,tx,ty}=o.aim,a=Math.atan2(ty-y,tx-x),speed=fast?6.2:5.4;
 objects.push({type:'bullet',web:true,x,y,vx:cos(a)*speed,vy:sin(a)*speed,
  fired:clock,flight:max(.1,hypot(tx-x,ty-y)/speed)});
 o.cool=fast?1.2:1.65;o.aim=undefined;tone(960,115,.17,.1,'triangle')
}
function webWarning(o){
 if(player.webUntil>clock&&charge>0)return 'В паутине • Движение замедлено';
 if(player.webUntil>clock)return touchUI?'Паутина! Жми рывок':'Паутина! Рывок • Shift';
 if(o.aim||objects.some(web=>web.type==='bullet'&&web.web))return 'Паутина • Уйди в сторону!';
 return 'Магазин подарков'
}
function inWineShop(){
 return player.x>=18&&player.x<32&&player.y>=31&&player.y<42
}
function goshaAttack(o,dt,dx,dy,d){
 if(!o.active){
  if(!inWineShop()&&o.hp===o.maxHp){o.cool=1.3;return}
  o.active=true;
  say('Гоша • «Чек нужен?»');notice=1.8;
  saveGrinch()
 }
 if(!visible(o)||d>12){o.aim=undefined;o.cool=1;return}
 if(o.hp<=o.maxHp/2&&!o.second){
  o.second=true;say('Гоша • «Три по цене одной!»')
 }
 if(o.cool>.55){
  // Strafe in the central aisle. Keep the entrances open and stay inside KB.
  const approach=d>4.5?1.35:d<2?-1.25:0,side=sin(clock*2.7)*1.6;
  const x=o.x,y=o.y;
  move(o,(dx*approach-dy*side)*dt/max(.1,d),(dy*approach+dx*side)*dt/max(.1,d));
  if(o.x<22.35||o.x>25.65||o.y<33.4||o.y>38.7){o.x=x;o.y=y}
  return
 }
 if(!o.aim){
  const side=.24/max(.01,d),x=o.x-dy*side,y=o.y+dx*side;
  o.aim={x,y,angle:Math.atan2(player.y-y,player.x-x)};
  tone(180,820,.48,.06,'triangle')
 }
 if(o.cool>0)return;
 const {x,y,angle}=o.aim,speed=o.second?6:5.2;
 for(const offset of o.second?[-.32,0,.32]:[0]){
  const a=angle+offset;
  objects.push({type:'bullet',cork:true,x,y,vx:cos(a)*speed,vy:sin(a)*speed,
   round:o.round,fired:clock,bounced:false})
 }
 o.round++;o.aim=undefined;o.flare=clock+.17;o.cool=o.second?1.65:1.9;
 tone(820,65,.14,.18,'triangle')
}
function moveCork(o,dt){
 // With velocity as ray direction z is time. Reflect at the actual shelf face.
 const hit=cast(o.x,o.y,o.vx,o.vy);
 if(hit.z<=dt){
  if(o.bounced){o.type='spent';return}
  const travel=max(0,hit.z-.0001);
  o.x+=o.vx*travel;o.y+=o.vy*travel;dt-=travel;
  if(hit.side)o.vy=-o.vy;else o.vx=-o.vx;
  o.bounced=true;
  tone(650,1100,.065,.044,'triangle')
 }
 o.x+=o.vx*dt;o.y+=o.vy*dt;
 if(solid(o.x,o.y)||clock-o.fired>3.5)o.type='spent'
}
function holidayWarning(o){
 if(o===city.ikonostas)return webWarning(o);
 if(o===city.gosha){
  if(o.aim)return o.second?'Три пробки • Уклоняйся!':'Выстрел • Уйди в сторону!';
  return 'Пробки отскакивают от стен'
 }
 if(o.distractedUntil>clock)return 'Воеслав отвлекает • '+Math.ceil(o.distractedUntil-clock)+' с';
 if(o.kozhin)return o.aim!==undefined?'Кочаны • Уйди в сторону!':o.second?'Капустный апокалипсис!':'Капустный диктатор';
 return o.cool<.55?'Уклоняйся!':o===city.king?loftName+' • Хозяин вечеринки':'Капустный залп'
}
function holidayAttack(o,dt,dx,dy,d){
 if(o===city.gosha)return goshaAttack(o,dt,dx,dy,d);
 if(o===city.ikonostas)return ikonostasAttack(o,dt,dx,dy,d);
 const final=o===city.king;
 if(!visible(o)||d>14){o.cool=1.05;o.aim=undefined;return}
 o.active=true;
 const phase=o.hp<=o.maxHp/2;
 if(phase&&!o.second){
  o.second=true;
  if(final){
   for(const y of [18.5,26.5])objects.push(cabbageGuard(51.5,y,'runner'));
   if(o.kozhin){
    o.distractedUntil=clock+10;o.aim=undefined;o.cool=11.2;
    city.voeslav.talkingUntil=o.distractedUntil;
    say('Воеслав • Кожин, насчёт капусты…');notice=3;
    tone(370,950,.32,.11,'triangle');return
   }
   say('Игорь вызывает охрану!')
  }else say('Лина • «Вы мне весь праздник испортили!»')
 }
 if(o.cool>.55){
  const speed=d>4?1.65:d<2?-1:0,side=sin(clock*2)*(final?1.15:2.35);
  move(o,(dx*speed-dy*side)*dt/max(.1,d),(dy*speed+dx*side)*dt/max(.1,d));
 }else if(o.aim===undefined){
  o.aim=Math.atan2(dy,dx);tone(250,780,.42)
 }
 if(o.cool>0)return;
 const spread=final?(phase?[-2,-1,0,1,2]:[-1,0,1]):(phase?[-1,0,1]:[0]);
 for(const k of spread){
  const a=o.aim+k*(o.kozhin ? .26 : .18),speed=o.kozhin?5.2:final?5.8:4.7;
  objects.push({type:'bullet',royal:final,leaf:!final,cabbage:o.kozhin,x:o.x,y:o.y,round:o.round,vx:cos(a)*speed,vy:sin(a)*speed})
 }
 o.round++;o.cool=final?(phase?1.15:1.65):(phase?.92:1.3);o.aim=undefined;tone(140,32,.16)
}

function grinchGoal(){
 if(!city.out)return {x:14.5,y:22.5,name:'Двор',task:'Выйди из дома'};
 const gosha=city.gosha;
 const shopGoal={x:gosha.x,y:gosha.y,name:'Гоша',task:'Победи Гошу в КБ'};
 if(gosha.hp>0&&inWineShop())return shopGoal;
 if(city.ikonostas?.hp>0)return {x:city.ikonostas.x,y:city.ikonostas.y,name:'Иконостас',task:'Победи Иконостаса'};
 // Select the nearest unfinished objective by walking distance, not through walls.
 if(!banquetReady()){
  const origin=floor(player.y)*townW+floor(player.x);
  if(city.walkField?.dest!==origin)city.walkField=cityDistances(origin);
  let best=Infinity,nearest;
  for(const o of objects){
   if(o.type!=='gift'&&o.type!=='bottle'&&!((o===city.lina||o===gosha)&&o.hp>0))continue;
   const d=city.walkField.field[floor(o.y)*townW+floor(o.x)];
   if(d>=0&&d<best){best=d;nearest=o}
  }
  if(nearest===gosha)return shopGoal;
  const {type,x,y}=nearest;
  if(type==='gift')return {x,y,name:'Подарки',task:'Разбей гору подарков'};
  if(type==='bottle')return {x,y,name:x>37?'Бар':'КБ',task:'Выпей или разбей'};
  return {x,y,name:'Лина',task:'Победи Лину'}
 }
 if(!city.entrance)return {x:48.5,y:22.5,name:'Зал',task:city.voeslav.joined?'Войди в зал с Воеславом':'Войди к Игорю'};
 if(!city.king)return {x:54.5,y:19.5,name:'Ёлка',task:'Подожги ёлку • Огонь'};
 const boss=city.king;
 return {x:boss.x,y:boss.y,name:boss.name,task:boss.kozhin?'Победи Кожина':'Победи Игоря'}
}
function guideGrinch(){
 if(!city.out&&player.x>=14){
  city.out=true;saveGrinch();say('Хочешь напарника? Воеслав в гаражах');notice=3
 }
 const goal=grinchGoal();
 city.guidance=cityRoute(goal);
 const {path,arrow}=city.guidance;
 $('needle').style.transform='rotate('+(Math.atan2(arrow.y-player.y,arrow.x-player.x)-player.a)+'rad)';
 $('waypoint').textContent=goal.name+' · '+path.length+' м';
 city.fighting=!!cityActiveBoss()&&!showMap;
 $('compass').hidden=city.fighting;
 // Narrative clock, never a real-time deadline.
 $('eveClock').textContent='23:'+(47+city.gifts+city.bottles);
 $('eveClock').hidden=showMap;
 const counts='Праздник • '+holidayMood();
 const buzz=city.streak===2?'\nХмель 2/3 • Закуси!':city.streak?'\nХмель 1/3':'';
 const v=city.voeslav;
 const ally=v.joined?'\nВоеслав с тобой':showMap&&!city.entrance?'\nНапарник • Гаражи':'';
 $('objective').textContent='Эпизод IV • Гринч\n'+goal.task+'\n'+counts+ally+buzz;
 $('message').hidden=notice<=0||showMap;
 if(tile(47,22)==='S'&&hypot(player.x-47.5,player.y-22.5)<2){
  const left=[];
  if(city.lina.hp>0)left.push('Лина');
  if(city.gosha.hp>0)left.push('Гоша');
  if(city.gifts<city.giftCount)left.push('подарки');
  else if(city.ikonostas?.hp>0)left.push('Иконостас');
  if(city.bottles<city.bottleCount)left.push('бутылки');
  say('Зал закрыт • Остались '+left.join(', '))
 }
 if(!path.length&&city.out&&!city.fighting&&!showMap)say('Нажми «Огонь»')
}
function grinchResult(state){
 $('eveClock').hidden=true;
 const win=state==='win',paused=state==='paused';
 const duo=city.entrance==='duo',helped=city.voeslav.bottles;
 const title=duo?'00:00 • Новый год состоялся!':'00:00 • Одно непрочитанное';
 const epilogue=duo?'Все помирились. Миша включил музыку, и до утра на площади танцевали даже капустноголовые!':'Приглашение всё это время лежало в архиве. Новый год Миша встретил у Игоря.';
 $('episode').textContent=city.blackout?'Концовка • Опьянение':win?title:paused?'Гринч • Пауза':duo?'Кожин не пустил Воеслава':'Игорь спас Новый год';
 const stats=win&&duo?'\n\nПраздник • '+holidayMood()+'   ♥   Все свои':
  '\nПодарки '+city.gifts+'/'+city.giftCount+' • Выпито '+city.drinks+' • Разбито '+(city.bottles-city.drinks)+
  (helped?'\nВоеслав разбил бутылок • '+helped:'')+
  '\nВрагов побеждено '+player.kills+' • Время '+floor(clock/60)+':'+String(floor(clock%60)).padStart(2,'0');
 $('story').textContent=(city.blackout?'3 января. Миша проспал Новый год. Три бутылки подряд и ни листа капусты.':win?epilogue:paused?grinchGoal().task:'Ещё одна попытка?')+stats;
 $('grinchButton').textContent=state==='lost'&&city.checkpoint?'С контрольной точки':paused?'Заново • Эпизод 4':grinchTitle;
 const replay=$('replayNewYear');
 replay.hidden=!(win&&duo);
 if(!replay.hidden){
  // A full group shot even when the player skipped the countdown.
  midnightScene(midnight+2.25);
  const preview=replay.querySelector('canvas');
  preview.getContext('2d').drawImage(screen.canvas,0,0,preview.width,preview.height);
  replay.focus()
 }else if(!paused)$('grinchButton').focus()
}
function blackoutScene(t){
 const g=screen;
 g.save();
 box(g,'#060820',0,0,480,270);
 if(t<2.4){
  const lid=min(135,floor(t*t*40));
  g.beginPath();g.rect(0,lid,480,270-2*lid);g.clip();
  g.translate(240,135);
  g.rotate(.22*t);
  g.drawImage(scene,-300,-170,600,340)
 }else{
  const reveal=min(1,(t-2.4)*3);
  g.globalAlpha=reveal;
  winterBackdrop(g,2);
  const x=240+sin(t*12)*max(0,4-t)*2;
  box(g,'#dfa04a',x-104,32,208,174);box(g,'#4e1525',x-100,36,200,166);
  g.fillStyle='#ffdc78';g.textAlign='center';g.font='900 26px Arial';
  g.fillText('3 ЯНВАРЯ',x,71);
  g.font='900 36px monospace';g.fillStyle='white';g.fillText('14:37',x,110);
  box(g,'#161932',x-93,125,186,63);
  winterSprite(g,'gear',3,x-60,180,49);
  g.fillStyle='#ff8699';g.font='bold 14px Arial';g.fillText('Пропущенные',x+27,148);
  g.font='bold 23px monospace';g.fillText('147',x+27,175)
 }
 g.restore()
}

// The ally has no HP or hostile role, so neither the sight nor a dash targets him.
// Keep his state on the actor itself: checkpoints clone the full list of objects.
function allyLine(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(hypot(dx,dy)*7);
 for(let i=1;i<=n;i++)if(!clear(a.x+dx*i/n,a.y+dy*i/n))return false;
 return true
}
function allyStep(v,to,speed,dt){
 const dx=to.x-v.x,dy=to.y-v.y,d=hypot(dx,dy);
 if(d<.001)return;
 const step=min(speed*dt,d),steps=Math.ceil(step/.11);
 for(let n=0;n<steps;n++)move(v,dx/d*step/steps,dy/d*step/steps);
 v.walking=true
}
function followMisha(v,dt,escort){
 const dx=v.x-player.x,dy=v.y-player.y,dist=hypot(dx,dy);
 if(dist<1.65&&visible(v)&&!escort){
  // Leave the middle of the sight clear when Misha turns around.
  const forward=dx*cos(player.a)+dy*sin(player.a);
  const side=dy*cos(player.a)-dx*sin(player.a);
  if(clock-v.met>4&&forward>0&&abs(side)<.7){
   for(const sign of [side<0?-1:1,side<0?1:-1]){
    const spot={x:v.x-sign*sin(player.a)*.55,y:v.y+sign*cos(player.a)*.55};
    if(allyLine(v,spot)){allyStep(v,spot,2.4,dt);break}
   }
  }
  v.stuck=0;return
 }
 const origin=floor(player.y)*townW+floor(player.x);
 // Unlike the compass, a follower can only use doors Misha has opened.
 if(city.follow?.dest!==origin)city.follow=cityDistances(origin,'.');
 const {field}=city.follow;
 let pos=floor(v.y)*townW+floor(v.x);
 const remaining=field[pos];
 if(remaining<0||remaining>12||v.stuck>1.3){
  // Catch up on a reachable tile behind Misha, out of the firing line.
  let score=-Infinity,spot;
  for(let i=0;i<field.length;i++){
   if(field[i]<1||field[i]>3)continue;
   const x=i%townW+.5,y=floor(i/townW)+.5;
   const weight=-(x-player.x)*cos(player.a)-(y-player.y)*sin(player.a)-abs(field[i]-2);
   if(weight>score){score=weight;spot={x,y}}
  }
  if(spot)Object.assign(v,spot);
  v.stuck=0;return
 }
 let next=player;
 if(!allyLine(v,player)){
  next={x:pos%townW+.5,y:floor(pos/townW)+.5};
  for(let i=0;i<4&&field[pos]>0;i++){
   pos=[pos+1,pos-1,pos+townW,pos-townW].find(k=>field[k]===field[pos]-1);
   const p={x:pos%townW+.5,y:floor(pos/townW)+.5};
   if(!allyLine(v,p))break;
   next=p
  }
 }
 const x=v.x,y=v.y;
 allyStep(v,next,remaining>4?7:5.25,dt);
 v.stuck=hypot(v.x-x,v.y-y)<dt*.5?v.stuck+dt:0
}
function canInvite(){
 if(!city?.grinch||mode!=='playing'||city.entrance||city.voeslav.joined||showMap)return false;
 const v=city.voeslav;
 return hypot(player.x-v.x,player.y-v.y)<2.6&&visible(v)
}
function inviteVoeslav(){
 if(!canInvite())return;
 const v=city.voeslav;
 // Remove the tree now, even if the hall is already visible through the open door.
 objects=objects.filter(o=>o.type!=='fir');
 v.joined=true;v.met=clock;v.line=0;v.speech=clock+5;
 $('invite').hidden=true;
 tone(370,880,.22,.11,'triangle');saveGrinch()
}
function updateVoeslav(dt){
 const v=city.voeslav;
 if(!v.joined)return;
 const distance=o=>hypot(o.x-v.x,o.y-v.y);
 const line=clock-v.met;
 if(v.line===0){say('Воеслав • А меня-то звали?');v.line++}
 else if(v.line===1&&line>1.55){say('Миша • Нет.');v.line++}
 else if(v.line===2&&line>2.65){say('Воеслав • Ну тогда пошли!');v.line++}
 v.walking=false;
 const inside=o=>o.x>=38&&o.x<47&&o.y>=11&&o.y<34;
 const escort=!v.arrived&&inside(player);
 let enemy,work,crowd=0;
 if(distance(player)<5&&visible(v)){
  for(const o of objects){
   if(o.type!=='cabbage'&&o.type!=='bottle')continue;
   const d=distance(o);
   if(d>4||!allyLine(v,o))continue;
   if(o.type==='cabbage'){
    crowd++;
    if(!enemy||d<distance(enemy))enemy=o
   }else if(d<2.75&&(!work||d<distance(work)))work=o
  }
 }
 if(crowd>=2&&clock>=v.speech){
  v.speech=clock+60;v.talkingUntil=clock+3;
  for(const o of objects)if(o.type==='cabbage'&&distance(o)<5&&allyLine(v,o))o.distractedUntil=v.talkingUntil;
  say('Воеслав • Кстати, о происхождении капусты…');tone(275,570,.25)
 }
 const target=enemy||work;
 if(target&&!escort&&distance(player)<4&&v.talkingUntil<=clock){
  if(distance(target)>1.22)allyStep(v,target,4.4,dt);
  else if(clock>=v.ready){
   v.ready=clock+.8;v.punch=clock+.23;
   if(enemy){
    enemy.hp-=2;enemy.flash=.12;tone(135,45,.11);
    if(enemy.hp<=0)knockOut(enemy)
   }else sabotage(work,false,v)
  }
 }else followMisha(v,dt,escort);
 if(!v.arrived&&inside(v)){
  v.arrived=true;tone(490,1040,.25);
  checkBanquet('Воеслав на тусовке! −25%')
 }
}
function drawVoeslav(v,z){
 if(v.joined&&z<.45)return;
 if(v.joined&&z<1.4)ctx.globalAlpha=.38;
 const talking=v.talkingUntil>clock,hit=v.punch>clock;
 const bob=v.walking?abs(sin(clock*12))*3:0;
 ctx.translate(hit?6:0,-bob);
 winterSprite(ctx,'cast',3,0,0,89);
 if(!v.joined&&z<2.6)return;
 const tag=z<2.55?-23:-106;
 box(ctx,'#051729',-38,tag,76,15);
 box(ctx,'#57fbf9',-38,tag+14,76,1);
 ctx.fillStyle='#82fff7';ctx.font='bold 11px Arial';ctx.textAlign='center';
 ctx.fillText(talking?'ГОВОРИТ…':'ВОЕСЛАВ',0,tag+11);
 if(talking){
  ctx.strokeStyle='#8cffff';ctx.lineWidth=1.6;
  for(let i=0;i<3;i++){
   ctx.beginPath();ctx.arc(4,-72,16+((clock*24+i*8)%24),-.6,.6);ctx.stroke()
  }
 }
}
