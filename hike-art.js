'use strict';
// A looping pixel panorama per realm. Paint the distant scenery once.
const skies=[null,
 ['#08082a','#6a4cc4','#ffc890','#332656'],['#130b41','#8a1fe8','#1dfedf','#391761'],
 ['#1a1025','#a5253c','#ffba7d','#552136'],['#164258','#38bc9b','#ffe9ac','#206355'],
 ['#10091c','#bb1337','#ff891d','#561b27'],['#1f4d94','#72c7f5','#fff5c3','#a87548'],
 ['#041425','#105456','#abecae','#163e36'],['#0b0c2e','#5f326d','#fe7964','#352138'],
 ['#17132f','#694394','#feb559','#35304f'],['#221944','#d55566','#ffc26b','#493450'],
 ['#030922','#1345a4','#00bec3','#122550']];
let horizon,skyId;
function paintHorizon(id){
 const c=canvas(1024,160),g=c.getContext('2d'),[night,dusk,dawn]=skies[id];
 let seed=id*2701;
 const rand=n=>floor(((seed=seed*16807%2147483647)/2147483647)*n);
 const sky=g.createLinearGradient(0,0,0,151);
 sky.addColorStop(0,night);sky.addColorStop(.59,dusk);sky.addColorStop(1,dawn);box(g,sky,0,0,1024,160);
 for(let i=0;i<380;i++)box(g,i%4?'#ffffff72':'#fffad3',rand(1024),rand(108),i%4?1:2,1);
 for(const x of [133,638]){
  const y=65,r=id===6?47:id===1?38:29;
  halo(x,y,r*2.35,dawn,g);
  g.fillStyle=id===1?'#eac2ff':'#fff1c8';g.beginPath();g.arc(x,y,r,0,2*PI);g.fill();
  if(id===1||id===2){
   g.strokeStyle='#ffedb5';g.lineWidth=3;g.beginPath();g.ellipse(x,y+2,70,10,-.3,0,PI*2);g.stroke()
  }
  if(id===6)rays(g,x,y,76,48,0,'#fff6be')
 }
 for(let i=0;i<190;i++)box(g,i%2?'#ffffff21':'#ffce9933',rand(1024),50+rand(75),rand(85),rand(3)+1);
 for(let n=0;n<3;n++){
  const dark=[night+'73',night+'cc','#080d22'][n];
  for(let x=0;x<1024;){
   const w=17+rand(42),y=75+n*26+rand(39);
   if([9,10,8,11].includes(id)){
    box(g,dark,x,y,w,160-y);box(g,dark,x+3,y-3,w-7,4);
    if(id===9){
     box(g,dark,x+3,y-34,8,36);
     for(let k=0;k<4;k++)box(g,'#e96e46',x+3,y-34+k*8,8,3);
     for(let k=0;k<20;k++)box(g,'#aa8dac55',x+3+k+rand(8),y-40-k,7,5)
    }else if(id===8){
     for(let k=0;k<40;k++)box(g,dark,x+w/2-k*.25,y-40+k,k*.5+1,1);
     box(g,dark,x+w/2,y-46,1,13);box(g,dark,x+w/2-3,y-43,7,1)
    }else{
     box(g,dark,x+6,y-11,1,11);box(g,dark,x+2,y-10,9,1)
    }
    for(let i=3;i<w-3;i+=6)for(let j=y+4;j<160;j+=7)if(rand(4)<1)box(g,rand(2)?'#ffcd72':'#ffebc1',x+i,j,3,3)
   }else if(id===7||id===4){
    const tall=rand(63),base=id===4?['#598950','#327449','#125542'][n]:dark;
    box(g,base,x,y-tall,4,125);
    if(id===7)for(let j=0;j<68;j+=2){
     const a=floor(j*.27+rand(5));box(g,base,x-a,y-tall+j,2*a+4,3)
    }else for(let j=0;j<14;j++){
     g.fillStyle=base;g.beginPath();g.arc(x+rand(44)-22,y-tall+rand(26),13,0,2*PI);g.fill()
    }
   }else if(id===6){
    for(let k=0;k<5;k++){
     g.fillStyle=['#fffad7','#fff2c7','#ffdeb1'][n];g.beginPath();g.arc(x+rand(w),y+rand(32),12+rand(19),0,2*PI);g.fill()
    }
   }else if(id===1){
    for(let k=0;k<w;k++){
     const top=y-abs(w/2-abs(k-w/2))*1.2+rand(4);
     box(g,dark,x+k,top,1,92);box(g,'#ebe1ff',x+k,top,1,1+rand(5))
    }
   }else{
    const hue=id===5?'#ff6029':id===2?'#5fffee':'#fecd8e';
    box(g,dark,x,y,8,160-y);box(g,hue,x+1,y+2,6,6);
    g.strokeStyle=hue+'66';g.beginPath();g.moveTo(x+3,y);g.lineTo(x+rand(170)-85,0);g.stroke()
   }
   x+=id===7?10:w
  }
 }
 return c
}
function treeSky(){
 const realm=branch===3&&player.key?8:branch;
 if(skyId!==realm){horizon=paintHorizon(realm);skyId=realm}
 const offset=floor(((player.a*1024/PI)%1024+1024)%1024);
 for(let x=-offset;x<w;x+=1024)ctx.drawImage(horizon,x,0);
 drawExpress();
 const ground=ctx.createLinearGradient(0,160,0,h);
 ground.addColorStop(0,skies[branch][0]);ground.addColorStop(1,skies[branch][3]);
 box(ctx,ground,0,160,w,160)
}
function realmWall(id){
 const c=canvas(128,128),g=c.getContext('2d'),[night,dusk,dawn,base]=skies[id];
 const r=(...args)=>box(g,...args);
 const ring=(x,y,radius,hue)=>{g.strokeStyle=hue;g.beginPath();g.arc(x,y,radius,0,2*PI);g.stroke()};
 r(night,0,0,128,128);
 if(id===10){
  r('#77708b',0,0,127,123);
  for(let i=0;i<550;i++)r('#130d3224',(i*43)%128,(i*i*37+i)%125,i%3+1,2);
  for(const x of [0,64]){
   r('#45435f',x,0,2,128);r('#afa3a1',x,2,64,3);
   r('#aba2a5',x+7,17,50,59);r('#443753',x+8,18,48,57);
   for(const a of [12,34]){
    r(a===12?'#ffc169':'#312c53',x+a,21,19,49);
    r('#352337',x+a,21,19,4);r('#191933',x+a,34,19,2)
   }
   r('#e2bd98',x+5,73,54,4);r('#483659',x+5,77,54,3);
   r('#625576',x,86,64,37);r('#474361',x,89,64,2)
  }
  r('#322450',42,91,44,26);g.fillStyle='#ffebae';g.textAlign='center';g.font='bold 17px monospace';g.fillText('10',64,110)
 }else if(id===9||id===5){
  for(const x of [0,64]){
   r('#44445b',x,0,62,128);r('#22203a',x+3,4,56,120);
   if(id===5){
    for(const y of [32,94])for(const a of [26,23,17,8,6])ring(x+31,y,a,a===6?'#fe6534':'#757083')
   }else{
    for(let j=12;j<118;j+=11){r('#171425',x+8,j,45,7);r('#85758e',x+8,j,45,2)}
    for(let j=0;j<17;j++)r('#ffa946',x+4+j*3,84,2,4)
   }
  }
  for(const y of [0,119])for(let x=0;x<128;x+=16)for(let i=0;i<9;i++)r(id===5?'#f23526':dawn,x+i,y+i,7,1)
 }else if(id===7||id===4){
  g.drawImage(pictures['fortress-forest'],0,0,128,128);r(id===7?'#002d30a8':'#3e943663',0,0,128,128);
  for(let x=0;x<128;x+=29){
   r('#130f23',x,0,9,128);r('#484142',x+1,0,3,128);
   for(let j=0;j<42;j++)r(j%3?'#143b35':'#408057',x-11+(j*17)%30,(j*7)%41,8,6)
  }
  for(let i=0;i<140;i++)r(id===4&&i%7===0?'#ffc6d1':i%3?'#164036':'#588747',i*19%128,101+i*17%27,7,6)
 }else if(id===3||id===11){
  for(let i=0;i<128;i+=8)r(i%16?base:night,i,0,8,128);
  r('#0c0b21',4,15,120,92);r(dawn,6,16,116,88);
  if(id===3)g.drawImage(pictures['sober-movie-night-afterparty'],8,19,112,82);
  else{
   g.drawImage(art,8,19,112,82);r('#03082ba8',8,19,112,82);
   g.textAlign='center';g.font='900 13px Arial';g.fillStyle='#fff';g.fillText('КАПУСТАЙН 3Д',64,40,107);
   for(const [i,t] of ['▶ ЭПИЗОД 1','ЭПИЗОД 2','ВЫХОД'].entries()){
    r(i===2?'#bcff51':'#24265e',29,46+i*17,70,14);g.fillStyle=i===2?'#131a24':'white';g.font='bold 9px Arial';g.fillText(t,64,56+i*17)
   }
  }
 }else if(id===2){
  for(let i=0;i<16;i++){
   g.strokeStyle=[dawn,'#ff4cdf','#8134ff'][i%3];g.lineWidth=2;
   g.strokeRect(i*4,i*4,127-i*8,127-i*8)
  }
 }else{
  g.drawImage(sacredWall(id),0,0);
  if(id===6){r('#e4b362b3',0,0,128,128);rays(g,64,62,43,32,0,'#fff5b0')}
  if(id===8){
   for(const x of [35,64,93]){
    for(let i=-11;i<12;i++){
     const y=34+abs(i)*1.6;r(i%4===0?'#321938':i%3?dusk:'#e65c61',x+i,y,1,92-y)
    }
    for(let y=52;y<92;y+=12)r('#1a1328',x-12,y,24,2)
   }
  }
  if(id===1){ring(64,62,32,dawn);ring(64,62,38,dawn);rays(g,64,62,46,16,0,dawn)}
 }
 r('#070a1d',0,125,128,3);r(dawn,0,124,128,1);
 return c
}
function drawHiker(o){
 if(o.type==='double'){ctx.globalAlpha=.72;ctx.drawImage(heroSheet,1152,512,384,512,-32,-86,64,86);return}
 const [img,x,y,W,H]=sprite(o.type==='goth'?8:o.type==='hunter'?7:11);
 if(o.type==='echo'){ctx.globalAlpha=.6+.24*sin(clock*4);rays(ctx,0,-52,51,19,clock,'#a1fdfb')}
 if(o.type==='goth'){ctx.globalAlpha=.65;box(ctx,'#7bfff4',-13,-85,26,3);if(clock-o.fired<.16)box(ctx,'#fff298',13,-53,8,9)}
 ctx.drawImage(img,x,y,W,H,-32,-82+sin(clock*3)*3,64,82)
}
function filmFrame(name){
 const c=canvas(128,128),g=c.getContext('2d');
 box(g,'#0c0b21',0,0,128,128);
 g.drawImage(pictures[name],0,15,128,98);
 for(let i=0;i<128;i+=12)for(const y of [4,117])box(g,'#ffe49e',i,y,8,6);
 return c
}
function drawRelic(){
 const id=branch;
 ctx.translate(0,-39+sin(clock*4)*4);
 rays(ctx,0,0,39,20,clock,'#fff48d');
 box(ctx,'#fff0bb',-28,-17,56,34);box(ctx,'#1b1031',-26,-15,52,30);
 if(id===3){
  box(ctx,'#ffecba',-47,-49,94,83);
  ctx.drawImage(pictures['gothic-brawl'],-45,-47,90,79)
 }
 if(id===11){
  box(ctx,'#111025',-44,-48,88,84);
  for(const [i,t] of ['▶ ЭПИЗОД 1','ЭПИЗОД 2','ВЫХОД'].entries()){
   box(ctx,i===2?'#bcff51':'#24265e',-39,-42+i*24,78,21);
   ctx.fillStyle=i===2?'#131a24':'white';ctx.textAlign='center';ctx.font='bold 11px Arial';ctx.fillText(t,0,-28+i*24)
  }
  return
 }
 if(id===1)ctx.drawImage(propSheet,0,700,630,480,-25,-14,50,28);
 if(id===10){box(ctx,'#e09138',-26,-15,52,30);for(let n=0;n<10;n++)box(ctx,'#180d2c',-24+n*5,9,3,4)}
 ctx.fillStyle=id===10?'#15142b':'#fff';ctx.font='bold 11px Arial';ctx.textAlign='center';
 if(id!==3&&id!==1)ctx.fillText(trips[id].goal.toUpperCase(),0,4,48)
}
function drawBoomBox(){
 ctx.save();ctx.translate(w/2,h+6+sin(step)*3+kick*70);
 ctx.drawImage(propSheet,0,700,630,480,-75,-99,150,108);
 for(let j=0;j<12;j++)box(ctx,j%3?'#77f9fb':'#ffcb71',-30+j*5,-17,3,-4-abs(sin(clock*6+j))*9);
 ctx.restore()
}
function hikeEffects(){
 if(raid.beam>0){
  ctx.fillStyle='#fff9abac';ctx.beginPath();ctx.moveTo(w/2-15,h-50);ctx.lineTo(w/2,h/2);ctx.lineTo(w/2+15,h-50);ctx.fill()
 }
 if(raid.wave>0){
  ctx.strokeStyle='#ffe897';ctx.lineWidth=2;ctx.beginPath();ctx.arc(w/2,h/2,20+(.36-raid.wave)*w,0,2*PI);ctx.stroke()
 }
 if(raid.blink>0)box(ctx,'rgba(169,227,255,'+raid.blink+')',0,0,w,h);
 if(raid.sun>3)box(ctx,'rgba(255,182,34,'+(raid.sun-3)*.42+')',0,0,w,h);
 if(branch===11||branch===2){
  for(let i=0;i<7;i++)box(ctx,i%2?'#f765f548':'#78fbff66',(i*231+floor(clock*80))%w,(i*157+floor(clock*7))%h,64,1)
 }
 if(branch===1&&player.key&&keeper.second){
  for(let i=0;i<32;i++){
   const a=i*PI/16,r=78+((clock*128+i*73)%220);
   box(ctx,i%2?'#fff0c3':'#d482fc',w/2+r*cos(a),h/2+r*sin(a),3,3)
  }
 }
 if(branch===5&&player.key){
  const pulse=max(0,1-(keeper.cool%(60/scores.rite[0]))*4);
  for(const x of [0,w-6])box(ctx,'rgba(255,51,24,'+pulse+')',x,0,6,h)
 }
}
