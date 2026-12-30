// Проверка проекта и тесты механик на искусственных картах.
const assert=require("node:assert/strict");
require("./project.cjs").validate();
require("./engine/combat.js");
require("./logic.js");
function tick(g,n,input){
  for(let i=0;i<n;i++) Kit.step(g,1/90,input);
}
for(const [i,l] of LEVELS.entries()){
  const g=Kit.create(i);
  tick(g,5,{fire:true});
  assert.ok(Number.isFinite(g.player.hp),l.name);
  for(let a=0;a<6.28;a+=.1) {
    const ray=Kit.cast(g.map,g.player.x,g.player.y,Math.sin(a),Math.cos(a));
    assert.ok(GAME.walls[ray.tile] && ray.z>0,l.name);
  }
}
console.log("Карты и ресурсы · OK · "+LEVELS.length+" ур.");
// Optional playthrough: same inputs and physics as a human, no teleportation or stat changes.
if(process.argv.includes("--play")){
  let weapon=0;
  for (const [index,level] of LEVELS.entries()) {
    const state=Kit.create(index,weapon), p=state.player;
    const distance=o=>Math.hypot(o.x-p.x,o.y-p.y);
    for(let t=0;t<60*180 && state.status==="playing";t++){
      const foes=state.actors.filter(o=>o.def.kind==="enemy" && distance(o)<GAME.weapons[p.weapon].range*.95 &&
        Kit.cast(state.map,p.x,p.y,o.x-p.x,o.y-p.y).z>=1);
      const enemy=foes.sort((a,b)=>distance(a)-distance(b))[0];
      const target=enemy||Kit.route(state)[0]||state.actors.find(o=>o.def.kind==="exit");
      const turn=Math.atan2(target.y-p.y,target.x-p.x)-p.a;
      Kit.step(state,1/60,{turn,fire:!!enemy,forward:enemy?0:1});
      state.events.length=0;
    }
    console.log(level.name,state.status,Math.round(state.time)+" с.",p.hp+" HP");
    if(state.status!=="complete")process.exitCode=1;
    weapon=p.weapon;
  }
}
// Дальше не зависим от имён, баланса и обозначений конкретной игры.
const base={name:"test",size:.8,image:"test.png"};
Kit.hooks={};
const bot={...base,kind:"enemy",speed:0,attack:"fan",hp:8,boss:true,damage:5,
  shots:3,rageShots:5,delay:1,windup:.2,bulletSpeed:5};
globalThis.GAME={title:"test",accent:"#ffffff",speed:3,health:25,dash:2.1,walls:{"#":base,D:{...base,gate:true}},actors:{
  C:{...base,kind:"checkpoint"},R:{base:"B",hp:14},
  B:bot,E:{...base,kind:"exit"},"*":{...base,kind:"key"},"!":{...base,kind:"weapon",value:1}
},weapons:[{...base,damage:2,range:10,delay:.2,shots:1},{...base,damage:3,range:10,delay:.1,shots:1}]};
function setup(...rows){
  const edge="#".repeat(rows[0].length);
  globalThis.LEVELS=[{name:"test",map:[edge,...rows,edge]}];
  return Kit.check(LEVELS);
}
assert.ok(setup("#>...#*E#").some(x=>x.includes("Нет пути")));
assert.ok(setup("#>.X.E#").some(x=>x.includes("Неизвестный")));
assert.ok(setup("#>..>E#").some(x=>x.includes("старт")));
assert.deepEqual(setup("#>E.!.*B#"),[]);
let g=Kit.create(0);
tick(g,30,{forward:1});
assert.equal(g.status,"playing");
tick(g,60,{forward:1,fire:true});
assert.equal(g.player.weapon,1);
tick(g,60,{forward:1,fire:true});
assert.ok(Kit.unlocked(g));
tick(g,160,{forward:-1});
assert.equal(g.status,"complete");
assert.deepEqual(setup("#>..#B.E#","#.......#"),[]);
g=Kit.create(0);
tick(g,160,{forward:1,fire:true});
assert.equal(Kit.bosses(g)[0].hp,8);
assert.ok(g.player.x<4);
assert.deepEqual(setup("#>....BE#"),[]);
for(const [hp,count] of [[8,3],[4,5]]){
  g=Kit.create(0);Kit.bosses(g)[0].hp=hp;
  tick(g,90,{});
  assert.equal(g.bullets.length,count);
  tick(g,900,{});
  assert.equal(g.status,"dead");
}
console.log("Коллизии, бой, вторая фаза, оружие, победа и поражение · OK");
assert.equal(Kit.catalog().R.hp,14);
assert.equal(Kit.catalog().R.attack,"fan");
GAME.actors.R.base="R";
assert.ok(Kit.check(LEVELS).some(x=>x.includes("Цикл")));
GAME.actors.R.base="B";
assert.ok(setup("#>..D.*E#").some(x=>x.includes("Ключ за")));
assert.deepEqual(setup("#>.*DC.E#"),[]);
Kit.hooks.take=(g,o)=>{if(o.id==="*")g.vars.found=true;};
g=Kit.create(0);
assert.equal(Kit.route(g).at(-1).x,3.5);
tick(g,90,{forward:1});
assert.equal(g.keys,1);
assert.equal(g.map[1][4],".");
assert.equal(LEVELS[0].map[1][4],"D");
assert.equal(Kit.route(g).at(-1).x,7.5);
g.bullets.push({x:1.5,y:1.5,vx:0,vy:1,damage:1});
tick(g,30,{forward:1});
assert.equal(g.save.bullets.length,0);
const retry=Kit.retry(g);
assert.equal(retry.player.hp,25);
assert.equal(retry.keys,1);
assert.equal(retry.vars.found,true);
Kit.hooks.lock=g=>g.vars.ready?"":"Запустите передатчик";
assert.equal(Kit.unlocked(retry),false);
retry.vars.ready=true;
assert.equal(Kit.unlocked(retry),true);
assert.equal(Kit.retry(retry).vars.ready,undefined);
tick(retry,120,{forward:1});
assert.equal(retry.status,"complete");
assert.equal(Kit.retry(retry).status,"playing");
Kit.hooks={};
assert.deepEqual(setup("#>.#...E#","#.......#"),[]);
g=Kit.create(0);
tick(g,40,{dash:true});
assert.ok(g.player.x<3 && g.player.x>=2.67 && g.player.recharge>0);
assert.ok(Kit.route(g).some(p=>p.y>2));
console.log("Прототипы, шлюзы, маршрут, рывок и контрольные точки · OK");
