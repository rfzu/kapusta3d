const fs=require("node:fs"),path=require("node:path");
const [, ,target,title="Новая игра"]=process.argv;
const fail=msg=>{console.error(msg);process.exit(1);};
if(!target || !title.trim())fail('node new.cjs ../my-game "Маяк"');
const dest=path.resolve(target);
const rel=path.relative(__dirname,dest);
if(!rel || (!rel.startsWith(".."+path.sep) && !path.isAbsolute(rel)) || fs.existsSync(dest))
  fail("Нужна новая папка вне шаблона: "+dest);
require("./project.cjs").validate();
const actors=Object.entries(Kit.catalog());
const mark=kind=>actors.find(([,d])=>d.kind===kind)?.[0]??".";
const wall=Object.keys(GAME.walls).find(k=>!GAME.walls[k].gate);
const levels=[{
  name:"Первый уровень",story:"Доберитесь до выхода.",map:[
    "############","#.........E#","#..##..##..#","#....d.....#",
    "#..##..##..#","#>...*.....#","############"].map(row=>row.replace(/[#Ed*]/g,
      ch=>({"#":wall,E:mark("exit"),d:mark("enemy"),"*":mark("key")})[ch]))
}];
const errors=Kit.check(levels);
if(errors.length)fail(errors.join("\n"));
const entries=["index.html","style.css","editor.html","editor","art","engine","kit.cjs","project.cjs",
  "check.cjs","build.cjs","new.cjs","README.md","AGENTS.md",".gitignore",".ignore","test_browser.py"];
for(const file of entries)fs.accessSync(path.join(__dirname,file));
fs.mkdirSync(dest);
for(const file of entries)fs.cpSync(path.join(__dirname,file),path.join(dest,file),{recursive:true});
Object.assign(GAME,{title,intro:"Найдите путь к выходу.",ending:"Путь пройден.",defeat:"Поражение"});
fs.writeFileSync(path.join(dest,"game.js"),Kit.gameSource(GAME));
fs.writeFileSync(path.join(dest,"levels.js"),Kit.levelSource(levels));
fs.writeFileSync(path.join(dest,"logic.js"),"Kit.hooks = {};\n");
console.log("Готово · "+dest);
