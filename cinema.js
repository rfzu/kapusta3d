'use strict';
// A sixteenth-note sequencer, scheduled against the audio clock.
let musicOn=true,track='',bus,beatIndex=0,beatTime=0;
try{musicOn=localStorage.getItem('kapusta.music')!=='off'}catch{}
const scores={
 home:[96,[45,41,43,40],[12,0,0,19,0,0,16,0,12,0,0,15,0,0,14,0]],
 night:[122,[36,32,39,34],[19,0,0,24,0,22,19,0,15,0,19,0,0,14,15,0]],
 park:[104,[40,36,38,33],[19,0,0,0,24,0,23,0,19,0,0,16,0,0,12,0]],
 kb:[136,[40,45,47,40],[12,0,16,0,19,0,16,0,21,0,19,0,16,0,14,0]],
 gym:[144,[36,36,39,41],[12,0,12,19,0,19,22,0,24,0,22,19,0,15,19,0]],
 metal:[176,[28,28,29,27],[12,13,12,18,12,13,19,18,12,13,12,18,19,18,15,13]],
 club:[132,[33,36,38,31],[12,0,19,15,0,22,0,19,12,0,24,0,22,0,19,15]],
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
// A media element also works from file:// without fetching or decoding a local file.
const assaultSong=new Audio();
assaultSong.preload='none';
assaultSong.loop=true;
let assaultSongFailed=false;
function syncAssaultSong(enabled){
 const loading=pendingEpisode?.number===1;
 const inFortress=!city&&!branch&&(mode==='playing'||mode==='movie'&&!['departure','summit','win'].includes(film?.id));
 if(!enabled||assaultSongFailed||(!loading&&!inFortress)){
  if(!assaultSong.paused)assaultSong.pause();
  return false
 }
 if(!assaultSong.src)assaultSong.src='art/dos-assault-protocol.mp3';
 const volume=mode==='movie'?.16:.36;
 if(assaultSong.volume!==volume)assaultSong.volume=volume;
 if(assaultSong.paused)assaultSong.play().catch(error=>{
  if(error.name!=='AbortError')assaultSongFailed=true
 });
 return true
}
// Zarakh Beluma. A single playhead survives the switch from platform to boss.
const hikeSong=new Audio();
hikeSong.preload='none';
hikeSong.loop=true;
let hikeSongFailed=false;
function syncHikeSong(enabled){
 const movie=mode==='movie'&&(film.id==='departure'||film.id==='summit');
 const playing=mode==='playing'&&branch&&!city;
 if(!enabled||hikeSongFailed||(!playing&&!movie)){
  if(!hikeSong.paused)hikeSong.pause();
  return false
 }
 if(!hikeSong.src)hikeSong.src='art/zarakh-beluma.mp3';
 const volume=movie?(film.id==='summit'&&film.time>=5&&film.time<16.4?.06:.22):.42;
 if(hikeSong.volume!==volume)hikeSong.volume=volume;
 if(hikeSong.paused)hikeSong.play().catch(error=>{
  if(error.name!=='AbortError')hikeSongFailed=true
 });
 return true
}
// Bass energy of the supplied MP3 at 25 Hz. No Web Audio readback from file://.
const hikeBass=
 '000000000002233231012111121101101000000101000111100001000000000000ff9bd8c665263378664733131334033426' +
 '67350233524322300224510100011021122032211201010220000042111000113231ffcfeafcfffffffbefdfa87655442121' +
 '1122322221101111656555532121128566764242223454333312222223333222111111223323221111108655455553334310' +
 '10000000000898654845755233656574583556a7989966777854221100000000054105345666424333021140010314330000' +
 '0122352111000000000545515331357472475635266155575614914314159324343756835456012111123211112212231222' +
 '2134330011011123422212133310121111002001022133112102213dbc846565100175755232323323132341344623445444' +
 '454487565556711123241570013604245011220131212323210120000100022fffffdfcfffcafffedbee6875731245422123' +
 'a73534433ff6776d8aeffa7878789ffc6968658ffe3897648ffc3679758bfb5785c8a9ff77a5888aff9f969978ff5566b78c' +
 'ff97668968ef53973876df65676755af73899a789f844858669fccf97bcdaffbf8466ebff74866759ff84754577ffa377775' +
 '5ef826878577f913757569fe43766879ff65855a79ff7f95789aff63556459df73665456cfb57864459fb25734367fc35855' +
 '679fc95865658ffa3767757df5fd66789afa99988cd74459686cb5e69c8c5b8756877ebcb7b8a9bd8bb774997cbaac8889a8' +
 '8a8686abf868beca9da6d8ce74ada9f99f9e7afbf8afd36bacfa9faacac9db7ed637d99f7e8de6f98f8fb9497a9abbc7cfb9' +
 'cbc89abfd79adbbe7cf7cce9be5cf4d9dbcd5ef8badeba6ef7a9bdcc6fdb46bcccebd9878a9779fd456a8ca7de778adef8fe' +
 '46aacdf7df7adbccf5bf563c68e7df6b8abbfacf8468e9ce7eb86ea5c98ed467b9bc6cf5798aad5dd4c8bcab5dc598acbd5b' +
 'f9baadbe8df968bddfdbda799ebcd5faa69adde6bc6799b6946847a9a9f6cd4abbfdf67a277bc9d3696859daf8577e78aa97';
function cabbagePulse(){
 if(hikeSong.paused||hikeSongFailed)return .35*(1+sin(clock*PI*148/30));
 const pos=hikeSong.currentTime*25,i=floor(pos)%hikeBass.length;
 const a=parseInt(hikeBass[i],16),b=parseInt(hikeBass[(i+1)%hikeBass.length],16);
 return (a+(b-a)*(pos-floor(pos)))/15
}
// New Year's Eve Shooter. Keep one player across rooms, fights and cutscenes.
const winterSong=new Audio(),winterBpm=150,midnight=12,midnightCue=38.50;
// The clock stays on screen briefly after midnight, before the dancers appear.
const danceDelay=.75,danceDuration=14.5;
winterSong.preload='none';
winterSong.loop=true;
let winterSongFailed=false;
function syncWinterSong(enabled){
 if(pendingEpisode?.number===4&&enabled&&!winterSongFailed)return true;
 if(!enabled||winterSongFailed||!city?.grinch||(mode!=='playing'&&mode!=='movie')){
  if(!winterSong.paused)winterSong.pause();
  return false
 }
 let volume=mode==='movie'?.16:.36;
 if(film?.id==='newYear'){
  const t=film.time-midnight;
  // Seek at the cut, or after a pause or dropped frames. Never seek on each beat.
  const cue=midnightCue+t;
  if(!winterSong.seeking&&abs(winterSong.currentTime-cue)>.18)winterSong.currentTime=cue;
  volume=t>=0?.55:t>=-3?.045:.2
 }
 if(winterSong.volume!==volume)winterSong.volume=volume;
 if(winterSong.paused)winterSong.play().catch(error=>{
  // A pause during loading is normal. If MP3 playback is unavailable, use the synth.
  if(error.name!=='AbortError')winterSongFailed=true
 });
 return true
}
document.addEventListener('visibilitychange',soundtrack);
function soundtrack(){
 const enabled=musicOn&&!document.hidden;
 const assault=syncAssaultSong(enabled);
 const hike=syncHikeSong(enabled);
 const recorded=syncWinterSong(enabled)||assault||hike;
 if(!audio)return;
 const name=!enabled||recorded?'':mode==='movie'?(
  film.id==='departure'?'ascent':film.id==='summit'?(film.time<5?'summit':film.time<16.4?'':'disco'):
  film.id==='newYear'?(film.time<midnight-3?'home':film.time<midnight?'':'disco'):
  film.id==='archiveInvite'?(film.time<6.2?'home':'disco'):
  film.id==='relax'?(film.time<2.6?'skit':'disco'):
  film.id==='svdWin'?'metal':film.id==='kbWin'?'kb':film.id==='gymWin'?'gym':
  film.id==='win'&&film.time>=4.6?'disco':'skit'):
 mode==='playing'&&city?cityTrack():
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
 if(name==='home'||name==='park'){
  if(k===0)for(const d of [0,7,name==='park'?15:16])musicNote(t,root+d,2.4,.048,'sine');
  if(k%8===0)musicNote(t,root-12,tick*4,.09,'triangle');
  if(melody[k])musicNote(t,root+melody[k]+12,tick*3.4,.042,name==='park'?'sine':'triangle');
  if(name==='home'&&k%4===0)musicNote(t,49,.12,.09,'sine',36);
  beatTime+=tick;beatIndex++;continue
 }
 if(name==='kb'){
  // Cheeky supermarket oompah / chanson synth groove!
  if(k%4===0)musicNote(t,root+(k%8?7:0),tick*2,.16,'triangle');
  if(k%4===2)for(const d of [12,16,19])musicNote(t,root+d,tick*1.5,.045,'sawtooth');
  if(k%4===0)musicNote(t,52,.13,.15,'sine',38);
  if(k%4===2)musicNote(t,108,.04,.022,'square',2400);
  if(melody[k])musicNote(t,root+melody[k]+12,tick*1.7,.044,'triangle');
  beatTime+=tick;beatIndex++;continue
 }
 if(name==='gym'){
  // Pumping 80s training-montage brass & driving bass!
  if(k%4===0)musicNote(t,53,.19,.2,'sine',37);
  if(k%8===4)musicNote(t,84,.1,.05,'triangle',155);
  if(k%2===0)musicNote(t,root+(k%4===2?12:0),tick*1.8,.15,'sawtooth');
  if(k===0||k===6||k===12)for(const d of [12,19,24])musicNote(t,root+d,tick*3,.042,'sawtooth');
  if(melody[k])musicNote(t,root+melody[k]+12,tick*1.9,.042,'square');
  beatTime+=tick;beatIndex++;continue
 }
 if(name==='metal'){
  // 176 BPM Black Metal double-kick blast & sawtooth tritone tremolo!
  if(k%2===0)musicNote(t,48,.09,.17,'sine',32);
  if(k%4===2)musicNote(t,92,.06,.042,'square',190);
  musicNote(t,root+(melody[k]?melody[k]:0),tick*1.2,.065,'sawtooth');
  if(k%4===0)musicNote(t,root+6,tick*1.5,.045,'sawtooth');
  beatTime+=tick;beatIndex++;continue
 }
 if(name==='club'){
  // Dark pulsing rave / eurodance four-on-the-floor!
  if(k%4===0)musicNote(t,50,.18,.21,'sine',35);
  if(k%4===2)musicNote(t,114,.05,.028,'square',3200);
  if(k%8===4)musicNote(t,86,.08,.045,'triangle',170);
  if(k%2===1)musicNote(t,root+(k%4===3?12:0),tick*1.7,.15,'sawtooth');
  if(melody[k])musicNote(t,root+melody[k]+12,tick*1.8,.045,'square');
  beatTime+=tick;beatIndex++;continue
 }
 if(k%4===0)musicNote(t,51,.18,.19,'sine',39);
 if(k%8===4)musicNote(t,83,.09,.04,'triangle',160);
 if(k%4===2)musicNote(t,110,.045,.02,'square',2700);
 if([0,3,6,8,10,14].includes(k))musicNote(t,root+(k===6||k===14?12:0),tick*2.2,.16);
 if(melody[k]&&(name!=='patrol'||bar%4!==3))
 musicNote(t,root+melody[k]+(bar%8===7?12:0),tick*2,.038,name==='battle'||name==='metal'?'sawtooth':'square');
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
 igorSolo:[loftName+' • Список гостей',7.9,[
 [0,'Игорь','Миш, я же просил без громкой музыки!'],
 [2.4,'Миша Дискотека','Когда ты просил?! Ты меня даже не позвал!'],
 [5.2,'Игорь','Ты сообщения хоть иногда читаешь?']
 ]],
 kozhinDuo:[loftName+' • Капустный диктатор',9,[
 [0,'Кожин','Я не позволю звать Воеслава на этот праздник!'],
 [3,'Миша Дискотека','Поздно. Он уже здесь.'],
 [5,'Воеслав','Кожин, есть минутка?'],
 [7,'Кожин','Только не про капусту!']
 ]],
 archiveInvite:['Финал • Одно непрочитанное',11.4,[
 [0,'Игорь','Я тебя ещё пятнадцатого позвал. Проверь архив.'],
 [3,'Игорь • 15 декабря','Миш, жду тебя 31-го. Колонку бери!'],
 [6.2,'Миша Дискотека','С Новым годом, Игорь! А у тебя клей есть?'],
 [9,'Игорь','Миш, ёлку уже не склеишь.']
 ]],
 newYear:['Финал • Все свои',midnight+danceDelay+danceDuration,[
 [0,'Миша Дискотека','Простите, ребят. Я думал, меня не позвали.'],
 [2.8,'Игорь','Миш, я тебя с пятнадцатого жду! Мир?'],
 [5.5,'Все хором','Мир!'],
 [6.8,'Воеслав','Все на площадь! Капуста, вы тоже!'],
 [midnight-3,'Все хором','Три!'],
 [midnight-2,'Все хором','Два!'],
 [midnight-1,'Все хором','Один!'],
 [midnight,'Все хором','С Новым годом!']
 ]],
 blackout:['Концовка • Опьянение',8,[
 [0,'Миша Дискотека','Третья. А капуста где?'],
 [2.4,'Телефон • 147 пропущенных','Игорь отправил вам видео «Миша и куранты».'],
 [5.1,'Миша Дискотека','Я же Новый год отменял. Почему третье января?!']
 ]],
 departure:['Платформа • 06:40',17.2,[
 [0,'Миша Дискотека','Слеер, ты где? Все у электрички!'],
 [2.7,'Слеер • голосовое','Я уже наверху.'],
 [4.6,'Миша','Наверху чего?'],
 [6.1,'Слеер','Древа. Сейчас скину точку.'],
 [8.6,'Контролёр','Пассажирам ниже 120 сантиметров проезд бесплатный.'],
 [11.7,'Миша','А если я выше?'],
 [13.6,'Контролёр','Сейчас исправим. Втяните кочан.']
 ]],
 summit:['Эпизод II • На вершине',24,[
 [0,'Миша Дискотека','Слеер! Наконец-то!'],
 [2.5,'Компьютер','Пользователь Слеер сейчас дома.'],
 [5,'Слеер','О, Миш, здорово. Чаю?'],
 [7.2,'Миша Дискотека','Я ПРОШЁЛ СКВОЗЬ ВСЁ ДРЕВО!'],
 [9.6,'Слеер','А зачем?'],
 [11.2,'Миша Дискотека','ТЫ ЖЕ ПОХОД ОРГАНИЗОВАЛ!'],
 [13.5,'Слеер','Ну да. Я сам не пошёл.'],
 [16.4,'Контролёр','Конечная. Кастрюля Слеера.'],
 [18.8,'Миша','Так мы всё это время были в супе?!'],
 [21.3,'Общий чат • 20 км спустя','Игорь добавил фотографию. Организатор — Слеер.']
 ]],
 2:['Трезвый кинозал',6,[[0,'СВД','Перед сеансом выключите звук.'],[2.7,'Миша','Кожин уже выключил. Я за этим и пришёл.']]],
 7:['Сбор у электрички',6.5,[[0,'Слеер • сообщение','Я уже на месте. Ищите меня у входа.'],[3.1,'Миша','Ботинки нашёл. Ты в какой электричке?']]],
 9:['Фейсконтроль',7.4,[[0,'Андрей','На дискотеку только по списку.'],[2.5,'Миша','Я в графе.'],[4.2,'Андрей','Вижу. У тебя с Колосом две пятёрки. Проходи.']]],
 10:['Секретный лифт',5.8,[[0,'Лифт','Этаж десять. Зеркальная дискотека.'],[2.8,'Миша','У вас же девять этажей!'],[4.5,'Лифт','Тс-с-с.']]],
 win:['Финал • Крепость Кожина',10,[[0,'Кожин','Ты хоть знаешь, как её включить?!'],[2.6,'Миша','Да. Вот этой кнопкой.'],[4.6,'Колонка','Устройство подключено. Громкость 100%.'],[7.35,'Миша Дискотека','А теперь — медляк!']]],
 svdWin:['Козлобар • Победа над СВД',7.6,[
 [0,'СВД','Уважаю, Миша! Ты прошёл проверку Козлобаром!'],
 [2.7,'Миша Дискотека','Музыка у вас жёсткая, но впереди дискотека.'],
 [5.2,'СВД','Держи двойной урон и патроны. Увидимся в «Relax»!']
 ]],
 kbWin:['Магазин «КБ» • Владислав отдыхает',7.6,[
 [0,'Владислав Андреев','Ну ты и здоровяк, Миша! Все мои бутылки отбил!'],
 [2.8,'Миша Дискотека','Отличная разминка. Где тут та самая бутылка?'],
 [5.2,'Владислав Андреев','Вон у кассы стоит. За тебя — и зажигай в «Relax»!']
 ]],
 gymWin:['Качалка • Братство железа',8,[
 [0,'Вася Колос','Вот это мощь, брат! Две пятёрки в графе не зря!'],
 [2.9,'Миша Дискотека','Спасибо за спарринг, Колос! Чувствую прилив сил!'],
 [5.4,'Вася Колос','Теперь ты официально Сильный. Разноси «Relax»!']
 ]],
 relax:['Финал • Клуб «Relax»',15.5,[
 [0,'Король Андрей','Ладно, Миша… Пьяный и сильный — это аргумент. Пульт твой!'],
 [2.6,'Миша Дискотека','Зовите всех из КБ, Качалки и Козлобара — врубаю дискотеку!'],
 [5.6,'Владислав Андреев','За такую тусовку надо выпить!'],
 [8.2,'Вася Колос','Танцы в клубе — лучшее кардио!'],
 [10.6,'СВД','Даже под диско можно трясти хаером!'],
 [13,'Все хором','RELAX НАШ • ДИСКОТЕКА ДО УТРА!']
 ]]
};
let film=null;
const screen=$('film').getContext('2d');
// Keep choreography in 480 × 270 units. Only the backing store changes with the display.
function sizeFilm(){
 const canvas=screen.canvas;
 const width=city?.grinch?min(1920,max(960,Math.ceil(canvas.clientWidth*devicePixelRatio/16)*16)):480;
 if(canvas.width!==width){
  canvas.width=width;canvas.height=width*9/16
 }
 screen.setTransform(width/480,0,0,width/480,0,0);
 screen.imageSmoothingEnabled=width>480;
 screen.imageSmoothingQuality='medium'
}
const palette=['#ff598c','#ffdb51','#8aff70','#5beaff','#ba92ff'];
function showClip(id){
 if(!clips[id])return;
 clearTouch();
 mode='movie';keys.clear();drag=null;
 film={id,time:0,line:-1};
 $('cinema').hidden=false;$('eveClock').hidden=true;
 $('cinema').classList.toggle('newYear',id==='newYear');
 $('cinema').classList.toggle('winterFilm',!!city?.grinch);
 sizeFilm();
 $('chapter').textContent=clips[id][0];
 $('skip').textContent=matchMedia('(pointer:coarse)').matches?'Пропустить ▶':'Enter • Пропустить ▶';
 if(['win','summit','relax','blackout','archiveInvite','newYear'].includes(id)){
  document.exitPointerLock?.();
  for(const el of ['boss','objective','compass','message','touch'])$(el).hidden=true
 }
 renderClip(0);
 if(id==='departure'&&hikeSong.src)hikeSong.currentTime=0;
 if(id==='newYear'||id==='departure'||id==='summit')soundtrack()
}
function endClip(){
 if(!film)return;
 clearTouch();
 const ending=film.id;
 film=null;$('cinema').hidden=true;keys.clear();
 $('cinema').classList.remove('newYear','dancing');
 if(ending==='departure')startSphere();
 else if(ending==='blackout')finish('lost');
 else if(ending==='summit')finishAscent();
 else if(['win','relax','archiveInvite','newYear'].includes(ending))finish('win');
 else{mode='playing';if(!document.hasFocus())finish('paused')}
}
$('skip').onclick=endClip;
$('replayNewYear').onclick=()=>{
 $('menu').hidden=true;
 showClip('newYear')
};
function imageAt(img,x,y,width,height,angle=0,source=[0,0,img.width,img.height]){
 screen.save();screen.translate(Math.round(x),Math.round(y));screen.rotate(angle);
 screen.drawImage(img,...source,-width/2,-height,width,height);screen.restore()
}
function actor(n,x,y,height,angle=0){
 if(city?.grinch){
  screen.save();screen.translate(x,y);
  screen.fillStyle='#19091a80';screen.beginPath();screen.ellipse(0,0,height*.34,5,0,0,2*PI);screen.fill();
  screen.rotate(angle);
  winterSprite(screen,'cast',n===7?0:n===5?2:3,0,0,height);
  screen.restore();return
 }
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
// Episode IV. The two arrivals set up the punchlines in the corresponding finales.
function winterBackdrop(g,id,seconds=0){
 g.save();
 if(g!==screen)g.scale(g.canvas.width/480,g.canvas.height/270);
 if(id<2)g.drawImage(winterImages.scenes,1+836*id,1,833,467,0,0,480,270);
 else g.drawImage(id===2?winterImages.hall:winterImages.square,0,0,480,270);
 if(id===3)towerClock(g,seconds);
 g.restore()
}
function towerClock(g,seconds){
 g.save();g.translate(240,87.6);
 g.fillStyle='#552017';
 for(let i=0;i<60;i++){
  g.fillRect(i%5?-.14:-.32,-23.8,i%5?.28:.64,i%5?1:1.9);
  g.rotate(PI/30)
 }
 g.textAlign='center';g.textBaseline='middle';g.font='bold 5px Georgia, serif';
 const numerals=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
 for(let i=0;i<12;i++)g.fillText(numerals[i],18.7*sin(i*PI/6),-18.7*cos(i*PI/6)+.25);
 for(const [period,length,width,color] of [[43200,12,2.4,'#411923'],[3600,17,1.35,'#411923'],[60,22,.55,'#c42026']]){
  g.save();g.rotate(seconds*PI*2/period);g.fillStyle=color;
  g.beginPath();g.moveTo(0,-length);g.lineTo(width/2,-length*.65);
  g.lineTo(width/3,4);g.lineTo(-width/3,4);g.lineTo(-width/2,-length*.65);
  g.closePath();g.fill();g.restore()
 }
 g.beginPath();g.arc(0,0,1.55,0,PI*2);g.fill();
 g.restore()
}
function filmSnow(t){
 for(let i=0;i<135;i++){
  const x=(i*173+sin(t+i)*12+480)%480,y=(i*41+t*(12+i%14))%270;
  screen.fillStyle=i%3?'#d7f4ff9a':'white';
  screen.beginPath();screen.arc(x,y,i%4?.48:.93,0,PI*2);screen.fill()
 }
}
function filmText(text,x,y,size,color='#ffeaad'){
 screen.font='900 '+size+'px Arial';screen.textAlign='center';
 screen.fillStyle='#0a0920';screen.fillText(text,x+1,y+2);
 screen.fillStyle=color;screen.fillText(text,x,y)
}
function speechWaves(t,x,y){
 for(let i=0;i<3;i++){
  const r=(t*65+16*i)%48;
  screen.strokeStyle='rgba(121,253,255,'+(1-r/48)+')';screen.lineWidth=3;
  screen.beginPath();screen.arc(x,y,r+12,-.72,.72);screen.stroke()
 }
}
function banquetScene(t,duo){
 const g=screen,step=min(1,t/1.25),nod=.04*sin(t*9);
 g.save();
 if(duo){
  // The wide window keeps this version of the hall free of the solo route's tree.
  winterBackdrop(g,2);
  box(g,'#24032958',0,0,480,270);
  const reveal=min(1,max(0,(t-3.5)*1.3));
  const shout=film.line===0||film.line===3;
  const height=162+step*13+(film.line===3?10:0);
  const shake=shout?sin(t*38)*max(0,1-(t<3?t:t-7)*2)*3:0;
  halo(345,124,111,shout?'#e83317':'#d18a28');
  actor(7,83-54*(1-step),211-abs(sin(step*PI*3))*6,130,film.line===1?nod:0);
  actor(0,178,215+210*(1-reveal)-12*sin(PI*reveal),145,film.line===2?nod:0);
  if(film.line===2)speechWaves(t,199,99);
  winterSprite(g,'kozhin',shout?1:0,349+shake,216,height)
 }else{
  winterBackdrop(g,0);
  actor(7,141-(1-step)*95,219-abs(sin(step*PI*4))*6,143,film.line===1?nod:0);
  actor(5,332,209,146,film.line===1?0:nod);
  winterSprite(g,'extras',11,240,221,63,128);
  if(t>5.2){
   const y=floor(102+sin(t*5)*3);
   box(g,'#ffeece',215,y,42,26);
   for(let i=0;i<20;i++)for(const x of [215+i,254-i])box(g,'#be874f',x,y+floor(i*.66),3,3);
   box(g,'#ec2456',247,y-9,19,19);filmText('1',256,y+5,13,'#fff')
  }
  filmSnow(t)
 }
 g.restore()
}
function invitationScene(t){
 const g=screen,midnight=t>=6.2;
 g.save();winterBackdrop(g,2);
 if(midnight){
  for(let i=0;i<5;i++){
   const age=(t-6.2+i*.43)%1.65,x=47+i*93,y=65+i%2*34;
   const color=palette[(i+floor(t/1.65))%5];
   if(age>1.3)continue;
   g.globalAlpha=1-age/1.3;
   halo(x,y,45,color);
   for(let j=0;j<28;j++){
    const a=PI*j/14,r=(1-Math.exp(-age*3))*(43+j%3*9);
    box(g,color,floor(x+cos(a)*r),floor(y+sin(a)*r+age*age*25),3,4)
   }
  }
  g.globalAlpha=1
 }
 const bounce=midnight?abs(sin(t*6))*10:0;
 actor(7,121,215-bounce,145,.05*sin(t*6));
 actor(5,359,213-bounce*.4,144,-.04*sin(t*6));
 if(midnight){
  box(g,'#101427bc',164,63,152,71);filmText('00:00',240,99,36,'#fffacd');filmText('С НОВЫМ ГОДОМ!',240,125,14,'#fff');
  winterSprite(g,'extras',3,240,217,57)
 }else{
  const open=min(1,max(0,(t-1.6)*2.5));
  g.translate(240,35+floor(240*(1-open)));
  box(g,'#070820',-92,0,184,179);box(g,'#9ccfff',-89,3,178,173);
  box(g,'#182949',-86,6,172,167);box(g,'#070820',-16,9,32,5);
  filmText('АРХИВ',0,39,16,'#a4d5ff');
  box(g,'#305480',-80,48,160,63);
  g.drawImage(winterImages.cast,924,1,345,240,-79,54,61,45);
  filmText('Игорь',21,74,16,'#fff');filmText('15 дек.',21,95,13,'#b1daff');
  if(t<3){
   box(g,'#ef2862',51,67,22,22);filmText('1',62,83,15,'#fff')
  }else{
   filmText('Миш, жду тебя 31-го.',0,134,14,'#fff');
   filmText('Колонку бери!',0,154,14,'#fff')
  }
 }
 g.restore()
}
// The last three seconds share the tower clock with the fireworks shot.
function holidayCast(id,x,y,height,pose,flip=false){
 const g=screen;
 g.save();g.translate(x,y);
 if(flip)g.scale(-1,1);
 winterSprite(g,'dance',id+pose*6,0,0,height);
 g.restore()
}
function makePeace(t){
 const g=screen;
 winterBackdrop(g,2);
 if(t<5.5){
  const step=min(1,t/1.1),nod=3*sin(t*8);
  actor(7,93+58*step,213-abs(sin(step*3*PI))*6,155,t<2.8?.08+.035*sin(t*7):0);
  holidayCast(1,326,213+(t>=2.8?nod:0),156,1,true);
  winterSprite(g,'props',9,239,213,65);
  return
 }
 const cheer=t-5.5;
 for(const [id,x,h] of [[4,38,98],[5,421,101],[3,108,114],[0,185,120],[1,308,122],[2,244,106]]){
  const speaking=id===2&&t>=6.8;
  const jump=max(0,sin(min(1,cheer*1.6)*PI))*13;
  const y=(id===2?214:203)-jump-(speaking?3*sin(10*t):0);
  holidayCast(id,x,y,h,speaking?0:1,x>240)
 }
 if(t<6.8){
  const r=min(1,cheer*3);
  halo(240,67,25*r,'#ff8366');
  filmText('♥',240,78,Math.round(30*r)+1,'#ff455c')
 }else speechWaves(t,263,130)
}
function partySky(t){
 const g=screen;
 for(let i=0;i<4;i++){
  const age=t-[0,.18,.84,1.22][i];
  if(age<0)continue;
  const cycle=floor(age/2),u=age%2;
  if(u>1.55)continue;
  const x=[102,387,40,444][i]+sin(7*cycle+i)*18,y=66+sin(5*cycle+i)*20;
  const color=palette[(cycle+i*2)%palette.length];
  g.globalAlpha=1-u/1.55;
  halo(x,y,48*(1-u/1.55),color);
  for(let n=0;n<32;n++){
   const a=n*PI/16,r=(1-Math.exp(-3.3*u))*(n%2?34:53);
   for(let j=0;j<4;j++){
    const trail=r*(1-j*.07);
    box(g,j?color:'#fffbe5',floor(x+cos(a)*trail),floor(y+sin(a)*trail+22*u*u-j),2,2)
   }
  }
 }
 g.globalAlpha=1
}
function squareDance(t){
 const g=screen,beats=t*winterBpm/60,pulse=sin(PI*(beats%1));
 // A lit dance floor laid over the snowy paving.
 for(let row=0;row<5;row++){
  const y=188+row*(row+7),dy=8+2*row,w=36+row*5;
  for(let i=-6;i<6;i++){
   const x=240+i*w;
   g.fillStyle=palette[(abs(i)+row+floor(beats/2))%5]+'74';
   g.beginPath();g.moveTo(x,y);g.lineTo(x+w-1,y);
   g.lineTo(x+w+5*(i+1)-1,y+dy-1);g.lineTo(x+5*i,y+dy-1);g.closePath();g.fill()
  }
 }
 for(const x of [78,402]){
  g.save();g.translate(x,198);g.rotate(sin(beats*PI)*.12);
  if(x>240)g.scale(-1,1);
  winterSprite(g,'cast',6,0,-pulse*6,94);
  g.restore()
 }
 // The dictator drops the cabbage and dances with the guests.
 g.save();g.translate(240,219);
 g.fillStyle='#160c2a99';g.beginPath();g.ellipse(0,0,34,5,0,0,PI*2);g.fill();
 g.translate(0,-pulse*9);g.scale(floor(beats/2)%2?-1:1,1);
 winterSprite(g,'kozhin',2,0,0,96);g.restore();
 // Alternate a staggered bar with a bar in unison.
 for(const [id,x,y,h] of [[4,33,224,93],[5,446,224,92],[3,97,231,99],[2,382,231,101],[0,166,246,116],[1,312,246,115]]){
  const step=beats+(floor(beats/4)%2?0:id%3*.12);
  const move=floor(step)%4,leg=move%2;
  const lift=sin(PI*(step%1))**2*(leg?4:9);
  const side=x+sin(step*PI/2)*4;
  g.fillStyle='#160c2a99';g.beginPath();g.ellipse(side,y,30,5,0,0,PI*2);g.fill();
  holidayCast(id,side,y-lift,h,leg,(x>240)!==(move>=2))
 }
 for(let i=0;i<100;i++){
  const y=(i*67+t*(66+i%11*4))%320-36;
  if(y>t*115)continue;
  const x=(i*163+sin(t*3+i)*16+480)%480;
  box(g,palette[i%5],floor(x),floor(y),sin(t*10+i)>0?3:1,3)
 }
}
function midnightScene(t){
 const g=screen,party=t-midnight;
 g.save();
 if(party< -3){makePeace(t);g.restore();return}
 const pull=min(1,max(0,(party-.25)/1.05)),zoom=1+1.55*(1-pull*pull*(3-2*pull));
 g.translate(240,88+(zoom-1)*6);g.scale(zoom,zoom);g.translate(-240,-88);
 winterBackdrop(g,3,party);
 if(party>=0){
  partySky(party);
  if(party>=danceDelay)squareDance(party)
 }
 g.restore();
 filmSnow(t);
 if(party<danceDelay){
  box(g,'#ffcd76',163,171,154,36);box(g,'#350e1b',165,173,150,32);
  filmText(party<0?'23:59:'+floor(60+party):'00:00:00',240,198,25,'#ffec9e')
 }else{
  g.save();g.font='900 21px Arial';g.textAlign='center';
  g.strokeStyle='#490b22';g.lineJoin='round';g.lineWidth=4;
  g.strokeText('С НОВЫМ ГОДОМ!',240,48);
  filmText('С НОВЫМ ГОДОМ!',240,48,21,'#ffe175');g.restore()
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
 if(f.id==='newYear'&&t>=midnight){
  $('cinema').classList.add('dancing');
  tone(523,520,2,.16,'sine');tone(1060,1051,1.3,.08,'sine')
 }else if(f.id==='newYear'&&t>=midnight-3)tone(950,760,.17,.1,'triangle');
 else if(f.id==='win'&&line===2)tone(1000,64,.55,.18,'sawtooth');else tone(490,730,.1,.05)
 }
 $('elapsed').style.width=100*t/length+'%';
 if(f.id==='igorSolo'||f.id==='kozhinDuo')return banquetScene(t,f.id==='kozhinDuo');
 if(f.id==='archiveInvite')return invitationScene(t);
 if(f.id==='newYear')return midnightScene(t);
 if(f.id==='blackout')return blackoutScene(t);
 if(f.id==='departure')return departureScene(t);
 if(f.id==='summit')return summitScene(t);
 if(f.id==='relax')return relaxScene(t);
 if(f.id==='svdWin')return svdWinScene(t);
 if(f.id==='kbWin')return kbWinScene(t);
 if(f.id==='gymWin')return gymWinScene(t);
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
 $('endStats').textContent='Сферы  '+cleared.size+' / '+(secretKnown?11:10)+(cleared.has(11)?'   •   Тайна Ешки раскрыта':'')+(totals.partial?'':'   •   Врагов убито  '+totals.kills+'   •   Время  '+duration);
 $('treeEnd').style.setProperty('--hike','url('+pictures['sleero-hike'].src+')');
 $('treeEnd').hidden=false;
 $('endMenu').focus({preventScroll:true})
}
function halo(x,y,r,color,target=screen){
 const g=target.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color+'00');
 box(target,g,x-r,y-r,2*r,2*r)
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
function campFire(t,g=screen){
 halo(240,191,65+sin(11*t)*4,'#e86d24',g);
 for(let i=0;i<38;i++){
 const age=(t*1.6+i*.037)%1,spread=sin(i*33.3+age*2)*(1-age);
 const x=floor(240+spread*22+age*4),y=floor(204-age*(28+i%5*7));
 box(g,age>.74?'#ff7635':age>.42?'#ffc039':'#fff299',x,y,age>.74?2:5,5)
 }
 for(let i=0;i<3;i++)box(g,'#522b28',212+i*12,201+i*3,34,4)
}
function departureScene(t){
 const g=screen;
 mountainNight(t,false);
 const trainX=min(0,t*129-267);
 g.save();g.translate(trainX,0);
 for(let x=-30;x<800;x+=154){
  box(g,'#222e42',x,66,152,112);box(g,'#256260',x,74,152,83);
  box(g,'#ecddab',x,81,152,5);box(g,'#e6904b',x,139,152,6);
  for(const a of [5,40,75,111]){
   box(g,'#12182c',x+a,91,31,a===111?69:34);box(g,'#faca80',x+a+3,94,25,26);
   if(a!==111)cabbageHead(g,x+a+15,110+sin(t*3+x+a)*3,10);
   box(g,'#a37266',x+a+3,99,25,3);box(g,'#2c2134',x+a+14,93,2,27)
  }
 }
 g.restore();
 box(g,'#393649',0,175,480,95);box(g,'#ffc964',0,181,480,4);
 for(const x of [70,400])box(g,'#151931',x,0,6,186);
 box(g,'#0b142d',136,34,208,34);filmText(t<8.6?'06:40   •   НА ПОХОД':'  ✧   МАЛХУТ   ✧',240,57,16,'#ffc768');
 const shrink=min(1,max(0,(t-13.6)*1.25));
 for(const [i,n] of [5,4,0,7,6].entries())actor(n,54+i*90,209,i===3?121-55*shrink:95,sin(t*4+i)*.04);
 if(t>8.6){
  const x=min(260,(t-8.6)*172);
  g.save();g.translate(x,212);g.scale(1.48,1.48);walkingInspector(g,t);g.restore();
  box(g,'#f5cb6a',365,81,4,129);
  for(let i=0;i<13;i++)box(g,'#f5cb6a',356,88+i*10,i%2?7:13,2);
  box(g,'#08122b',348,56,85,24);
  filmText(Math.round(182-shrink*63)+' см',390,73,15,shrink===1?'#afff53':'#ffce84')
 }
 if(t>5.9&&t<8.6){
  const u=min(1,(t-5.9)*3);
  g.save();g.translate(240,260-u*140);g.rotate(-.08);box(g,'#080b19',-44,-72,88,157);
  box(g,'#243055',-40,-68,80,147);filmText('Слеер',0,-51,12);
  g.drawImage(atlas,-34,-43,68,102);filmText('Геопозиция',0,72,10);g.restore()
 }
 if(t>=14.8){
  const a=min(1,(t-14.8)*1.5);
  box(g,'rgba(9,5,39,'+a*.87+')',0,0,480,270);constellation(5.3+(t-14.8)*1.5);
  skyExpress(g,(t-14.8)*300,164-43*(t-14.8),t,cabbagePulse())
 }
}
function summitScene(t){
 const g=screen;
 if(t<5){
  mountainNight(t,false);actor(7,130+t*10,215,124);
  constellation(5.3+t*.84);return
 }
 if(t>=21.3){
  const img=pictures['sleero-hike'];box(g,'#091021',0,0,480,270);
  const k=min(432/img.width,211/img.height);
  g.save();g.translate(240,117);g.rotate(-.04);
  const w=img.width*k,h=img.height*k;box(g,'#ffecce',-w/2-5,-h/2-5,w+10,h+10);
  g.drawImage(img,-w/2,-h/2,w,h);g.restore();return
 }
 if(t>=16.4){
  const u=t-16.4;
  box(g,'#583456',0,0,480,270);
  for(let x=0;x<480;x+=32)for(let y=0;y<180;y+=32)box(g,'#976366',x,y,30,30);
  box(g,'#201631',0,170,480,100);
  box(g,'#161530',64,111,352,24);
  box(g,'#cc3b29',98,90,284,126);box(g,'#8e292a',98,190,284,26);
  box(g,'#ffb091',112,125,9,62);
  for(const [y,rx,ry,col] of [[96,144,36,'#fff0c7'],[96,135,30,'#802030'],[100,131,25,'#f17832']]){
   g.fillStyle=col;g.beginPath();g.ellipse(240,y,rx,ry,0,0,2*PI);g.fill()
  }
  for(let i=0;i<18;i++)cabbageHead(g,240+sin(i*17+u*.36)*107,100+cos(i*4+u)*14,6+i%4);
  actor(7,277,110+sin(t*5)*4,71,.1*sin(t*4));
  g.save();g.translate(196,110+sin(t*4)*4);g.scale(1.5,1.5);walkingInspector(g,t);g.restore();
  for(let i=0;i<16;i++){
   const k=(i*.123+u*.6)%1;
   box(g,'rgba(255,246,216,'+(.45-k*.45)+')',142+i*13+sin(k*7)*4,92-k*83,6,9)
  }
  filmText('МАЛХУТ  •  3 Л',240,166,19,'#fff4c4');return
 }
 box(g,'#664458',0,0,480,270);
 for(let i=0;i<480;i+=12)box(g,'#795467',i,0,5,205);
 box(g,'#251b30',0,197,480,73);
 box(g,'#36243a',168,13,121,80);g.drawImage(pictures['sleero-hike'],173,18,111,70);
 box(g,'#36243a',291,80,75,116);box(g,'#181628',279,169,102,13);
 // Slippers, shorts and a vest behind the desk.
 for(const x of [305,345]){
  box(g,'#d39270',x,171,15,37);box(g,'#303a59',x-6,202,26,10);
  box(g,'#f16468',x-5,153,25,29);
  for(let i=0;i<3;i++)box(g,'#ffdab1',x-4+i*8,155,3,25)
 }
 box(g,'#ece8d3',300,106,65,48);
 for(const x of [290,360])box(g,'#ce9275',x,112,12,43);
 g.save();g.translate(330,79+sin(t*4)*2);g.beginPath();g.ellipse(0,0,34,38,0,0,PI*2);g.clip();
 g.drawImage(atlas,atlas.width*.418,atlas.height*.075,atlas.width*.164,atlas.height*.105,-34,-38,68,76);g.restore();
 box(g,'#322134',155,144,157,11);box(g,'#322134',181,155,13,57);
 box(g,'#1c1730',192,60,85,72);box(g,'#12162e',226,130,12,15);
 box(g,'#8de6ed',275,62,3,68);halo(288,95,53,'#79efff');
 box(g,'#eee4c9',283,127,17,17);
 actor(7,98,220,150,t>11&&t<13.5?sin(t*12)*.08:0);
 if(t<5.55)box(g,'rgba(255,244,203,'+(5.55-t)*1.8+')',0,0,480,270)
}
function relaxScene(t){
 const g=screen,party=t>=2.6,u=max(0,t-2.6),beat=abs(sin(u*PI*2.1));
 stageLights(t,party);
 // Neon «RELAX» club wall sign & spinning disco ball.
 box(g,'#120922',142,14,196,34);
 g.strokeStyle=party?'#ff4cc8':'#68d8ff';g.lineWidth=2;g.strokeRect(144,16,192,30);
 g.font='900 22px Arial';g.textAlign='center';
 g.fillStyle='#ff3aa8';g.fillText('RELAX',241,39);
 g.fillStyle=party?'#7affff':'#ffd66b';g.fillText('RELAX',240,38);
 box(g,'#8d98b5',239,48,2,18);
 const ballY=74;
 halo(240,ballY,party?42+beat*10:22,party?'#ff5cd6':'#75d6ff');
 g.fillStyle='#dce6ff';g.beginPath();g.arc(240,ballY,12,0,PI*2);g.fill();
 for(let i=0;i<14;i++){
  const bx=231+((i*7+floor(t*18))%18),by=66+(i%4)*4;
  if(hypot(bx-240,by-ballY)<10)box(g,i%2?'#ffffff':palette[i%5],bx,by,3,3)
 }
 // Flanking club bass speaker stacks.
 for(const sx of [16,464]){
  box(g,'#110b22',sx-15,92,30,96);box(g,'#2b2242',sx-13,95,26,90);
  for(const sy of [118,158]){
   g.fillStyle='#090714';g.beginPath();g.arc(sx,sy,11,0,PI*2);g.fill();
   g.strokeStyle=party?palette[(floor(u*4)+sy)%5]:'#ff48b0';g.lineWidth=2;
   g.beginPath();g.arc(sx,sy,8+(party?beat*2.2:0),0,PI*2);g.stroke()
  }
 }
 // Confetti shower once the beat drops.
 if(party)for(let i=0;i<72;i++){
  const x=(i*173+sin(u*3.2+i)*22+480)%480,y=(i*41+u*(44+i%6*8))%245;
  box(g,palette[i%5],x,y,3,5)
 }
 // Back row: all 5 girls of Club «Relax» dancing on the raised floor.
 const girls=[
  {x:42,draw:(x,y,h,a)=>imageAt(shrine,x,y,h,h,a,[1024,512,512,512])}, // Лина
  {x:120,draw:(x,y,h,a)=>imageAt(shrine,x,y,h,h,a,[1024,0,512,512])}, // Вика Китай Город
  {x:192,draw:(x,y,h,a)=>imageAt(aliceFrame(floor(t*(party?16:6))%8),x,y,h*.75,h,a)}, // Алиса
  {x:290,draw:(x,y,h,a)=>imageAt(heroSheet,x,y,h*.75,h,a,[384,0,384,512])}, // Вика Сказка
  {x:368,draw:(x,y,h,a)=>imageAt(shrine,x,y,h,h,a,[512,512,512,512])} // Ешка Мутаборова
 ];
 girls.forEach((girl,i)=>{
  const sway=party?sin(u*6.8+i*1.3)*.12:sin(t*2+i)*.025;
  const hop=party?abs(sin(u*6.8+i*.9))*8:0;
  girl.draw(girl.x+(party?sin(u*3.4+i)*4:0),180-hop,82,sway)
 });
 // Front row: Misha + all 4 Episode III bosses dancing together!
 const dance=(i,phase=0)=>({
  dx:party?sin(u*3.6+i+phase)*5:0,
  hop:party?abs(sin(u*6.5+i*1.1+phase))*10:0,
  tilt:party?sin(u*6.5+i+phase)*.11:sin(t*3+i)*.025
 });
 // 1. Владислав Андреев (alternates drinking & raising bottle to the beat!)
 {const d=dance(0),frame=party&&floor(u*2.1)%2?384:0;
  imageAt(pictures.vladislav,72+d.dx,226-d.hop,79,105,d.tilt,[frame,0,384,512])}
 // 2. Вася Колос (pumping dumbbells to the disco beat!)
 {const d=dance(1);
  imageAt(pictures.kolos,156+d.dx,228-d.hop,82,110,d.tilt,[0,0,384,512])}
 // 3. Король Андрей (grooving with crown & scepter!)
 {const d=dance(3);
  actor(6,326+d.dx,228-d.hop,112,d.tilt)}
 // 4. СВД (headbanging & rocking!)
 {const d=dance(4);
  imageAt(pictures.svd,410+d.dx,226-d.hop,79,106,party?sin(u*9.5)*.14:d.tilt)}
 // 5. Миша Дискотека center stage with glowing boombox soundwaves!
 {const d=dance(2,.5),mx=240+d.dx,my=232-d.hop*1.15;
  actor(7,mx,my,124,d.tilt);
  if(party)for(let i=0;i<3;i++){
   const r=14+((u*96+i*32)%92);
   g.strokeStyle='rgba(121,253,255,'+max(0,1-r/98)+')';g.lineWidth=2;
   g.beginPath();g.arc(mx+32,my-86,r,-1.15,1.15);g.stroke()
  }}
 if(t<2.9&&party)box(g,'rgba(255,240,195,'+max(0,1-(t-2.6)*3.3)+')',0,0,480,270);
 if(t>14.8)box(g,'rgba(4,5,25,'+min(1,(t-14.8)*1.5)+')',0,0,480,270)
}
function svdWinScene(t){
 const g=screen,nod=sin(t*9)*.04;
 const bg=g.createLinearGradient(0,0,0,270);
 bg.addColorStop(0,'#0d0409');bg.addColorStop(.68,'#3a0b18');bg.addColorStop(1,'#14060c');
 box(g,bg,0,0,480,270);
 // Gothic BLACK METAL banner & inverted pentagram inside Козлобар.
 box(g,'#c71b30',142,16,196,92);box(g,'#0b050b',146,20,188,84);
 g.font='900 24px Arial';g.textAlign='center';
 g.fillStyle='#a81124';g.fillText('BLACK METAL',241,53);
 g.fillStyle='#f7f3f7';g.fillText('BLACK METAL',240,52);
 g.strokeStyle='#ff2e48';g.lineWidth=2;
 g.beginPath();g.arc(240,80,16,0,PI*2);g.stroke();
 g.beginPath();for(let i=0;i<=5;i++){const a=PI/2+i*4*PI/5,x=240+cos(a)*15,y=80+sin(a)*15;if(i)g.lineTo(x,y);else g.moveTo(x,y)}g.stroke();
 // Crimson floor + flaming candelabras.
 box(g,'#2b0913',0,194,480,76);
 for(const x of [58,422]){
  box(g,'#241926',x-4,116,8,86);box(g,'#241926',x-24,132,48,5);
  for(const cx of [x-22,x,x+22]){
   box(g,'#ebd8b7',cx-3,112,6,20);halo(cx,106,18+sin(t*12+cx)*3,'#ff5424');
   box(g,'#fff299',cx-2,102,4,9)
  }
 }
 // Power-up energy surge between SVD and Misha!
 if(t>4.8){
  halo(155,155,44+sin(t*16)*10,'#ff6624');
  for(let i=0;i<16;i++){
   const p=(t-4.8+i*.12)%1;
   box(g,i%2?'#ffdf66':'#ff3b4c',320-p*165,130+sin(i*3+t*10)*24,5,5)
  }
 }
 actor(7,148,220,148,t>2.7&&t<5.2?nod:.02);
 imageAt(pictures.svd,336,220,108,148,t<2.7||t>5.2?nod:0);
}
function kbWinScene(t){
 const g=screen,nod=sin(t*8)*.04;
 // Bright red-and-white «Красное & Белое» interior.
 box(g,'#f4f2f4',0,0,480,194);box(g,'#d21c29',0,0,480,34);
 g.font='900 15px Arial';g.textAlign='center';g.fillStyle='#ffffff';
 g.fillText('КБ • КРАСНОЕ & БЕЛОЕ',255,22);
 for(let y=56;y<180;y+=38){
  box(g,'#c91c29',24,y+26,432,6);
  for(let x=34;x<442;x+=18){
   const col=['#26994b','#d98e29','#cf2939','#2d8db8'][(x+y)%4];
   box(g,col,x,y+6,10,20);box(g,col,x+3,y,4,7);box(g,'#fff5c4',x+2,y+12,6,7)
  }
 }
 box(g,'#ffdf38',378,44,64,28);g.fillStyle='#c81421';g.font='900 16px Arial';g.fillText('-30%',410,64);
 for(let i=0;i<12;i++)box(g,i%2?'#d12230':'#f0ecec',i*40,194,40,76);
 // Glowing emerald bottle on the counter between Vladislav and Misha.
 halo(240,178+sin(t*5)*4,36,'#5eff95');
 box(g,'#102618',232,162,16,34);box(g,'#26a853',234,164,12,30);
 box(g,'#26a853',237,151,6,14);box(g,'#e02634',236,149,8,4);box(g,'#fff4c4',235,173,10,12);
 actor(7,138,224,148,t>2.8&&t<5.2?nod:0);
 const frame=t>5?0:floor(t*1.6)%2?384:0;
 imageAt(pictures.vladislav,344,224,112,148,t<2.8||t>5.2?nod:0,[frame,0,384,512]);
}
function gymWinScene(t){
 const g=screen,nod=sin(t*8)*.04;
 // Industrial gym interior with mirrors and Colos poster.
 box(g,'#232634',0,0,480,194);box(g,'#ffda44',0,180,480,6);box(g,'#c72534',0,186,480,10);
 box(g,'#1b1e29',0,196,480,74);
 for(const x of [24,336]){
  box(g,'#596278',x,26,120,142);
  const mg=g.createLinearGradient(x,26,x,168);mg.addColorStop(0,'#7da8c9');mg.addColorStop(1,'#314763');
  box(g,mg,x+4,30,112,134);
  g.fillStyle='#ffffff2b';g.fill(new Path2D('M'+(x+24)+' 30L'+(x+46)+' 30L'+(x+18)+' 164L'+(x+4)+' 164Z'))
 }
 box(g,'#ffda44',184,22,112,136);box(g,'#161423',188,26,104,128);
 if(pictures.t08)g.drawImage(pictures.t08,194,32,92,94);
 g.font='900 15px Arial';g.textAlign='center';g.fillStyle='#ffda44';g.fillText('КАЧАЙСЯ!',240,144);
 // Golden strength aura surging around Misha!
 if(t>3.2){
  halo(146,154,62+sin(t*12)*10,'#ffd94a');
  for(let i=0;i<18;i++){
   const y=220-((t*78+i*24)%160);
   box(g,i%2?'#fff6a6':'#ffbf38',100+(i*19)%94,y,4,10)
  }
 }
 actor(7,146,224,150,t>2.9&&t<5.4?nod:0);
 imageAt(pictures.kolos,336,224,116,154,t<2.9||t>5.4?nod:0,[0,0,384,512]);
}
