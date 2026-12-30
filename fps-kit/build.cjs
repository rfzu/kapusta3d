const fs=require("node:fs"), path=require("node:path");
const {read,validate,mime}=require("./project.cjs");
validate();
const pack={};
for(const src of Kit.assets()){
  const data=fs.readFileSync(path.join(__dirname,src));
  pack[src]="data:image/"+mime[path.extname(src).toLowerCase()]+";base64,"+data.toString("base64");
}
// Keep the map slot separate so the offline editor can ship a new game without Node.
const slot="/*__LEVEL_SLOT__*/";
function bundle(page,shell) {
  let html=read(page)
    .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>"<style>"+read(file)+"</style>");
  if(/<link\b|@import\b|\burl\(/i.test(html))throw Error("Внешний стиль или ресурс в "+page);
  let scripts=0;
  html=html.replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>{
    let code=!shell && src==="levels.js"?slot:read(src);
    if(shell && src==="game.js") {
      code="globalThis.PACK="+JSON.stringify(pack)+";\n"+code;
      code+="\nglobalThis.GAME_SHELL="+JSON.stringify(shell)+";";
    }
    scripts++;
    return "<script>"+code.replace(/<\/script/gi,"<\\/script")+"</script>";
  });
  if(!scripts || /<script\s+src=/i.test(html))throw Error("Неподключённый скрипт в "+page);
  return html;
}
const shell=bundle("index.html").split(slot);
if(shell.length!==2)throw Error("Нужен один levels.js");
const content="globalThis.PACK="+JSON.stringify(pack)+";\n"+read("levels.js");
const game=shell[0]+content.replace(/<\/script/gi,"<\\/script")+shell[1];
const editor=bundle("editor.html",shell);
const out=path.join(__dirname,"dist");
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,"index.html"),game);
fs.writeFileSync(path.join(out,"editor.html"),editor);
console.log("OK · dist/index.html + dist/editor.html · "+LEVELS.length+" ур. · "+Object.keys(pack).length+" изобр.");
