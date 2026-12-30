// Same rules in the game, map editor and Node commands.
globalThis.Kit = (() => {
  const starts = ">v<^";
  function catalog() {
    const actors = {}, resolving = new Set();
    function resolve(id) {
      if (Object.hasOwn(actors,id)) return actors[id];
      if (!Object.hasOwn(GAME.actors,id)) throw Error("Нет прототипа "+id);
      if (resolving.has(id)) throw Error("Цикл base: "+[...resolving,id].join(" → "));
      resolving.add(id);
      const {base,...fields} = GAME.actors[id];
      const result = base === undefined ? fields : {...resolve(base),...fields};
      resolving.delete(id);
      return actors[id] = result;
    }
    Object.keys(GAME.actors).forEach(resolve);
    return actors;
  }
  function assets() {
    const defs = [...Object.values(GAME.walls), ...Object.values(catalog()), ...GAME.weapons];
    return [...new Set([GAME.cover,...defs.flatMap(d => [d.image,d.attackImage])].filter(Boolean))];
  }
  const solid = (x,y,map) => {
    const cell = map[Math.floor(y)]?.[Math.floor(x)];
    return cell === undefined || Object.hasOwn(GAME.walls, cell);
  };
  const open = map => map.map(row=>[...row].map(c=>GAME.walls[c]?.gate?".":c).join(""));
  // One breadth-first search per player cell, as in Kapusta's cityDistances.
  function distances(map, start) {
    const width=map[0].length, dist=new Int32Array(width*map.length).fill(-1);
    const queue=[start];
    dist[start]=0;
    for (const k of queue) {
      for (const n of [k+1,k-1,k+width,k-width]) {
        if (dist[n]!==-1 || Math.abs(n%width-k%width)>1 || solid(n%width,n/width,map)) continue;
        dist[n]=dist[k]+1;
        queue.push(n);
      }
    }
    return dist;
  }
  function check(levels) {
    const errors = [];
    const need = (condition,msg) => { if(!condition) errors.push(msg); };
    const text = s => typeof s==="string" && s.trim();
    const positive = n => Number.isFinite(n) && n>0;
    const sky = s => s===undefined || ["deck","orbit"].includes(s);
    const art = d => text(d.name) && text(d.image);
    let actors;
    try { actors=catalog(); } catch(e) { return [e.message]; }
    const seen = new Set("."+starts);
    need(text(GAME.title) && /^#[\da-f]{6}$/i.test(GAME.accent), "Проверьте title и accent (#rrggbb)");
    need(GAME.cover===undefined || text(GAME.cover),"Проверьте cover");
    need(positive(GAME.speed) && positive(GAME.health) && sky(GAME.sky), "Проверьте speed, health и sky");
    need(GAME.dash===undefined || (Number.isFinite(GAME.dash)&&GAME.dash>=0), "Проверьте dash");
    need(GAME.weapons.length, "Нет оружия");
    GAME.weapons.forEach((w,i) => need(art(w) && [w.damage,w.delay,w.range].every(positive)
      && Number.isInteger(w.shots) && w.shots>0 && (w.spread===undefined || positive(w.spread)), "Проверьте оружие "+i));
    for (const [id,a] of [...Object.entries(GAME.walls), ...Object.entries(actors)]) {
      need(/^[!-~]$/.test(id) && !seen.has(id), "Занятый или неверный символ "+id);
      seen.add(id);
      need(art(a), "Нужны image и name у "+id);
      if (!actors[id]) {
        if("gate" in a) need(typeof a.gate==="boolean","Проверьте gate у "+id);
        continue;
      }
      need(["exit","key","heal","prop","enemy","weapon","checkpoint"].includes(a.kind) && positive(a.size), "Проверьте kind и size у "+id);
      if(a.kind==="weapon") need(Number.isInteger(a.value) && GAME.weapons[a.value], "Нет оружия у "+id);
      if(a.kind==="heal") need(positive(a.value), "Нужно value у "+id);
      if("boss" in a) need(a.kind==="enemy" && typeof a.boss==="boolean","Проверьте boss у "+id);
      if(a.kind==="enemy") {
        need(["melee","shot","fan"].includes(a.attack) && [a.hp,a.delay,a.damage].every(positive)
          && Number.isFinite(a.speed) && a.speed>=0, "Проверьте атаку и параметры "+id);
        for(const k of ["shots","rageShots"]) if(k in a) need(Number.isInteger(a[k]) && positive(a[k]), "Проверьте "+id+"."+k);
        for(const k of ["bulletSpeed","windup","rageDelay","phase","spread"]) if(k in a) need(positive(a[k]), "Проверьте "+id+"."+k);
        if("phase" in a) need(a.phase<1, "phase должна быть меньше 1 у "+id);
      }
    }
    if(!Array.isArray(levels)||!levels.length) return [...errors,"Нужен хотя бы один уровень"];
    levels.forEach(({name,map,sky:style},i) => {
      const error = msg => errors.push("Уровень "+(i+1)+" · "+msg);
      if(!text(name)) error("Нужно название");
      if(!sky(style)) error("Проверьте sky");
      if(!Array.isArray(map) || map.length<3 || map.some(s=>typeof s!=="string" || s.length!==map[0].length || s.length<3)) {
        error("Карта должна быть прямоугольной, минимум 3 × 3"); return;
      }
      const spawn=[], targets=[];
      let exits=0;
      map.forEach((row,y)=>[...row].forEach((ch,x)=>{
        if(!seen.has(ch)) error("Неизвестный символ «"+ch+"» в "+(x+1)+","+(y+1));
        if((!x||!y||x===row.length-1||y===map.length-1) && (!GAME.walls[ch]||GAME.walls[ch].gate))
          error("Граница открыта в "+(x+1)+","+(y+1));
        if(starts.includes(ch)) spawn.push(x+map[0].length*y);
        const a=actors[ch];
        if(a?.kind==="exit") exits++;
        if(a?.boss || ["key","exit","checkpoint"].includes(a?.kind)) targets.push([x,y,ch]);
      }));
      if(exits!==1) error("Нужен ровно один выход");
      if(spawn.length!==1) return error("Нужен ровно один старт");
      const closed=distances(map,spawn[0]), opened=distances(open(map),spawn[0]);
      for(const [x,y,ch] of targets) {
        const k=x+y*map[0].length;
        if(opened[k]<0) error("Нет пути к "+ch+" в "+(x+1)+","+(y+1));
        else if(actors[ch].kind==="key" && closed[k]<0) error("Ключ за закрытой дверью в "+(x+1)+","+(y+1));
      }
    });
    return errors;
  }
  function create(index, weapon=0) {
    const level=LEVELS[index], actors=catalog();
    const g={index,vars:{},map:level.map,actors:[],bullets:[],effects:[],time:0,total:0,keys:0,
      status:"playing",notice:"",until:0,flash:0,hit:0,shot:0,walk:0,events:[]};
    level.map.forEach((row,j)=>[...row].forEach((ch,i)=>{
      const x=i+.5,y=j+.5,def=actors[ch];
      if(starts.includes(ch)) g.player={x,y,a:starts.indexOf(ch)*Math.PI/2,hp:GAME.health,weapon,cool:0,dash:0,recharge:0};
      if(def) {
        g.actors.push({x,y,id:ch,def,hp:def.hp,cool:0.7,flash:0});
        if(def.kind==="key") g.total++;
      }
    }));
    if(!g.total) g.map=open(g.map);
    Kit.hooks.start?.(g);
    return g;
  }
  function cast(map,px,py,dx,dy) {
    let x=Math.floor(px), y=Math.floor(py);
    const sx=dx<0?-1:1, sy=dy<0?-1:1, ax=1/Math.abs(dx), ay=1/Math.abs(dy);
    let tx=dx===0?Infinity:(sx<0?px-x:x+1-px)*ax;
    let ty=dy===0?Infinity:(sy<0?py-y:y+1-py)*ay;
    if(!dx&&!dy) return {z:Infinity};
    while(true) {
      const side=ty<tx, z=side?ty:tx;
      if(side){y+=sy;ty+=ay;}else{x+=sx;tx+=ax;}
      if(solid(x,y,map)) {
        const u=side?px+dx*z:py+dy*z;
        return {z,side,u:u-Math.floor(u),tile:map[y]?.[x]};
      }
    }
  }
  const bosses = g => g.actors.filter(o=>o.def.boss&&!o.gone);
  const lock = g => Kit.hooks.lock?.(g) || "";
  const unlocked = g => g.keys===g.total && !bosses(g).length && !lock(g);
  function levelSource(levels) {
    const rows=levels.map(({map,...rest})=>{
      const meta=JSON.stringify(rest).slice(0,-1);
      return "  "+meta+', "map":[\n'+map.map(row=>"    "+JSON.stringify(row)).join(",\n")+"\n  ]}";
    });
    return '// @ts-check\n/** @type {import("./engine/content").Level[]} */\nglobalThis.LEVELS = [\n'+rows.join(",\n")+"\n];\n";
  }
  function gameSource(game) {
    const encode=value=>JSON.stringify(value);
    const fields=Object.entries(game).map(([k,v])=>{
      if(k==="weapons")return k+": [\n    "+v.map(encode).join(",\n    ")+"\n  ]";
      if(["walls","actors"].includes(k))return k+": {\n    "+Object.entries(v).map(([key,d])=>encode(key)+": "+encode(d)).join(",\n    ")+"\n  }";
      return k+": "+encode(v);
    });
    const head='// @ts-check\n/** @type {import("./engine/content").Game} */\n';
    return head+"globalThis.GAME = {\n  "+fields.join(",\n  ")+"\n};\n";
  }
  return {starts,solid,cast,check,create,bosses,unlocked,catalog,assets,open,distances,levelSource,gameSource,hooks:{},lock};
})();
