'use strict';
// WebXR owns the simulation clock during an immersive session. The monitor loop
// stays scheduled so that removing the headset can always restore the flat game.
const vr=(()=>{
 const entry=$('enterVR'),info=$('vrInfo'),monitor=$('monitorMode'),headset=$('vrMode');
 function displayMode(useVR){
  monitor.setAttribute('aria-pressed',String(!useVR));
  headset.setAttribute('aria-pressed',String(useVR));
  $('vrEntry').hidden=!useVR;
  $('controls').hidden=useVR;
  info.textContent=''
 }
 monitor.onclick=()=>displayMode(false);
 headset.onclick=()=>displayMode(true);
 function launch(action){
  if(busy||session)return;
  return $('vrEntry').hidden?action():enter(action)
 }
 let session=null,space,layer,renderer,lastTime=0,previous=null,tracked=null;
 let height=1.55,neutral=0,base=0,buttons={},blocked=true,selection=0,menuKey='',snap=0;
 let frameStamp=-Infinity,lastPanelKey='',failure='',busy=false;
 const state={active:false,ray:null,side:0,forward:0,fire:false,launch,key,target,wallHit,aimDistance};
 const help='Запусти приложение шлема, проверь OpenXR и открой игру через localhost или HTTPS.';
 function resetInput(){
  state.forward=state.side=0;state.fire=false;blocked=true;snap=0;
  keys.clear();clearTouch()
 }
 function recenter(){
  previous=tracked=null;renderer?.recenter()
 }
 function stop(){
  state.active=false;session=null;state.ray=null;previous=tracked=null;
  renderer?.dispose();renderer=null;space=layer=null;
  resetInput();last=performance.now();lastTime=0;sceneDirty=true;
  displayMode(!!failure);entry.disabled=false;info.textContent=failure;
  if(mode==='playing')finish('paused');
  if(mode==='movie')sizeFilm()
 }
 async function exit(){
  const current=session;
  if(!current)return;
  try{await current.end()}catch{if(session===current)stop()}
 }
 async function enter(action){
  if(session||busy)return;
  failure='';info.textContent='';busy=true;monitor.disabled=headset.disabled=entry.disabled=true;
  try{
   if(!isSecureContext||location.protocol==='file:'&&!art.src.startsWith('data:')){
    info.textContent='Для VR запусти VR.cmd или открой игру через HTTPS.';return
   }
   if(!navigator.xr||!window.XRWebGLLayer){info.textContent='WebXR недоступен. '+help;return}
   // Request on the original user gesture, before any asynchronous asset loading.
   if(window.AudioContext){audio??=new AudioContext();audio.resume()}
   const current=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local']});
   session=current;state.active=true;
   current.addEventListener('end',()=>{if(current===session)stop()},{once:true});
   const surface=document.createElement('canvas');
   const gl=surface.getContext('webgl2',{xrCompatible:true,alpha:false,antialias:false});
   if(!gl)throw Error('WebGL 2 недоступен');
   if(gl.makeXRCompatible)await gl.makeXRCompatible();
   const local=await current.requestReferenceSpace('local');
   if(session!==current)return;
   space=local;
   space.addEventListener('reset',recenter);
   layer=new XRWebGLLayer(current,gl,{antialias:false,depth:true,alpha:false});
   current.updateRenderState({baseLayer:layer,depthNear:.035,depthFar:160});
   renderer=vrRenderer(gl);
   surface.addEventListener('webglcontextlost',()=>{if(session===current)exit()});
   current.addEventListener('visibilitychange',()=>{
    if(session!==current)return;
    resetInput();recenter();
    if(current.visibilityState!=='visible'&&mode==='playing')finish('paused')
   });
   buttons={};menuKey=lastPanelKey='';frameStamp=-Infinity;
   resetInput();recenter();document.exitPointerLock?.();
   current.requestAnimationFrame(tick);
   action?.()
  }catch(error){
   failure=error.name==='NotAllowedError'||error.name==='SecurityError'?
    'Браузер не разрешил вход в VR. Разреши доступ к шлему и повтори.':
    (error.name==='NotSupportedError'?'Шлем не найден. ':('Не удалось запустить VR. '+error.message+' '))+help;
   info.textContent=failure;
   if(session)await exit()
  }finally{busy=false;monitor.disabled=headset.disabled=false;entry.disabled=!!session}
 }
 entry.onclick=()=>enter();
 function tick(t,frame){
  if(frame.session!==session)return;
  try{
   const pose=frame.getViewerPose(space);
   const dt=lastTime?max(0,min(.05,(t-lastTime)/1000)):0;
   lastTime=t;
   if(!pose||session.visibilityState!=='visible'){
    resetInput();recenter();
    if(mode==='playing')finish('paused')
   }else{
    const before=mode;
    controls(frame,pose);
    if(!session)return;
    if(before===mode&&!loader.open)advanceGame(dt,true);
    if(mode==='playing'){
     // Cover transitions that spawned a new player, including the end of a movie.
     if(tracked!==routeInfo||!previous)trackHead(pose);
     base=player.a-previous.yaw;
     if(!state.ray)aim(pose,null)
    }
    const key=panelKey();
    renderer.prepare(pose,base,height,{key,paint:g=>paint(g,key,t)});
    renderer.draw(layer,pose)
   }
   session?.requestAnimationFrame(tick)
  }catch(error){
   console.error(error);failure='Ошибка VR. '+error.message;exit()
  }
 }
 function trackHead(pose){
  const m=pose.transform.matrix,pos=pose.transform.position;
  const yaw=hypot(m[8],m[10])>.01?Math.atan2(-m[8],m[10]):previous?.yaw||0;
  if(!previous||tracked!==routeInfo){
   tracked=routeInfo;neutral=pos.y
  }else{
   const dx=pos.x-previous.x,dz=pos.z-previous.z;
   const a=player.a-previous.yaw;
   // Room-scale movements pass through the same collision checks as locomotion.
   const n=Math.ceil(hypot(dx,dz)/.16);
   if(n<15)for(let i=0;i<n;i++)move(player,(-sin(a)*dx-cos(a)*dz)/(2*n),(cos(a)*dx-sin(a)*dz)/(2*n));
   player.a+=Math.atan2(sin(yaw-previous.yaw),cos(yaw-previous.yaw))
  }
  height=min(2.31,max(.35,1.55+pos.y-neutral));
  previous={x:pos.x,z:pos.z,yaw};base=player.a-yaw
 }
 function aim(pose,hand){
  const m=(hand||pose).transform.matrix,head=pose.transform.position;
  const x=m[12]-head.x,z=m[14]-head.z,s=sin(base),c=cos(base);
  const d=max(.00001,hypot(m[8],m[10]));
  const ray={matrix:m,hand:!!hand,dx:(s*m[8]+c*m[10])/d,dy:(-c*m[8]+s*m[10])/d,
   ox:(-s*x-c*z)*.5,oy:(c*x-s*z)*.5,y:height+m[13]-head.y,slope:-m[9]/d,horizontal:d};
  state.ray=ray
 }
 function origin(){
  const r=state.ray,x=player.x+r.ox,y=player.y+r.oy;
  return abs(r.ox)<1&&abs(r.oy)<1&&clear(x,y)&&visible({x,y})?{x,y}:player
 }
 function wallHit(){
  const r=state.ray,o=origin();
  if(r.horizontal<.01)return {x:-1,y:-1,z:Infinity};
  return cast(o.x,o.y,r.dx,r.dy)
 }
 function target(range){
  const r=state.ray;
  if(!r||r.horizontal<.01)return null;
  const start=origin();
  let best=min(wallHit().z,range),choice=null;
  for(const o of objects){
   if(!(o.hp>0)||o===keeper&&!player.key)continue;
   const x=o.x-start.x,z=o.y-start.y,d=x*r.dx+z*r.dy;
   if(d<=0||d>=best||!visible(o))continue;
   const radius=o.boss||o.type==='host'?.45:o.sabotage?.48:.245;
   if(abs(z*r.dx-x*r.dy)>radius+d*.017)continue;
   const elevation=r.y+2*d*r.slope;
   const head=o.type==='bottle'?1.14:o.type==='cabbage'&&branch?3:o.boss?2.45:1.9;
   if(elevation<-.18||elevation>head+.16)continue;
   best=d;choice=o
  }
  return choice
 }
 function aimDistance(){
  const r=state.ray,o=target(weapons[activeWeapon()].range),p=origin();
  const dist=o?(o.x-p.x)*r.dx+(o.y-p.y)*r.dy:wallHit().z;
  const vertical=-r.matrix[9],floorHit=vertical<0?-r.y/vertical:Infinity;
  return max(.54,min(12,floorHit-.04,2*dist/r.horizontal-.07))
 }
 function padAxis(v){
  return abs(v)>.18?Math.sign(v)*min(1,(abs(v)-.18)/.82):0
 }
 function controls(frame,pose){
  const pads={};
  let hand=null;
  for(const source of frame.session.inputSources){
   if(!source.gamepad)continue;
   const side=source.handedness==='left'?'left':'right';
   pads[side]=source.gamepad;
   if(side==='right'&&source.targetRaySpace)hand=frame.getPose(source.targetRaySpace,space)
  }
  const axis=(p,n)=>padAxis(p?.axes[n]||0);
  const pressed=(p,n)=>!!p?.buttons[n]?.pressed;
  const l=pads.left,r=pads.right;
  const stick=axis(l,3)||axis(r,3);
  const now={up:stick<-.6,down:stick>.6,trigger:pressed(r,0),grip:pressed(r,1)||pressed(l,1),
   a:pressed(r,4),b:pressed(r,5),x:pressed(l,4),y:pressed(l,5),map:pressed(l,0)};
  const edge=k=>now[k]&&!buttons[k];
  if(edge('y'))recenter();
  if(!now.trigger)blocked=false;
  state.fire=false;state.forward=state.side=0;
  if(mode==='playing'){
   trackHead(pose);
   const turn=axis(r,2);
   if(abs(turn)<.32)snap=0;
   if(!snap&&abs(turn)>.7){snap=Math.sign(turn);player.a+=snap*PI/6;base+=snap*PI/6}
   aim(pose,hand);
   if(edge('b'))finish('paused');
   else{
    if(edge('x')||edge('map'))showMap=!showMap;
    state.side=axis(l,2);state.forward=-axis(l,3);
    if(edge('a')&&canInvite())inviteVoeslav();
    if(edge('grip'))rush();
    state.fire=now.trigger&&!blocked&&!showMap
   }
  }else{
   previous=null;state.ray=null;
   if(edge('b'))back();
   else if(edge('up')||edge('down'))navigate(now.down?1:-1);
   else if(edge('a')||edge('trigger')&&!blocked){blocked=true;choose()}
  }
  buttons=now
 }
 function key(e){
  if(e.code==='KeyR'){recenter();return true}
  if(mode==='playing')return e.code==='KeyB';
  if(e.code==='KeyN')return false;
  if(e.repeat)return true;
  if(['Enter','Space'].includes(e.code))choose();
  else if(['ArrowDown','KeyS'].includes(e.code))navigate(1);
  else if(['ArrowUp','KeyW'].includes(e.code))navigate(-1);
  else if(['Escape','KeyP'].includes(e.code))back();
  return true
 }
 function back(){
  if(loader.open)cancelEpisode();
  else if(mode==='movie')endClip();
  else if(mode==='paused')resume();
  else if(mode==='tree'||mode==='ending')leaveTree();
  else exit()
 }
 const action=(name,run)=>({name,run});
 function options(){
  if(loader.open)return $('loadAgain').hidden?[]:[action('Попробовать снова',()=>$('loadAgain').click()),action('В меню',cancelEpisode)];
  if(mode==='movie')return [action('Пропустить',endClip)];
  if(mode==='tree'){
   if(ascentComplete())return [action('Пройти заново',beginAscent),action('Финал',playEnding),action('В меню',leaveTree)];
   return [...openSpheres().map(id=>action(spheres[id][0]+'  ·  '+spheres[id][2],()=>{selectTrail(id);beginAscent()})),action('В меню',leaveTree)]
  }
  if(mode==='ending')return [action('В меню',leaveTree),action('Повторить финал',playEnding),action('Пройти заново',beginAscent)];
  const items=[];
  if(mode==='paused')items.push(action('Продолжить',resume));
  if(mode==='lost')items.push(action('Повторить',()=>branch?startSphere():city?launchCity(true,!!city.grinch):play()));
  if(mode==='lost'&&branch)items.push(action('К Древу',showTree));
  const names=['Крепость Кожина','Поход Слеера','Ночной город','Гринч'];
  names.forEach((name,i)=>items.push(action((i+1)+'   '+name,()=>{
   // A deliberate episode choice starts afresh; retry above uses the checkpoint.
   selectEpisode(i+1,()=>{if(i===0){mode='intro';play()}else if(i===1)showTree();else launchCity(false,i===3)})
  })));
  items.push(action('Музыка  ·  '+(musicOn?'вкл':'выкл'),toggleMusic),action('Выйти из VR',exit));
  return items
 }
 function panelKey(){return loader.open?'loading':mode==='playing'&&showMap?'map':mode}
 function choices(){
  const key=panelKey(),items=options();
  if(menuKey!==key){selection=0;menuKey=key}
  if(selection>=items.length)selection=0;
  return items
 }
 function navigate(delta){
  const items=choices();
  if(items.length)selection=(selection+delta+items.length)%items.length
 }
 function choose(){choices()[selection]?.run()}
 function paint(g,key,time){
  const playing=key==='playing',movie=key==='movie';
  const dirtyKey=[key,selection,musicOn,film?.id,player?.hp,player?.ammo,$('loadLabel').textContent,$('loadAgain').hidden].join('|');
  if(dirtyKey===lastPanelKey&&time-frameStamp<(movie?33:playing?70:125))return false;
  lastPanelKey=dirtyKey;frameStamp=time;
  g.clearRect(0,0,1024,640);
  const ink='#0b1021',lime='#bcff55',gold='#ffdb83';
  function text(str,x,y,size,color='#fff',maxWidth=962,align='center'){
   g.font='bold '+size+'px Arial';g.fillStyle=color;g.textAlign=align;
   g.fillText(str,x,y,maxWidth)
  }
  if(playing){
   const hp=player.hp,id=activeWeapon();
   box(g,'#070d1cc9',233,557,558,58);
   box(g,charge?'#4ed2fb':lime,233,611,558*(1-charge/dashCooldown),4);
   text('♥ '+hp+'   /   '+weapons[id].name+'   '+(id?player.ammo:'∞'),512,596,33,hp<=30?'#ff837b':lime,530);
   const alert=canInvite()?'A  ·  Позвать Воеслава':!$('message').hidden?$('message').textContent:'';
   if(alert){box(g,'#081127db',166,492,692,46);text(alert,512,524,26,gold,666)}
   if(!$('boss').hidden){
    box(g,ink,205,20,614,72);text($('bossName').textContent+'  ·  '+$('warning').textContent,512,58,27,gold,590);
    box(g,'#e83656',219,72,586*$('life').value/$('life').max,9)
   }else{
    const goal=$('objective').textContent.split('\n').slice(0,2).join('   ');
    box(g,'#081127d9',141,21,742,48);text(goal,512,55,26,'#edeeff',709);
    if(!$('compass').hidden){
     g.save();g.translate(375,96);g.rotate(parseFloat($('needle').style.transform.slice(7))||0);
     text('▲',0,10,26,lime);g.restore();text($('waypoint').textContent,536,105,24,gold,260)
    }
   }
   if(hurt>0){g.strokeStyle='#ff3e47bd';g.lineWidth=16;g.strokeRect(0,0,1024,640)}
   return true
  }
  box(g,ink,0,0,1024,640);
  if(key==='map'){
   const old=ctx,ow=w,oh=h;
   try{ctx=g;w=1024;h=640;map()}finally{ctx=old;w=ow;h=oh}
   text('X  ·  Закрыть карту',512,31,23,lime);return true
  }
  if(movie){
   g.drawImage(screen.canvas,0,0,1024,576);
   box(g,'#060915ea',0,506,1024,134);
   text($('speaker').textContent,512,547,27,gold);
   text($('caption').textContent,512,590,34);
   text('A  ·  Пропустить',512,625,20,lime);return true
  }
  const items=choices(),tree=key==='tree';
  const title=tree?'Поход Слеера':key==='ending'?'Поход состоялся':key==='loading'?$('loadLabel').textContent:$('episode').textContent;
  text(title,512,59,39,lime);
  const desc=tree?'Выбери следующую сферу':key==='ending'?$('endStats').textContent:key==='loading'?'':$('story').textContent.split('\n')[0];
  text(desc,512,103,26,gold);
  if(key==='loading'&&!items.length){
   box(g,'#354362',112,300,800,20);box(g,lime,112,300,800*loadProgress.value/loadProgress.max,20);return true
  }
  const row=min(70,427/max(1,items.length));
  items.forEach((item,i)=>{
   const y=132+i*row,chosen=i===selection;
   box(g,chosen?lime:'#1d2943',46,y,490,row-6);
   text(item.name,68,y+row*.6,26,chosen?ink:'#eff5ff',446,'left')
  });
  if(tree&&openSpheres()[selection]){
   const id=openSpheres()[selection];
   if(nextSphere()!==id)selectTrail(id);
   g.drawImage($('lineup'),559,158,430,172);
   text(trips[id].place,775,382,32,gold,440);
   text(trips[id].gift,775,437,28,lime,440);
   text(trips[id].task,775,496,26,'white',430)
  }else{
   const hints=['Левый стик   ·   ходьба','Правый стик   ·   поворот 30°','Правый курок   ·   огонь','Хват   ·   рывок','A   ·   действие     B   ·   пауза','X   ·   карта     Y   ·   центр','Клавиатура   ·   WASD и пробел'];
   hints.forEach((s,i)=>text(s,777,179+i*54,25,i===6?gold:'#c3dcff',419))
  }
  text('Стик ↑ ↓ или стрелки      •      A, курок или Enter для выбора',512,605,25,gold);
  return true
 }
 return state
})();
