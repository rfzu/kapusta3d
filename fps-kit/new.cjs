// node new.cjs ../my-game "Новая игра"
const fs=require("node:fs"),path=require("node:path");
const [, ,target,title="Новая игра"]=process.argv;
if(!target)throw Error('Пример: node new.cjs ../my-game "Маяк"');
const dest=path.resolve(target);
require("./game.js");
require("./engine/rules.js");
const levels=[{
  name:"Первый уровень",story:"Соберите предмет и доберитесь до выхода.",map:[
    "############","#.........E#","#..##..##..#","#....d.....#",
    "#..##..##..#","#>...*.....#","############"]
}];
const errors=Kit.check(levels);
if(errors.length)throw Error("Обновите стартовую карту в new.cjs под текущие обозначения. "+errors.join(" "));
const entries=["index.html","game.js","levels.js","style.css","editor.html","editor","art","engine",
  "check.cjs","build.cjs","new.cjs","README.md","AGENTS.md",".gitignore"];
for(const file of entries)fs.accessSync(path.join(__dirname,file));
if(dest.startsWith(__dirname+path.sep))throw Error("Создайте проект вне папки шаблона");
fs.mkdirSync(dest); // Никогда не перезаписывать существующий проект.
for(const file of entries)fs.cpSync(path.join(__dirname,file),path.join(dest,file),{recursive:true});
const config=path.join(dest,"game.js");
Object.assign(GAME,{title,intro:"Найдите путь к выходу.",ending:"Путь пройден.",defeat:"Поражение"});
fs.writeFileSync(config,"globalThis.GAME = "+JSON.stringify(GAME,null,2)+";\n");
fs.writeFileSync(path.join(dest,"levels.js"),"globalThis.LEVELS = "+JSON.stringify(levels,null,2)+";\n");
console.log("Готово · "+dest);
