'use strict';
// The web and single-file builds use identical groups. Only the URLs change.
const artwork={
 cover:[art,'cast.webp'],heroes:[heroSheet,'heroes.webp'],props:[propSheet,'props.webp'],
 kozhin:[kozhinArt,'kozhin.webp'],tree:[atlas,'art/drevo-slavyan.webp'],
 spheres:[shrine,'art/spheres.webp'],cabbage:[cabbage,'art/cabbage.webp']
};
for(const [name,url] of Object.entries({
 alisa:'art/alisa.webp',svd:'art/svd.webp',vladislav:'art/vladislav.webp',kolos:'art/kolos.webp'
}))artwork[name]=[pictures[name]=new Image(),url];
for(const [name,url] of Object.entries(winterFiles)){
 artwork['winter/'+name]=[winterImages[name]=new Image(),url]
}
const sharedArt=['heroes','svd','sleero-hike'];
const episodeGroups={
 1:[...new Set([...sharedArt,'cover','props','kozhin','alisa','fortress-panels','fortress-forest',...chapters.flatMap(row=>row.slice(4)),...secrets])],
 2:[...sharedArt,'tree','spheres','cabbage','props','apartment-wreck','gothic-brawl','sober-movie-night-afterparty','t01','fortress-forest'],
 3:[...sharedArt,'cover','spheres','alisa','vladislav','kolos','t08',...Object.values(streetMobSpec).map(mob=>mob.src)],
 4:Object.keys(winterFiles).map(name=>'winter/'+name)
};
const photoURL=name=>'art/'+name+'.jpg';
const imageJobs=new Map(),readyEpisodes=new Set();
let pendingEpisode=null;
function loadImage(name){
 if(imageJobs.has(name))return imageJobs.get(name);
 const [img,url]=artwork[name]||[pictures[name]=new Image(),photoURL(name)];
 img.src=url;
 const job=img.decode().catch(()=>{
  imageJobs.delete(name);
  throw Error(name)
 });
 imageJobs.set(name,job);
 return job
}
async function prepareEpisode(number,progress){
 if(readyEpisodes.has(number))return;
 let count=0;
 await Promise.all(episodeGroups[number].map(async name=>{
  await loadImage(name);
  progress?.(++count)
 }));
 // A cancelled visit may still finish decoding while the player retries.
 if(readyEpisodes.has(number))return;
 if(number===1)guard=cut(764,493,178,142,'M779 566L792 535L812 509L844 500L865 493L890 500L923 520L930 546L941 547L937 576L920 611L893 628L856 631L824 621L791 594Z');
 if(number===2)initTree();
 if(number!==4&&!face){
  face=canvas(128,128);
  face.getContext('2d').drawImage(heroSheet,1248,522,148,158,0,0,128,128);
  $('menu').style.setProperty('--hike','url('+pictures['sleero-hike'].src+')')
 }
 readyEpisodes.add(number)
}
const loader=$('loading'),loadProgress=$('loadProgress');
function cancelEpisode(){
 pendingEpisode=null;
 loader.close();
 soundtrack()
}
$('loadCancel').onclick=loader.oncancel=cancelEpisode;
async function selectEpisode(number,launch){
 if(pendingEpisode)return;
 if(readyEpisodes.has(number))return launch();
 const job=pendingEpisode={number};
 // Start media during the tap, before awaiting network or image decoding.
 if(window.AudioContext){audio??=new AudioContext();audio.resume()}
 if(number===1)soundtrack();
 if(number===4){
  if(!winterSong.src)winterSong.src='art/grinch/newyear.mp3';
  if(musicOn){
   winterSong.volume=.36;
   winterSong.play().catch(error=>{if(error.name!=='AbortError')winterSongFailed=true})
  }
 }
 $('loadLabel').textContent='Загрузка • Эпизод '+number;
 $('loadAgain').hidden=true;
 loadProgress.hidden=false;
 loadProgress.max=episodeGroups[number].length;
 loadProgress.value=0;
 loader.showModal();
 try{
  await prepareEpisode(number,count=>{
   if(pendingEpisode===job)loadProgress.value=count
  })
 }catch(error){
  if(pendingEpisode!==job)return;
  pendingEpisode=null;
  soundtrack();
  $('loadLabel').textContent='Не удалось загрузить изображение «'+error.message+'».';
  loadProgress.hidden=true;
  $('loadAgain').hidden=false;
  $('loadAgain').onclick=()=>selectEpisode(number,launch);
  return
 }
 if(pendingEpisode!==job)return;
 pendingEpisode=null;
 loader.close();
 launch()
}
async function ready(){
 art.id='titleArt';art.alt='Капустайн 3Д • Миша и солдат-капуста';$('menu').prepend(art);
 if(best)$('episode').textContent+=' • Рекорд '+best;
 start.onclick=()=>vr.launch(()=>mode==='paused'?play():selectEpisode(1,play));
 $('treeButton').onclick=()=>vr.launch(()=>selectEpisode(2,showTree));
 $('cityButton').onclick=()=>vr.launch(()=>selectEpisode(3,()=>launchCity(mode==='lost')));
 $('grinchButton').onclick=()=>vr.launch(()=>selectEpisode(4,()=>launchCity(mode==='lost',true)));
 try{await loadImage('cover')}catch{$('story').textContent='Не удалось загрузить обложку. Выбери эпизод.'}
 resize();window.onresize=resize;
 $('enterVR').disabled=false;
 start.disabled=$('treeButton').disabled=$('cityButton').disabled=$('grinchButton').disabled=false;
 requestAnimationFrame(frame)
}
ready();
