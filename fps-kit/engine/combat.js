// Вся симуляция работает и без DOM. Единицы — клетки и секунды.
(() => {
  const {hypot,cos,sin,atan2,abs,min,max}=Math;
  const {solid,cast}=Kit;
  const fields=new WeakMap();
  function navigation(g) {
    const w=g.map[0].length, at=o=>Math.floor(o.y)*w+Math.floor(o.x);
    const start=at(g.player), old=fields.get(g);
    if(old?.start===start && old.map===g.map)return old;
    const d=Kit.distances(g.map,start);
    const nav={map:g.map,start,at,d,
      center:n=>({x:n%w+.5,y:Math.floor(n/w)+.5}),
      next:n=>[n-1,n+1,n-w,n+w].find(k=>d[k]===d[n]-1)};
    fields.set(g,nav);return nav;
  }
  Kit.route = g => {
    const {at,d,center,next}=navigation(g);
    let dest=-1;
    const objective=g.keys<g.total?"key":Kit.bosses(g).length?"enemy":"exit";
    for (const o of g.actors) {
      if(o.gone||o.def.kind!==objective||objective==="enemy"&&!o.def.boss)continue;
      const n=at(o);
      if(d[n]>=0 && (dest<0 || d[n]<d[dest]))dest=n;
    }
    const path=[];
    while(d[dest]>0){path.push(center(dest));dest=next(dest);}
    return path.reverse();
  };
  Kit.retry = g => {
    const state=structuredClone(g.save);
    state.save=g.save;
    return state;
  };
  function move(g,o,dx,dy) {
    const ok=(x,y)=>[-.2,.2].every(i=>[-.2,.2].every(j=>!solid(x+i,y+j,g.map)));
    const n=Math.ceil(hypot(dx,dy)/.12);
    for(let i=0;i<n;i++) {
      if(ok(o.x+dx/n,o.y)) o.x+=dx/n;
      if(ok(o.x,o.y+dy/n)) o.y+=dy/n;
    }
  }
  function say(g,text) {g.notice=text; g.until=g.time+1.6;}
  Kit.say=say;
  function damage(g,amount) {
    const p=g.player;
    p.hp=max(0,p.hp-amount); g.flash=.32; g.events.push("hurt");
    if(!p.hp) g.status="dead";
  }
  function fire(g) {
    const p=g.player, w=GAME.weapons[p.weapon];
    if(p.cool>0) return;
    g.shot=.14; p.cool=w.delay; g.events.push("fire");
    for(let i=0;i<w.shots;i++) {
      const angle=p.a+(i-(w.shots-1)/2)*(w.spread??.065);
      const c=cos(angle),s=sin(angle);
      let nearest=min(w.range,cast(g.map,p.x,p.y,c,s).z),target;
      for(const o of g.actors) {
        if(o.gone||o.def.kind!=="enemy") continue;
        const x=o.x-p.x,y=o.y-p.y,z=x*c+y*s;
        if(z<=0||z>=nearest||abs(y*c-x*s)>o.def.size*.42+.025*z) continue;
        if(cast(g.map,p.x,p.y,x,y).z<1) continue;
        nearest=z; target=o;
      }
      if(!target) continue;
      target.hp-=w.damage; target.flash=.12; g.hit=.12;
      if(target.hp<=0) {
        target.gone=true;
        g.effects.push({x:target.x,y:target.y,age:0});
        g.events.push("kill");
        if(target.def.boss) say(g,target.def.onDefeat||"Цель устранена");
        Kit.hooks.kill?.(g,target);
      }
    }
  }
  function enemy(g,o,dt,dx,dy,d) {
    const a=o.def, melee=a.attack==="melee";
    o.flash=max(0,o.flash-dt);
    if(d>14 || cast(g.map,o.x,o.y,dx,dy).z<1) {
      if(o.active && a.speed>0) {
        const nav=navigation(g), n=nav.at(o);
        if(nav.d[n]>0) {
          const to=nav.center(nav.next(n));
          const v=min(1,a.speed*dt/max(.001,hypot(to.x-o.x,to.y-o.y)));
          move(g,o,(to.x-o.x)*v,(to.y-o.y)*v);
        }
      }
      o.aim=null; o.cool=.55; return;
    }
    o.active=true;
    o.cool-=dt;
    const rage=o.hp<=a.hp*(a.phase??.5);
    if(o.aim) {
      o.aim.wait-=dt;
      if(o.aim.wait>0) return;
      const n=a.attack==="fan" ? (rage?a.rageShots:null)??a.shots??3 : 1;
      for(let i=0;i<n;i++) {
        const angle=o.aim.angle+(i-(n-1)/2)*(a.spread??.2), speed=a.bulletSpeed??4;
        g.bullets.push({x:o.x,y:o.y,vx:cos(angle)*speed,vy:sin(angle)*speed,damage:a.damage});
      }
      o.aim=null; o.cool=rage?a.rageDelay??a.delay:a.delay;
      g.events.push("volley"); return;
    }
    if(d>(melee ? .62 : 3.5)) {
      const v=a.speed*dt/max(.001,d);
      move(g,o,dx*v,dy*v);
    } else if(d<.48) move(g,o,-dx*dt*4,-dy*dt*4);
    if(o.cool>0) return;
    if(melee) {
      if(d<.82) {damage(g,a.damage);o.cool=a.delay;}
    } else o.aim={angle:atan2(dy,dx),wait:a.windup??.48};
  }
  function step(g,dt,input={}) {
    if(g.status!=="playing") return;
    const p=g.player;
    g.time+=dt;
    for(const k of ["shot","flash","hit"]) g[k]=max(0,g[k]-dt);
    p.cool-=dt;
    p.a+=input.turn||0;
    const f=input.forward||0,r=input.right||0,v=GAME.speed*dt/max(1,hypot(f,r));
    p.recharge=max(0,p.recharge-dt);
    if(input.dash && GAME.dash && !p.recharge) {
      p.angle=p.a+atan2(r,f);
      p.dash=.18;p.recharge=1.6;g.events.push("dash");
    }
    const x0=p.x,y0=p.y;
    if(p.dash>0) {
      const dist=GAME.dash*min(dt,p.dash)/.18;
      move(g,p,cos(p.angle)*dist,sin(p.angle)*dist);
      p.dash=max(0,p.dash-dt);
    } else move(g,p,(f*cos(p.a)-r*sin(p.a))*v,(r*cos(p.a)+f*sin(p.a))*v);
    g.walk+=hypot(p.x-x0,p.y-y0)*2.8;
    if(input.fire) fire(g);
    let atExit=false,checkpoint=false;
    for(const o of g.actors) {
      if(o.gone) continue;
      const x=p.x-o.x,y=p.y-o.y,d=hypot(x,y),a=o.def;
      if(a.kind==="enemy") {
        enemy(g,o,dt,x,y,d);
        if(!p.hp) return;
        continue;
      }
      if(d>.63 || a.kind==="prop") continue;
      if(a.kind==="exit"){atExit=true;continue;}
      if(a.kind==="heal" && p.hp===GAME.health) continue;
      if(a.kind==="heal") p.hp=min(GAME.health,p.hp+a.value);
      if(a.kind==="weapon") p.weapon=max(p.weapon,a.value);
      if(a.kind==="key" && ++g.keys===g.total) g.map=Kit.open(g.map);
      if(a.kind==="checkpoint")checkpoint=true;
      say(g,a.kind==="checkpoint"?"Контрольная точка":a.name+(a.kind==="key"?"  "+g.keys+"/"+g.total:""));
      o.gone=true; g.events.push("take");
      Kit.hooks.take?.(g,o);
    }
    g.actors=g.actors.filter(o=>!o.gone);
    g.effects=g.effects.filter(e=>(e.age+=dt)<.32);
    g.bullets=g.bullets.filter(b=>{
      const n=Math.ceil(hypot(b.vx,b.vy)*dt/.15);
      for(let i=0;i<n;i++) {
        b.x+=b.vx*dt/n;b.y+=b.vy*dt/n;
        if(solid(b.x,b.y,g.map)) return false;
        if(hypot(b.x-p.x,b.y-p.y)<.28) {if(!p.dash)damage(g,b.damage);return false;}
      }
      return true;
    });
    if(p.hp)Kit.hooks.step?.(g,dt);
    if(checkpoint && p.hp) {
      g.save=structuredClone({...g,save:null,events:[],effects:[],bullets:[],flash:0,shot:0,hit:0,
        player:{...p,hp:GAME.health,cool:0,dash:0,recharge:0}});
    }
    if(atExit&&p.hp) {
      if(Kit.unlocked(g)) {g.status="complete";g.events.push("take");}
      else say(g,Kit.lock(g)||"Выход закрыт");
    }
  }
  Kit.step=step;
})();
