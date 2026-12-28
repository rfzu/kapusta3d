// node build.cjs → dist/index.html, без внешних зависимостей
const fs=require("node:fs"),path=require("node:path");
process.chdir(__dirname);
require("./game.js");
require("./levels.js");
require("./engine/rules.js");
const errors=Kit.check(LEVELS);
if(errors.length) throw Error(errors.join("\n"));
const read=file=>fs.readFileSync(file,"utf8");
const pack=Object.create(null);
for(const def of [...Object.values(GAME.walls),...Object.values(GAME.actors),...GAME.weapons]){
  for(const src of [def.image,def.attackImage].filter(Boolean)){
    const ext=path.extname(src).toLowerCase();
    const mime={".png":"png",".jpg":"jpeg",".jpeg":"jpeg",".svg":"svg+xml",".webp":"webp"}[ext];
    if(!mime||!src.startsWith("art/")||src.includes(".."))throw Error("Проверьте путь "+src);
    pack[src]="data:image/"+mime+";base64,"+fs.readFileSync(src).toString("base64");
  }
}
const html=read("index.html")
  .replace('<link rel="stylesheet" href="style.css">',()=>"<style>"+read("style.css")+"</style>")
  .replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>{
    const code=src==="game.js"?"globalThis.PACK="+JSON.stringify(pack)+";\n":"";
    return "<script>"+(code+read(src)).replace(/<\/script/gi,"<\\/script")+"</script>";
  });
fs.mkdirSync("dist",{recursive:true});
fs.writeFileSync("dist/index.html",html);
console.log("OK · dist/index.html · "+LEVELS.length+" ур. · "+Object.keys(pack).length+" изобр.");
