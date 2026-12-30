// Procedural sky and deck. Only our own canvases are read back, including under file://.
Kit.scenery = function() {
  const {sin,cos,floor,abs,max,min,PI}=Math;
  const sky=document.createElement("canvas"), c=sky.getContext("2d");
  sky.width=2048;sky.height=256;
  let seed=501;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(floor(x),floor(y),w,h);}
  function fill(grad,colors) {
    colors.forEach((s,i)=>grad.addColorStop(i/(colors.length-1),s));return grad;
  }
  rect(fill(c.createLinearGradient(0,0,0,223),["#040b21","#112443","#185071","#2e929e","#f4a862"]),0,0,2048,256);
  for(let i=0;i<13000;i++){
    const x=random()*2048,y=random()*200;
    rect(i%3?"#c8dbed08":"#00112c0a",x,y,1+floor(random()*9),1);
  }
  for(let i=0;i<2800;i++) {
    const x=random()*2048,y=random()*182;
    if(i%35===0){rect("#c6fbff80",x-2,y,5,1);rect("#c6fbff80",x,y-2,1,5);}
    rect(["#9cd4ff99","#ffffffc0","#ffce87","#ffffff54"][i%4],x,y,1,1);
  }
  function planet(x,y,r,colors) {
    c.save();c.translate(x,y);c.rotate(-.30);
    c.fillStyle=fill(c.createRadialGradient(0,0,r*.85,0,0,r*1.6),[colors[0],"#ff95612c","#ff885500"]);
    c.fillRect(-2*r,-2*r,4*r,4*r);
    function ring(front) {
      for(const [k,line,color] of [[2.08,.015,"#fff4cf"],[1.99,.084,"#e7be9e"],[1.87,.018,"#ffe7c0"],[1.76,.045,"#df8978"],[1.66,.08,"#914863"]]) {
        c.beginPath();c.ellipse(0,0,r*k,r*k*.133,0,front?0:PI,front?PI:2*PI);
        c.strokeStyle=color;c.lineWidth=max(.65,line*r);c.stroke();
      }
    }
    if(r>45)ring(false);
    c.save();c.beginPath();c.arc(0,0,r,0,PI*2);c.clip();
    c.fillStyle=fill(c.createLinearGradient(0,-r,0,r),colors);c.fillRect(-r,-r,2*r,2*r);
    for(let i=-r;i<r;i+=2){
      c.strokeStyle=i%6?"#ffd39336":"#50265544";c.lineWidth=random()*3;
      c.beginPath();c.moveTo(-r,i);c.quadraticCurveTo(0,i+r*.32,r,i);c.stroke();
    }
    c.fillStyle=fill(c.createRadialGradient(-r*.7,-r*.6,0,-r*.1,-r*.15,r*1.18),
      ["#fff4b277","#ffeab100","#4f235260","#11102ada","#13203e"]);
    c.fillRect(-r,-r,2*r,2*r);c.restore();
    c.strokeStyle="#ffeaaa99";c.lineWidth=1;c.stroke();
    if(r>45)ring(true);
    c.restore();
  }
  planet(1062,113,74,["#fff3c1","#ffb65c","#ec7048","#93395a","#381639"]);
  planet(921,88,10,["#f0fcff","#5db3cc","#312558"]);
  planet(427,155,37,["#cefdf9","#7b8ade","#130e43"]);
  for(let layer=0;layer<3;layer++) {
    for(let x=0;x<2048;) {
      const w=4+floor(random()*23),y=158+layer*26+floor(random()*42);
      const color=["#224562","#142841","#091529"][layer];
      rect(color,x,y,w,256-y);
      if(random()<.32) {
        const mast=5+floor(40*random());
        rect(color,x+3,y-mast,2,mast+2);rect("#ff8353",x+3,y-mast,2,2);
        rect(color,x+1,y-mast*.47,5,mast);
      }
      for(let j=2;j<w-2;j+=4)for(let k=y+3;k<245;k+=4)
        if(random()<.24) rect(j%3?"#fdb662":"#5fcfc9",x+j,k,2,1);
      x+=w;
    }
  }
  const pixels=new Uint32Array(c.getImageData(0,0,2048,256).data.buffer);
  const deck=new Uint32Array(4096);
  for(let y=0;y<64;y++) for(let x=0;x<64;x++){
    const edge=min(x,63-x,y,63-y);
    let v=edge<1?8:edge===1?52:edge===3?19:31+floor(random()*5);
    if(edge===6 && x%16<4)v=60;
    if((x<12||x>51)&&(y<12||y>51))v-=5;
    deck[y*64+x]=0xff000000|((v+24)<<16)|((v+11)<<8)|v;
  }
  function shade(value,light) {
    return 0xff000000 | ((((value&0xff00ff)*light)>>>8)&0xff00ff) | ((((value&0xff00)*light)>>>8)&0xff00);
  }
  function backdrop(ctx) {
    const {width:w,height:h}=ctx.canvas;
    const scale=max(h/256,w/760);
    const x=w*(w<h?.62:.736)-1062*scale;
    ctx.drawImage(sky,floor(x),0,2048*scale,256*scale);
  }
  // Adapted from cityWorld: project 64 x 64 texels once per horizontal span.
  function project(frame,g,focal,orbit) {
    const {width:w,height:h}=frame, mid=h/2, p=g.player;
    const c=cos(p.a),s=sin(p.a), out=new Uint32Array(frame.data.buffer);
    const angles=new Int32Array(w);
    if(orbit) for(let x=0;x<w;x++)angles[x]=(1024+floor((p.a+Math.atan((x-w/2)/focal))*1024/PI))&2047;
    for(let y=0;y<mid;y++){
      const z=focal/(2*y+1),du=-s*z/focal,dv=c*z/focal;
      let u=p.x+z*c-du*w/2,v=p.y+z*s-dv*w/2;
      const bottom=(mid+y)*w,top=(mid-y-1)*w;
      const skyRow=floor(192-y*min(1.2,max(.83,326/focal)))*2048;
      const light=floor(256/(1+z*.13));
      for(let x=0;x<w;x++,u+=du,v+=dv){
        const i=(u*64)&63,j=(v*64)&63;
        const line=(i<2||i>61)&&j>8&&j<56;
        const lamp=!(floor(v)%3) && i>10 && i<54 && abs(j-32)<3;
        const plate=deck[(j<<6)+i];
        const lights=line && floor(u)%3===0;
        out[bottom+x]=shade(lights?0xff9b8650:plate,light);
        out[top+x]=orbit?pixels[skyRow+angles[x]]:shade(lamp?0xfffbf4bb:plate,lamp?light:light*.7|0);
      }
    }
  }
  return {project,backdrop};
};
