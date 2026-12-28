// Общий код для игры, редактора и проверок Node.
globalThis.Kit = (() => {
  const starts = ">v<^";
  const directions = [[1,0],[0,1],[-1,0],[0,-1]];
  const solid = (x,y,map) => {
    const cell = map[Math.floor(y)]?.[Math.floor(x)];
    return cell === undefined || Object.hasOwn(GAME.walls, cell);
  };
  function check(levels) {
    const errors = [];
    const need = (condition,msg) => { if(!condition) errors.push(msg); };
    const positive = n => Number.isFinite(n) && n>0;
    const entries = [...Object.entries(GAME.walls), ...Object.entries(GAME.actors)];
    const seen = new Set("."+starts);
    need(positive(GAME.speed) && positive(GAME.health), "Проверьте speed и health");
    need(GAME.weapons.length, "Нет оружия");
    GAME.weapons.forEach((w,i) => need(w.name && w.image && [w.damage,w.delay,w.range].every(positive)
      && Number.isInteger(w.shots) && w.shots>0, "Проверьте оружие "+i));
    for (const [id,a] of entries) {
      need(/^[!-~]$/.test(id) && !seen.has(id), "Занятый или неверный символ "+id);
      seen.add(id);
      need(a.image && a.name, "Нужны image и name у "+id);
      if (!GAME.actors[id]) continue;
      need(["exit","key","heal","prop","enemy","weapon"].includes(a.kind) && positive(a.size), "Проверьте kind и size у "+id);
      if(a.kind==="weapon") need(Number.isInteger(a.value) && GAME.weapons[a.value], "Нет оружия у "+id);
      if(a.kind==="heal") need(positive(a.value), "Нужно value у "+id);
      if(a.kind==="enemy") {
        need(["melee","shot","fan"].includes(a.attack) && [a.hp,a.delay,a.damage].every(positive)
          && Number.isFinite(a.speed) && a.speed>=0, "Проверьте атаку и параметры "+id);
        for(const k of ["shots","rageShots"]) if(k in a) need(Number.isInteger(a[k]) && positive(a[k]), "Проверьте "+id+"."+k);
        for(const k of ["bulletSpeed","windup","rageDelay","phase","spread"]) if(k in a) need(positive(a[k]), "Проверьте "+id+"."+k);
      }
    }
    need(levels.length, "Нужен хотя бы один уровень");
    levels.forEach(({name,map},i) => {
      const error = msg => errors.push("Уровень "+(i+1)+" · "+msg);
      if(!name?.trim()) error("Нужно название");
      if(!Array.isArray(map) || map.length<3 || map.some(s=>typeof s!=="string" || s.length!==map[0].length || s.length<3)) {
        error("Карта должна быть прямоугольной, минимум 3 × 3"); return;
      }
      const spawn=[], targets=[];
      let exits=0;
      map.forEach((row,y)=>[...row].forEach((ch,x)=>{
        if(!seen.has(ch)) error("Неизвестный символ «"+ch+"» в "+(x+1)+","+(y+1));
        if((!x||!y||x===row.length-1||y===map.length-1) && !GAME.walls[ch]) error("Граница открыта в "+(x+1)+","+(y+1));
        if(starts.includes(ch)) spawn.push([x,y]);
        const a=GAME.actors[ch];
        if(a?.kind==="exit") exits++;
        if(a?.boss || ["key","exit"].includes(a?.kind)) targets.push([x,y,ch]);
      }));
      if(exits!==1) error("Нужен ровно один выход");
      if(spawn.length!==1) return error("Нужен ровно один старт");
      const queue=spawn.slice(), reached=new Set([String(spawn[0])]);
      for(const [x,y] of queue) for(const [dx,dy] of directions) {
        const p=[x+dx,y+dy];
        if(!solid(...p,map) && !reached.has(String(p))) {
          reached.add(String(p)); queue.push(p);
        }
      }
      for(const [x,y,ch] of targets) if(!reached.has(String([x,y]))) error("Нет пути к "+ch+" в "+(x+1)+","+(y+1));
    });
    return errors;
  }
  function create(index, weapon=0) {
    const level=LEVELS[index];
    const g={index,map:level.map,actors:[],bullets:[],effects:[],time:0,total:0,keys:0,
      status:"playing",notice:"",until:0,flash:0,hit:0,shot:0,walk:0,events:[]};
    level.map.forEach((row,j)=>[...row].forEach((ch,i)=>{
      const x=i+.5,y=j+.5,def=GAME.actors[ch];
      if(starts.includes(ch)) g.player={x,y,a:starts.indexOf(ch)*Math.PI/2,hp:GAME.health,weapon,cool:0};
      if(def) {
        g.actors.push({x,y,def,hp:def.hp,cool:0.7,flash:0});
        if(def.kind==="key") g.total++;
      }
    }));
    return g;
  }
  // Длина луча в единицах его вектора. Ненормированный луч даёт глубину на экране.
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
  const unlocked = g => g.keys===g.total && !bosses(g).length;
  return {starts,solid,cast,check,create,bosses,unlocked};
})();
