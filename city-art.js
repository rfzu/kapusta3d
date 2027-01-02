'use strict';
// High-detail pixel-art atlas for Episode III. Built once on first entry.
let cityArt;
function cityRandom(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
function cityPainter(width=128,height=128){
 const image=canvas(width,height),g=image.getContext('2d');
 g.imageSmoothingEnabled=false;
 const r=(c,...a)=>box(g,c,...a);
 function text(label,x,y,size,c='#fff',limit=118){
  g.font='900 '+size+'px Arial';g.textAlign='center';g.fillStyle=c;g.fillText(label,x,y,limit)
 }
 function ellipse(c,x,y,rx,ry=rx){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,PI*2);g.fill()
 }
 function gradient(y,end,colors){
  const grad=g.createLinearGradient(0,y,0,end);
  colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));
  return grad
 }
 return {image,g,r,text,ellipse,gradient}
}
// 64x64 high-detail floor and ceiling textures.
function citySurface(kind){
 const {g,r,ellipse}=cityPainter(64,64),rand=cityRandom(753);
 const base={
  wood:'#995732',bridge:'#7a5036',paving:'#6c687f',asphalt:'#37374b',tile:'#8db6bc',
  kbTile:'#f3eff0',rubber:'#242733',kozloFloor:'#1f0d15',pentagram:'#360b16',carpet:'#962439',
  grass:'#2e5742',path:'#a87b5b',water:'#2b4c80',plaster:'#ceae93',plain:'#c8a88e',
  landing:'#858f8a',kbRoof:'#eceef4',gymRoof:'#2b2f3e',kozloRoof:'#120711',club:'#14102b',stone:'#6d6a7d',disco:'#22143e'
 };
 r(base[kind]||base.asphalt,0,0,64,64);
 if(kind==='wood'||kind==='bridge'||kind==='kozloFloor'){
  const darkPlank=kind==='kozloFloor';
  for(let i=0;i<64;i+=8){
   r(darkPlank?'#10050b':'#451a1d',0,i,64,1);
   r(darkPlank?'#441926':'#e09864',0,i+1,64,1);
   r(darkPlank?'#14070e':'#502527',(i*5+13)%64,i,2,8);
   r(i%16?(darkPlank?'#9e1a2e22':'#ffd17f24'):'#26090e26',0,i,64,8);
   if(kind==='bridge')for(const nx of [4,58])r('#2b1817',nx,i+3,2,2)
  }
 }else if(kind==='pentagram'){
  r('#16060d',0,0,64,64);r('#4a0c1b',3,3,58,58);r('#681124',6,6,52,52);
  g.strokeStyle='#ff2c46';g.lineWidth=2.5;
  g.beginPath();g.arc(32,32,23,0,PI*2);g.stroke();
  g.beginPath();
  for(let i=0;i<=5;i++){
   const a=PI/2+i*4*PI/5,x=32+cos(a)*21,y=32+sin(a)*21;
   if(i)g.lineTo(x,y);else g.moveTo(x,y)
  }
  g.stroke();
  for(const [cx,cy] of [[10,10],[54,10],[10,54],[54,54]])ellipse('#ff6e36',cx,cy,2.5)
 }else if(kind==='carpet'){
  for(let i=0;i<64;i+=16){r('#ed974f',i,0,2,64);r('#ed974f',0,i,64,2)}
  r('#5e1326',6,6,52,52);r('#e8a24c',8,8,48,48);r('#8f1d35',10,10,44,44);
  for(const n of [22,17,12,7,3]){
   g.fillStyle=({22:'#ffcf73',17:'#6d1b35',12:'#2a324d',7:'#e14a36',3:'#ffeeab'})[n];
   g.fill(new Path2D('M32 '+(32-n)+'L'+(32+n)+' 32L32 '+(32+n)+'L'+(32-n)+' 32Z'))
  }
 }else if(kind==='rubber'){
  for(let x=0;x<64;x+=16)for(let y=0;y<64;y+=16){
   r('#141621',x,y,16,1);r('#141621',x,y,1,16);r('#353949',x+1,y+1,14,1)
  }
  for(let i=0;i<420;i++)r(i%5?'#43495c':i%10?'#e3b84c66':'#ffffff28',floor(rand()*64),floor(rand()*64),1,1)
 }else if(kind==='asphalt'){
  for(let i=0;i<460;i++)r(i%3?'#272739':i%7?'#5a5678':'#8775a844',floor(rand()*64),floor(rand()*64),1+floor(rand()*2),1);
  // Subtle wet puddle sheen.
  ellipse('#52619633',24,38,14,8);ellipse('#a16fb828',48,18,10,6)
 }else if(['tile','kbTile','stone','disco','paving','path'].includes(kind)){
  const s=kind==='paving'?16:16;
  for(let x=0;x<64;x+=s)for(let y=0;y<64;y+=s){
   const odd=((x+y)/s)%2;
   if(kind==='disco'){
    const col=['#7b42c9','#d42b89','#1474b8','#212275','#23acb2','#d9912b'][floor(rand()*6)];
    r(col,x,y,s,s);r('#ffffff33',x+2,y+2,s-4,2);r('#0c0724',x,y,s,2);r('#0c0724',x,y,2,s)
   }else{
    if(odd&&['tile','kbTile'].includes(kind))r(kind==='tile'?'#3e7070':'#d1202e',x,y,s,s);
    if(kind==='kbTile')r('#ffffff55',x+2,y+2,s-4,2);
    if(kind==='paving')r(odd?'#78748d':'#625e75',x+1,y+1,s-2,s-2);
    r('#0805246b',x,y,s,1);r('#0805246b',x,y,1,s);r('#fff8e02c',x+1,y+1,s-2,1)
   }
  }
 }else if(kind==='grass'||kind==='water'){
  for(let i=0;i<520;i++){
   const x=floor(rand()*64),y=floor(rand()*64);
   if(kind==='grass')r(i%3?'#1b4038':'#5d8c43',x,y,1,3);
   else r(i%3?'#3b4682':i%5?'#78b8ea':'#d8f1ff66',x,y,3+rand()*9,1)
  }
  if(kind==='grass'){
   for(const [fx,fy,fc] of [[14,22,'#ffe07d'],[46,48,'#ff9eb8'],[28,54,'#d8ff96'],[52,14,'#ffe07d']])r(fc,fx,fy,2,2)
  }
 }else if(kind.startsWith('stripe')||kind.startsWith('zebra')){
  if(kind.endsWith('Y')){g.translate(64,0);g.rotate(PI/2)}
  if(kind.startsWith('stripe')){r('#f4bf62',0,4,64,4);r('#f4bf62',0,12,64,4)}
  else for(let i=0;i<64;i+=16)r('#e6dfe6',i+2,0,10,64)
 }else if(['landing','kbRoof','gymRoof','kozloRoof','club','plaster'].includes(kind)){
  if(kind!=='plaster'){
   for(let i=0;i<64;i+=32){r('#130d285c',0,i,64,2);r('#130d285c',i,0,2,64)}
   const lamp=kind==='club'?'#f032cc':kind==='kbRoof'?'#ff444d':kind==='gymRoof'?'#ffd24c':kind==='kozloRoof'?'#d91e36':'#fbda9f';
   r(lamp,10,26,44,9);r(kind==='kozloRoof'?'#ff8966':'#fff8e6',12,28,40,5)
  }else{
   ellipse('#edded378',32,32,20);ellipse('#fff2ca',32,32,9);ellipse('#fff',32,32,5)
  }
 }
 for(let i=0;i<700;i++)r(i%2?'#ffffff0b':'#15092b18',floor(rand()*64),floor(rand()*64),1,1);
 return new Uint32Array(g.getImageData(0,0,64,64).data.buffer)
}

function cityWall(kind,variant=0){
 const {image,g,r,text,ellipse,gradient}=cityPainter(),rand=cityRandom(2034+variant);
 const night=gradient(0,128,['#1c1638','#4d3f85','#e05e7c','#ffb260']);
 function noise(){
  for(let i=0;i<1400;i++)r(i%2?'#ffffff16':'#1a11332a',floor(rand()*128),floor(rand()*128),2,1)
 }
 function sign(label,y,color='#74fff4',size=16){
  r('#0a081e',2,y,124,27);r(color,4,y+2,120,2);r(color,4,y+23,120,2);
  text(label,65,y+21,size,'#090414',112);text(label,64,y+20,size,color,112)
 }
 function windowPane(x,y,w,h,lit){
  r('#1d172e',x-5,y-5,w+10,h+10);
  r(lit?gradient(y,y+h,['#e87d52','#ffecaa']):gradient(y,y+h,['#1b1636','#405586']),x,y,w,h);
  // Curtains & houseplant silhouette in lit apartment windows.
  if(lit){
   r('#b84c5e88',x,y,w*.18,h);r('#b84c5e88',x+w*.82,y,w*.18,h);
   r('#3a263866',x+w*.28,y+h-12,10,12);ellipse('#2e4a3d88',x+w*.34,y+h-15,7,5)
  }
  r('#ffdda44d',x+3,y+1,w/5,h-2);r('#26203a',x+w*.58,y,4,h);r('#26203a',x,y+h*.32,w,4);
  r('#f0b197',x-6,y+h+2,w+12,4);r('#473552',x-6,y+h+6,w+12,2);
  if(lit)r('#fffbe0',x+5,y+5,w*.38,4)
 }
 function wallpaper(){
  r('#e0ae76',0,0,128,128);
  for(let x=0;x<128;x+=8){
   r('#b5625030',x,0,2,128);
   for(let y=x%16;y<128;y+=16){r('#ad6856',x+3,y,2,4);r('#ad6856',x+2,y+1,4,2)}
  }
  r('#80412d',0,115,128,13);r('#4a242c',0,118,128,3);r('#fff7cf',0,0,128,6)
 }
 function brick(){
  for(let y=0;y<128;y+=8)for(let x=y%16?-8:0;x<128;x+=16)r(['#944149','#893f4c','#6f3548','#aa554b'][floor(rand()*4)],x,y,15,7);
  noise()
 }
 r('#2e1e38',0,0,128,128);
 if(kind==='panel'||kind==='upper'){
  r(['#947984','#9c8b90','#816176','#bf9084'][variant],1,1,126,126);
  r('#f2b894',2,1,125,2);r('#ecbb9e',2,2,2,124);r('#493c57',0,111,128,16);
  // Concrete panel mosaic tiles & drainage pipe.
  for(let y=4;y<110;y+=14)r('#ffffff0f',2,y,124,1);
  if(variant===3){r('#372e47',116,0,6,128);r('#736785',117,0,2,128)}
  noise();windowPane(22,22,84,68,variant===0||variant===3);
  if(variant===1){
   r('#3a3050',78,76,42,28);r('#d6bbc0',79,75,40,24);
   ellipse('#554c6a',104,87,10);ellipse('#2e2740',104,87,4);
   for(let y=79;y<96;y+=3)r('#4a4159',82,y,12,1)
  }
  if(variant===2){
   r('#5b3a54',4,72,120,38);for(let x=8;x<122;x+=9)r('#ba6f62',x,74,6,32);
   r('#f8ae79',2,71,124,4);r('#2d6b47',18,62,18,10);r('#e8687a',22,60,4,4);r('#ffdf78',29,61,4,4)
  }
 }else if(kind==='brick'||kind==='fence'){
  brick();r('#ffc699',0,1,128,3);r('#2d203d',0,116,128,12);
  if(kind==='brick'){
   windowPane(30,26,68,62,variant%2);
   if(variant===2)for(let i=0;i<18;i++)ellipse(i%2?'#22543e':'#3d7a47',6+i%4*5,16+i*5,4,3)
  }else{
   r('#0d162e',0,0,128,16);
   for(let i=0;i<17;i++){r('#3f3557',i*8,0,4,18);r('#7c7096',i*8+1,0,1,16)}
  }
 }else if(['flat','exit','kitchen','cafeDoor','kozloDoor','kbDoor','gymDoor','clubDoor','lift'].includes(kind)){
  const home=kind==='flat'||kind==='kitchen',kb=kind==='kbDoor',kozlo=kind==='kozloDoor',club=kind==='clubDoor',frame=home?'#713620':kb?'#c81b28':kozlo?'#220a12':club?'#2e1342':'#27304d';
  if(home)wallpaper();
  else if(kb){r('#f4f4f6',0,0,128,44);r('#d31e2b',0,44,128,84)}
  else if(kozlo){r('#170910',0,0,128,128);for(let i=0;i<128;i+=16)r('#36111c',i,0,14,128)}
  else if(club){r('#190d2e',0,0,128,128);r('#ff3eb8',0,0,128,6);r('#4ef2ff',0,6,128,3)}
  else r('#416173',0,0,128,128);
  r('#1a1328',12,6,104,122);r(home?'#bd6330':kb?'#ffffff':kozlo?'#b8182b':club?'#ff4cc8':'#608096',16,9,96,118);
  r(frame,20,12,88,116);
  for(const y of [23,73]){
   r('#060c2355',26,y,76,42);r(home?'#a25326':kb?'#f4f4f6':kozlo?'#3b121e':club?'#451a66':'#41476b',29,y+2,70,37);
   r(home?'#8a401f':kb?'#9a1623':kozlo?'#18070d':club?'#230e3b':'#333452',32,y+4,64,33)
  }
  if(kozlo)for(const x of [23,101])for(const y of [20,44,68,92,116])r('#a8b0be',x,y,4,4);
  if(club)for(const x of [22,102])r('#5bf5ff',x,16,3,108);
  r('#ffe7aa',83,70,17,5);r('#100b21',95,77,4,7);
  if(kind==='lift'){r('#1c1433',62,10,4,118);r('#f15948',115,64,5,5)}
  const title={flat:'42',kitchen:'КУХНЯ',exit:'ВЫХОД',kbDoor:'КБ',cafeDoor:'КАФЕ',kozloDoor:'КОЗЛОБАР',clubDoor:'RELAX',gymDoor:'ЗАЛ',lift:'ЛИФТ'}[kind];
  r(kb?'#ffffff':'#180f25',kozlo?18:28,29,kozlo?92:72,25);
  text(title,64,48,kozlo?14:18,kb?'#d41c29':kozlo?'#ff364c':club?'#73ffff':home?'#ffd389':kind==='gymDoor'?'#ffda49':'#86fbea',kozlo?88:68)
 }else if(kind==='landing'||kind==='mail'||kind==='number'){
  r('#c8b7a3',0,0,128,61);r('#317775',0,61,128,67);r('#234352',0,60,128,4);r('#173b46',0,119,128,9);
  noise();
  if(kind==='mail')for(let x=10;x<110;x+=36)for(let y=28;y<90;y+=22){
   r('#273448',x,y,36,22);r('#537690',x,y,34,20);r('#10122b',x+4,y+4,26,3);text(40+(x-10)/36+(y-28)/22*3,x+15,y+17,10)
  }
  if(kind==='number'){text('1',64,75,54,'#223045');text('ЭТАЖ',64,96,16,'#ffe9c2')}
 }else if(['paper','rug','window','poster','clock'].includes(kind)){
  wallpaper();
  if(kind==='window'){
   r('#713828',12,12,104,92);r(night,16,16,96,83);
   for(let x=16;x<112;x+=16){const y=floor(rand()*24+60);r('#35254f',x,y,16,99-y);for(let j=y+4;j<94;j+=7)r('#ffca7e',x+3,j,5,3)}
   r('#fff5c3',61,14,6,88);r('#fff5c3',15,38,98,4);r('#ffecb4',6,101,116,6);
   for(let x of [6,98])for(let i=0;i<24;i+=5)r(i%2?'#ac3851':'#6d2043',x+i,7,5,92)
  }
  if(kind==='clock'){
   ellipse('#703121',64,51,31);ellipse('#ffdfa5',64,51,26);
   for(let j=0;j<12;j++)ellipse('#4b1d32',64+sin(PI*j/6)*22,51+cos(PI*j/6)*22,2);
   r('#491c2c',62,33,4,19);r('#491c2c',44,49,21,4)
  }
  if(kind==='poster'){
   r('#68323a',18,12,92,90);r('#ffda93',20,14,88,86);
   g.drawImage(pictures['sleero-hike'],24,18,80,62);
   text('ДИСКОТЕКА',64,94,12,'#632043')
  }
  if(kind==='rug'){
   for(let n=0;n<6;n++)r(['#60162e','#e7a44d','#931638'][n%3],6+n*3,14+n*3,116-n*6,92-n*6);
   for(const n of [32,24,16,9])ellipse(n===32||n===16?'#ffcd79':'#65203d',64,60,n,n*.8)
  }
 }else if(kind==='shutter'){
  brick();r('#211926',7,16,114,103);r('#ce7d75',4,12,120,4);
  for(let y=21;y<118;y+=7){r('#5e4964',10,y,108,5);r('#8f6c7d',10,y,108,1)}
  r('#eea36c',10,112,108,3);r('#21182c',55,103,18,8)
 }else if(kind==='display'){
  brick();r('#231837',4,14,120,96);r(gradient(18,103,['#eb8284','#5b5486','#252344']),8,18,112,88);
  r('#ffd881',11,21,106,5);r('#ffb1a833',22,28,21,75);
  for(let i=12;i<114;i+=26){
   r('#29172d',i,66,23,31);r(['#eb9555','#aa5686','#33909d','#5f4b82'][(i-12)/26],i+2,68,19,24);
   r('#ffe3b2',i+6,72,11,3)
  }
  r('#eaa780',4,106,120,3);r('#312440',61,15,5,92)
 }else if(kind==='kozlo'||kind==='kozloWindow'){
  for(let y=0;y<128;y+=8)for(let x=y%16?-8:0;x<128;x+=16)r(['#1b0e17','#24111d','#160b13','#2c1322'][floor(rand()*4)],x,y,15,7);
  noise();
  sign(kind==='kozlo'?'КОЗЛОБАР':'666 • METAL',5,'#ff2e48',kind==='kozlo'?16:13);
  r('#12070d',10,36,108,76);r(gradient(38,110,['#220711','#6e1022','#b81e30']),14,40,100,68);
  g.strokeStyle='#ff5668';g.lineWidth=2.5;
  g.beginPath();g.arc(64,74,25,0,PI*2);g.stroke();
  g.beginPath();
  for(let i=0;i<=5;i++){
   const a=PI/2+i*4*PI/5,x=64+cos(a)*23,y=74+sin(a)*23;
   if(i)g.lineTo(x,y);else g.moveTo(x,y)
  }
  g.stroke();
  if(kind==='kozlo'){
   g.strokeStyle='#f2e9e4';g.lineWidth=4;g.beginPath();
   g.moveTo(56,64);g.quadraticCurveTo(40,46,31,58);
   g.moveTo(72,64);g.quadraticCurveTo(88,46,97,58);g.stroke();
   g.fillStyle='#f2e9e4';g.fill(new Path2D('M54 62L74 62L69 84L64 89L59 84Z'));
   r('#ff243b',58,69,4,4);r('#ff243b',66,69,4,4);r('#18070d',62,79,4,4)
  }else{
   r('#f0e6e4',61,48,6,46);r('#f0e6e4',49,75,30,6);
   for(const x of [26,42,86,102]){r('#e8d5b8',x-2,94,5,14);r('#ff8829',x-2,88,5,7);r('#fff29c',x-1,90,3,4)}
  }
  for(let x=6;x<124;x+=12)r('#7d8496',x,116,4,12);
  r('#ff2e48',4,112,120,3)
 }else if(kind==='blackMetal'||kind==='kozloBar'||kind==='kozloWall'){
  for(let y=0;y<128;y+=8)for(let x=y%16?-8:0;x<128;x+=16)r(['#160b12','#1e0e18','#11080e','#26101d'][floor(rand()*4)],x,y,15,7);
  r('#7a1120',0,114,128,14);r('#180810',0,118,128,4);
  for(const x of [6,118])for(let y=4;y<112;y+=10){r('#7c8394',x,y,4,7);r('#140a10',x+1,y+2,2,3)}
  if(kind==='blackMetal'){
   r('#c71b30',12,8,104,98);r('#09050c',15,11,98,92);
   r('#ff2e48',17,13,94,2);r('#ff2e48',17,99,94,2);
   g.strokeStyle='#d4d8e2';g.lineWidth=2;g.beginPath();
   g.moveTo(24,25);g.lineTo(18,17);g.moveTo(104,25);g.lineTo(110,17);
   g.moveTo(24,62);g.lineTo(18,70);g.moveTo(104,62);g.lineTo(110,70);g.stroke();
   text('BLACK',65,40,22,'#a81124',92);text('BLACK',64,39,22,'#f7f5f8',92);
   text('METAL',65,64,22,'#a81124',92);text('METAL',64,63,22,'#f7f5f8',92);
   g.strokeStyle='#ff2e48';g.lineWidth=2;
   g.beginPath();g.arc(64,82,13,0,PI*2);g.stroke();
   g.beginPath();
   for(let i=0;i<=5;i++){const a=PI/2+i*4*PI/5,x=64+cos(a)*12,y=82+sin(a)*12;if(i)g.lineTo(x,y);else g.moveTo(x,y)}
   g.stroke();
   for(const x of [28,100]){r('#ebd7b5',x-2,82,5,16);r('#ff7e29',x-2,76,5,7);r('#fff49c',x-1,78,3,4)}
  }else if(kind==='kozloBar'){
   r('#2e1218',12,12,104,96);r('#14070d',16,16,96,88);
   for(const y of [42,72,98])r('#5e222a',16,y,96,5);
   for(let x=22;x<106;x+=12){
    const col=['#b81c2e','#248a44','#d48224','#592478'][x%4];
    r(col,x,24,7,18);r(col,x+2,19,3,6);r('#ffdf91',x+1,31,5,5);
    r(col,x,54,7,18);r(col,x+2,49,3,6)
   }
   for(const x of [32,64,96]){ellipse('#ebe3dc',x,89,6,6);r('#14070d',x-3,88,2,2);r('#14070d',x+1,88,2,2);r('#ebe3dc',x-3,94,6,4)}
   r('#ff2e48',62,22,4,22);r('#ff2e48',56,34,16,4)
  }else{
   g.strokeStyle='#c91e34';g.lineWidth=2.5;
   g.beginPath();g.arc(64,56,28,0,PI*2);g.stroke();
   g.beginPath();
   for(let i=0;i<=5;i++){const a=PI/2+i*4*PI/5,x=64+cos(a)*26,y=56+sin(a)*26;if(i)g.lineTo(x,y);else g.moveTo(x,y)}
   g.stroke();
   for(const x of [26,102]){r('#ebd7b5',x-3,86,6,26);r('#ff6b26',x-3,78,6,9);r('#fff199',x-1,80,3,5)}
  }
 }else if(kind==='kb'||kind==='kbWindow'){
  r('#f6f6f9',0,0,128,40);r('#d21c29',0,40,128,88);
  for(let x=0;x<128;x+=16){r(x%32?'#ffffff':'#c41624',x,34,16,9);r('#00000028',x,42,16,2)}
  r('#b81320',2,4,124,27);r('#ffffff',5,7,118,21);
  text(kind==='kb'?'КБ':'КРАСНОЕ & БЕЛОЕ',64,23,kind==='kb'?20:11,'#d21c29',112);
  r('#191124',8,47,112,66);r(gradient(50,110,['#2a162b','#5e243c','#8f3344']),11,50,106,60);
  // Glass reflection streak across KB window.
  g.fillStyle='#ffffff1c';g.fill(new Path2D('M24 50L44 50L22 110L11 110Z'));
  for(const y of [68,89,106])r('#f2f0f2',12,y,104,3);
  for(const y of [54,75,93])for(let x=16;x<110;x+=10){
   const col=['#299e4b','#d98e29','#cf2939','#2d8db8','#6ab83d'][(x+y)%5];
   r(col,x,y,6,14);r(col,x+2,y-4,2,5);r('#fff3be',x+1,y+5,4,5)
  }
  if(kind==='kb'){r('#ffdf38',78,52,36,20);text('-30%',96,67,12,'#c81421',34)}
  else{r('#ffdf38',14,52,36,16);text('АКЦИЯ',32,64,9,'#c81421',32)}
  r('#ffffff',0,117,128,11);r('#d21c29',0,122,128,6)
 }else if(['cafe','club','gym','kiosk'].includes(kind)){
  const [title,color]={club:['RELAX','#ff52be'],gym:['КАЧАЛКА','#ffda44'],cafe:['КАФЕ','#ffce83'],kiosk:['ШАУРМА 24','#ffba4a']}[kind];
  brick();sign(title,6,color,kind==='kiosk'?15:21);r('#171934',6,34,116,77);
  r(gradient(38,106,['#1f1c3d','#633d6b','#ea7d6c']),10,38,108,68);
  for(let x=10;x<115;x+=18)r('#fff2d21c',x,37,8,69);
  r(color,12,40,104,3);
  if(kind==='club'){
   for(let i=0;i<16;i++){const n=12+floor(rand()*42);r(i%2?color:'#63daff',17+i*6,102-n,4,n)}
   r('#5cf7ff',10,106,108,3)
  }else if(kind==='gym'){
   r('#151722',26,68,76,8);
   for(const x of [16,24,96,104])r('#4c5368',x,52,7,40);
   for(const x of [17,25,97,105])r('#b2bdd6',x,54,2,36);
   for(let x=0;x<128;x+=16)r(x%32?'#181822':'#ffda44',x,116,16,12)
  }else if(kind==='kiosk'){
   // Glowing vertical shawarma spit & amber menu board!
   r('#24182a',16,46,38,54);r('#ffdc7d',18,48,34,10);text('МЕНЮ',35,56,8,'#3b1520',30);
   for(let y=64;y<96;y+=8)r('#ffd699',22,y,26,3);
   r('#c7cdd9',84,48,4,52);ellipse('#b35927',86,72,14,19);ellipse('#e08a42',83,70,8,14);
   r('#ff6b2b88',66,56,4,36);r('#ff6b2b88',104,56,4,36)
  }else for(let x=14;x<111;x+=18){r('#422137',x,76,12,26);r('#ed9543',x,79,11,11);r('#611832',x+3,72,6,5)}
  r('#1e1634',25,37,4,71);r('#1e1634',99,37,4,71);r(color,5,108,118,2)
 }else if(['kbShelf','kbFridge','kbCounter'].includes(kind)){
  r('#f2f0f2',0,0,128,128);
  if(kind==='kbFridge'){
   r('#d21c29',0,0,128,22);text('КБ • ХОЛОД',64,16,14,'#ffffff',120);
   r('#1e3148',6,24,116,96);r('#3a82a6',10,28,108,88);
   for(let y=34;y<112;y+=24){
    r('#e7f7ff',12,y+18,104,3);
    for(let x=16;x<112;x+=10){r(['#2db05a','#e89b2d','#44c6e8','#e63b47'][(x+y)%4],x,y+4,7,14);r('#ffffff88',x+1,y+6,2,10)}
   }
   r('#ffffff44',62,28,4,88)
  }else{
   for(let y=8;y<118;y+=28){
    r('#c91c29',0,y+21,128,5);r('#ffdf42',6,y+22,22,3);r('#ffdf42',52,y+22,22,3);r('#ffdf42',96,y+22,22,3);
    for(let x=4;x<124;x+=9){
     const col=['#269447','#cf2634','#e09328','#2a7db0','#5fb83b'][(x+y)%5];
     r(col,x,y+5,6,16);r(col,x+2,y,2,6);r('#fff5c7',x+1,y+10,4,6)
    }
   }
   if(kind==='kbCounter'){
    r('#d21c29',10,10,108,42);r('#ffffff',14,14,100,34);
    text('КРАСНОЕ',64,29,14,'#d21c29',96);text('& БЕЛОЕ',64,44,14,'#d21c29',96)
   }
  }
 }else if(kind==='neon'||kind==='clubSign'||kind==='stage'){
  r('#16102e',0,0,128,128);
  for(let y=12;y<128;y+=22){r('#7f2770',0,y,128,6);r('#f445cf',0,y+1,128,2)}
  if(kind==='clubSign')sign('RELAX',46,'#69ffff',23);
  else if(kind==='neon'){
   for(const x of [8,24,101,117])r('#78fff9',x,0,3,128);
   r('#ff3eb8',58,0,12,128);r('#ffc2f2',62,0,4,128)
  }
 }else if(kind==='mirror'||kind==='gymPoster'){
  r('#262936',0,0,128,128);r('#ffda44',0,108,128,6);r('#c72534',0,114,128,14);
  if(kind==='mirror'){
   r('#596278',6,8,116,94);r(gradient(12,98,['#87b5d6','#4e6e91','#2d445f']),10,12,108,86);
   for(let i=0;i<3;i++){g.fillStyle='#ffffff2b';g.fill(new Path2D('M'+(20+i*32)+' 12L'+(34+i*32)+' 12L'+(16+i*32)+' 98L'+(8+i*32)+' 98Z'))}
   for(const [bx,by] of [[12,14],[114,14],[12,94],[114,94]])r('#c5d0e6',bx,by,3,3)
  }else{
   r('#ffda44',18,8,92,96);r('#161423',21,11,86,90);
   if(pictures.t08)g.drawImage(pictures.t08,24,14,80,68);
   text('КАЧАЙСЯ!',64,96,13,'#ffda44',84)
  }
 }
 return image
}

// Upgraded 3-tier Moscow twilight-neon sky panorama with TV tower spire & rooftop glow.
function citySky(){
 const {g,r,ellipse,gradient}=cityPainter(2048,160),rand=cityRandom(42);
 r(gradient(0,160,['#17143b','#392a6e','#7d3e7c','#df687e','#ffb87c']),0,0,2048,160);
 for(let i=0;i<560;i++)r(i%7?'#ffd8cb99':'#ffffffcc',floor(rand()*2048),floor(rand()*92),i%19?1:2,1);
 // Glowing moon + cloud wisps.
 for(const n of [58,44,32])ellipse(n===32?'#ffe69e':'#ffb37620',1080,86,n);
 for(let j=82;j<124;j+=6)r('#ef7c7b',1044,j,72,2);
 for(let i=0;i<170;i++)r('#ffc19234',floor(rand()*2048),floor(rand()*66+38),floor(rand()*76),1+floor(rand()*3));
 // Iconic distant TV tower spire with red beacons.
 r('#2d204a',1520,24,4,136);r('#3a295e',1514,72,16,88);r('#4c3678',1506,108,32,52);
 r('#ff385c',1520,22,4,4);r('#ffdc7d',1514,78,16,3);r('#ff385c',1519,52,6,3);
 // 3 parallax-style skyline layers.
 for(let pass=0;pass<3;pass++){
  for(let x=0;x<2048;){
   const b=14+floor(rand()*32),top=152-floor(rand()*(pass===2?26:pass===1?44:62));
   const color=['#6c3c73','#412b5c','#22183a'][pass];
   r(color,x,top,b,160-top);r(color,x+2,top-4,9,5);
   if(rand()>.72){r(color,x+6,top-19,1,18);r('#ff4260',x+5,top-20,3,2)}
   if(pass===2&&rand()>.84){r('#ff48c4',x+3,top-6,b-6,3);r('#68f4ff',x+5,top-5,b-10,1)}
   for(let j=top+4;j<158;j+=6)for(let k=x+3;k<x+b-3;k+=5)
    if(rand()>.52)r(rand()>.35?'#ffb978':rand()>.5?'#85e8ff':'#a07aa3',k,j,2,3);
   x+=b+floor(rand()*4)
  }
 }
 return new Uint32Array(g.getImageData(0,0,2048,160).data.buffer)
}

function prepareCityArt(){
 if(!cityArt)cityArt={walls:new Map(),props:new Map(),surfaces:new Map(),mobs:new Map(),view:{}};
 if(city.grinch)return prepareWinterTown();
 cityArt.sky??=citySky();
 const surface=kind=>{
  if(!kind)return null;
  if(!cityArt.surfaces.has(kind))cityArt.surfaces.set(kind,citySurface(kind));
  return cityArt.surfaces.get(kind)
 };
 city.cells.forEach((cell,k)=>{
  const plain=cell.roof==='plaster'&&(k%townW%3!==1||floor(k/townW)%3!==2);
  cell.ground=surface(cell.floor);cell.ceiling=surface(plain?'plain':cell.roof)
 })
}
function cityWallTexture(kind,variant){
 if(!['panel','upper','brick'].includes(kind))variant=0;
 const key=kind+variant;
 if(!cityArt.walls.has(key))cityArt.walls.set(key,cityWall(kind,variant));
 return cityArt.walls.get(key)
}
// Draw opaque wall strips into the same RGBA buffer as the floor and sky.
// Local file:// images can taint canvases, so keep drawImage for that build.
const wallPixels=new WeakMap(),lintelHit={};
const wallShadows=Array.from({length:14},(_,n)=>'rgba(25,12,53,'+n*.05+')');
function paintStrip(texture,slice,x,top,bottom,shade,pixels){
 let texels=wallPixels.get(texture);
 if(!texels){
  texels=new Uint32Array(texture.getContext('2d').getImageData(0,0,128,128).data.buffer);
  wallPixels.set(texture,texels)
 }
 const start=max(0,top),end=min(h,bottom),step=128/(bottom-top);
 const dim=Math.round(shade*12.8),light=256-dim;
 // Blend the red/blue pair and the green channel separately, using 8-bit weights.
 const rb=0x350019*dim,green=0x000c00*dim;
 for(let y=start,k=start*w+x;y<end;y++,k+=w){
  const value=texels[(floor((y-top+.5)*step)<<7)+slice];
  pixels[k]=0xff000000|((((value&0xff00ff)*light+rb)>>>8)&0xff00ff)|
   ((((value&0x00ff00)*light+green)>>>8)&0x00ff00)
 }
}
function facadeKind(cell,inner,x,y,side){
  let kind=cell.wall;
  if(!city.grinch&&inner&&tile(x,y)==='#'){
   kind=cell.inside||({panel:inner==='landing'?'landing':'paper',kb:'kbShelf',club:'stage',gym:'mirror',kozlo:'kozloWall',cafe:'paper'})[kind]||kind
  }
  if(!city.grinch&&!inner&&['kb','club','gym','kozlo','cafe','kiosk'].includes(kind)){
   const along=side?x:y;
   if(kind==='kb'){
    kind=along%2?'kb':'kbWindow'
   }else if(kind==='kozlo'){
    kind=along%2?'kozlo':'kozloWindow'
   }else{
    const offset=kind==='club'?36:kind==='gym'?35:16;
    const n=abs(along-offset)%5;
    if(n===0||n===4)kind='brick';
    else if(n===2)kind='display';
    else if(n===3)kind='shutter'
   }
  }
  return kind
}
function cityWorld(focal,px,py,c,s){
 const mid=h/2,sky=city.grinch?winterTown.sky:cityArt.sky;
 const view=cityArt.view;
 if(view.depth===depth&&view.walls===closedWalls&&view.px===px&&view.py===py&&
    view.focal===focal&&view.c===c&&view.s===s){
  ctx.putImageData(cityArt.frame,0,0);
  return
 }
 if(cityArt.frame?.width!==w||cityArt.frame.height!==h){
  cityArt.frame=ctx.createImageData(w,h);
  cityArt.pixels=new Uint32Array(cityArt.frame.data.buffer);
  cityArt.skyX=new Int32Array(w);
  cityArt.skyRow=Int32Array.from({length:mid},(_,i)=>floor((mid-i-.5)*160/mid)*2048);
  cityArt.skyAngle=Float64Array.from({length:w},(_,i)=>(i-w/2)*.7*320/h);
  cityArt.direct=location.protocol!=='file:'||art.src.startsWith('data:')
 }
 const {pixels,skyX,skyRow,skyAngle,direct}=cityArt;
 const base=Math.atan2(s,c);
 if(city.grinch){
  // Constant texel density keeps the moon round even in portrait mode.
  for(let i=0;i<w;i++)skyX[i]=(1024+floor(base*1024/PI+skyAngle[i]))&2047
 }else for(let i=0;i<w;i++)skyX[i]=(1024+floor((base+Math.atan((i-w/2)/focal))*1024/PI))&2047;
 // Project 64x64 ground and interior ceilings in matching horizontal strips.
 for(let y=0;y<mid;y++){
  const z=focal/(2*y+1),du=-s*z/focal,dv=c*z/focal;
  let u=px+z*c-du*w/2,v=py+z*s-dv*w/2;
  const bottom=(mid+y)*w,top=(mid-y-1)*w,skyStart=skyRow[y];
  for(let x=0;x<w;x++,u+=du,v+=dv){
   const cell=u>=0&&u<townW&&v>=0&&v<townH?city.cells[(v|0)*townW+(u|0)]:null;
   const offset=((v*64&63)<<6)+(u*64&63);
   pixels[bottom+x]=cell?cell.ground[offset]:0xff433144;
   pixels[top+x]=cell?.ceiling?cell.ceiling[offset]:sky[skyStart+skyX[x]]
  }
 }
 if(!direct)ctx.putImageData(cityArt.frame,0,0);
 const lintel=lintelHit;
 for(let i=0;i<w;i++){
  const u=(i-w/2)/focal,dx=c-u*s,dy=s+u*c;
  lintel.z=0;
  const hit=cast(px,py,dx,dy,lintel,columnHit);
  depth[i]=hit.z;
  drawColumn(hit,i,dx,dy,0);
  if(lintel.z)drawColumn(lintel,i,dx,dy,1)
 }
 if(direct){
  ctx.putImageData(cityArt.frame,0,0);
  // Opening a door replaces closedWalls. Resizing replaces depth.
  Object.assign(view,{depth,walls:closedWalls,px,py,focal,c,s})
 }
 function drawColumn({x,y,z,side},i,dx,dy,first){
  const off=y*townW+x,cell=city.cells[off];
  const prior=city.cells[off-(side?Math.sign(dy)*townW:Math.sign(dx))];
  const inner=prior?.roof;
  const kind=facadeKind(cell,inner,x,y,side);
  const stories=inner?1:cell.height;
  const size=focal/z,coord=side?px+dx*z:py+dy*z;
  let slice=floor((coord-floor(coord))*128);
  if(side?dy>0:dx<0)slice=127-slice;
  const baseY=Math.ceil(mid+size*(.5-first));
  const shade=city.grinch?min(12,floor((side?1:0)+z*.48)):min(13,floor((side?2:0)+z*.69));
  let bottom=baseY;
  for(let n=first;n<stories&&bottom>0;n++){
   const texture=city.grinch?(n?cell.upperTile:inner?cell.insideTile:cell.outsideTile):
    cityWallTexture(n?'upper':kind,(x*3+y*5+n*7+floor(x*y/3))&3);
   const top=floor(mid-(n+.5)*size);
   if(direct)paintStrip(texture,slice,i,top,bottom,shade,pixels);
   else ctx.drawImage(texture,slice,0,1,128,i,top,1,bottom-top);
   bottom=top
  }
  if(!direct&&shade){
   ctx.fillStyle=wallShadows[shade];ctx.fillRect(i,bottom,1,baseY-bottom)
  }
 }
}

// Upgraded 160x240 high-detail 3D pixel-art street & interior props.
function cityProp(kind){
 const {image,g,r,ellipse,text,gradient}=cityPainter(160,240),rand=cityRandom(326);
 const dark='#140e22',light='#ffe793';
 if(kind==='tree'){
  r('#2c1c2c',69,112,22,128);r('#633640',71,112,7,126);r('#3d2534',58,228,44,12);
  for(const s of [-1,1])for(let i=0;i<26;i++)r('#3c2033',75+s*i,176-2*i,10,6);
  ellipse('#142436',80,98,70,64);
  for(let i=0;i<240;i++){
   const x=floor(rand()*118+21),y=floor(rand()*122+24);
   if(hypot((x-80)*1.1,y-90)>64)continue;
   const n=floor(rand()*13+6);
   ellipse(['#13283a','#1a4a4a','#246652','#4e8a52'][i%4],x,y,n);
   if(i%3===0)r('#9ec265',x-4,y-n,8,3)
  }
 }else if(kind==='lamp'){
  // Double-arm ornate boulevard lantern with volumetric warm glow.
  r(dark,74,34,12,206);r('#84748c',76,36,4,202);r('#3c2d48',60,218,40,22);
  r(dark,34,48,92,8);r('#7c6c84',36,49,88,3);
  for(const lx of [36,124]){
   for(let a=44;a>14;a-=6)ellipse('#ffe38a16',lx,52,a,a*.75);
   r(dark,lx-15,24,30,6);r('#f29b55',lx-12,30,24,26);r('#fff8c4',lx-8,33,16,20);
   r(dark,lx-14,55,28,5);r('#ffffff',lx-4,35,8,16)
  }
 }else if(kind==='fountain'){
  // Illuminated park/courtyard stone fountain with shimmering water jets!
  r('#2f2a42',16,184,128,56);r('#736c8a',20,180,120,44);r('#9e97b5',22,180,116,8);
  ellipse('#2a88c4',80,184,54,14);ellipse('#7ef2ff',80,184,38,9);
  r('#66607d',68,118,24,68);r('#9c95b3',72,118,8,64);
  r('#534d69',42,130,76,14);r('#8f88a6',46,128,68,6);
  ellipse('#5eeaff',80,130,30,6);
  // Water spray arcs!
  for(let i=-3;i<=3;i++){
   g.strokeStyle=i%2?'#8ef6ff':'#ffffffcc';g.lineWidth=3;g.beginPath();
   g.moveTo(80,116);g.quadraticCurveTo(80+i*14,68+abs(i)*8,80+i*18,180);g.stroke()
  }
  ellipse('#ffffffcc',80,112,10,8)
 }else if(kind==='busStop'){
  // Glowing night bus-stop pavilion with illuminated timetable & bench.
  r('#252038',8,46,144,18);r('#ff4588',12,50,136,10);text('ОСТАНОВКА • 24Ч',80,58,10,'#ffffff',132);
  for(const x of [14,138])r('#3a3550',x,64,8,176);
  r('#232d48cc',22,64,116,122);r('#6ba2c933',26,68,108,114);
  r('#1a162c',34,82,56,74);r('#ffe58f',38,86,48,66);
  text('МАРШРУТ',62,99,8,'#261830',44);
  for(let y=108;y<146;y+=9)r('#3b2e4d',44,y,36,4);
  // Bench inside shelter.
  r('#6b332d',34,188,92,14);r('#e38d4b',34,184,92,8);
  for(const x of [42,112])r('#1d182b',x,198,8,42)
 }else if(kind==='vending'){
  r('#19172b',24,52,112,188);r('#2d4978',28,56,104,180);r('#59c9ff',32,60,96,22);
  text('НАПИТКИ',80,76,13,'#111c36',92);
  r('#111829',34,86,70,104);
  for(let y=92;y<182;y+=22){
   r('#587196',36,y+16,66,3);
   for(let x=40;x<98;x+=12)r(['#ff4560','#3dd675','#ffbe3b','#59d4ff'][(x+y)%4],x,y+3,8,13)
  }
  r('#181f33',108,96,18,48);r('#ff4a68',111,102,12,8);r('#80ff9b',111,116,12,12);
  r('#0f1422',34,198,70,26)
 }else if(kind==='neonArch'){
  // Towering VIP totem pillar outside Club Relax!
  r('#160e29',50,18,60,222);r('#2d1a4a',56,24,48,210);
  r('#ff3ec2',52,20,4,218);r('#4ef5ff',104,20,4,218);
  r('#100820',60,42,40,86);r('#ff3ec2',62,44,36,2);r('#4ef5ff',62,124,36,2);
  text('VIP',80,74,17,'#ffe459',34);text('RELAX',80,104,11,'#68ffff',34);
  for(let y=144;y<224;y+=16)r(y%32?'#ff3ec2':'#4ef5ff',64,y,32,6)
 }else if(kind==='crossing'){
  r('#ab92a1',76,72,8,168);r('#fffbb5',16,24,128,128);r('#3562bc',22,30,116,116);
  g.fillStyle='white';g.fill(new Path2D('M80 44L28 134H132Z'));ellipse(dark,81,74,8);
  for(let i=0;i<22;i++){r(dark,75,82+i,9,1);r(dark,75-i,104+i,8,1);r(dark,75+i,104+i,8,1)}
  r(dark,64,88,34,7)
 }else if(kind==='car'){
  for(const x of [16,118]){r(dark,x,204,26,36);r('#554860',x+4,212,16,16)}
  r(dark,22,148,116,60);r('#c74254',26,144,108,54);r('#181630',32,152,96,30);
  r(gradient(154,182,['#c49ecb','#443f66']),36,156,88,24);
  r('#ff8a66',4,186,152,38);r('#962a4b',4,194,152,24);r(dark,46,196,68,22);r('#e6cfc0',58,204,44,11);
  text('666',80,213,9,'#181226',40);
  for(const x of [10,118]){
   ellipse('#ffed9a38',x+16,202,26,14);
   r(light,x,196,32,12);r('white',x+3,198,26,7);r(dark,x-6,170,24,9)
  }
  r('#443651',2,218,156,8);r('#ffc8a7',6,218,148,3)
 }else if(kind==='bench'||kind==='table'){
  for(const x of [16,132])r(dark,x,190,12,50);
  if(kind==='bench')for(const y of [168,180,192])r('#aa5441',8,y,144,10);
  r('#fca356',4,202,152,12);r('#662e33',6,209,148,8);
  if(kind==='table'){r('#fdddb1',12,198,136,10);r('#df7d4d',50,180,15,20);r('#f2e8cc',52,180,11,5)}
 }else if(kind==='sofa'||kind==='bed'){
  r(dark,10,204,140,36);r('#5d2139',8,174,144,56);r('#a03c45',10,168,140,34);
  for(const x of [16,80]){r('#d55447',x,172,64,26);r('#f89767',x,172,64,3);r('#bc453a',x,204,64,14)}
  r('#722838',10,218,140,9);
  for(const x of [4,138]){r('#842737',x,190,18,38);r('#ff9667',x,188,18,6)}
  if(kind==='bed'){r('#ebbf8c',12,190,136,38);r('#f7edc1',32,178,96,18);r('#6a8099',18,206,124,18)}
  else{r('#ffe08f',96,178,30,26);r('#b37640',100,182,22,18);r('#f8c261',102,184,18,12)}
 }else if(kind==='tv'){
  r('#4d2630',10,184,140,56);r('#ad6139',6,180,148,12);
  for(const x of [16,82]){r('#884029',x,194,62,36);r('#ffba70',x+24,202,12,4)}
  r(dark,16,96,128,84);r('#544156',20,100,120,74);r('#111931',26,105,94,63);
  r('#ebd987',126,112,9,9);r('#382632',126,126,9,9);
  g.drawImage(art,30,108,86,58);
  for(let y=108;y<=166;y+=4)r('#09041d66',28,y,88,1)
 }else if(kind==='fridge'){
  r('#2b2239',34,84,92,156);r('#9ebec5',38,88,84,148);r('#e1e3cc',38,88,74,144);
  r(dark,38,136,84,4);r('#496066',46,146,6,30);r('#ff6546',78,110,18,12)
 }else if(kind==='palm'){
  r('#9f4533',54,192,52,48);r('#ff8757',48,186,64,12);
  for(let i=0;i<14;i++){
   const a=rand()*2-1;
   for(let j=0;j<66;j++)r(i%2?'#307448':'#659440',floor(76+a*j),186-j,8,3)
  }
 }else if(kind==='stack'||kind==='ampWall'){
  const metal=kind==='ampWall';
  r(dark,24,56,112,184);r(metal?'#24161e':'#37344a',30,62,100,172);
  if(metal){
   r('#140a10',34,68,92,38);r('#d91e36',38,72,84,4);text('METAL 666',80,94,13,'#ffdf78',82);
   r('#ff2638',112,80,6,6);
   for(const [y,x] of [[140,56],[140,104],[198,56],[198,104]]){
    ellipse('#0e0a14',x,y,20);ellipse('#42384a',x,y,16);ellipse('#18111f',x,y,12);ellipse('#c71b30',x,y,5)
   }
  }else{
   for(const [y,n] of [[116,32],[188,36]]){
    for(const [size,col] of [[1,'#0e1225'],[.82,'#55465f'],[.72,'#18142c'],[.38,'#f047a7'],[.3,dark]])ellipse(col,80,y,n*size)
   }
   text('BASS',80,78,11)
  }
 }else if(kind==='kbCrate'||kind==='kbPallet'){
  const rows=kind==='kbPallet'?[92,130,168,204]:[164,202];
  for(const y of rows){
   r('#8c101b',22,y,116,34);r('#d81e2c',26,y+3,108,28);r('#f5f5f7',26,y+13,108,8);
   for(let x=32;x<124;x+=16){r('#259648',x,y-9,10,12);r('#ffe98a',x+2,y-10,5,4)}
  }
  if(kind==='kbPallet'){
   r('#663e28',18,232,124,8);
   r('#ffdf38',46,56,68,30);r('#c81421',48,58,64,26);r('#ffdf38',51,61,58,20);
   text('-30%',80,77,15,'#c81421',54)
  }else text('КБ',80,225,15,'#d81e2c')
 }else if(kind==='barbell'){
  for(const x of [30,120]){r('#1a1d28',x,116,10,124);r('#68728a',x+2,118,4,120)}
  r('#252836',38,188,84,18);r('#c72534',42,184,76,12);
  r('#c2cde0',6,132,148,7);
  for(const x of [12,22,126,136]){r('#1b1f2b',x,104,10,62);r('#66718a',x+1,106,4,58)}
 }else if(kind==='punchBag'){
  r('#363c4d',76,10,8,56);r('#7e88a1',78,10,3,54);
  r('#5c101b',52,66,56,128);r('#b81c2e',56,70,48,120);r('#e34454',60,74,12,112);
  r('#1a1d28',52,102,56,12);r('#ffda44',52,106,56,4);
  text('BOX',80,142,16,'#ffe9a8',44)
 }else if(kind==='rack'){
  r('#1a1d28',18,132,124,108);r('#474f63',22,138,116,10);r('#474f63',22,186,116,10);
  for(const y of [124,172])for(let x=28;x<124;x+=24){
   r('#252938',x,y,8,18);r('#252938',x+12,y,8,18);r('#aeb7c9',x+6,y+6,8,5)
  }
 }else if(kind==='candelabra'){
  r('#16131c',74,78,12,162);r('#3a3545',76,78,4,158);r('#221c29',50,224,60,16);
  r('#1f1a26',30,96,100,10);r('#1f1a26',30,72,10,30);r('#1f1a26',120,72,10,30);
  for(const [x,y] of [[35,52],[80,42],[125,52]]){
   r('#ebd9ba',x-5,y+14,10,24);r('#c71c30',x-5,y+14,4,11);
   ellipse('#ff452438',x,y+2,22,22);ellipse('#ff6e24',x,y+6,6,11);ellipse('#fff29c',x,y+9,4,6)
  }
 }else if(kind==='barTable'){
  for(const x of [20,130])r('#1a0c12',x,182,12,58);
  r('#3d1520',8,170,144,18);r('#6e2330',10,168,140,6);
  r('#ebd9ba',32,138,9,30);ellipse('#ff6824',36,133,6,9);ellipse('#fff49c',36,135,3,5);
  r('#d42034',118,144,9,24);ellipse('#ff6824',122,139,6,9);
  ellipse('#ece3db',80,152,12,12);r('#180a10',74,150,5,5);r('#180a10',83,150,5,5);r('#ece3db',74,162,12,6)
 }
 return image
}

// Animated 8-frame pixel-art sprites for the 8 brand-new Chat_tree street mobs!
const streetMobSpec={
 olegovich:{src:'p26',crop:[110,62,102,120],coat:'#161522',trim:'#7f46d9',pants:'#242733',boot:'#0e1018',item:'fists'},
 gosha:{src:'t06',crop:[56,88,72,86],coat:'#1e3c78',trim:'#e8b84b',pants:'#252c3d',boot:'#3b241c',item:'wrench'},
 ment:{src:'ment-ny',crop:[214,80,74,84],coat:'#c98a2c',trim:'#25426b',pants:'#2f323d',boot:'#1a1514',item:'gun',plaid:true},
 nastya:{src:'blind-okhota-ix',crop:[72,34,118,128],coat:'#8f162a',trim:'#17121c',pants:'#1c1824',boot:'#0b0c14',item:'can'},
 grechanka:{src:'p60',crop:[66,18,138,152],coat:'#444854',trim:'#ff85c0',pants:'#222530',boot:'#14161f',item:'gun'},
 masha:{src:'p62',crop:[106,48,120,140],coat:'#171521',trim:'#607899',pants:'#222430',boot:'#0d0f17',item:'fists'},
 nalari:{src:'t03',crop:[96,36,82,96],coat:'#941f2d',trim:'#f0c259',pants:'#2a1d28',boot:'#2b1815',item:'gun'},
 olga:{src:'t15',crop:[130,58,86,102],coat:'#1e1226',trim:'#eb2f8e',pants:'#221829',boot:'#0f0c18',item:'chain'}
};
function streetMobFrame(char,frame){
 const key=char+frame;
 if(cityArt.mobs.has(key))return cityArt.mobs.get(key);
 const sp=streetMobSpec[char],c=canvas(88,124),g=c.getContext('2d'),stride=sin(frame*PI/4);
 g.lineJoin='round';g.lineCap='round';
 const line=(pts,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.stroke()};
 const shape=(path,col)=>{g.fillStyle=col;g.strokeStyle='#060914';g.lineWidth=2;const p=new Path2D(path);g.stroke(p);g.fill(p)};
 // Animated legs & boots.
 for(const side of (stride<0?[1,-1]:[-1,1])){
  const s=side*stride,x=44+side*(12+5*s),y=106+9*s;
  const leg=[[44+side*7,68],[x+side*3,88-5*s],[x,y]];
  line(leg,15,'#070917');line(leg,10,sp.pants);line(leg,3,'#ffffff26');
  g.save();g.translate(x,y);g.scale(side,1);
  shape('M-7 -4L6 -6L12 1L12 7L-8 7Z',sp.boot);
  box(g,'#ffffff33',-6,3,16,2);g.restore()
 }
 g.translate(0,Math.round(3*abs(stride)));
 // Torso / jacket / hoodie.
 shape('M24 38Q44 29 64 38L62 72L26 72Z',sp.coat);
 if(sp.plaid){
  for(let x=28;x<=60;x+=8)box(g,sp.trim,x,38,3,33);
  for(let y=44;y<=66;y+=8)box(g,'#1b2a4788',26,y,36,3)
 }else{
  box(g,sp.trim,34,42,20,4);
  line([[31,40],[38,58],[44,62],[57,40]],2.5,sp.trim)
 }
 box(g,'#080c18',26,67,36,5);box(g,'#d9c37a',40,67,8,5);
 // Animated arms & distinctive held item!
 for(const side of [-1,1]){
  const s=-side*stride,x=44+side*(25-9*s),y=56-7*s;
  const arm=[[44+side*16,42],[44+side*25,54],[x,y]];
  line(arm,14,'#070916');line(arm,9,sp.coat);line(arm,2.5,sp.trim);
  box(g,'#0b101e',x-5,y-5,10,10);box(g,'#e3ae88',x-4,y-4,8,8);
  if(side===1&&sp.item==='gun'){
   box(g,'#0a0c16',x-2,y-6,22,8);box(g,'#6b768c',x,y-5,18,3);box(g,'#1f2433',x+1,y+1,5,8)
  }else if(side===1&&sp.item==='wrench'){
   box(g,'#242938',x,y-18,6,24);box(g,'#b0bcd1',x+1,y-17,4,22);box(g,'#b0bcd1',x-3,y-22,12,6)
  }else if(side===1&&sp.item==='can'){
   box(g,'#161220',x-3,y-10,8,13);box(g,'#e04a38',x-2,y-9,6,11);box(g,'#ffe58f',x-2,y-5,6,3)
  }else if(side===1&&sp.item==='chain'){
   line([[x,y],[x+8,y+14],[x+2,y+22]],3,'#ffd559')
  }
 }
 // Cleanly clipped Chat_tree portrait head with crisp retro pixel outline!
 const img=pictures[sp.src],[sx,sy,sw,sh]=sp.crop;
 g.save();
 g.beginPath();g.ellipse(44+Math.round(stride*1.5),22,16.5,19,0,0,PI*2);
 g.save();g.clip();
 g.drawImage(img,sx,sy,sw,sh,27+Math.round(stride*1.5),2,34,40);
 g.restore();
 g.strokeStyle='#070914';g.lineWidth=2.5;g.stroke();
 g.restore();
 cityArt.mobs.set(key,c);
 return c
}

function citySprite(char){
 const hero={skazka:1}[char];
 if(hero!==undefined)return [heroSheet,384*(hero%4),512*floor(hero/4),384,512];
 const sp={kitai:2,eshka:4,lina:5}[char];
 if(sp!==undefined)return [shrine,512*(sp%3),512*floor(sp/3),512,512];
 return null
}
function drawCityObject(o){
 const r=(...a)=>box(ctx,...a);
 const circle=(c,x,y,n)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,n,0,PI*2);ctx.fill()};
 if(o.type==='street'){
  if(!cityArt.props.has(o.kind))cityArt.props.set(o.kind,cityProp(o.kind));
  const size=o.width*100;
  const height=size*(o.kind==='lamp'?2.4:o.kind==='tree'?1.2:1.5);
  ctx.drawImage(cityArt.props.get(o.kind),-size/2,-height,size,height);
  return
 }
 if(o.type==='cityMob'){
  ctx.filter=o.flash>0?'brightness(3)':'none';
  const bob=sin(clock*10+o.x)*1.4;
  if(o.char==='alisa'){
   const f=floor(clock*14)%8;
   ctx.drawImage(aliceFrame(f),-32,-88+bob,64,88)
  }else if(streetMobSpec[o.char]){
   const f=floor(clock*(o.kind==='runner'?15:10)+o.x)%8;
   ctx.drawImage(streetMobFrame(o.char,f),-36,-94+bob,72,94)
  }else{
   const sp=citySprite(o.char);
   const [img,sx,sy,sw,sh]=sp,hgt=88,wid=hgt*sw/sh;
   ctx.drawImage(img,sx,sy,sw,sh,-wid/2,-hgt+bob,wid,hgt)
  }
  ctx.filter='none';
  if(o.flare>clock)r('#ffec80',24,-64,10,7);
  if(o.hp<o.maxHp){r('#250817',-17,-96,34,3);r('#ff4c54',-17,-96,34*o.hp/o.maxHp,3)}
  return
 }
 if(o.type==='svdBoss'){
  const aura=ctx.createRadialGradient(0,-64,8,0,-64,60);
  aura.addColorStop(0,o.second?'#ff2638b0':'#c7182e77');aura.addColorStop(1,'#ff263800');
  r(aura,-60,-124,120,120);
  ctx.filter=o.flash>0?'brightness(2.7)':o.second?'saturate(1.4) contrast(1.12)':'none';
  ctx.drawImage(pictures.svd,-46,-122+(o.flare>clock?2:sin(clock*7)*1.4),92,122);
  ctx.filter='none';
  if(o.flare>clock){
   circle('#ff5a22',34,-82,11);circle('#fff29c',34,-82,6)
  }
  return
 }
 if(o.type==='vladislav'){
  ctx.filter=o.flash>0?'brightness(2.6)':o.cool<.5?'brightness(1.25) saturate(1.3)':'none';
  const throwing=o.drink<=0&&(o.cool<.55||o.cool>1.25);
  ctx.drawImage(pictures.vladislav,throwing?384:0,0,384,512,-46,-116+sin(clock*6)*1.5,92,116);
  ctx.filter='none';
  if(o.drink>0){
   const b=sin(clock*14)*3;
   circle('#78ffad',-14,-118-abs(b),3);circle('#fff7a8',-22,-124+b,2)
  }
  return
 }
 if(o.type==='kolos'){
  if(o.second){
   const g=ctx.createRadialGradient(0,-62,8,0,-62,56);
   g.addColorStop(0,'#ffaa2e88');g.addColorStop(1,'#ff442200');
   r(g,-56,-118,112,112)
  }
  ctx.filter=o.flash>0?'brightness(2.6)':o.second?'saturate(1.45) brightness(1.15)':'none';
  ctx.drawImage(pictures.kolos,0,0,384,512,-48,-122+sin(clock*(o.second?11:6))*2,96,122);
  ctx.filter='none';
  return
 }
 if(o.type==='king'){
  const beat=sin(clock*12);
  for(const x of [-48,48]){
   r('#10091f',x-17,-89,34,84);
   for(const y of [-68,-26]){
    circle('#473054',x,y,15);circle(o.cool<.55?'#ffe261':'#ef3397',x,y,12+beat);circle('#100d20',x,y,9)
   }
  }
  const aura=ctx.createRadialGradient(0,-66,8,0,-66,58);
  aura.addColorStop(0,o.second?'#ff3b9599':'#ffcb4777');aura.addColorStop(1,'#ff3b9500');
  r(aura,-58,-124,116,116);
  ctx.filter=o.flash>0?'brightness(2.6)':o.cool<.55?'brightness(1.3) saturate(1.4)':'none';
  ctx.drawImage(heroSheet,768,512,384,512,-48,-124+beat*2,96,124);
  ctx.filter='none';
  return
 }
 if(o.type==='bottle'){
  ctx.translate(0,-38+sin(clock*4)*4);
  r('#ffd54c',-16,24,32,2);
  for(const x of [-22,22])for(const y of [-22,18]){r('#fff78a',x-4,y,9,2);r('#fff78a',x,y-4,2,9)}
  ctx.rotate(sin(clock*3)*.18);
  r('#0f2618',-9,-14,18,34);r('#26a853',-7,-12,14,30);r('#187039',-7,-12,4,30);
  r('#26a853',-3,-26,6,14);r('#e02634',-4,-28,8,4);
  r('#fff4c4',-6,-3,12,13);r('#d21c29',-5,1,10,5);r('#9effbc',3,-10,2,22);
  return
 }
 if(o.bottle){
  ctx.translate(0,-48);ctx.rotate(clock*11);
  r('#102618',-5,-12,10,24);r('#2eb85c',-4,-10,8,20);r('#2eb85c',-2,-17,4,8);
  r('#fff1bc',-3,-3,6,9);r('#d4202d',-2,-18,4,3);return
 }
 if(o.weight){
  ctx.translate(0,-48);ctx.rotate(clock*9);
  circle('#141722',0,0,15);circle('#4c546b',0,0,12);circle('#8a94ad',0,0,9);circle('#141722',0,0,4);return
 }
 if(o.metal){
  ctx.translate(0,-48);
  circle('#ff243b',0,0,10);circle('#ffaa38',0,0,6);circle('#ffffff',0,0,3);return
 }
 if(o.royal){
  ctx.translate(0,-48);ctx.rotate(clock*6);
  circle('#ff2b8a',0,0,13);circle('#ffd554',0,0,8);circle('#ffffff',0,0,3);return
 }
}
function drunkOverlay(){
 // Unified camera sway + double-vision ghost + tipsy neon shimmer & rising bubbles.
 if(cityArt.drunkBuf?.width!==w||cityArt.drunkBuf?.height!==h){
  cityArt.drunkBuf=canvas(w,h);
 }
 const buf=cityArt.drunkBuf,bg=buf.getContext('2d');
 bg.imageSmoothingEnabled=false;
 bg.drawImage(scene,0,0);
 ctx.save();
 ctx.translate(w/2,h/2);
 const sway=city.grinch&&city.streak===1 ? .45 : 1;
 ctx.rotate(sin(clock*1.85)*.036*sway);
 const sx=1.08+sin(clock*2.5)*.016,sy=1.08+cos(clock*2.1)*.016;
 ctx.scale(sx,sy);
 ctx.drawImage(buf,-w/2,-h/2);
 ctx.globalAlpha=.19*sway;
 ctx.drawImage(buf,-w/2+sin(clock*3.1)*5.5,-h/2+cos(clock*2.4)*2);
 ctx.restore();
 const glow=ctx.createRadialGradient(w/2,h/2,h*.28,w/2,h/2,w*.68);
 const pulse=.13+.05*sin(clock*2.7);
 glow.addColorStop(0,'rgba(255,180,80,0)');
 glow.addColorStop(.72,'rgba(255,90,175,'+(pulse*.55)+')');
 glow.addColorStop(1,'rgba(255,190,65,'+pulse+')');
 box(ctx,glow,0,0,w,h);
 for(let i=0;i<10;i++){
  const side=i%2?w-14-(i*7%28):14+(i*9%28);
  const y=h-((clock*(26+i%4*9)+i*41)%(h+20));
  const x=side+sin(clock*2.5+i)*5;
  ctx.strokeStyle='rgba(255,244,178,.38)';ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(x,y,2+i%3,0,PI*2);ctx.stroke()
 }
}
function cityConfetti(){
 const t=clock-city.king.fell;
 for(let i=0;i<180;i++){
  const y=(i*17+t*(80+i%43))%(h+50)-40;
  box(ctx,['#ffe55a','#ff56a7','#44f5ec','#ff9368'][i%4],(i*131+sin(i+clock*4)*13)%w,y,3,5)
 }
 ctx.font='900 '+floor(min(24,w/16))+'px Arial';ctx.textAlign='center';
 const caption=!city.grinch?'RELAX НАШ • ГОРОД ТАНЦУЕТ':city.entrance==='duo'?'23:59':'23:59:59';
 ctx.fillStyle='#160622';ctx.fillText(caption,w/2+2,74);
 ctx.fillStyle='#fffab5';ctx.fillText(caption,w/2,72)
}
