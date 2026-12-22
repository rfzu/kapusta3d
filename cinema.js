'use strict';
// A sixteenth-note sequencer, scheduled against the audio clock.
let musicOn=true,track='',bus,beatIndex=0,beatTime=0;
try{musicOn=localStorage.getItem('kapusta.music')!=='off'}catch{}
const scores={
 patrol:[116,[38,34,41,36],[12,0,0,19,0,15,0,0,22,0,19,0,0,15,12,0]],
 battle:[144,[33,33,34,31],[12,12,0,19,0,12,0,13,12,0,15,0,19,18,15,0]],
 skit:[102,[43,38,40,41],[19,0,23,0,0,24,0,0,21,0,0,17,0,0,0,0]],
 disco:[126,[41,43,40,45],[19,0,24,0,0,19,22,0,24,0,0,19,0,16,19,0]]
};
function musicNote(time,note,duration,volume,wave='triangle',slide=0){
 const o=audio.createOscillator(),g=audio.createGain();
 o.type=wave;
 o.frequency.setValueAtTime(440*2**((note-69)/12),time);
 if(slide)o.frequency.exponentialRampToValueAtTime(slide,time+duration);
 g.gain.setValueAtTime(0,time);
 g.gain.linearRampToValueAtTime(volume,time+.006);
 g.gain.exponentialRampToValueAtTime(.0001,time+duration);
 o.connect(g).connect(bus);o.start(time);o.stop(time+duration+.01);
}
function soundtrack(){
 if(!audio)return;
 const name=!musicOn||document.hidden?'':mode==='movie'?(film.id==='win'&&film.time>=4.6?'disco':'skit'):
 mode==='playing'?(dictator||objects.some(o=>o.boss&&o.hp>0&&hypot(o.x-player.x,o.y-player.y)<6)?'battle':'patrol'):'';
 const now=audio.currentTime;
 if(name!==track){
 if(bus){bus.gain.setTargetAtTime(0,now,.018);const old=bus;setTimeout(()=>old.disconnect(),250);bus=null}
 track=name;beatIndex=0;beatTime=now+.02;
 if(track){bus=audio.createGain();bus.gain.value=track==='patrol' ? .46 : .7;bus.connect(audio.destination)}
 }
 if(!track)return;
 const [bpm,roots,melody]=scores[name],tick=15/bpm;
 if(beatTime<now)beatTime=now+.01;
 while(beatTime<now+.12){
 const t=beatTime,k=beatIndex%16,bar=floor(beatIndex/16),root=roots[bar%4];
 if(k%4===0)musicNote(t,51,.18,.19,'sine',39);
 if(k%8===4)musicNote(t,83,.09,.04,'triangle',160);
 if(k%4===2)musicNote(t,110,.045,.02,'square',2700);
 if([0,3,6,8,10,14].includes(k))musicNote(t,root+(k===6||k===14?12:0),tick*2.2,.16);
 if(melody[k]&&(name!=='patrol'||bar%4!==3))
 musicNote(t,root+melody[k]+(bar%8===7?12:0),tick*2,.038,name==='battle'?'sawtooth':'square');
 if(name==='disco'&&k%4===2)for(const interval of [12,bar%4<2?16:15,19])musicNote(t,root+interval,.15,.062);
 beatTime+=tick;beatIndex++
 }
}
function musicButton(){
 $('music').textContent='♫ Музыка '+(musicOn?'вкл':'выкл');
 $('music').setAttribute('aria-pressed',String(musicOn));
}
function toggleMusic(){
 musicOn=!musicOn;
 try{localStorage.setItem('kapusta.music',musicOn?'on':'off')}catch{}
 musicButton();soundtrack();$('music').blur()
}
$('music').onclick=toggleMusic;
musicButton();

const clips={
 2:['Трезвый кинозал',6,[[0,'СВД','Перед сеансом выключите звук.'],[2.7,'Миша','Кожин уже выключил. Я за этим и пришёл.']]],
 7:['Сбор у электрички',6.5,[[0,'Слеер • сообщение','Я уже на месте. Ищите меня у входа.'],[3.1,'Миша','Ботинки нашёл. Ты в какой электричке?']]],
 9:['Фейсконтроль',7.4,[[0,'Андрей','На дискотеку только по списку.'],[2.5,'Миша','Я в графе.'],[4.2,'Андрей','Вижу. У тебя с Колосом две пятёрки. Проходи.']]],
 10:['Секретный лифт',5.8,[[0,'Лифт','Этаж десять. Зеркальная дискотека.'],[2.8,'Миша','У вас же девять этажей!'],[4.5,'Лифт','Тс-с-с.']]],
 win:['Финал • Крепость Кожина',10,[[0,'Кожин','Ты хоть знаешь, как её включить?!'],[2.6,'Миша','Да. Вот этой кнопкой.'],[4.6,'Колонка','Устройство подключено. Громкость 100%.'],[7.35,'Миша Дискотека','А теперь — медляк!']]]
};
let film=null;
const screen=$('film').getContext('2d');
screen.imageSmoothingEnabled=false;
const palette=['#ff598c','#ffdb51','#8aff70','#5beaff','#ba92ff'];
function showClip(id){
 if(!clips[id])return;
 mode='movie';keys.clear();drag=null;
 film={id,time:0,line:-1};
 $('cinema').hidden=false;
 $('chapter').textContent=clips[id][0];
 $('skip').textContent=matchMedia('(pointer:coarse)').matches?'Пропустить ▶':'Enter • Пропустить ▶';
 if(id==='win')document.exitPointerLock?.();
 renderClip(0)
}
function endClip(){
 if(!film)return;
 const ending=film.id==='win';
 film=null;$('cinema').hidden=true;keys.clear();
 if(ending)finish('win');
 else{mode='playing';if(!document.hasFocus())finish('paused')}
}
$('skip').onclick=endClip;
function imageAt(img,x,y,width,height,angle=0,source=[0,0,img.width,img.height]){
 screen.save();screen.translate(Math.round(x),Math.round(y));screen.rotate(angle);
 screen.drawImage(img,...source,-width/2,-height,width,height);screen.restore()
}
function actor(n,x,y,height,angle=0){
 if(n===2)return imageAt(pictures.svd,x,y,height*.73,height,angle);
 if(n===1)return imageAt(aliceFrame(floor(clock*12)%8),x,y,height*.75,height,angle);
 imageAt(heroSheet,x,y,height*.75,height,angle,[384*(n%4),512*floor(n/4),384,512])
}
function stageLights(t,party){
 const g=screen;
 const grad=g.createLinearGradient(0,0,0,270);
 grad.addColorStop(0,'#090822');grad.addColorStop(.71,party?'#7b206b':'#303372');grad.addColorStop(1,'#0b0921');
 g.fillStyle=grad;g.fillRect(0,0,480,270);
 for(let j=0;j<5;j++)for(let i=-1;i<14;i++){
 const x=i*40+(j%2)*20;
 box(g,'#0b102c66',x,34+j*32,39,31);
 box(g,'#b3baff1c',x,34+j*32,39,1)
 }
 for(let j=0;j<5;j++){
 const y=194+j*j*4;
 for(let i=-8;i<8;i++){
 const a=33+j*7,b=a+7;
 g.fillStyle=party?palette[(i+10+j+floor(t*4.2))%5]+'88':(i+j)%2?'#161939':'#272955';
 g.beginPath();g.moveTo(240+i*a,y);g.lineTo(239+(i+1)*a,y);g.lineTo(239+(i+1)*b,y+3+8*j);g.lineTo(240+i*b,y+3+8*j);g.fill()
 }
 }
 for(let i=0;i<4;i++){
 const x=42+i*132,u=x+sin(t*1.7+i*2)*91;
 g.fillStyle=palette[i]+'28';g.beginPath();g.moveTo(x,0);g.lineTo(u-53,212);g.lineTo(u+53,212);g.closePath();g.fill();
 g.fillStyle=palette[i]+'49';g.beginPath();g.ellipse(u,212,53,7,0,0,PI*2);g.fill()
 }
}
function finale(t){
 const g=screen,drop=max(0,t-4.6),pulse=abs(sin(drop*PI*2.1));
 if(t<4.6){
 const fall=max(0,t-3.95);
 imageAt(kozhinArt,336+sin(t*31)*fall*9,217+fall*200,157,179,-fall*1.6);
 actor(7,105+min(1,t/3)*36,219,146,.04*sin(t*4));
 }else{
 for(let i=0;i<65;i++){
 const x=(i*173+sin(drop*3+i)*20+480)%480,y=(i*47+drop*(43+i%7*7))%245;
 box(g,palette[i%5],x,y,3,5)
 }
 for(let i=0;i<14;i++){
 const age=drop-i*.025;
 if(age<0||age>1.8)continue;
 imageAt(guard,337+(i-7)*age*36,165-(140+i%4*36)*age+203*age*age,26,23,age*(i-7),[14,0,146,122])
 }
 actor(0,65,215,102+6*pulse,.12*sin(drop*6));
 actor(5,418,215,110+5*pulse,-.12*sin(drop*6));
 actor(7,229+sin(drop*3)*28,223-pulse*12,181,.1*sin(drop*6));
 }
 const x=229+sin(drop*3)*28+39;
 if(!drop)imageAt(propSheet,224,222,84,64,0,[0,700,630,480]);
 if(drop)for(let i=0;i<3;i++){
 const r=15+((drop*110+i*34)%102);
 g.strokeStyle='rgba(121,253,255,'+max(0,1-r/115)+')';g.lineWidth=2;
 g.beginPath();g.arc(x,78-pulse*12,r,-1.2,1.2);g.stroke()
 }
}
function renderClip(dt){
 const f=film;f.time+=dt;
 const t=f.time,[,length,lines]=clips[f.id];
 if(t>=length)return endClip();
 const line=lines.findLastIndex(([at])=>at<=t);
 if(f.line!==line){
 f.line=line;
 $('speaker').textContent=lines[line][1];$('caption').textContent=lines[line][2];
 if(f.id==='win'&&line===2)tone(1000,64,.55,.18,'sawtooth');else tone(490,730,.1,.05)
 }
 $('elapsed').style.width=100*t/length+'%';
 stageLights(t,f.id===10||f.id==='win'&&t>=4.6);
 const nod=sin(t*9)*.035;
 if(f.id==='win')return finale(t);
 if(f.id===2){
 box(screen,'#0e0e1e',86,24,308,148);
 screen.drawImage(pictures['sober-movie-night-afterparty'],91,29,298,138);
 box(screen,'#00000066',91,29,298,138);
 actor(2,107,222,152,line?0:nod);
 actor(7,370,222,147,line?nod:0);
 if(line)imageAt(propSheet,244,211,91,70,0,[0,700,630,480])
 }else if(f.id===7){
 imageAt(propSheet,310,219,147,157,0,[630,0,620,655]);
 actor(7,min(142,t*95-32),219-abs(sin(min(t,2)*9))*5,155,line ? .15 : nod)
 }else if(f.id===9){
 actor(6,345,218,180,line===1?0:nod);
 actor(7,115+max(0,t-5.8)*185,219,145,line===1?nod:0);
 box(screen,'#ffb938',173,151,108,5);
 if(t>5.5)box(screen,'#91ff66',173,151,108,5)
 }else{
 for(const x of [70,240,410]){
 const m=1+sin(t*3+x)*.13;
 box(screen,'#ffc844',x-63,30,126,186);
 box(screen,'#1c2158',x-59,34,118,178);
 actor(7,x,211,144*m,nod)
 }
 }
}
