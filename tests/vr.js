// Synthetic head and Touch poses, with the real WebGL2 pipeline and game simulation.
(() => {
 const mat=m=>m.toFloat32Array();
 function transform(m){
  return {matrix:mat(m),position:{x:m.m41,y:m.m42,z:m.m43},inverse:{matrix:mat(m.inverse())}}
 }
 const pad=()=>({axes:[0,0,0,0],buttons:Array.from({length:6},()=>({pressed:false}))});
 const left=pad(),right=pad(),ray={};
 const xr=new EventTarget();
 const session=Object.assign(new EventTarget(),{
  visibilityState:'visible',inputSources:[{gamepad:left,handedness:'left'},{gamepad:right,handedness:'right',targetRaySpace:ray}],
  requestReferenceSpace:async()=>new EventTarget(),updateRenderState(state){this.renderState=state},
  requestAnimationFrame(cb){this.next=cb},async end(){this.dispatchEvent(new Event('end'))}
 });
 xr.requestSession=async kind=>{if(kind!=='immersive-vr')throw Error(kind);return session};
 Object.defineProperty(navigator,'xr',{value:xr,configurable:true});
 WebGL2RenderingContext.prototype.makeXRCompatible=async()=>{};
 const original=HTMLCanvasElement.prototype.getContext;
 HTMLCanvasElement.prototype.getContext=function(name,attrs){
  if(name==='webgl2')return original.call(this,name,{preserveDrawingBuffer:true,antialias:false});
  return original.call(this,name,attrs)
 };
 Object.defineProperty(window,'XRWebGLLayer',{configurable:true,value:class{
  constructor(s,gl){this.framebuffer=null;this.gl=gl;gl.canvas.width=960;gl.canvas.height=480}
  getViewport(view){return {x:view.eye==='left'?0:480,y:0,width:480,height:480}}
 }});
 const projectionMatrix=new Float32Array([1,0,0,0,0,1,0,0,0,0,-1.00044,-1,0,0,-.070015,0]);
 let time=0;
 window.rig={left,right,session,head:new DOMMatrix(),hand:new DOMMatrix().translate(.18,-.34,-.24),
  step(dt=16){
   const pose={transform:transform(this.head),views:[-.032,.032].map(offset=>({
    eye:offset<0?'left':'right',projectionMatrix,transform:transform(this.head.translate(offset,0,0))
   }))};
   const cb=session.next;session.next=null;
   if(!cb)throw Error('Missing XR frame callback');
   cb(time+=dt,{session,getViewerPose:()=>pose,getPose:()=>this.hand?{transform:transform(this.hand)}:null});
   const gl=session.renderState.baseLayer.gl,error=gl.getError();
   if(error||!vr.active)throw Error('XR frame failed '+error+' '+document.getElementById('vrInfo').textContent)
  },
  press(which,index){
   this[which].buttons[index].pressed=true;this.step();
   this[which].buttons[index].pressed=false;this.step()
  },
  stereo(){
   const gl=session.renderState.baseLayer.gl;
   const pixels=new Uint8Array(960*480*4);
   gl.readPixels(0,0,960,480,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
   const colors=new Set();let different=0;
   for(let y=0;y<480;y+=5)for(let x=0;x<480;x+=5){
    const i=4*(y*960+x);colors.add(pixels[i]*65536+pixels[i+1]*256+pixels[i+2]);
    if(pixels[i]!==pixels[i+1920])different++
   }
   return [colors.size,different]
  },
  image(){return session.renderState.baseLayer.gl.canvas.toDataURL()}
 }
})();
