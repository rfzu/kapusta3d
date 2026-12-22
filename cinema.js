'use strict';
// A sixteenth-note sequencer, scheduled against the audio clock.
let musicOn=true,track='',bus,beatIndex=0,beatTime=0;
try{musicOn=localStorage.getItem('kapusta.music')!=='off'}catch{}
const scores={
 summit:[88,[38,43,41,45],[19,0,0,24,0,0,26,0,0,0,27,0,26,0,0,0]],
 ascent:[128,[38,39,43,36],[12,0,0,0,19,0,0,13,0,0,0,0,24,0,0,0]],
 rite:[155,[38,39,36,33],[12,0,19,0,0,13,0,0,24,0,0,22,0,19,0,13]],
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
 const name=!musicOn||document.hidden?'':mode==='movie'?(film.id==='summit'?(film.time<9.5?'summit':'disco'):film.id==='win'&&film.time>=4.6?'disco':'skit'):
 mode==='playing'&&branch?(player.key?'rite':'ascent'):mode==='playing'?(dictator||objects.some(o=>o.boss&&o.hp>0&&hypot(o.x-player.x,o.y-player.y)<6)?'battle':'patrol'):'';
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
 if(name==='summit'){
 if(k===0)for(const d of [0,7,12])musicNote(t,root+d,3.1,.07,'sine');
 if(melody[k])musicNote(t,root+melody[k]+12,1.1,.055,'triangle');
 beatTime+=tick;beatIndex++;continue
 }
 if(name==='ascent'||name==='rite'){
 const offset=branch===11?0:(10-branch)%4;
 if(k===0)for(const d of [0,7,12])musicNote(t,root+d+offset,3,.055,'sine');
 if(melody[k])musicNote(t,root+melody[k]+12+offset,1.3,.047,'triangle');
 if(k%4===0)musicNote(t,58,.28,.16,'sine',33);
 if(k%8===4)musicNote(t,83,.09,.04,'triangle',160);
 if(k%2===0)musicNote(t,root+offset+(k===6||k===14?12:0),tick*2.2,.12);
 if(name==='rite'&&k%4===2)musicNote(t,110,.045,.02,'square',2700);
 beatTime+=tick;beatIndex++;continue
 }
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
 summit:['Эпизод II • На вершине',17.6,[
 [0,'Слеер • голосовое','Ребят, я сегодня дома. Поход отменяется.'],
 [2.7,'Миша Дискотека','Слеер, я уже на вершине!'],
 [5,'ТЕХ • по рации','Миш, мы внизу. Дай какой-нибудь знак.'],
 [7.4,'Миша Дискотека','Сейчас. Только басы убавлю.'],
 [9.5,'Колонка','Громкость максимальная.'],
 [11.8,'Игорь','А кто в итоге организовал поход?'],
 [14.5,'Все хором','Слеер, конечно!']
 ]],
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
 if(id==='win'||id==='summit')document.exitPointerLock?.();
 renderClip(0)
}
function endClip(){
 if(!film)return;
 const ending=film.id;
 film=null;$('cinema').hidden=true;keys.clear();
 if(ending==='summit')finishAscent();
 else if(ending==='win')finish('win');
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
 if(f.id==='summit')return summitScene(t);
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

function playEnding(){
 keys.clear();drag=null;
 for(const id of ['menu','tree','treeEnd','bookBtn','objective','compass','message','boss','touch','audioButtons'])$(id).hidden=true;
 if(window.AudioContext){audio??=new AudioContext();audio.resume()}
 showClip('summit')
}
function finishAscent(){
 mode='ending';keys.clear();
 const secs=floor(totals.seconds),duration=floor(secs/60)+' мин '+String(secs%60).padStart(2,'0')+' с';
 $('endStats').textContent='Залы  11 / 11'+(totals.partial?'':'   •   Врагов убито  '+totals.kills+'   •   Время  '+duration);
 $('treeEnd').style.setProperty('--hike','url('+pictures['sleero-hike'].src+')');
 $('treeEnd').hidden=false;
 $('endMenu').focus({preventScroll:true})
}
function halo(x,y,r,color){
 const g=screen.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color+'00');
 box(screen,g,x-r,y-r,2*r,2*r)
}
function mountainNight(t,camp){
 const g=screen,sky=g.createLinearGradient(0,0,0,210);
 sky.addColorStop(0,'#040a20');sky.addColorStop(.52,'#283469');sky.addColorStop(1,camp?'#f88656':'#a35c80');
 box(g,sky,0,0,480,270);
 for(let i=0;i<142;i++){
 const x=(i*173)%480,y=(i*31+i*i)%149;
 box(g,sin(i*12+t*2)>.65?'#fff5ce':'#aebff080',x,y,i%7?1:2,1)
 }
 halo(373,73,71,'#f8dac9');
 g.fillStyle='#ffe9bc';g.beginPath();g.arc(373,73,23,0,PI*2);g.fill();
 for(let j=0;j<3;j++){
 for(let x=0;x<480;x+=2){
 const n=x+j*173+t*(1+j);
 const y=floor(110+j*27+sin(n*.036)*19+sin(n*.08)*5+sin(n*.21)*2);
 box(g,['#515077','#293663','#121f43'][j],x,y,2,270-y);
 if(j===0&&y<102)box(g,'#dcd9dd',x,y,2,1+floor((102-y)*.34))
 }
 }
 for(let i=0;i<46;i++){
 const x=i*11,H=14+(i*37)%38+(abs(x-240)>180?48:0);
 for(let j=0;j<H;j+=2){
 const a=1+floor(j*.17*(.65+(j%15)/30));
 box(g,'#070f23',x-a,202-H+j,a*2,2)
 }
 }
 box(g,'#090e1e',0,200,480,70)
}
function constellation(t){
 const g=screen;
 const point=i=>[240+(goldPoints[i][0]-50)*1.78,23+(goldPoints[i][1]-13)*2.1];
 const depth=i=>(goldPoints[i][1]-13)/74.6;
 const wave=(t-5.3)/3.45;
 g.lineWidth=1;
 for(const [a,b] of paths){
 const from=depth(a)<=depth(b)?a:b,to=from===a?b:a;
 const [x,y]=point(from),[u,v]=point(to);
 const p=max(0,min(1,(wave-depth(from))/max(.05,depth(to)-depth(from))));
 g.strokeStyle='#cdcbfe55';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
 if(!p)continue;
 g.strokeStyle='#ffdc7f';g.beginPath();g.moveTo(x,y);g.lineTo(x+(u-x)*p,y+(v-y)*p);g.stroke()
 }
 for(const i of readingOrder){
 const [x,y]=point(i),active=wave>=depth(i),r=active?4:2;
 if(active)halo(x,y,20,spheres[i][8]);
 box(g,active?'#fffbcf':'#ada8d9',floor(x-r),floor(y-r),r*2,r*2)
 }
 if(wave>1)halo(240,185,20+(wave-1)*680,'#fff5ae')
}
function campFire(t){
 const g=screen;
 halo(240,191,65+sin(11*t)*4,'#e86d24');
 for(let i=0;i<38;i++){
 const age=(t*1.6+i*.037)%1,spread=sin(i*33.3+age*2)*(1-age);
 const x=floor(240+spread*22+age*4),y=floor(204-age*(28+i%5*7));
 box(g,age>.74?'#ff7635':age>.42?'#ffc039':'#fff299',x,y,age>.74?2:5,5)
 }
 for(let i=0;i<3;i++)box(g,'#522b28',212+i*12,201+i*3,34,4)
}
function summitScene(t){
 const g=screen;
 mountainNight(t,t>=9.5);
 if(t<9.5){
 const x=min(128,28+t*34),walk=t<2.95?abs(sin(t*8))*5:0;
 if(t>=5)constellation(t);
 actor(7,x,210-walk,133,.035*sin(t*5));
 imageAt(propSheet,x+40,168-walk,42,32,0,[0,700,630,480]);
 if(t>=7.4)for(let k=0;k<4;k++){
 const r=(95*(t-7.4)+k*28)%112;
 g.strokeStyle='rgba(255,215,120,'+(1-r/112)+')';g.lineWidth=2;
 g.beginPath();g.arc(x+41,151,r,-1.2,.95);g.stroke()
 }
 }else{
 const u=t-9.5,pulse=abs(sin(u*PI*2.1));
 for(let k=0;k<6;k++){
 const r=(u*83+k*40)%240;
 g.strokeStyle=palette[k%5]+'90';g.lineWidth=1.5;g.beginPath();g.arc(240,198,r,PI,2*PI);g.stroke()
 }
 const cast=[0,5,7,4,6,2];
 cast.forEach((n,i)=>{
 const x=[40,104,174,303,375,443][i],d=sin(u*6.6+i);
 actor(n,x,203-pulse*(i%2?7:4),i===2?128:95+7*(i%3),d*.088)
 });
 imageAt(propSheet,139,213,50,38,0,[0,700,630,480]);
 campFire(u);
 if(u<.36)box(g,'rgba(255,238,183,'+(.82-u*2.25)+')',0,0,480,270);
 if(u>7.5)box(g,'rgba(3,6,20,'+min(1,(u-7.5)*1.67)+')',0,0,480,270)
 }
}
