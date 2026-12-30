(async () => {
  const $=id=>document.getElementById(id);
  const view=$("view"), keys=new Set();
  const preview=(globalThis.PREVIEW || location.search.includes("preview")) && parent!==window;
  const touch=matchMedia("(pointer:coarse)").matches;
  let g,renderer,last=0,mode="loading",map=false,sound=true,audio,startIndex=0,initialWeapon=0,raf;
  let stick,look,trigger,turn=0,forward=0,right=0,tap=false,dash=false;
  function clear(){
    keys.clear();stick=look=trigger=null;turn=forward=right=0;map=tap=dash=false;
    $("stick").hidden=true;
  }
  function pause(){
    if(mode==="playing") screen("paused");
  }
  function screen(next) {
    cancelAnimationFrame(raf);
    mode=next;clear();document.exitPointerLock?.();
    $("menu").hidden=false;$("hud").hidden=true;
    const level=LEVELS[g.index];
    const info={
      start:[level.name,GAME.title,preview?level.story:GAME.intro,"Начать игру"],
      paused:[GAME.title,"Пауза",level.story,"Продолжить"],
      dead:[level.name,GAME.defeat||"Поражение",level.story,g.save?"С контрольной точки":"Повторить"],
      next:["Уровень "+(g.index+2),LEVELS[g.index+1]?.name,LEVELS[g.index+1]?.story,"Дальше →"],
      end:[GAME.title,"Финал",GAME.ending,"Сыграть снова"]
    }[mode];
    ["label","title","text","play"].forEach((id,i)=>$(id).textContent=info[i]||"");
    $("play").hidden=$("sound").hidden=false;
    $("reset").hidden=mode!=="paused";
    $("help").textContent=touch?"Слева движение, справа обзор. Удерживайте ◎ для огня."+(GAME.dash?" Кнопка » для рывка.":""):
      "WASD  движение    /    мышь  обзор    /    ЛКМ  огонь\n"+(GAME.dash?"Shift  рывок    /    ":"")+"M  карта    /    P  пауза";
    renderer.draw(g,false,mode==="start"||mode==="end");
  }
  function start(index,weapon=0) {
    initialWeapon=weapon;g=Kit.create(index,weapon);
    $("level").textContent=(index+1)+" / "+LEVELS.length+"  ·  "+LEVELS[index].name;
  }
  function play(){
    if(mode==="playing"||mode==="loading")return;
    if(mode==="dead") {
      if(g.save) g=Kit.retry(g);
      else start(g.index,initialWeapon);
    }
    if(mode==="next") start(g.index+1,g.player.weapon);
    if(mode==="end") start(startIndex);
    if(window.AudioContext && sound) {
      audio??=new AudioContext(); audio.resume().catch(()=>{});
    }
    if(mode==="start"&&LEVELS[g.index].story) {
      g.notice=LEVELS[g.index].story;g.until=3.8;
    }
    clear();mode="playing";last=performance.now();
    $("menu").hidden=true;$("hud").hidden=false;
    if(!touch && !preview) view.requestPointerLock?.()?.catch(()=>{});
    raf=requestAnimationFrame(frame);
  }
  function sfx(type){
    if(!audio||!sound)return;
    const tone=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
    tone.type=type==="take"?"sine":"triangle";
    tone.frequency.value=({fire:230,hurt:120,take:680,volley:380,kill:80,dash:540})[type];
    tone.frequency.exponentialRampToValueAtTime(type==="take"?1050:32,t+.12);
    gain.gain.value=.085;gain.gain.exponentialRampToValueAtTime(.001,t+.15);
    tone.connect(gain).connect(audio.destination);tone.start();tone.stop(t+.16);
  }
  function set(id,text){if($(id).textContent!==text)$(id).textContent=text;}
  function hud(){
    const bosses=Kit.bosses(g),boss=bosses.find(o=>o.active);
    const goals=[];
    if(g.keys<g.total) goals.push((LEVELS[g.index].objective||"Собрать")+" "+g.keys+"/"+g.total);
    if(bosses.length) goals.push(bosses.length===1?bosses[0].def.name:"Цель × "+bosses.length);
    set("goal",goals.join(" · ")||Kit.lock(g)||"К выходу ↑");
    set("hp","+ "+g.player.hp);
    $("charge").style.transform="scaleX("+(1-g.player.recharge/1.6)+")";
    $("dash").disabled=g.player.recharge>0;
    set("weapon",GAME.weapons[g.player.weapon].name);
    set("notice",map?"Маршрут до ближайшей цели":g.time<g.until?g.notice:"");
    $("boss").hidden=!boss;
    if(boss) {
      $("boss").firstChild.textContent=boss.def.name;
      $("boss").lastChild.style.width=100*boss.hp/boss.def.hp+"%";
    }
  }
  const key=k=>Number(keys.has(k));
  function frame(t) {
    if(mode!=="playing")return;
    const dt=Math.max(0,Math.min(.06,(t-last)/1000));last=t;
    const steps=Math.max(1,Math.ceil(dt*90));
    const input={
      forward:forward+key("KeyW")+key("ArrowUp")-key("KeyS")-key("ArrowDown"),
      right:right+key("KeyD")-key("KeyA"),
      turn:(turn+(key("ArrowRight")-key("ArrowLeft"))*dt*2.7)/steps,
      dash:!map&&dash,fire:!map&&(tap||trigger!=null||key("Space"))
    };
    turn=0;tap=dash=false;
    for(let i=0;i<steps;i++)Kit.step(g,dt/steps,input);
    g.events.splice(0).forEach(sfx);
    if(g.status==="dead") return screen("dead");
    if(g.status==="complete") return screen(g.index+1===LEVELS.length||preview?"end":"next");
    renderer.draw(g,map);hud();raf=requestAnimationFrame(frame);
  }
  $("play").onclick=play;
  $("reset").onclick=()=>{start(startIndex);screen("start");};
  $("pause").onclick=pause;
  $("dash").onclick=()=>dash=true;
  $("map").onclick=()=>map=!map;
  $("sound").onclick=()=>{sound=!sound;$("sound").textContent=sound?"Звук вкл.":"Звук выкл.";};
  document.addEventListener("keydown",e=>{
    if(e.repeat)return;
    if(e.code==="KeyP"||e.code==="Escape") {
      if(mode==="paused"&&e.code==="KeyP")play();else pause();
      return;
    }
    if(mode!=="playing")return;
    if(e.key==="Shift")dash=true;
    if(e.code==="KeyM")map=!map;
    if(e.code==="Space"){tap=true;e.preventDefault();}
    keys.add(e.code);
  });
  document.addEventListener("keyup",e=>keys.delete(e.code));
  document.addEventListener("pointerlockchange",()=>{if(!document.pointerLockElement)pause();});
  addEventListener("blur",pause);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
  function moveStick(e){
    const x=e.clientX-stick.x,y=e.clientY-stick.y,k=Math.max(33,Math.hypot(x,y));
    right=x/k;forward=-y/k;
    $("stick").firstElementChild.style.transform="translate("+right*30+"px,"+(-forward*30)+"px)";
  }
  document.addEventListener("pointerdown",e=>{
    if(mode!=="playing"||e.button!==0||!(e.target===view||e.target===$("fire")))return;
    if(e.pointerType!=="mouse") {
      document.body.classList.add("touch");
      e.target.setPointerCapture(e.pointerId);
      if(e.target===$("fire")) {trigger=e.pointerId;tap=true;}
      else if(e.clientX<innerWidth*.45&&!stick) {
        stick={id:e.pointerId,x:e.clientX,y:e.clientY};
        $("stick").hidden=false;
        $("stick").style.left=(stick.x-48)+"px";$("stick").style.top=(stick.y-48)+"px";
        moveStick(e);return;
      }
    } else {trigger=e.pointerId;tap=true;}
    if(!look)look={id:e.pointerId,x:e.clientX};
  });
  document.addEventListener("pointermove",e=>{
    if(mode!=="playing")return;
    if(e.pointerId===stick?.id)moveStick(e);
    else if(document.pointerLockElement===view)turn+=e.movementX*.003;
    else if(e.pointerId===look?.id) {
      turn+=(e.clientX-look.x)*4.4/innerWidth;look.x=e.clientX;
    }
  });
  function up(e){
    if(e.pointerId===stick?.id){stick=null;forward=right=0;$("stick").hidden=true;}
    if(e.pointerId===look?.id)look=null;
    if(e.pointerId===trigger)trigger=null;
  }
  for(const name of ["pointerup","pointercancel","lostpointercapture"])document.addEventListener(name,up);
  try {
    if(preview) {
      const data=await new Promise(resolve=>{
        addEventListener("message",e=>{if(e.source===parent&&e.data?.levels) resolve(e.data);});
        parent.postMessage("ready","*");
      });
      globalThis.LEVELS=data.levels;startIndex=data.index;
      Object.assign(GAME,data.settings);
    }
    const errors=Kit.check(LEVELS);
    if(errors.length)throw Error(errors.slice(0,4).join("\n"));
    document.body.classList.toggle("touch",touch);
    $("dash").hidden=$("charge").hidden=!GAME.dash;
    document.title=GAME.title;
    document.documentElement.style.setProperty("--accent",GAME.accent);
    renderer=await Kit.renderer(view);
    start(startIndex);screen("start");
    addEventListener("resize",()=>{clear();renderer.resize();renderer.draw(g,false,mode==="start"||mode==="end");});
  } catch(e) {
    $("title").textContent="Ошибка";
    $("label").textContent="Проверьте проект";
    $("text").textContent=e.message;
  }
})();
