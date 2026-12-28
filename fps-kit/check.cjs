// Проверка проекта и тесты механик на искусственных картах.
const assert=require("node:assert/strict");
const fs=require("node:fs");
process.chdir(__dirname);
require("./game.js");
require("./levels.js");
require("./engine/rules.js");
require("./engine/combat.js");
const errors=Kit.check(LEVELS);
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
for(const def of [...Object.values(GAME.actors),...Object.values(GAME.walls),...GAME.weapons]){
  for(const src of [def.image,def.attackImage].filter(Boolean))
    assert.ok(fs.statSync(src).size,src);
}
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
// Дальше не зависим от имён, баланса и обозначений конкретной игры.
const base={name:"test",size:.8,image:"test.png"};
const bot={...base,kind:"enemy",speed:0,attack:"fan",hp:8,boss:true,damage:5,
  shots:3,rageShots:5,delay:1,windup:.2,bulletSpeed:5};
globalThis.GAME={speed:3,health:25,walls:{"#":base},actors:{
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
