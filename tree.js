'use strict';
// rfzu/Chat_tree @ c8e572a, tarot-model.mjs and docs/sephirot/README.md.
// Position, title, keeper, arcanum, map coordinates, sprite, attack and colour.
const spheres=[null,
 ['Кетер','Венец','Слеер','t12',50,7,0,'Корона • кольца и призыв стражей','#ffe9a7'],
 ['Хохма','Мудрость','Даня','t01',80,19,1,'Вспышка • двойной залп','#9fd7ff'],
 ['Бина','Понимание','Вика Китай Город','t11',20,19,2,'Проектор • веер огня','#ffa455'],
 ['Хесед','Милость','Вэл','t19',80,39,3,'Милость • лечение от стражей','#5489ff'],
 ['Гвура','Мера','СВД','t05',20,39,'svd','Суд • пулемётная очередь','#ff5148'],
 ['Тиферет','Гармония','Лина','t14',50,50,5,'Солнце • расходящиеся лучи','#ffce46'],
 ['Нецах','Стойкость','Воеслав','t13',80,62,'h0','Стойкость • стремительный таран','#69de85'],
 ['Ход','Признание','Андрей Киселев','t04',20,62,'h6','Король готов • призыв свиты','#f6943a'],
 ['Йесод','Основание','ТЕХ','t07',50,75,'h4','Броня • тяжёлые залпы','#c58aff'],
 ['Малхут','Царство','Игорь Шаповалов','t21',50,92,'h5','Основатель • удар по площади','#c79e5b'],
 ['Даат','Скрытое знание','Ешка Мутаборова','t02',50,29,4,'Тень • телепортация','#a6f1ff']
];
const paths=[[1,2],[1,3],[1,6],[2,3],[2,6],[2,4],[3,6],[3,5],[4,5],[4,6],[4,7],[5,6],[5,8],[6,7],[6,9],[6,8],[7,8],[7,9],[7,10],[8,9],[8,10],[9,10]];
const atlas=new Image(),shrine=new Image(),cabbage=new Image();
let branch=0,keeper=null,cleared=new Set();
let chosen=0,secretKnown=false,deaths=0;
let totals={kills:0,seconds:0,partial:false};
try{
 const saved=JSON.parse(localStorage.getItem('kapusta.ascent'));
 const old=saved?.done||JSON.parse(localStorage.getItem('kapusta.tree')||'[]');
 if(Array.isArray(old))cleared=new Set(readingOrder.filter(id=>old.includes(id)));
 if(!saved&&cleared.size<readingOrder.length)cleared.delete(1);
 secretKnown=!!saved?.secretKnown||cleared.has(11);
 deaths=Number.isSafeInteger(saved?.deaths)?saved.deaths:0;
 if(saved&&Number.isFinite(saved.seconds)&&Number.isFinite(saved.kills)){
 totals={seconds:saved.seconds,kills:saved.kills,partial:!!saved.partial}
 }else totals.partial=!!cleared.size
}catch{}
function saveTree(){
 try{localStorage.setItem('kapusta.ascent',JSON.stringify({...totals,secretKnown,deaths,done:[...cleared]}))}catch{}
}
function ascentComplete(){return cleared.has(1)}
// A route can skip the parallel arms. The crown needs the central sun and an upper arm.
function openSpheres(){
 if(ascentComplete())return [];
 const done=id=>cleared.has(id);
 if(!done(10))return [10];
 return readingOrder.filter(id=>{
  if(done(id))return false;
  if(id===11)return secretKnown;
  if(id===1)return done(6)&&(done(2)||done(3));
  return paths.some(([a,b])=>a===id&&done(b))
 })
}
function nextSphere(){
 const open=openSpheres();
 return open.includes(chosen)?chosen:open[0]||1
}
function sprite(id){
 const n=spheres[id][6];
 if(n==='svd')return [pictures.svd,0,0,pictures.svd.width,pictures.svd.height];
 if(typeof n==='string'){
 const i=+n[1];return [heroSheet,i%4*384,floor(i/4)*512,384,512]
 }
 return [shrine,n%3*512,floor(n/3)*512,512,512]
}
function leaveTree(){
 city=null;resetEpisodeButtons();
 mobileMenu(false);
 $('treeEnd').hidden=$('tree').hidden=true;$('audioButtons').hidden=false;
 mode='intro';branch=0;keeper=null;dictator=null;$('retryTree').hidden=true;
 document.querySelector('main').classList.remove('ritual');
 $('menu').hidden=false;$('menu').className='titleScreen';
 $('episode').textContent='Капустайн 3Д';
 $('story').textContent='Выбери приключение Миши. В «Гринче» сорви вечеринку, на которую Игорь тебя не позвал.';
 start.textContent='▶ Эпизод 1';$('treeButton').textContent='Эпизод 2 • Поход Слеера'
}
function beginAscent(){
 if(ascentComplete()){
 cleared.clear();chosen=deaths=0;secretKnown=false;
 totals={kills:0,seconds:0,partial:false};saveTree()
 }
 if(!cleared.size){
  $('tree').hidden=$('treeEnd').hidden=$('menu').hidden=true;
  showClip('departure')
 }else startSphere()
}
function startSphere(){
 branch=nextSphere();mode='playing';
 $('retryTree').hidden=$('treeEnd').hidden=$('tree').hidden=true;$('audioButtons').hidden=false;
 reset();resume()
}
function cabbageGuard(x,y,kind='guard'){
 const hp=kind==='runner'?2:3;
 return {type:'cabbage',kind,seed:x*2.7+y*.8,width:branch?1.04:undefined,x,y,hp,maxHp:hp,cool:.65,flash:0,damage:kind==='runner'?8:10,speed:kind==='runner'?3.2:1.9}
}
function shootGuard(o,dx,dy,d,dt){
 if(o.kind!=='gunner'||d<1.1)return false;
 if(d>4.8)move(o,dx/d*dt*1.1,dy/d*dt*1.1);
 if(o.cool<=0){
 const a=Math.atan2(dy,dx);
 objects.push({type:'bullet',x:o.x,y:o.y,vx:cos(a)*5.1,vy:sin(a)*5.1});
 o.cool=1.6;o.flare=clock+.11;tone(275,65,.14,.08)
 }
 return true
}
function damageKeeper(damage){
 const o=keeper;
 o.hp-=damage;
 if(o.hp<=0){knockOut(o);return}
 if(o.hp<=o.maxHp*.5&&!o.second){
 o.second=true;o.cool=min(.42,o.cool);
 if(branch===1){
  raid.storm=1.6;
  say('Слеер • Идите без меня!  Рывок сбивает кольца');notice=2.8
 }
 tone(230,52,.35,.13,'sawtooth');
 for(const side of [-1,1]){
 const x=o.x+side*1.4;
 if(clear(x,o.y))objects.push(cabbageGuard(x,o.y,branch===8?'gunner':'runner'))
 }
 }
}
function keeperTurn(o,dt,dx,dy,d){
 if(d>14||!visible(o)){o.cool=max(o.cool,.9);return}
 const angle=Math.atan2(dy,dx);
 if(o.cool>.42&&d>.01){
 const speed=d>3?1.6:d<1.5?-1:0,drift=o.second?sin(clock*3)*1.5:0;
 move(o,dt*(dx*speed-dy*drift)/d,dt*(dy*speed+dx*drift)/d)
 }
 if(o.cool>0)return;
 const round=o.round++;
 o.cool=branch===5?(o.second?2:3)*60/scores.rite[0]:(branch===1?1.25:branch===8?2.16:1.68)*(o.second ? .75 : 1);
 if([1,8].includes(branch)&&round%2===0&&objects.filter(e=>e.type==='cabbage').length<12){
 for(const off of branch===8?[round%4?1:-1]:[-1,1])if(clear(o.x+off,o.y))objects.push(cabbageGuard(o.x+off,o.y))
 }
 if(branch===4&&objects.some(e=>e.type==='cabbage'&&e.hp>0&&hypot(e.x-o.x,e.y-o.y)<7))o.hp=min(o.maxHp,o.hp+3);
 if(branch===11){
 textures['#']=raid.fragments[round%raid.fragments.length];raid.blink=.14;
 const center=chamber(11);o.x=center.x+(round%2?2:-2);o.y=center.y+(round%2?1:-1)
 }
 if(branch===7){
 for(let i=0;i<24;i++)move(o,.12*cos(angle),.12*sin(angle));
 if(!dash&&hypot(o.x-player.x,o.y-player.y)<1.1){player.hp=max(0,player.hp-18);hurt=.28}
 }
 if(branch===10){o.pulse=.85;o.aimX=player.x;o.aimY=player.y;tone(250,980,.6);return}
 const count=[0,12,2,5,3,3,10,1,3,3,1,4][branch];
 for(let i=0;i<count;i++){
 const a=angle+(count>=10?i*2*PI/count:(i-(count-1)/2)*(branch===5 ? .09 : .21));
 const speed=branch===9?3.5:branch===5?7:4.6;
 objects.push({type:'orb',x:o.x,y:o.y,vx:cos(a)*speed,vy:sin(a)*speed,round})
 }
 tone(300,75,.18)
}
function drawTreeActor(o){
 if(o.type==='orb'){
 ctx.translate(0,-48);ctx.rotate(clock);rays(ctx,0,0,13,12,clock,spheres[branch][8]);
 ctx.fillStyle=spheres[branch][8];ctx.beginPath();ctx.arc(0,0,7,0,2*PI);ctx.fill();box(ctx,'white',-3,-3,6,6);return
 }
 if(o.flash>0)ctx.filter='brightness(3)';
 if(o.type==='cabbage'){
 growingGuard(o);
 if(o.kind==='gunner'){
 box(ctx,'#121522',-17,-49,36,7);box(ctx,'#818698',-14,-49,32,2);box(ctx,'#151931',-2,-44,7,9);
 if(o.flare>clock){box(ctx,'#ffa814',12,-53,12,13);box(ctx,'#fff78a',15,-50,7,7)}
 }else if(o.kind==='runner')box(ctx,'#bc2223',-14,-60,28,4)
 }
 else{
 if(branch===1)ctx.scale(1.72,1.72);
 const [img,x,y,W,H]=sprite(branch),width=94*W/H;
 if(o.second&&o.flash<=0)ctx.filter='saturate(1.7) brightness(1.25)';
 ctx.lineWidth=.85;rays(ctx,0,-53,43,32,clock*.15,spheres[branch][8]);
 ctx.beginPath();ctx.arc(0,-53,38,0,2*PI);ctx.stroke();
 ctx.drawImage(img,x,y,W,H,-width/2,-95+sin(clock*3)*2,width,95);
 ctx.filter='none';box(ctx,o.second?'#ff6436':spheres[branch][8],-24,-3,48,3)
 }
}

// Paint a preview directly from the same wall and actors as the arena.
function drawLineup(id){
 const g=$('lineup').getContext('2d'),wallArt=realmWall(id);
 const tint=spheres[id][8];
 g.imageSmoothingEnabled=false;
 const sky=g.createLinearGradient(0,0,0,154);
 sky.addColorStop(0,'#03081b');sky.addColorStop(.55,tint);sky.addColorStop(.56,'#13162c');sky.addColorStop(1,'#403444');
 box(g,sky,0,0,384,154);
 for(let i=0;i<384;i++){
 const u=Math.abs(i-192),size=Math.max(57,Math.ceil(u*.89));
 const tx=size===57?(i*2)%128:Math.floor(15360/u)%128;
 g.drawImage(wallArt,tx,0,1,128,i,85-size/2,1,size);
 box(g,'rgba(3,4,22,'+Math.max(.16,.76-u*.003)+')',i,0,1,154)
 }
 const aura=g.createRadialGradient(192,75,5,192,75,92);
 aura.addColorStop(0,tint+'c4');aura.addColorStop(1,tint+'00');
 box(g,aura,95,0,194,154);
 g.lineWidth=1;rays(g,192,73,71,32,0,tint);
 g.beginPath();g.arc(192,73,56,0,2*PI);g.stroke();
 function shadow(x,y,r){g.beginPath();g.ellipse(x,y,r,r*.18,0,0,PI*2);g.fillStyle='#030416b0';g.fill()}
 for(const dir of [-1,1])for(const offset of [110,72]){
 const x=192+dir*offset,H=offset===110?88:63;
 shadow(x,123,H*.26);
 if(id===10&&offset===72){
  g.save();g.translate(x,123);g.scale(.86,.86);walkingInspector(g,dir*.14);g.restore()
 }else{
  g.drawImage(cabbage,x-H*.216,123-H,H*.432,H);
  if(id===10)railwayCap(g,x,123-H+6,17)
 }
 }
 const [img,x,y,W,H]=sprite(id),width=140*W/H;
 shadow(192,143,50);g.drawImage(img,x,y,W,H,192-width/2,4,width,140)
}
