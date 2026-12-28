'use strict';
// A–D, E–H, I–L are the three rows of halls. Each route joins orthogonal neighbours.
const chapters=[
 ['Проходная','AB BC CD BF EF EI FJ IJ JK GK GH HL KL','D','L','p25','t03','shashlik','alisa-cafe'],
 ['Трезвый кинозал','AB AE EF BF BC CG GH DH HL KL JK IJ EI','I','D','t11','t19','sober-movie-night-afterparty','karaoke'],
 ['Неглубокая Могила','AB BF FG CG CD DH GH GK FJ IJ EI JK KL','L','E','p60','t15','shallow-grave','zabroha-fight'],
 ['Боксёрский клуб','AB AE EI IJ FJ FG BF CG CD DH HL KL JK','G','I','p28','t03','darkness','ment-ny'],
 ['Ремонтный цех','AB BC CD DH HL KL GK CG FG EF EI IJ FJ','J','H','t06','t02','stoned-repair','technotatu'],
 ['Банкетный зал','AB BF FJ IJ EI AE JK KL HL GH FG CG CD','D','K','p26','t15','olegovich-bday','ment-bday'],
 ['Ночной поход','AB BC CG FG EF EI IJ JK GK KL HL DH CD','E','L','t12','t02','sleero-hike'],
 ['Тронный зал','AB BF EF AE EI IJ JK FJ KL HL GH CG CD DH','D','L','t03','t08','gothic-brawl'],
 ['Сцена Кожина','','','','t08','t19','sleero-hike'],
 ['Зеркальная дискотека','AB BC CD DH GH FG BF EF EI IJ FJ GK JK KL HL','I','D','p62','t01','sleero-hike']
];
const castNames=['Воеслав','Алиса','СВД','Рысь','ТЕХ','Игорь Шаповалов','Андрей Киселев'];
const secrets=['apartment-wreck','blind-okhota-ix','china-trip','alisa-cafe'];
const pictures={},heroSheet=new Image(),propSheet=new Image();
let decor=new Map(),routeInfo,hiddenOpen=false;
function loadArt(){
 const names=new Set([...chapters.flatMap(c=>c.slice(4)),...secrets,...spheres.slice(1).map(s=>s[3]),'p62','t01']);
 return Promise.all(['heroes','props','alisa','svd','vladislav','kolos',...names].map(name=>new Promise((resolve,reject)=>{
 const img=name==='heroes'?heroSheet:name==='props'?propSheet:pictures[name]=new Image();
 img.onload=resolve;img.onerror=()=>reject(Error(name));
 img.src=name==='heroes'?'heroes.webp':name==='props'?'props.webp':name==='alisa'?'art/alisa.webp':name==='svd'?'art/svd.webp':name==='vladislav'?'art/vladislav.webp':name==='kolos'?'art/kolos.webp':'art/'+name+'.jpg'
 })))
}
function episodeFloor(stage){
 const [title,path,keyRoom,endRoom,portrait,banner,mural,poster]=chapters[stage-1];
 const tiles=[],props=[];
 const hang=(x,y,name,label='')=>tiles.push({x,y,name,label});
 if(stage===9){
 const last=arena();
 hang(16,7,mural);hang(16,5,portrait);hang(16,9,banner);
 props.push({type:'statue',x:10,y:6.1},{type:'speaker',x:10,y:8.9});
 return {...last,title,tiles,props}
 }
 const cells=Array.from({length:29},()=>Array(32).fill('#'));
 const rooms={};
 const rect=(x,y,w,h,t='.')=>{for(let j=y;j<y+h;j++)cells[j].fill(t,x,x+w)};
 for(const [n,id] of [...'ABCDEFGHIJKL'].entries()){
 const x=3+n%4*8,y=4+floor(n/4)*8;
 const wide=(n+stage)%3===0,deep=(stage*n+1)%4<2;
 const rx=n%4===0?2:wide?3:2,ry=id==='I'?2:deep?3:2;
 rooms[id]=[x,y,rx,ry];rect(x-rx,y-ry,2*rx+1,2*ry+1);
 if(wide&&id!=='A'&&id!=='I'){
 for(const i of [-2,2])for(const j of [-1,1])cells[y+j][x+i]='#'
 }
 }
 for(const edge of path.split(' ')){
 const [x,y]=rooms[edge[0]], [u,v]=rooms[edge[1]];
 const width=edge!=='AB'&&(edge.charCodeAt(1)+stage)%3===0?3:1;
 if(x===u)rect(x-(width>>1),y,width,v-y+1);
 else rect(x,y-(width>>1),u-x+1,width);
 if(edge!=='AB'&&width===1)cells[(y+v)/2][(x+u)/2]='D'
 }
 // Feature rooms and cross routes, distinct from the ordinary doorways.
 switch(stage){
 case 1: // Guard cells on either side of the eastern gallery.
 for(const x of [22,24]){rect(x,2,1,2);rect(x,5,1,2)}
 break;
 case 2: // Auditorium with two banks of seats.
 rect(8,3,7,10);
 for(const y of [6,8,10])for(const x of [9,12])rect(x,y,2,1,'#');
 break;
 case 3: // Cloister around a solid central tomb.
 rect(15,9,10,7);rect(17,10,5,4,'#');rect(19,11,1,3);
 rect(18,11,3,2);rect(19,10,1,1);
 break;
 case 4: // Boxing ring.
 rect(7,8,9,9);
 for(const x of [8,14])for(const y of [9,15])cells[y][x]='#';
 break;
 case 5: // Staggered workshop partitions.
 rect(10,9,12,7);
 for(const x of [13,17,21])rect(x,x===17?11:9,1,5,'#');
 break;
 case 6: // Banquet tables and service aisle.
 rect(8,10,20,5);rect(13,11,5,1,'#');rect(21,13,5,1,'#');
 break;
 case 7: // Switchback in the northern wing.
 rect(13,2,4,2);rect(14,4,2,2,'#');rect(16,3,2,2);
 break;
 case 8: // Audience chamber flanked by columns.
 rect(23,1,8,10);
 for(const x of [24,30])for(const y of [3,6,9])cells[y][x]='#';
 rooms.D[3]=3;
 break;
 case 10: // Dance floor with four mirrored pillars.
 rect(7,7,17,11);
 for(const x of [12,17])for(const y of [9,14])rect(x,y,2,2,'#');
 break
 }
 cells[4][6]='D';
 const [kx,ky]=rooms[keyRoom], [ex,ey]=rooms[endRoom];
 cells[ky][kx]='K';cells[ey][ex]='E';
 const spawns=[[5,4,0]];
 for(const [n,id] of [...'BCDEFGHIJKL'].entries()){
 const [x,y]=rooms[id];
 const role=(n+stage-1)%min(6,stage+1);
 if(stage!==8||id!==keyRoom)spawns.push([x+1,y,role]);
 if(n%3===0)cells[y+1][x]='a';
 if(n%4===1)cells[y-1][x]='m';
 if(stage>=5&&n%3===1)spawns.push([x-1,y+1,(role+2)%6])
 }
 // A recessed stash behind a cracked wall. Only the first stash contains a lift.
 const sx=[3,19,27,11,19,3,27,11,0,19][stage-1];
 rect(sx-2,25,5,3);cells[23][sx]='.';cells[24][sx]='?';cells[26][sx-1]='a';cells[26][sx+1]='m';
 if(stage===1)cells[27][sx+1]='S';
 hang(sx,28,stage%2?'p62':'t01',stage%2?'Маша Шмель':'GRIM PARTY • Даня');
 hang(sx-3,26,secrets[(stage-1)%4]);hang(sx+3,26,secrets[stage%4]);
 hang(6,3,portrait);hang(6,5,banner);
 hang(11,4-rooms.B[3]-1,mural);
 hang(19,4-rooms.C[3]-1,poster||banner,poster?'КАПУСТА ПРАВИТ МИРОМ':'');
 hang(27,4-rooms.D[3]-1,banner);
 hang(0,12,portrait);hang(10,21+rooms.J[3],mural);
 if(stage===7)props.push({type:'boots',x:10.4,y:3.5});
 if(stage===2)props.push({type:'projector',x:11.5,y:5.5});
 if(stage===6)props.push({type:'candles',x:5.6,y:3.5});
 for(const [x,y,role] of spawns)if(role===5)props.push({type:'scooter',x:x+.5,y:y-.25});
 return {rows:cells.map(row=>row.join('')),spawns,key:[kx,ky],exit:[ex+.5,ey+.5],sx,title,tiles,props}
}
function frameArt({name,label}){
 const c=canvas(192,192),g=c.getContext('2d'),img=pictures[name];
 g.imageSmoothingEnabled=false;g.drawImage(textures['#'],0,0,192,192);g.imageSmoothingEnabled=true;

 const scale=min(170/img.width,152/img.height),W=img.width*scale,H=img.height*scale;
 const x=(192-W)/2,y=(182-H)/2;
 for(const [rim,color] of [[7,'#100913'],[5,'#b67b30'],[3,'#ffdb85'],[2,'#361721']]){
 g.fillStyle=color;g.fillRect(x-rim,y-rim,W+2*rim,H+2*rim)
 }
 g.drawImage(img,x,y,W,H);
 if(label){
 g.fillStyle='#480e19';g.fillRect(6,y+H+6,180,17);
 g.fillStyle='#ffdc8c';g.font='bold 11px Arial';g.textAlign='center';g.fillText(label,96,y+H+18,175)
 }
 return c
}
function specialTile(kind){
 const c=canvas(64,64),g=c.getContext('2d');
 g.drawImage(kind==='?'?textures['#']:textures.E,0,0,64,64);
 if(kind==='?'){
 g.lineWidth=2;g.strokeStyle='#ffbd47';g.stroke(new Path2D('M33 8L25 22L37 29L27 40L30 53'));
 }else{
 g.fillStyle='#4b0d56';g.fillRect(6,20,52,21);g.fillStyle='white';g.font='bold 11px Arial';g.fillText('ЭТАЖ 10',9,34)
 }
 return c
}
function openTile(x,y){
 level[y]=level[y].slice(0,x)+'.'+level[y].slice(x+1);
 closedWalls=wallBounds();tone(90,380,.35)
}
function secretShot(){
 if(hiddenOpen)return false;
 const {x,y,z}=cast(player.x,player.y,cos(player.a),sin(player.a));
 if(tile(x,y)!=='?'||z>5)return false;
 hiddenOpen=true;openTile(x,y);if(branch)raid.cache=null;say('Тайник открыт');shot=.25;return true
}
function nextFloor(secret=false){
 const p=player;
 p.stage=secret?10:p.stage===10?2:p.stage+1;
 if(secret)p.secret=true;
 if(p.weapon)p.ammo+=16;p.hp=min(p.hp+25,p.maxHp);enterFloor();
 showClip(p.stage)
}
function makeEnemy(x,y,role){
 const hp=[2,2,3,4,8,6,24][role];
 return {type:'soldier',x,y,role,hp,maxHp:hp,cool:.85,flash:0,dir:1,pulse:0,boss:role===6,
 speed:[1.65,2.1,1.3,2.55,1,2.1,1.4][role],damage:[10,9,7,10,22,17,26][role]}
}
function actEnemy(o,dt,dx,dy,d){
 if(o.role===1&&d>1&&o.cool<=0){
 o.cool=1.6;o.sprint=.3;tone(530,240,.12)
 }
 if(o.sprint>0){o.sprint-=dt;o.speed=5.1}else if(o.role===1)o.speed=2.1;
 if(o.role===2&&d>1){
 if(o.cool<=0){
 const a=Math.atan2(dy,dx);
 objects.push({type:'bullet',x:o.x,y:o.y,vx:cos(a)*6,vy:sin(a)*6});
 tone(350,55,.09);o.flare=.09;o.burst=(o.burst||0)+1;
 o.cool=o.burst%3 ? .14 : 1.75
 }
 o.flare-=dt;return true
 }
 if(o.role===3&&!o.called){
 o.called=true;tone(1200,1850,.35);say('Рысь вызвал охрану!');
 for(const [x,y] of [[1,0],[0,1],[-1,0],[0,-1]])if(clear(o.x+x,o.y+y)){
 objects.push(makeEnemy(o.x+x,o.y+y,0));break
 }
 }
 if(o.role===5&&o.hp<o.maxHp){o.speed=3.65;o.damage=21}
 return false
}
// Alice runs in a long black coat. Cache the eight poses at sprite resolution.
const aliceFrames=[];
function aliceFrame(frame){
 if(aliceFrames[frame])return aliceFrames[frame];
 const c=canvas(80,112),g=c.getContext('2d'),stride=sin(frame*PI/4);
 g.lineJoin='round';g.lineCap='round';
 function line(points,width,color){
 g.strokeStyle=color;g.lineWidth=width;g.beginPath();
 for(const [x,y] of points)g.lineTo(x,y);
 g.stroke()
 }
 function shape(path,color){
 g.fillStyle=color;g.strokeStyle='#060914';g.lineWidth=2;
 const p=new Path2D(path);g.stroke(p);g.fill(p)
 }
 for(const side of (stride<0?[1,-1]:[-1,1])){
 const s=side*stride,x=40+side*(11+5*s),y=94+10*s;
 const leg=[[40+side*7,58],[x+side*3,78-6*s],[x,y]];
 line(leg,15,'#070917');line(leg,10,'#252938');line(leg,4,'#363e50');
 g.save();g.translate(x,y);g.scale(side,1);
 shape('M-6 -4L5 -6L11 1L11 6L-7 6Z','#adbdd4');
 box(g,'white',-6,2,16,3);box(g,'#536480',-4,-2,7,2);g.restore()
 }
 g.translate(0,Math.round(3*abs(stride)));
 shape('M22 30Q40 21 58 30L54 49L69 81L53 79L40 61L27 80L11 83L25 50Z','#121625');
 line([[23,38],[28,50],[17,77]],3,'#33425a');
 line([[54,36],[51,51],[62,76]],2,'#455774');
 line([[28,32],[34,47],[40,51],[51,33]],2,'#556983');
 line([[40,51],[40,63]],1,'#98a7bb');
 line([[27,56],[52,56]],4,'#080c18');
 box(g,'#a2bed2',36,54,8,5);box(g,'#16212e',38,55,4,3);
 line([[32,62],[25,74]],2,'#37445c');
 line([[48,62],[55,74]],2,'#37445c');
 for(const side of [-1,1]){
 const s=-side*stride,x=40+side*(24-11*s),y=47-9*s;
 const arm=[[40+side*14,33],[40+side*25,48],[x,y]];
 line(arm,15,'#070916');line(arm,11,'#232c3d');line(arm,3,'#37445c');
 box(g,'#0b101e',x-6,y-5,12,10);box(g,'#8facc6',x-5,y-3,10,3)
 }
 // Use the graph portrait for the face and silver fringe.
 g.translate(23+Math.round(stride*2),1);g.scale(.18,.17);g.translate(-174,-16);
 g.clip(new Path2D('M187 124Q187 33 263 28Q326 17 337 103L328 200L303 253L278 222L261 214L238 196L211 170Z'));
 g.drawImage(pictures.alisa,0,0);
 return aliceFrames[frame]=c
}
function drawFighter(o){
 const width=o.boss?78:o.role===4?74:64;
 const height=o.boss?101:88;
 ctx.filter=o.flash>0?'brightness(3)':o.role===5&&o.hp<o.maxHp?'sepia(.7) saturate(3)':'none';
 if(o.role===1){
 const frame=floor(clock*(o.sprint>0?24:12))%8;
 ctx.drawImage(aliceFrame(frame),-32,-88,64,88)
 }else if(o.role===2){
 ctx.drawImage(pictures.svd,-32,-88+(o.flare>0?1:0),64,88)
 }else ctx.drawImage(heroSheet,384*(o.role%4),512*floor(o.role/4),384,512,-width/2,-height+sin(clock*10+o.x)*1.3,width,height);
 ctx.filter='none';
 if(o.flare>0)box(ctx,'#ffec80',30,-68,9,6);
 if(o.hp<o.maxHp||o.boss){
 box(ctx,'#250817',-17,-height,34,3);
 box(ctx,'#ff4c54',-17,-height,34*o.hp/o.maxHp,3)
 }
}
function drawProp(o){
 const fill=(...r)=>box(ctx,...r);
 if(o.type==='bullet'){fill('#ef4d16',-5,-51,10,10);fill('#fffc98',-3,-49,6,6);return}
 if(o.type==='candles'){
 for(const x of [-10,0,10]){fill('#f5da9a',x,-17,4,17);fill('#ff9624',x,-23,4,5+sin(clock*9))}
 return
 }
 if(o.type==='speaker'){ctx.drawImage(propSheet,0,700,630,480,-25,-38,50,38);return}
 if(o.type==='scooter'){ctx.drawImage(propSheet,630,680,620,510,-33,-53,66,53);return}
 if(o.type==='projector'){fill('#151822',-15,-22,30,22);fill('#fffab4',-6,-19,12,12);return}
 const bust=o.type==='statue';
 ctx.drawImage(propSheet,bust?0:630,0,620,655,-39,-82,78,82);
 ctx.fillStyle='#231109';ctx.font='bold 6px Arial';ctx.textAlign='center';ctx.fillText(bust?'КОЛОС':'СЛЕЕР',0,-9)
}
