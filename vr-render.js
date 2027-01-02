'use strict';
// A tile spans two metres. The map axes are X/Z and Y points up.
// All batches are shared by both eyes. WebXR supplies the two view/projection pairs.
function vrRenderer(gl){
 const program=gl.createProgram();
 function compile(type,src){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 compile(gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec3 point;
 layout(location=1) in vec2 uv;
 layout(location=2) in float light;
 uniform mat4 projection,view,model;
 out vec2 texcoord;
 out float brightness;
 void main(){
   vec4 p=view*model*vec4(point,1.);
   texcoord=uv;
   brightness=light<0.?1.:light*max(.25,1./(1.+.037*length(p.xyz)));
   gl_Position=projection*p;
 }`);
 compile(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec2 texcoord;
 in float brightness;
 uniform sampler2D atlas;
 out vec4 color;
 void main(){
   vec4 pixel=texture(atlas,texcoord);
   if(pixel.a<.08) discard;
   color=vec4(mix(vec3(.021,.028,.082),pixel.rgb,brightness),pixel.a);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const loc=name=>gl.getUniformLocation(program,name);
 const projection=loc('projection'),view=loc('view'),model=loc('model');
 const identity=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 gl.clearColor(.027,.036,.091,1);
 const unit=[0,0,1,1];
 function batch(linear=false){
  const vao=gl.createVertexArray(),buffer=gl.createBuffer(),texture=gl.createTexture();
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(const [i,n,start] of [[0,3,0],[1,2,12],[2,1,20]]){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,24,start)
  }
  gl.bindTexture(gl.TEXTURE_2D,texture);
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
  for(const p of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,linear?gl.LINEAR:gl.NEAREST);
  let data=[],count=0,allocated=false;
  return {
   quad(a,b,c,d,uv=unit,l=-1){
    const [u,v,r,s]=uv;
    data.push(...a,u,v,l,...b,r,v,l,...c,r,s,l,...a,u,v,l,...c,r,s,l,...d,u,s,l)
   },
   upload(image){
    if(image){
     gl.bindTexture(gl.TEXTURE_2D,texture);
     if(allocated)gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,image);
     else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
     allocated=true
    }
    count=data.length/6;
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);
    data=[]
   },
   draw(matrix){
    if(!count)return;
    gl.uniformMatrix4fv(model,false,matrix);
    gl.bindTexture(gl.TEXTURE_2D,texture);gl.bindVertexArray(vao);
    gl.drawArrays(gl.TRIANGLES,0,count)
   },
   dispose(){gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteVertexArray(vao)}
  }
 }
 const terrain=batch(),sprites=batch(),panel=batch(true),gear=batch(),sky=batch(true);
 const tiles=canvas(2048,2048),tg=tiles.getContext('2d'),surface=canvas(64,64),sg=surface.getContext('2d');
 const billboard=canvas(1024,1024),bg=billboard.getContext('2d'),skybox=canvas(2048,256);
 const sheet=canvas(1024,640),ui=sheet.getContext('2d');
 const palette=canvas(8,1),colors=['#171626','#495579','#95a7c7','#bbff55','#ff7634','#fff4a8','#8f4224','#63e7ff'];
 colors.forEach((c,i)=>box(palette.getContext('2d'),c,i,0,1,1));
 const texturesUV=new Map();
 let layout,geometry,brick,skyKind,large,small,dirty;
 function sample(img){
  if(texturesUV.has(img))return texturesUV.get(img);
  const ground=img instanceof Uint32Array,size=ground?32:128,n=ground?small++:large++;
  const x=n*size%2048,y=floor(n*size/2048)*size+(ground?1024:0);
  if(y+size>(ground?2048:1024))throw Error('VR texture atlas overflow');
  if(ground){
   sg.putImageData(new ImageData(new Uint8ClampedArray(img.buffer,img.byteOffset,img.byteLength),64,64),0,0);
   tg.drawImage(surface,x,y,size,size)
  }else tg.drawImage(img,x,y,size,size);
  const uv=[x+.5,y+.5,x+size-.5,y+size-.5].map(v=>v/2048);
  texturesUV.set(img,uv);dirty=true;return uv
 }
 function panorama(){
  const g=skybox.getContext('2d'),realm=branch===3&&player.key?8:branch;
  box(g,'#0c112d',0,0,2048,256);
  if(branch)g.drawImage(paintHorizon(realm),0,0,2048,256);
  else{
   const pixels=city?(city.grinch?winterTown.sky:cityArt.sky):routeInfo.materials.sky;
   if(pixels){
    const image=canvas(pixels.length/160,160);
    image.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer),image.width,160),0,0);
    g.drawImage(image,0,0,2048,256)
   }
  }
  const fade=g.createLinearGradient(0,0,0,54);
  fade.addColorStop(0,'#070917');fade.addColorStop(1,'#07091700');
  g.fillStyle=fade;g.fillRect(0,0,2048,54);
  // The cylinder follows translation, but is fixed in world azimuth.
  for(let i=0;i<80;i++){
   const a=i*PI/40,b=(i+1)*PI/40;
   const point=(angle,y)=>[cos(angle)*54,y,sin(angle)*54];
   sky.quad(point(a,38),point(b,38),point(b,-1),point(a,-1),[i/80,0,(i+1)/80,1])
  }
  sky.upload(skybox)
 }
 function buildTerrain(){
  const changed=layout!==routeInfo;
  if(changed){
   layout=routeInfo;large=small=0;tg.clearRect(0,0,2048,2048);texturesUV.clear();
  }
  if(changed||skyKind!==(branch===3&&player.key)){
   skyKind=branch===3&&player.key;panorama()
  }
  if(!changed&&geometry===closedWalls&&brick===textures['#'])return;
  geometry=closedWalls;brick=textures['#'];
  const mat=routeInfo.materials;
  if(branch&&!layout.vrGround){
   const f=canvas(128,128),g=f.getContext('2d');
   box(g,skies[branch][3],0,0,128,128);box(g,skies[branch][0],0,0,127,127);
   box(g,skies[branch][3]+'a8',3,3,122,122);layout.vrGround=f
  }
  const W=level[0].length,H=level.length,top=1.28;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const k=y*W+x,cell=city?.cells[k],b=geometry[y][x];
   if(!b||!city){
    const ground=cell?.ground||mat?.ground||layout.vrGround;
    const ceiling=cell?.ceiling||mat?.ceiling;
    terrain.quad([x,0,y],[x+1,0,y],[x+1,0,y+1],[x,0,y+1],sample(ground),.89);
    if(ceiling)terrain.quad([x,top,y],[x+1,top,y],[x+1,top,y+1],[x,top,y+1],sample(ceiling),.74)
   }
   if(!b&&!cell?.lintel)continue;
   const l=b?.left??x,r=b?.right??x+1,t=b?.top??y,d=b?.bottom??y+1;
   for(const [dx,dy,x1,z1,x2,z2] of [[0,-1,r,t,l,t],[0,1,l,d,r,d],[-1,0,l,t,l,d],[1,0,r,d,r,t]]){
    const nx=x+dx,ny=y+dy;
    if(nx<0||nx>=W||ny<0||ny>=H||geometry[ny][nx])continue;
    const inner=city?.cells[ny*W+nx].roof;
    const stories=inner||!city?1:cell.height;
    const kind=city&&!city.grinch?facadeKind(cell,inner,x,y,!!dy):null;
    for(let n=b?0:1;n<stories;n++){
     const image=!city?(decor.get(k)||textures[tile(x,y)]):city.grinch?
      (n?cell.upperTile:inner?cell.insideTile:cell.outsideTile):
      cityWallTexture(n?'upper':kind,(x*3+y*5+n*7+floor(x*y/3))&3);
     const lo=n*top,hi=lo+top;
     terrain.quad([x1,hi,z1],[x2,hi,z2],[x2,lo,z2],[x1,lo,z1],sample(image),dy?.87:1)
    }
   }
  }
  terrain.upload(dirty?tiles:null);dirty=false
 }
 function buildSprites(){
  const p=player,list=[];
  if(branch)raid.bass=cabbagePulse();
  for(const o of objects){
   if(['taken','spent'].includes(o.type)||o.type==='leaves'&&clock-o.fell>1.5||branch&&o.type==='power'&&solid(o.x,o.y))continue;
   const dx=o.x-p.x,dz=o.y-p.y,d=hypot(dx,dz);
   if(d<.045||d>26||dx*cos(p.a)+dz*sin(p.a)<-.4*d-1.6)continue;
   list.push({o,d,dx,dz})
  }
  list.sort((a,b)=>a.d-b.d);list.length=min(list.length,64);
  bg.clearRect(0,0,1024,1024);
  const old=ctx;ctx=bg;
  try{
   for(let i=list.length-1;i>=0;i--){
    const {o,d,dx,dz}=list[i],x=i%8*128,y=floor(i/8)*128;
    const size=o.type==='street'?max(1.3,o.width*(o.kind==='lamp'?2.55:1.75)):
      o.type==='cabbage'&&branch?2.45:o===keeper&&branch===1?2.1:1.45;
    bg.save();
    try{
     bg.beginPath();bg.rect(x+1,y+1,126,126);bg.clip();
     bg.translate(x+64,y+122);bg.scale(1.26/size,1.26/size);
     paintActor(o,d)
    }finally{bg.restore()}
    const a=dz/d*size*.5,b=-dx/d*size*.5,hi=size*121/126,lo=-size*5/126;
    sprites.quad([o.x+a,hi,o.y+b],[o.x-a,hi,o.y-b],[o.x-a,lo,o.y-b],[o.x+a,lo,o.y+b],
     [x+1,y+1,x+127,y+127].map(u=>u/1024),1.08)
   }
  }finally{ctx=old}
  sprites.upload(billboard)
 }
 // Box geometry in controller space. The muzzle follows the tracked target ray.
 function gun(ray){
  const m=ray.matrix;
  let muzzleOffset=[0,0,0];
  function point(x,y,z){
   x+=muzzleOffset[0];y+=muzzleOffset[1];z+=muzzleOffset[2];
   return [0,1,2].map(i=>m[12+i]+x*m[i]+y*m[i+4]-z*m[i+8])}
  function block(x,y,z,w,h,d,color){
   const v=[];
   for(let i=0;i<8;i++)v.push(point(x+(i&1?w:0),y+(i&2?h:0),z+(i&4?d:0)));
   for(const [a,b,c,e] of [[0,1,3,2],[4,5,7,6],[0,2,6,4],[1,3,7,5],[0,4,5,1],[2,3,7,6]]){
    const u=(color+.5)/8;
    gear.quad(v[a],v[b],v[c],v[e],[u,.5,u,.5],a===2?-1:a===1?.7:.93)
   }
  }
  // With no Touch pose, offset the model below the gaze reticle.
  if(!ray.hand)muzzleOffset=[.14,-.2,.29];
  {
   const id=activeWeapon(),length=[.22,.21,.34,.4][id],z=-kick*.25;
   block(-.023,-.113,z,.046,.108,.073,0);
   if(id){
    block(-.033,-.039,z,.066,.059,length,1);
    block(-.027,.02,z,.054,.009,length*.91,2);
    block(-.019,-.02,z+length,.038,.038,.052,0);
    block(-.004,.029,z+length*.75,.008,.009,.009,3);
    if(id>1)block(-.026,-.10,z+.13,.052,.09,.078,6);
    if(kick>.077)block(-.023,-.025,z+length+.05,.046,.05,.07,5)
   }else{
    block(-.04,-.015,.057,.08,.026,.012,6);
    block(-.012,-.005,.07,.024,.009,length,2)
   }
  }
  muzzleOffset=[0,0,0];
  const t=vr.aimDistance(),r=max(.004,.004*t);
  block(-r,-r,t,2*r,2*r,r,hit>0?4:3);
  gear.upload(palette)
 }
 const transform=new Float32Array(16),skyTransform=new Float32Array(16);
 let immersive=false,overlay,anchor;
 function prepare(pose,base,height,uiState){
  const pos=pose.transform.position,s=sin(base),c=cos(base);
  immersive=mode==='playing'&&!loader.open;
  if(immersive){
   buildTerrain();buildSprites();gun(vr.ray);
   transform.set([-2*s,0,-2*c,0,0,2,0,0,2*c,0,-2*s,0,
    pos.x+2*(s*player.x-c*player.y),pos.y-height,pos.z+2*(c*player.x+s*player.y),1]);
   skyTransform.set(transform);skyTransform[12]=pos.x;skyTransform[13]=pos.y;skyTransform[14]=pos.z
  }
  const key=uiState.key;
  if(!anchor||key!==overlay){
   anchor=new Float32Array(pose.transform.matrix);overlay=key
  }
  const menu=!immersive||showMap;
  const wide=menu?1.09:1.04,high=wide*.625,z=menu?-1.68:-1.55;
  panel.quad([-wide,high,z],[wide,high,z],[wide,-high,z],[-wide,-high,z]);
  if(uiState.paint(ui))panel.upload(sheet);else panel.upload();
  if(!menu)anchor=new Float32Array(pose.transform.matrix)
 }
 function draw(xrLayer,pose){
  gl.bindFramebuffer(gl.FRAMEBUFFER,xrLayer.framebuffer);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  for(const eye of pose.views){
   const port=xrLayer.getViewport(eye);
   gl.viewport(port.x,port.y,port.width,port.height);
   gl.uniformMatrix4fv(projection,false,eye.projectionMatrix);
   gl.uniformMatrix4fv(view,false,eye.transform.inverse.matrix);
   if(immersive){
    sky.draw(skyTransform);terrain.draw(transform);sprites.draw(transform);gear.draw(identity)
   }
   gl.disable(gl.DEPTH_TEST);panel.draw(anchor);gl.enable(gl.DEPTH_TEST)
  }
 }
 return {prepare,draw,recenter(){anchor=null},dispose(){
  for(const b of [terrain,sprites,panel,gear,sky])b.dispose();
  gl.deleteProgram(program)
 }}
}
