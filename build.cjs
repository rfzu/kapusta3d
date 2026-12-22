const fs = require('node:fs');
const page = fs.readFileSync('index.html','utf8').replace(/<script src="(run|game).js"><\/script>/g,(_,name)=>{
 const script=fs.readFileSync(name+'.js','utf8').replace(/'(cast|kozhin)\.png'/g,(_,asset)=>"'data:image/png;base64,"+fs.readFileSync(asset+'.png').toString('base64')+"'");
 return '<script>'+script+'</script>';
});
fs.writeFileSync('Kapusta3D.html',page);
