const fs = require('node:fs');
const art = fs.readFileSync('cast.png').toString('base64');
const game = fs.readFileSync('game.js','utf8').replace("'cast.png'", "'data:image/png;base64,"+art+"'");
const page = fs.readFileSync('index.html','utf8').replace('<script src="game.js"></script>',()=>'<script>'+game+'</script>');
fs.writeFileSync('Kapusta3D.html',page);
