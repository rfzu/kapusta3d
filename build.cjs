const fs=require('node:fs');
const mime={'.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg'};
const inline=file=>'data:'+mime[require('node:path').extname(file)]+';base64,'+fs.readFileSync(file).toString('base64');
const art=Object.fromEntries(fs.readdirSync('art').filter(f=>f.endsWith('.jpg')).map(f=>[f.slice(0,-4),inline('art/'+f)]));
const page=fs.readFileSync('index.html','utf8')
 .replace(/<link rel="stylesheet" href="(tree|touch).css">/g,(_,name)=>'<style>'+fs.readFileSync(name+'.css','utf8')+'</style>')
 .replace(/<script src="(tree|study|course|sanctuary|episode|weapons|run|cinema|city|city-art|winter|winter-city|grinch|game|touch).js"><\/script>/g,(_,name)=>{
 const script=fs.readFileSync(name+'.js','utf8')
 .replace(/'((?:art\/(?:grinch\/)?)?[\w-]+\.(?:webp|mp3))'/g,(_,file)=>JSON.stringify(inline(file)))
 .replace("'art/'+name+'.jpg'",()=>JSON.stringify(art)+'[name]');
 return '<script>'+script+'</script>';
});
fs.writeFileSync('Kapusta3D.html',page);
