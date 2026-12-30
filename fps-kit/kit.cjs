// Small, targeted context for a person or coding assistant.
require("./project.cjs");
const [command,id]=process.argv.slice(2);
const actors=Kit.catalog();
const show=(value)=>console.log(JSON.stringify(value));
const legend=[...Object.entries(GAME.walls),...Object.entries(actors)]
  .map(([key,a])=>key+" "+a.name+(a.boss?" (босс)":""));
function fail(message){console.error(message);process.exit(1);}
if(!command) {
  console.log(GAME.title+" · "+LEVELS.length+" ур. · HP "+GAME.health);
  console.log(". пол · >v<^ старт · "+legend.join(" · "));
  console.log(GAME.weapons.map((a,i)=>i+" "+a.name).join(" · "));
  console.log("node kit.cjs level 1 | actor B | weapon 0 | list");
} else if(command==="list"){
  LEVELS.forEach(({name,map},i)=>console.log(i+1,name,map[0].length+"×"+map.length));
} else if(command==="level") {
  const n=Number(id)-1,l=LEVELS[n];
  if(!l) fail("Уровни 1…"+LEVELS.length);
  const {map,...details}=l;
  console.log("levels.js · "+id);show(details);
  console.log(map.join("\n"));
  console.log(legend.filter(s=>map.some(row=>row.includes(s[0]))).join(" · "));
} else if(command==="actor" && (Object.hasOwn(actors,id)||Object.hasOwn(GAME.walls,id))) {
  console.log("game.js · "+id+(GAME.actors[id]?.base?" ← "+GAME.actors[id].base:""));
  show(actors[id]??GAME.walls[id]);
} else if(command==="weapon" && Number.isInteger(Number(id)) && GAME.weapons[id]) {
  console.log("game.js · weapons["+id+"]");show(GAME.weapons[id]);
} else fail("Проверьте команду и обозначения: node kit.cjs");
