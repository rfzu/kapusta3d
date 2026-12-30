Kit.renderer = async function(canvas) {
  const ctx=canvas.getContext("2d",{alpha:false});
  const images=new Map();
  await Promise.all(Kit.assets().map(path=>new Promise((resolve,reject)=>{
    const img=new Image();
    img.onload=()=>{images.set(path,img);resolve();};
    img.onerror=()=>reject(Error("Не загружается "+path));
    img.src=globalThis.PACK?.[path]??path;
  })));
  const {min,max,sin,cos,floor,ceil,abs}=Math;
  const scenery=Kit.scenery(), world=document.createElement("canvas");
  const layer=world.getContext("2d",{alpha:false});
  // Rasterize SVG walls once instead of scaling a vector per column.
  for(const {image} of Object.values(GAME.walls)){
    const tex=document.createElement("canvas");
    tex.width=tex.height=128;
    tex.getContext("2d").drawImage(images.get(image),0,0,128,128);
    images.set(image,tex);
  }
  let w,h,focal,depth,frame,cache;
  function resize() {
    h=320;
    w=Math.round(h*canvas.clientWidth/max(1,canvas.clientHeight));
    w=max(120,min(950,w));
    canvas.width=w; canvas.height=h;
    ctx.imageSmoothingEnabled=false;
    focal=max(h*.55,w*.69);
    depth=new Float32Array(w);
    world.width=w;world.height=h;layer.imageSmoothingEnabled=false;
    frame=layer.createImageData(w,h);cache=null;
  }
  function rect(color,x,y,W,H) {
    ctx.fillStyle=color;ctx.fillRect(x,y,W,H);
  }
  function glow(x,y,r,color) {
    const grad=ctx.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color);grad.addColorStop(1,"transparent");
    rect(grad,x-r,y-r,2*r,2*r);
  }
  function background(g,c,s) {
    const p=g.player,mid=h/2;
    if(cache?.map===g.map && cache.x===p.x && cache.y===p.y && cache.a===p.a) return;
    const orbit=(LEVELS[g.index].sky??GAME.sky)==="orbit";
    scenery.project(frame,g,focal,orbit);
    layer.putImageData(frame,0,0);
    for(let i=0;i<w;i++){
      const dir=(i-w/2)/focal;
      const {z,side,u,tile}=Kit.cast(g.map,p.x,p.y,c-s*dir,s+c*dir);
      depth[i]=z;
      const tex=images.get(GAME.walls[tile].image);
      const H=ceil(focal/z),top=floor(mid-H/2);
      layer.drawImage(tex,floor(u*tex.width),0,1,tex.height,i,top,1,H);
      layer.globalAlpha=min(.84,z*.052+(side ? .22 : .04));
      layer.fillStyle="#020917";layer.fillRect(i,top,1,H);layer.globalAlpha=1;
    }
    cache={x:p.x,y:p.y,a:p.a,map:g.map};
  }
  function draw(g,map,menu=false) {
    if(menu && GAME.cover){
      const img=images.get(GAME.cover), scale=max(w/img.width,h/img.height);
      return ctx.drawImage(img,(w-scale*img.width)/2,(h-scale*img.height)/2,scale*img.width,scale*img.height);
    }
    if(menu && (LEVELS[g.index].sky??GAME.sky)==="orbit")return scenery.backdrop(ctx);
    const p=g.player,c=cos(p.a),s=sin(p.a),mid=h/2;
    background(g,c,s);ctx.drawImage(world,0,0);
    const items=[];
    for(const o of [...g.actors,...g.effects,...g.bullets]){
      const x=o.x-p.x,y=o.y-p.y,z=x*c+y*s;
      if(z>.09) items.push({o,z,screen:w/2+(y*c-x*s)*focal/z});
    }
    items.sort((a,b)=>b.z-a.z);
    const open=Kit.unlocked(g);
    for(const {o,z,screen} of items) {
      const a=o.def,q=focal/z,size=q*(a?.size??.65);
      const img=a&&images.get(o.aim&&a.attackImage||a.image);
      const width=img?size*img.width/img.height:size;
      const left=max(0,floor(screen-width*.7)),right=min(w,ceil(screen+width*.7));
      if(left>=right) continue;
      ctx.save();ctx.beginPath();
      for(let j=left;j<right;) {
        if(depth[j]<z){j++;continue;}
        const start=j;
        while(j<right&&depth[j]>=z)j++;
        ctx.rect(start,0,j-start,h);
      }
      ctx.clip();
      ctx.translate(Math.round(screen),mid);
      if(!a) {
        if(o.age!==undefined){
          for(let i=0;i<12;i++){
            const r=q*o.age*(1+i%3*.45);
            rect(i%2?"#ff8b38":"#fff7ae",r*cos(i*7),r*sin(i*7),q*.04,q*.04);
          }
        } else {
          glow(0,0,q*.18,"#ff4c11");
          rect("#fff4b6",-q*.04,-q*.04,q*.08,q*.08);
        }
      } else {
        const enemy=a.kind==="enemy",exit=a.kind==="exit";
        const foot=q*.49;
        ctx.fillStyle="#04061280";ctx.beginPath();ctx.ellipse(0,foot,width*.41,q*.06,0,0,Math.PI*2);ctx.fill();
        const Y=enemy?-size*.5+q*.025*sin(g.time*4+o.x):foot-size-(exit||a.kind==="prop"?0:q*(.09+.04*sin(g.time*3)));
        if(o.aim||exit||a.kind==="key") glow(0,Y+size*.5,size*.72,o.aim?"#fb3649":exit?(open?"#30ffcd77":"#ff3e4488"):"#ffac3080");
        if(o.flash>0) ctx.filter="brightness(2.4)";
        else if(exit&&!open) ctx.filter="hue-rotate(190deg)";
        ctx.drawImage(img,-width/2,Y,width,size);
        ctx.filter="none";
        if(o.aim) rect("#fff598",-size*.15,Y+size*.4,size*.3,size*.055);
      }
      ctx.restore();
    }
    if(menu)return;
    const gun=images.get(GAME.weapons[p.weapon].image);
    const gh=min(h*.38,w*.42),gw=gh*gun.width/gun.height;
    const x=w/2+sin(g.walk)*5,y=h-gh+abs(cos(g.walk))*4+g.shot*65;
    if(g.shot>.065) glow(x,y,gh*.62,"#ffdb68");
    ctx.drawImage(gun,x-gw/2,y,gw,gh);
    if(p.dash>0) {
      const streak=ctx.createRadialGradient(w/2,h/2,h*.33,w/2,h/2,w*.63);
      streak.addColorStop(0,"#6bd4ff00");streak.addColorStop(1,"#6bd4ff88");
      rect(streak,0,0,w,h);
    }
    if(g.flash) rect("rgba(243,38,51,"+g.flash+")",0,0,w,h);
    const col=g.hit?"#ff8048":"#ffffff";
    for(const i of [-1,1]) {
      rect(col,w/2+i*6-2,mid-1,4,2);rect(col,w/2-1,mid+i*6-2,2,4);
    }
    if(map) drawMap(g);
  }
  function drawMap(g) {
    const p=g.player,W=g.map[0].length,H=g.map.length,k=min((w-26)/W,(h-40)/H,13);
    ctx.save();ctx.translate((w-W*k)/2,(h-H*k)/2);
    rect("#060d1bf5",-5,-5,W*k+10,H*k+10);
    g.map.forEach((row,y)=>[...row].forEach((id,x)=>{
      if(GAME.walls[id]) rect(GAME.walls[id].color||"#617384",x*k,y*k,k+.2,k+.2);
    }));
    for(const {x,y} of Kit.route(g))rect(GAME.accent,x*k-1,y*k-1,2,2);
    for(const o of g.actors) {
      const kind=o.def.kind;
      if(kind==="prop") continue;
      rect(({enemy:"#ff5363",key:"#ffc642",exit:"#35efda",checkpoint:"#60caff"})[kind]||"white",(o.x-.28)*k,(o.y-.28)*k,.56*k,.56*k);
    }
    ctx.translate(p.x*k,p.y*k);ctx.rotate(p.a);
    ctx.beginPath();ctx.moveTo(k*.65,0);ctx.lineTo(-k*.4,k*.42);ctx.lineTo(-k*.4,-k*.42);
    ctx.fillStyle="white";ctx.fill();ctx.restore();
  }
  resize();
  return {draw,resize};
};
