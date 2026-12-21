const fs = require('node:fs');
const art = fs.readFileSync('cast.png').toString('base64');
const page = fs.readFileSync('index.html','utf8').replace(/<script src="(run|game).js"><\/script>/g,(_,name)=>{
 const script=fs.readFileSync(name+'.js','utf8').replace("'cast.png'", "'data:image/png;base64,"+art+"'");
 return '<script>'+script+'</script>';
});
fs.writeFileSync('Kapusta3D.html',page);
