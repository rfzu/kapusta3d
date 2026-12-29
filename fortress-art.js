'use strict';

// Floor, ceiling and trim light for each room of the fortress.
const fortressMaterials=[
 ['paving','landing','#ffbc48'],
 ['wood','club','#ffcb73'],
 ['kozloFloor','kozloRoof','#ff345c'],
 ['rubber','gymRoof','#f9f8dc'],
 ['asphalt','gymRoof','#ffaf3b'],
 ['wood','plaster','#ffe7aa'],
 ['grass',null,'#9ccfff'],
 ['stone','wood','#efbd6e'],
 ['carpet','kozloRoof','#bbff5f'],
 ['disco','club','#42fafa']
];
const fortressCache=new Map();

function fortressWall(stage){
 const {image,g,r,ellipse,gradient}=cityPainter();
 const random=cityRandom(stage*105);
 const light=fortressMaterials[stage-1][2];
 function bands(y,colors){
  for(const color of colors){r(color,0,y,128,2);y+=2}
 }
 function hazard(y){
  r('#131522',0,y,128,13);
  for(let i=0;i<13;i++)for(let x=i-16;x<128;x+=32)r('#efb632',x,y+i,16,1)
 }
 function masonry(face,edge,shadow){
  r(shadow,0,0,128,128);
  for(let y=0;y<128;y+=24)for(let x=y%48?-32:0;x<128;x+=64){
   r(face,x+1,y+1,62,22);r(edge,x+2,y+2,60,2);
   r('#0507133d',x+2,y+20,61,3);
   for(let i=0;i<30;i++)r(i%2?'#ffffff1a':'#08061435',x+3+floor(random()*58),y+4+floor(random()*16),2,1)
  }
 }
 function velvet(base,shade,highlight){
  r(base,0,0,128,128);
  for(let x=0;x<128;x+=16){
   r(shade,x,0,5,128);r(highlight,x+7,0,4,128);r('#fff6de1a',x+9,0,1,128);
   r(shade,x+14,0,2,128)
  }
 }
 switch(stage){
 case 1:
  masonry('#304b74','#4b7198','#121a33');
  for(const x of [0,118]){
   r('#151a2a',x,0,10,128);r('#485777',x+2,0,6,128);
   for(let y=8;y<128;y+=22)r('#98aac2',x+3,y,4,3)
  }
  bands(9,['#121a33','#67dcff','#254b71']);
  hazard(101);bands(114,['#10172c','#6a8195','#252f4a']);
  break;
 case 2:
  velvet('#811431','#3f0926','#aa2444');
  bands(91,['#330a20','#e4a048','#ffe9b2','#8a4530']);
  r('#180e1c',0,0,128,26);
  for(let x=0;x<128;x+=32){
   r('#e9c384',x+1,3,4,4);r('#e9c384',x+1,19,4,4);
   r('#744236',x+6,3,24,20);r('#332133',x+8,5,20,16);
   r('#db9661',x+10,7,16,2)
  }
  for(let x=8;x<128;x+=16){
   ellipse('#e39140',x,96,5,5);ellipse('#fff6ce',x,96,3,3)
  }
  break;
 case 3:
  masonry('#251e31','#473249','#100819');
  for(const y of [6,106]){
   r('#0c0817',0,y,128,13);
   for(let x=0;x<128;x+=16){
    r('#605369',x,y,3,13);r('#a295ae',x,y+1,2,9);
    for(let i=0;i<12;i++)r('#5d5364',x+(x%32?i:12-i),y+i,2,1)
   }
  }
  bands(19,['#6e1739','#ff114f','#ffb7c9','#ad1144']);
  bands(98,['#62124f','#e942d4','#ffc3f1','#6b1251']);
  break;
 case 4:
  for(let x=0;x<128;x+=16){
   r(x%32?'#805031':'#6c3925',x,0,16,128);
   r('#41202a',x,0,2,128);r('#aa7143',x+2,0,2,128)
  }
  for(let x=0;x<128;x+=32){
   r('#282139',x,39,32,89);r('#304979',x+2,41,28,83);r('#4b699b',x+3,42,26,3)
  }
  for(const [y,color] of [[48,'#ec3641'],[69,'#f4e3bf'],[90,'#5196f2']]){
   bands(y,['#1e1932',color,color,'#161329']);
   r('#ffffff65',0,y+2,128,1)
  }
  break;
 case 5:
  r('#192235',0,0,128,128);
  for(let x=0;x<128;x+=16){
   r('#3a5054',x+1,0,13,128);r('#61807b',x+1,0,2,128);
   r('#223840',x+11,0,3,128)
  }
  for(const y of [7,79]){
   bands(y,['#121621','#977660','#554339','#261d20']);
   for(let x=0;x<128;x+=16)r('#ffba62',x+5,y+2,3,3)
  }
  hazard(109);
  break;
 case 6:
  velvet('#6a183c','#48112e','#771e43');
  for(let x=0;x<128;x+=32)for(let y=16;y<82;y+=28){
   g.fillStyle='#b46150';
   g.fill(new Path2D('M'+x+' '+y+'l5 8 -5 8 -5 -8Z'));
   r('#efac62',x-1,y+6,2,4)
  }
  for(let x=0;x<128;x+=32){
   r('#38202b',x,91,32,37);r('#874029',x+2,93,28,35);r('#63262b',x+6,97,20,31);
   r('#ad693f',x+5,95,22,2)
  }
  bands(82,['#46112a','#db9049','#ffdc88','#904133']);
  break;
 case 7:
  // The moon is in the sky. Use the close trees for the walls of the trail.
  const forest=pictures['fortress-forest'];
  g.imageSmoothingEnabled=true;
  g.drawImage(forest,0,0,forest.width*.3,forest.height,0,0,64,128);
  g.drawImage(forest,forest.width*.7,0,forest.width*.3,forest.height,64,0,64,128);
  break;
  break;
 case 8:
  masonry('#4c405e','#796787','#181423');
  for(const x of [0,110]){
   r('#261732',x,0,18,128);r('#aa713f',x+2,0,14,128);
   r('#edbe75',x+4,0,3,128);r('#774130',x+12,0,3,128)
  }
  for(const y of [4,100])bands(y,['#27192b','#c49554','#ffe296','#935826']);
  break;
 case 9:
  velvet('#83172b','#4a0b27','#b72d34');
  for(const y of [10,103])bands(y,['#40132c','#e7a149','#ffdd75','#934228']);
  for(let x=8;x<128;x+=16){
   ellipse('#f9ad46',x,14,5,5);ellipse('#ffedac',x,14,3,3);
   ellipse('#7eae42',x,106,5,5);ellipse('#dafa81',x,106,3,3)
  }
  break;
 case 10:
  r('#1a1135',0,0,128,128);
  for(let y=0;y<128;y+=16)for(let x=0;x<128;x+=16){
   const shine=gradient(y,y+16,['#444c89','#1f204f','#23225d']);
   r(shine,x+1,y+1,14,14);
   if(random()<.18)r('#a7ddff',x+3,y+2,6,2)
  }
  for(const [y,col] of [[13,'#ff45bf'],[100,light]]){
   r(col+'55',0,y-3,128,12);r(col,0,y,128,5);r('#ffffff',0,y+2,128,1)
  }
  for(let i=0;i<6;i++){
   const x=8+floor(random()*112),y=24+floor(random()*70);
   r('#ffffff',x-5,y,11,1);r('#ffffff',x,y-6,1,13)
  }
  break;
 }
 return image
}

function fortressPanel(index){
 const {image,g}=cityPainter();
 const atlas=pictures['fortress-panels'];
 // Skip the narrow seams between the twelve illustrations.
 g.imageSmoothingEnabled=true;
 g.drawImage(atlas,index%4*192+2,floor(index/4)*192+2,188,188,0,0,128,128);
 return image
}

function fortressDoor(stage,exit){
 const {image,r,text}=cityPainter(),light=fortressMaterials[stage-1][2];
 r('#0c0b1c',0,0,128,128);
 for(let x=6;x<122;x+=12){
  r('#313049',x,6,11,122);r('#515473',x,6,2,122)
 }
 for(const x of [3,118]){
  r('#161225',x,0,7,128);r(light,x+2,5,3,118)
 }
 for(const y of [8,96]){
  r('#17162b',8,y,112,12);
  for(let x=12;x<118;x+=14)r('#72718a',x,y+4,5,4)
 }
 r('#111021',8,37,112,41);r(light,10,38,108,2);r(light,10,75,108,2);
 text(exit?'ВЫХОД':'» '+String(stage).padStart(2,'0')+' »',64,66,23,exit?'#ffe167':'#fffbdd',103);
 return image
}

// These accents are placed on existing walls, with the original portraits taking priority.
const fortressAccents={
 1:[[0,4],[23,2],[23,6],[26,8]],
 2:[[0,4],[9,6],[12,8],[9,10],[13,10],[11,15]],
 3:[[0,4,'concert'],[17,11],[21,11],[18,10,10],[20,10,10],[30,12,10],[10,8],[12,8]],
 4:[[0,4],[8,9],[14,9],[8,15],[14,15]],
 5:[[0,4],[13,11],[17,13],[21,11]],
 6:[[0,4],[13,11],[15,11],[17,11],[21,13],[23,13],[25,13]],
 7:[[0,4],[15,4],[22,12]],
 8:[[0,4],[24,3],[30,3],[24,6],[30,6],[24,9],[30,9]],
 9:[[16,4],[16,10],[10,2,11],[10,12,11],[2,4],[2,10]],
 10:[[0,4],[12,9],[18,9],[12,15],[18,15],[13,9],[17,14]]
};

function fortressArt(stage){
 if(fortressCache.has(stage))return fortressCache.get(stage);
 const [floorKind,ceilingKind,light]=fortressMaterials[stage-1];
 const materials={
  wall:fortressWall(stage),door:fortressDoor(stage,false),exit:fortressDoor(stage,true),
  ground:citySurface(floorKind),ceiling:ceilingKind?citySurface(ceilingKind):null,
  light,panels:new Map()
 };
 if(stage===7){
  const {image,g,r,gradient}=cityPainter(1024,160),random=cityRandom(770);
  r(gradient(0,160,['#050524','#171453','#2b3c8b']),0,0,1024,160);
  for(let i=0;i<580;i++)r('#acccff',floor(random()*1024),floor(random()*160),1,i%9?1:2);
  materials.sky=new Uint32Array(g.getImageData(0,0,image.width,image.height).data.buffer);
  const moon=cityPainter(40,40);
  moon.ellipse('#ffefb8',20,20,19,19);
  moon.g.globalCompositeOperation='destination-out';
  moon.ellipse('#000',12,13,18,18);
  materials.moon=moon.image
 }
 if(stage===3){
  const {image,r,text,g}=cityPainter();
  g.drawImage(materials.wall,0,0);
  r('#0b0615',6,25,116,68);r('#fa1f58',6,25,116,2);r('#fa1f58',6,91,116,2);
  text('НЕГЛУБОКАЯ',64,49,16,'#ffe9e6');text('МОГИЛА',64,71,22,'#ff315b');
  text('ЖИВОЙ ЗВУК',64,85,10,'#ffc460');
  materials.panels.set('concert',image)
 }
 for(const [,,index=stage-1] of fortressAccents[stage]){
  if(!materials.panels.has(index))materials.panels.set(index,fortressPanel(index))
 }
 fortressCache.set(stage,materials);
 return materials
}

function dressFortress(stage){
 const materials=fortressArt(stage);
 textures['#']=materials.wall;textures.D=materials.door;textures.E=materials.exit;
 for(const [x,y,index=stage-1] of fortressAccents[stage]){
  if(level[y][x]==='#')decor.set(y*level[0].length+x,materials.panels.get(index))
 }
 return materials
}

// Sample the same 64-pixel materials as the city. Distance fog keeps the horizon quiet.
let fortressFrame;
function fortressPlanes(materials,focal,px,py,c,s){
 if(fortressFrame?.width!==w||fortressFrame.height!==h)fortressFrame=ctx.createImageData(w,h);
 const pixels=new Uint32Array(fortressFrame.data.buffer),mid=h/2;
 const {ground,ceiling,sky}=materials;
 if(sky){
  const angle=Math.atan2(s,c);
  for(let x=0;x<w;x++){
   const column=floor((angle+Math.atan((x-w/2)/focal))*512/PI)&1023;
   for(let y=0;y<mid;y++)pixels[y*w+x]=sky[y*1024+column]
  }
 }
 for(let y=0;y<mid;y++){
  const z=focal/(2*y+1),du=-s*z/focal,dv=c*z/focal;
  let u=px+z*c-du*w/2,v=py+z*s-dv*w/2;
  const bottom=(mid+y)*w,top=(mid-y-1)*w;
  const light=max(32,Math.round(230/(1+z*.13))),roofLight=light*3>>2;
  for(let x=0;x<w;x++,u+=du,v+=dv){
   const offset=((v*64&63)<<6)+(u*64&63);
   pixels[bottom+x]=shadeSurface(ground[offset],light);
   if(ceiling)pixels[top+x]=shadeSurface(ceiling[offset],roofLight)
  }
 }
 ctx.putImageData(fortressFrame,0,0);
 if(sky){
  const delta=.4-Math.atan2(s,c);
  const angle=Math.atan2(sin(delta),cos(delta));
  if(abs(angle)<PI/2)ctx.drawImage(materials.moon,w/2+focal*Math.tan(angle)-20,35)
 }
}

function shadeSurface(color,light){
 const rb=(((color&0xff00ff)*light+0x180008*(256-light))>>>8)&0xff00ff;
 const green=(((color&0x00ff00)*light+0x000900*(256-light))>>>8)&0x00ff00;
 return 0xff000000|rb|green
}
