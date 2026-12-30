// Node entry point shared by the CLI, packer and tests.
const fs=require("node:fs"), path=require("node:path");
require("./game.js");
require("./levels.js");
require("./engine/rules.js");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8").replaceAll("\r\n","\n");
const mime={".png":"png",".jpg":"jpeg",".jpeg":"jpeg",".svg":"svg+xml",".webp":"webp"};
function validate() {
  const errors=Kit.check(LEVELS);
  if(!errors.length) for(const src of Kit.assets()) {
    const ext=path.extname(src).toLowerCase();
    const parts=src.split("/");
    if(!mime[ext] || parts[0]!=="art" || parts.some(s=>!s||s==="."||s===".."||/[\\:#?]/.test(s))){
      errors.push("Ожидается локальный путь art/ к изображению: "+src);
      continue;
    }
    let dir=__dirname;
    for (const part of parts) {
      if(!fs.readdirSync(dir).includes(part)) {errors.push("Нет файла или неверный регистр: "+src);break;}
      dir=path.join(dir,part);
    }
    const stat=fs.statSync(dir);
    if(!stat.isFile() || !stat.size)errors.push("Нет данных: "+src);
  }
  if(errors.length) {
    console.error(errors.slice(0,6).join("\n"));
    if(errors.length>6)console.error("Ещё ошибок:",errors.length-6);
    process.exit(1);
  }
}
module.exports={read,validate,mime};
