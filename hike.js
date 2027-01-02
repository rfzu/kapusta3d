'use strict';
// Gifts are derived from the completed nodes, including pre-hike saves.
const trips=[null,
 {place:'Вершина над миром',entry:'Кетер',gift:'Венец',goal:'Колонка',task:'Подключи колонку',tip:'Подключи колонку. Рывок подбросит тебя над залпом Слеера и выпустит басовую волну.',line:'Слеер • Видишь планету в фуражке? Я за ней.'},
 {place:'Кислотный рейв',entry:'Хохму',gift:'Стоп-кадр',goal:'Пульт',task:'Включи стробоскоп',tip:'Перегородки двигаются в такт. После победы рывок на секунду оглушает стражей.',line:'Даня • На танцпол по головам. С тебя за три.'},
 {place:'Кинотеатр «Повтор»',entry:'Бину',gift:'Дубль',goal:'Экран',task:'Войди в фильм',tip:'Пройди сквозь экран. В награду каждый третий выстрел по одной цели нанесёт двойной урон.',line:'Вика • В этом дубле ты играешь всех троих.'},
 {place:'Сад милосердия',entry:'Хесед',gift:'Живая вода',goal:'Родник',task:'Доберись до воды',tip:'Пощади стражей, и они ослабят Вэла. После победы ты лечишься за каждого врага.',line:'Вэл • Не стреляй. Они впервые зацвели.'},
 {place:'Сцена Судного дня',entry:'Гвуру',gift:'Очередь СВД',goal:'Усилитель',task:'Вруби усилитель',tip:'СВД стреляет в такт. После победы оружие стреляет на треть быстрее.',line:'СВД • Кто не трясёт кочаном, тот салат!'},
 {place:'Солнечный дворец',entry:'Тиферет',gift:'Солнечный луч',goal:'Солнце',task:'Разбуди солнце',tip:'Во время затмения уходи за колонну. В награду каждое шестое попадание вызывает луч.',line:'Лина • Второй Миша сказал, что ты гарнир.'},
 {place:'Лес без выхода',entry:'Нецах',gift:'Таран',goal:'Костёр',task:'Добеги до костра',tip:'Воеслав уже идёт по следу. После победы рывок пробивает боссов и быстрее заряжается.',line:'Воеслав • Я иду на хруст. Перестань думать.'},
 {place:'Готический собор',entry:'Ход',gift:'Свита готов',goal:'Колокол',task:'Ударь в колокол',tip:'Колокол разбудит статуи. После победы готы Андрея будут прикрывать тебя в бою.',line:'Андрей • Шляпу не снимать. Под ней ещё одна голова.'},
 {place:'Завод «Основание»',entry:'Йесод',gift:'Броня ТЕХа',goal:'Рубильник',task:'Отключи пресс',tip:'Прессы перекрывают проходы. В награду получишь 35 дополнительных очков здоровья.',line:'ТЕХ • Под пресс по одному! За шею завод не отвечает.'},
 {place:'Платформа «Малхут»',entry:'Малхут',gift:'Ударная волна',goal:'Билет',task:'Подбери билет',tip:'Подойди к Игорю вплотную для двойного урона. После победы рывок разгоняет врагов.',line:'Игорь • Они растут! Прячь билет, пока не подорожал.'},
 {place:'Главное меню',entry:'Даат',gift:'Телепорт',goal:'Выход',task:'Войди в «Выход»',tip:'Компас врёт. Доверься карте. В награду рывок перенесёт тебя на несколько метров вперёд.',line:'Ешка • Ты ведь помнишь, сколько раз умирал?'}
];
function setupHike(){
 const p=player;
 if(cleared.has(9))p.hp=p.maxHp=135;
 Object.assign(raid,{facing:p.a,issued:0,tickets:0,harvestUntil:0,smallUntil:0,small:0,bass:0,shots:0,beam:0,wave:0,phase:0,shift:3.5,doors:[],allies:[],sun:0});
 if(!secretKnown&&branch!==1){
  raid.echo={type:'echo',...chamber(routeInfo.plan.cache)};
  objects.push(raid.echo)
 }
 if(cleared.has(8))for(const side of [-1,1]){
  const ally={type:'goth',x:p.x,y:p.y,side,cool:1.6};
  raid.allies.push(ally);objects.push(ally)
 }
 if(branch===7){
  raid.hunter={type:'hunter',...chamber(7),cool:1};
  objects.push(raid.hunter)
 }
 if(branch===9||branch===2){
  for(const id of routeInfo.plan.rooms){
   const [x,y]=halls[id];
   for(const side of [-1,1])raid.doors.push([x+side*2,y,side])
  }
 }
 if(branch===8)for(const o of objects)if(o.kind==='guard')o.stone=true;
 if(branch===6)objects.push({type:'double',...chamber(6)});
 if(branch===11)raid.falseNorth=true;
 if(branch===10)for(const o of objects)if(o.kind==='guard'){o.giant=true;o.width=1.36;o.hp=o.maxHp=5}
 // Early routes arrive with a pistol or rifle. Longer ones can stack beam and burst.
 const factor=raid.stage<=2&&branch!==11?1:raid.stage<=4?.72:1+min(.48,(raid.stage-5)*.11);
 if(branch!==10)keeper.hp=keeper.maxHp=Math.round(keeper.hp*factor);
 if(branch===1){keeper.width=1.7;keeper.hp=keeper.maxHp=200+max(0,raid.stage-5)*24}
 if(branch===11)raid.fragments=[10,7,5,8,2].map(realmWall)
}
function discoverEcho(){
 if(secretKnown)return;
 secretKnown=true;saveTree();
 if(raid.echo)raid.echo.type='spent';
 say('Ешка • Я открыла тебе Даат. Ищи меня на Древе.');notice=3.5;
 tone(1600,130,.7,.08,'triangle')
}
function strikeHike(o,damage){
 if(!o.hp)return;
 o.flash=.12;
 if(o===keeper)damageKeeper(damage);
 else if((o.hp-=damage)<=0)knockOut(o)
}
function hikeRush(){
 const p=player;
 if(cleared.has(7))charge*=.62;
 if(cleared.has(11)){
  for(let n=0;n<18;n++){
   const x=p.x+dash.x*.12,y=p.y+dash.y*.12;
   if(!clear(x,y))break;
   p.x=x;p.y=y
  }
  raid.blink=.24
 }
 if(!cleared.has(10))return;
 raid.wave=.36;
 const range=branch===1?5:3.2;
 for(const o of objects){
  if(hypot(o.x-p.x,o.y-p.y)>range||!visible(o))continue;
  if(o.type==='orb'||o.type==='bullet')o.type='spent';
  if(o.type==='cabbage'){
   o.distractedUntil=clock+(cleared.has(2)?1.2:.32);
   strikeHike(o,2)
  }else if(o===keeper&&o.hp>0)strikeHike(o,branch===1?10:2)
 }
 tone(105,29,.26,.18,'sine')
}
function hikeHit(target,damage){
 if(!target||!target.hp)return damage;
 if(target.type==='cabbage')target.sprout=clock;
 raid.shots++;
 if(cleared.has(3)&&raid.hits%3===0)damage*=2;
 if(cleared.has(6)&&raid.shots%6===0){
  raid.beam=.19;damage+=5;tone(880,110,.18,.09,'triangle')
 }
 return damage
}
// Only add a block on a vacant tile, always leaving the central aisle open.
function shiftWalls(){
 raid.phase=1-raid.phase;
 for(const [x,y,side] of raid.doors){
  const closed=(!player.key||branch===2)&&side===(raid.phase?1:-1)&&
    ![player,keeper,...objects].some(o=>abs(o.x-x-.5)<.88&&abs(o.y-y-.5)<.88);
  level[y]=level[y].slice(0,x)+(closed?'#':'.')+level[y].slice(x+1)
 }
 closedWalls=wallBounds();raid.cache=null;tone(130,52,.28,.05)
}
function guideFriends(dt){
 const p=player;
 for(const a of raid.allies){
  const angle=p.a+a.side*1.14;
  const x=p.x+cos(angle)*1.12,y=p.y+sin(angle)*1.12;
  if(clear(x,y)&&visible({x,y})){a.x=x;a.y=y}
  else {a.x=p.x;a.y=p.y}
  a.cool-=dt;
  if(a.cool>0)continue;
  if(branch===4&&!p.key)continue;
  const enemy=objects.find(o=>o.hp>0&&hypot(o.x-p.x,o.y-p.y)<6&&visible(o));
  if(!enemy)continue;
  a.cool=1.8;a.fired=clock;strikeHike(enemy,1)
 }
}
function tickHike(dt){
 const p=player,echo=raid.echo;
 checkTickets(dt);
 if(raid.allies.length)guideFriends(dt);
 if(raid.doors.length&&(raid.shift-=dt)<=0){
  shiftWalls();raid.shift=branch===2?1.55:3.5
 }
 if(!secretKnown&&echo&&visible(echo)){
  const d=hypot(echo.x-p.x,echo.y-p.y);
  if(d<1.6)discoverEcho();
  else if(d<6&&notice<=0)say('Ешка • Подойди ближе…')
 }
 if(!secretKnown&&routeInfo.secret&&hypot(p.x-routeInfo.secret.x,p.y-routeInfo.secret.y)<3&&notice<=0)say('Ешка • Стреляй в трещину');
 if(branch===7&&!p.key){
  const o=raid.hunter,d=hypot(p.x-o.x,p.y-o.y);
  if(!visible(o)&&clock>raid.shift){
   raid.shift=clock+4;
   for(const a of [p.a+PI,p.a+2,p.a-2,p.a]){
    const x=p.x+cos(a)*3,y=p.y+sin(a)*3;
    if(clear(x,y)&&visible({x,y})){o.x=x;o.y=y;break}
   }
  }else if(d>.7)move(o,(p.x-o.x)*dt*2.7/d,(p.y-o.y)*dt*2.7/d);
  else if(!dash&&clock>o.cool){o.cool=clock+2;p.hp=max(0,p.hp-9);hurt=.25;say('Воеслав • Беги!')}
 }
 if(branch===6&&p.key&&visible(keeper)&&keeper.hp>0){
  raid.sun+=dt;
  if(raid.sun>=4){
   raid.sun=0;
   if(!dash){p.hp=max(0,p.hp-12);hurt=.26}
  }
 }else raid.sun=0;
 if(branch===11&&raid.falseNorth&&clock>6)raid.falseNorth=false;
 if(branch===1&&p.key){
  // The speaker launches Misha on each dash. A low arc keeps the camera under the wall tops.
  const t=min(1,(clock-raid.lastDash)/.86);
  p.lift=.34*4*t*(1-t)
 }
 if(branch===1&&p.key&&keeper.second){
  raid.storm-=dt;
  if(raid.storm<=0){
   raid.storm=2.8;
   const a=Math.atan2(p.y-keeper.y,p.x-keeper.x);
   const round=keeper.round++;
   for(let i=0;i<16;i++){
    const angle=a+i*PI/8;
    objects.push({type:'orb',x:keeper.x,y:keeper.y,vx:cos(angle)*3.2,vy:sin(angle)*3.2,round})
   }
   tone(94,35,.29,.12,'sawtooth')
  }
 }
 if(clock>=2.4&&!raid.spoke){
  raid.spoke=true;say(branch===11?'Ешка • Твоих смертей в походе — '+deaths:trips[branch].line);notice=2.6
 }
 for(const key of ['beam','wave','blink'])if(raid[key]>0)raid[key]-=dt;
 if(!p.hp)finish('lost')
}
function startTrial(){
 const p=player;
 if(branch===7)raid.hunter.type='spent';
 if(branch===9){shiftWalls();raid.doors=[]}
 if(branch===8)for(const o of objects)if(o.stone)o.stone=false;
 if(branch===4){
  const spared=objects.filter(o=>o.type==='cabbage'&&o.hp>0);
  keeper.hp=max(keeper.maxHp*.45,keeper.hp-spared.length*4);
  for(const o of spared)o.type='spent';
  say('Вэл • Ты пощадил '+spared.length+'. Они за тебя.')
 }
 if(branch===3){
  textures['#']=realmWall(8);
  const frames=['apartment-wreck','gothic-brawl'].map(filmFrame);
  for(const k of decor.keys())decor.set(k,frames[k%2]);
  const c=chamber(3);
  p.x=c.x;p.y=c.y+3;p.a=-PI/2;raid.blink=.55;
  say('Вика • Мотор!');raid.cache=null
 }
 if(branch===5)keeper.cool=60/scores.rite[0]*3;
 if(branch===1){
  p.ammo+=96;
  say('Колонка • Устройство подключено. Громкость 100%')
 }
}
