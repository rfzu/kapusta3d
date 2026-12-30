(() => {
  const $=id=>document.getElementById(id);
  const grid=$("grid"),ctx=grid.getContext("2d"),box=$("viewport");
  const arrows=["→","↓","←","↑"];
  const firstWall=Object.keys(GAME.walls).find(k=>!GAME.walls[k].gate);
  const actors=Kit.catalog();
  const exit=Object.keys(actors).find(k=>actors[k].kind==="exit");
  const tools={".":{name:"Пол",icon:"·"},...GAME.walls,...actors};
  [...Kit.starts].forEach((id,i)=>tools[id]={name:"Старт",icon:arrows[i]});
  const images={},buttons={},undo=[],redo=[];
  const storageKey="fps-kit:"+location.pathname+":"+GAME.title;
  let index=0,brush=firstWall,unit=32,zoom=0,drag=null,valid=false,changed=false;
  const current=()=>LEVELS[index];
  const fields=["title","intro","ending","health","speed","accent"];
  const settings=()=>Object.fromEntries(fields.map(k=>[k,GAME[k]]));
  const snapshot=()=>JSON.stringify({levels:LEVELS,index,settings:settings()});
  function apply(s){
    const data=JSON.parse(s);
    globalThis.LEVELS=data.levels;index=data.index;
    if(data.settings)for(const k of fields)GAME[k]=data.settings[k];
  }
  $("settings").onclick=()=>{
    for(const k of fields)$("gameForm").elements[k].value=GAME[k]??"";
    $("config").showModal();
  };
  $("cancel").onclick=()=>$("config").close();
  $("gameForm").onsubmit=e=>{
    e.preventDefault();checkpoint();
    for(const k of fields){
      const input=e.target.elements[k];
      GAME[k]=input.type==="number"?input.valueAsNumber:input.value;
    }
    $("config").close();refresh();
    if(e.submitter===$("configSave"))download("game.js","text/javascript",Kit.gameSource(GAME));
  };
  function checkpoint(){
    const s=snapshot();
    if(undo.at(-1)!==s)undo.push(s);
    if(undo.length>60)undo.shift();
    redo.length=0;
  }
  function saveDraft(){
    changed=true;
    try{
      localStorage.setItem(storageKey,snapshot());
      $("draft").textContent=globalThis.GAME_SHELL?"Черновик сохранён. Для запуска отдельно скачайте игру.":"Черновик сохранён. Экспортируйте изменённые файлы.";
      $("restore").hidden=true;
    } catch { $("draft").textContent="Хранилище недоступно. Скачайте levels.js до закрытия."; }
  }
  function validate(){
    const errors=Kit.check(LEVELS);
    valid=!errors.length;
    $("test").disabled=$("save").disabled=$("export").disabled=!valid;
    $("validation").textContent=errors[0]||"✓ Все цели достижимы";
    $("validation").classList.toggle("error",!valid);
    $("validation").title=errors.join("\n");
    $("undo").disabled=!undo.length;$("redo").disabled=!redo.length;
  }
  function draw(){
    const map=current().map;
    if(!map.length)return;
    const cols=Math.max(...map.map(row=>row.length));
    const fit=Math.floor(Math.min((box.clientWidth-38)/cols,(box.clientHeight-38)/map.length));
    unit=zoom||Math.max(6,Math.min(64,fit));
    grid.width=cols*unit;grid.height=map.length*unit;
    ctx.imageSmoothingEnabled=false;
    map.forEach((row,y)=>[...row].forEach((id,x)=>{
      const def=tools[id],X=x*unit,Y=y*unit;
      ctx.fillStyle=def?.color||(!def?"#9e3848":(x+y)%2?"#1b2430":"#1d2835");
      ctx.fillRect(X,Y,unit-1,unit-1);
      const img=images[id];
      if(GAME.walls[id] && !GAME.walls[id].gate) {
        ctx.fillStyle="#ffffff24";ctx.fillRect(X,Y,unit-1,2);
        if(id!==firstWall) {
          ctx.fillStyle="#ffffff4a";
          ctx.fillRect(X+unit*.25,Y+unit*.25,unit*.5,unit*.5);
        }
      } else if(img?.naturalWidth){
        const scale=(unit*.91)/Math.max(img.naturalWidth,img.naturalHeight);
        const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
        ctx.drawImage(img,X+(unit-w)/2,Y+(unit-h)/2,w,h);
      } else if(id!=="."){
        ctx.fillStyle="#8affea";ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.font="bold "+Math.floor(unit*.76)+"px monospace";
        ctx.fillText(def?.icon||id,X+unit/2,Y+unit/2);
      }
    }));
  }
  function button(parent,text,title,action){
    const b=document.createElement("button");
    b.textContent=text;b.title=title;b.onclick=action;parent.append(b);return b;
  }
  function select(id){
    if(!tools[id])return;
    brush=id;
    for(const k in buttons)buttons[k].classList.toggle("on",k===brush);
    $("tool").textContent=tools[id].name+"  ["+id+"]";
  }
  function group(label,ids){
    const caption=document.createElement("small");
    caption.textContent=label;$("tools").append(caption);
    for(const id of ids) {
      const t=tools[id],b=buttons[id]=button($("tools"),t.name,t.name+" ["+id+"]",()=>select(id));
      const code=document.createElement("code");code.textContent=id;
      if(t.image){
        const img=images[id]=new Image();
        img.alt="";img.onload=draw;img.src=globalThis.PACK?.[t.image]??t.image;b.prepend(img);
      } else {
        const icon=document.createElement("b");icon.textContent=t.icon;b.prepend(icon);
      }
      b.prepend(code);
    }
  }
  group("Планировка",[".",...Object.keys(GAME.walls)]);
  group("Направление старта",[...Kit.starts]);
  group("Объекты",Object.keys(actors).filter(k=>actors[k].kind!=="enemy"));
  group("Противники",Object.keys(actors).filter(k=>actors[k].kind==="enemy"));
  select(brush);
  function list(){
    $("levels").replaceChildren();
    LEVELS.forEach((l,i)=>{
      const b=button($("levels"),l.name||"Без названия",l.name,()=>{index=i;refresh(false);});
      const n=document.createElement("code");
      n.textContent=String(i+1).padStart(2,"0");b.prepend(n);
      b.classList.toggle("on",i===index);
    });
  }
  function refresh(dirty=true){
    $("project").textContent=GAME.title;
    const l=current();
    $("name").value=l.name;$("story").value=l.story||"";
    $("objective").value=l.objective||"";
    $("sky").value=l.sky||"";
    $("width").value=l.map[0].length;$("height").value=l.map.length;
    $("earlier").disabled=index===0;$("later").disabled=index===LEVELS.length-1;
    $("delete").disabled=LEVELS.length===1;
    $("pos").textContent=l.map[0].length+" × "+l.map.length;
    list();validate();draw();
    if(dirty)saveDraft();
  }
  function history(from,to){
    if(!from.length)return;
    to.push(snapshot());apply(from.pop());refresh();
  }
  $("undo").onclick=()=>history(undo,redo);
  $("redo").onclick=()=>history(redo,undo);
  $("sky").onchange=()=>{
    checkpoint();
    if($("sky").value)current().sky=$("sky").value;
    else delete current().sky;
    refresh();
  };
  for(const field of ["name","story","objective"]) {
    $(field).onfocus=()=>$(field).dataset.fresh="yes";
    $(field).oninput=()=>{
      if($(field).dataset.fresh){checkpoint();delete $(field).dataset.fresh;}
      current()[field]=$(field).value;
      list();validate();saveDraft();
    };
  }
  function blank(w,h){
    const border=firstWall.repeat(w);
    const rows=[border,...Array(h-2).fill(firstWall+".".repeat(w-2)+firstWall),border];
    rows[1]=firstWall+">"+".".repeat(w-4)+exit+firstWall;
    return rows;
  }
  $("add").onclick=()=>{
    checkpoint();LEVELS.push({name:"Новый уровень",story:"",map:blank(16,12)});
    index=LEVELS.length-1;refresh();
  };
  $("clone").onclick=()=>{
    checkpoint();const l=structuredClone(current());l.name+=" · копия";
    LEVELS.splice(++index,0,l);refresh();
  };
  $("delete").onclick=()=>{
    if(LEVELS.length<2||!confirm("Удалить уровень «"+current().name+"»?"))return;
    checkpoint();LEVELS.splice(index,1);index=Math.min(index,LEVELS.length-1);refresh();
  };
  function reorder(delta){
    checkpoint();const l=LEVELS.splice(index,1)[0];index+=delta;LEVELS.splice(index,0,l);refresh();
  }
  $("earlier").onclick=()=>reorder(-1);$("later").onclick=()=>reorder(1);
  $("resize").onclick=()=>{
    const w=Number($("width").value),h=Number($("height").value);
    if(![w,h].every(n=>Number.isInteger(n)&&n>=5&&n<=96)) return alert("Размеры от 5 до 96 клеток");
    const old=current().map;
    if((h<old.length||w<old[0].length)&&!confirm("Обрезать карту справа и снизу?"))return;
    checkpoint();
    current().map=blank(w,h).map((row,y)=>{
      if(!y||y===h-1)return row;
      const inside=y<old.length-1?old[y].slice(1,-1):"";
      return firstWall+inside.slice(0,w-2).padEnd(w-2,".")+firstWall;
    });
    refresh();
  };
  $("plus").onclick=()=>{zoom=Math.min(96,unit+5);draw();};
  $("minus").onclick=()=>{zoom=Math.max(6,unit-5);draw();};
  $("fit").onclick=()=>{zoom=0;draw();};
  function cell(e) {
    const b=grid.getBoundingClientRect();
    return [Math.floor((e.clientX-b.left)/unit),Math.floor((e.clientY-b.top)/unit)];
  }
  function paint(x,y,id){
    const map=current().map;
    if(!map[y]?.[x]||map[y][x]===id)return;
    if(Kit.starts.includes(id)||tools[id].kind==="exit"){
      const spawn=Kit.starts.includes(id);
      map.forEach((row,j)=>map[j]=[...row].map(ch=>(spawn?Kit.starts.includes(ch):tools[ch]?.kind==="exit")?".":ch).join(""));
    }
    map[y]=map[y].slice(0,x)+id+map[y].slice(x+1);
  }
  grid.oncontextmenu=e=>e.preventDefault();
  grid.onpointerdown=e=>{
    if(drag||![0,2].includes(e.button))return;
    const [x,y]=cell(e);
    if(e.shiftKey)return select(current().map[y]?.[x]);
    grid.setPointerCapture(e.pointerId);checkpoint();
    drag={x,y,pointer:e.pointerId,id:e.button===2?".":brush};
    paint(x,y,drag.id);draw();
  };
  grid.onpointermove=e=>{
    const [x,y]=cell(e);
    $("pos").textContent=(x+1)+" / "+(y+1);
    if(!drag||drag.pointer!==e.pointerId)return;
    const n=Math.max(Math.abs(x-drag.x),Math.abs(y-drag.y));
    for(let i=1;i<=n;i++)paint(Math.round(drag.x+(x-drag.x)*i/n),Math.round(drag.y+(y-drag.y)*i/n),drag.id);
    drag.x=x;drag.y=y;draw();
  };
  grid.onlostpointercapture=()=>{drag=null;validate();saveDraft();};
  document.onkeydown=e=>{
    if(e.target.matches("input,textarea,select")||$("preview").open)return;
    if(e.ctrlKey||e.metaKey){
      if(e.code==="KeyZ"||e.code==="KeyY"){
        e.preventDefault();$(e.code==="KeyY"||e.shiftKey?"redo":"undo").click();
      }
    } else if(!e.altKey&&tools[e.key])select(e.key);
  };
  function download(name,type,text){
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([text],{type:type+";charset=utf-8"}));
    a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  }
  function standalone(preview=false){
    const [before,after]=globalThis.GAME_SHELL;
    const data=value=>JSON.stringify(value).replaceAll("<","\\u003c");
    return before+"globalThis.PACK="+data(globalThis.PACK)+";Object.assign(GAME,"+data(settings())+");globalThis.PREVIEW="+preview+
      ";globalThis.LEVELS="+data(LEVELS)+";"+after;
  }
  $("export").hidden=!globalThis.GAME_SHELL;
  $("export").onclick=()=>{if(valid)download("index.html","text/html",standalone());};
  $("save").onclick=()=>{
    if(!valid)return;
    download("levels.js","text/javascript",Kit.levelSource(LEVELS));
    $("info").showModal();
  };
  const frame=document.querySelector("iframe");
  $("test").onclick=()=>{
    if(!valid)return;
    $("preview").showModal();
    if(globalThis.GAME_SHELL)frame.srcdoc=standalone(true);
    else frame.src="index.html?preview";
  };
  addEventListener("message",e=>{
    if(e.source===frame.contentWindow&&e.data==="ready"&&$("preview").open)
      e.source.postMessage({levels:LEVELS,index,settings:settings()},"*");
  });
  $("back").onclick=()=>$("preview").close();
  $("preview").onclose=()=>{frame.removeAttribute("srcdoc");frame.src="about:blank";};
  $("draft").textContent="Изменения сохраняются в этом браузере.";
  try {
    const saved=localStorage.getItem(storageKey);
    if(saved && saved!==snapshot()) {
      $("draft").textContent="Есть другой черновик. Первая правка заменит его.";
      $("restore").hidden=false;
      $("restore").onclick=()=>{if(!changed){checkpoint();apply(saved);refresh();}};
    }
  } catch { $("draft").textContent="Локальное сохранение недоступно."; }
  new ResizeObserver(draw).observe(box);refresh(false);
})();
