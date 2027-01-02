'use strict';
// Pointer ownership survives the thumb crossing the middle of the screen.
const touchLayer=$('touch'),stick=$('stick'),thumb=stick.firstElementChild;
const main=document.querySelector('main');
let touchUI=matchMedia('(pointer:coarse)').matches;
const touchInput={left:null,right:null,fire:null,forward:0,side:0,tap:false};
const prefs={speed:100,auto:true,assist:true};
try{
 const saved=JSON.parse(localStorage.getItem('kapusta.controls'));
 if(saved){
 if(saved.speed>=40&&saved.speed<=180)prefs.speed=Number(saved.speed);
 for(const key of ['auto','assist'])if(typeof saved[key]==='boolean')prefs[key]=saved[key]
 }
}catch{}
main.classList.toggle('touchUI',touchUI);
function displayPrefs(){
 $('fireBtn').classList.toggle('auto',prefs.auto);
 $('turnSpeed').value=prefs.speed;$('turnValue').value=prefs.speed+'%';
 $('autoShoot').checked=prefs.auto;$('aimHelp').checked=prefs.assist
}
displayPrefs();
$('touchOptions').oninput=()=>{
 prefs.speed=Number($('turnSpeed').value);prefs.auto=$('autoShoot').checked;prefs.assist=$('aimHelp').checked;
 displayPrefs();
 try{localStorage.setItem('kapusta.controls',JSON.stringify(prefs))}catch{}
};
function mobileMenu(paused){
 const active=touchUI&&paused;
 $('menu').classList.toggle('touchPause',active);
 $('touchOptions').hidden=!active;
 const parent=active?$('inPause'):main;
 if($('audioButtons').parentNode!==parent)parent.append($('audioButtons'))
}
function clearStick(){
 touchInput.left=null;touchInput.forward=touchInput.side=0;
 stick.classList.remove('active');stick.removeAttribute('style');thumb.style.transform=''
}
function clearTouch(){
 clearStick();touchInput.right=null;touchInput.fire=null;touchInput.tap=false;
 $('fireBtn').classList.remove('pressed');
 $('mapBtn').setAttribute('aria-pressed',String(!!showMap))
}
function placeStick(e){
 const r=stick.offsetWidth*.39;
 const bounds=stick.getBoundingClientRect(),cx=bounds.left+bounds.width/2,cy=bounds.top+bounds.height/2;
 // A press on the painted rim moves immediately. A press anywhere
 // else in the left zone creates a new centre under that thumb.
 const onRim=hypot(e.clientX-cx,e.clientY-cy)<=bounds.width*.5;
 const x=onRim?cx:e.clientX,y=onRim?cy:e.clientY;
 touchInput.left={id:e.pointerId,x,y,r};
 stick.classList.add('active');
 updateStick(e)
}
function updateStick(e){
 const l=touchInput.left,dx=e.clientX-l.x,dy=e.clientY-l.y;
 const length=hypot(dx,dy),d=min(length,l.r);
 const x=dx/max(1,length),y=dy/max(1,length);
 if(length>l.r){
 l.x=e.clientX-x*l.r;l.y=e.clientY-y*l.r
 }
 stick.style.left=(l.x-l.r/.78)+'px';stick.style.top=(l.y-l.r/.78)+'px';stick.style.bottom='auto';
 thumb.style.transform='translate('+x*d+'px,'+y*d+'px)';
 const amount=max(0,(d-6)/(l.r-6));
 touchInput.side=x*amount;touchInput.forward=-y*amount
}
function moveView(e,look){
 const dx=e.clientX-look.x;
 look.x=e.clientX;
 // Small corrections move less than quick swipes.
 const rate=PI/max(180,min(310,min(innerWidth,innerHeight)*.55));
 const precision=.67+.33*min(1,abs(dx)/9);
 player.a+=dx*rate*precision*prefs.speed/100
}
touchLayer.oncontextmenu=e=>e.preventDefault();
touchLayer.onpointerdown=e=>{
 if(mode!=='playing'||e.target.closest('#touchTools'))return;
 if(e.target.closest('#dashBtn')){e.preventDefault();rush();return}
 const id=e.pointerId;
 if(e.target.closest('#fireBtn')){
 if(touchInput.fire)return;
 touchInput.fire={id,x:e.clientX};touchInput.tap=true;
 $('fireBtn').classList.add('pressed')
 }else if(e.clientX<innerWidth*.46&&!touchInput.left){
 placeStick(e)
 }else if(!touchInput.right){
 touchInput.right={id,x:e.clientX}
 }else return;
 e.preventDefault();touchLayer.setPointerCapture(id)
};
touchLayer.onpointermove=e=>{
 if(mode!=='playing')return;
 const {left,right,fire}=touchInput;
 if(left?.id===e.pointerId)updateStick(e);
 if(right?.id===e.pointerId)moveView(e,right);
 if(fire?.id===e.pointerId)moveView(e,fire)
};
function liftThumb(e){
 const id=e.pointerId;
 if(touchInput.left?.id===id)clearStick();
 if(touchInput.right?.id===id)touchInput.right=null;
 if(touchInput.fire?.id===id){
 touchInput.fire=null;$('fireBtn').classList.remove('pressed');
 if(e.type==='pointercancel')touchInput.tap=false
 }
}
touchLayer.onpointerup=touchLayer.onpointercancel=touchLayer.onlostpointercapture=liftThumb;
window.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&!touchUI){
 touchUI=true;main.classList.add('touchUI');resize()
 }
},true);
window.addEventListener('resize',clearTouch);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&!vr.active){
 clearTouch();
 if(mode==='playing')finish('paused')
 }
});
function aimTarget(range,auto=false){
 if(vr.active&&vr.ray)return vr.target(range);
 let target=null,best=range,near=null,error=.065;
 const c=cos(player.a),s=sin(player.a);
 for(const o of objects){
 if(!(o.hp>0)||(auto&&branch===4&&!player.key)||(o===keeper&&!player.key)||(auto&&o.sabotage))continue;
 const dx=o.x-player.x,dy=o.y-player.y,z=dx*c+dy*s;
 if(z<=0||z>=best)continue;
 const large=o.type==='host'||o===dictator||o===keeper||o.type==='king'||o.type==='kolos'||o.type==='vladislav'||o.type==='svdBoss';
 const offset=abs(dy*c-dx*s),width=(o.type==='gift' ? .62 : large ? .43 : .24)+z*.022;
 if(offset<width&&visible(o)){target=o;best=z}
 else if(!target&&touchUI&&prefs.assist&&offset/z<error&&visible(o)){
 error=offset/z;near=o
 }
 }
 return target||near
}
function fireInput(){
 if(touchUI){
 $('dashBtn').classList.toggle('spent',charge>0);
 $('mapBtn').setAttribute('aria-pressed',String(showMap))
 }
 if(shot>0)return;
 const manual=vr.fire||keys.has('Space')||touchInput.fire||touchInput.tap;
 touchInput.tap=false;
 if(manual){if(!secretShot())fire();return}
 // Auto fire requires a live thumb and a target in sight. Ignore walls,
 // pickups, map browsing and the frames immediately before a transition.
 if(!touchUI||!prefs.auto||showMap||(!touchInput.left&&!touchInput.right))return;
 const enemy=aimTarget(weapons[activeWeapon()].range,true);
 if(enemy)fire(enemy)
}

function phonePanel(g,W,p){
 const id=activeWeapon(),cells=[
 [city?'ЭПИЗОД':branch?'ЗАЛ':'ЭТАЖ',city?'3':branch?raid.stage+'/'+(secretKnown?11:10):p.stage===10?'★ 10':p.stage+'/9'],
 ['ЗДОРОВЬЕ',p.hp+'%'],null,
 [branch===1&&p.key?'КОЛОНКА':weapons[id].name.toUpperCase(),id?p.ammo:'∞'],
 [city?'СТАТУС':dictator?'ФАЗА':branch?'СИЛЫ':'КЛЮЧ',branch?String(cleared.size):city?(city.drunk&&city.strong?'ПЬЯН+СИЛ':city.drunk?'ПЬЯНЫЙ':city.strong?'СИЛЬНЫЙ':'—'):dictator?(dictator.angry?'II':'I'):p.key?'ЕСТЬ':'—']
 ];
 box(g,'#161e2d',0,0,W,100);
 const portions=[.21,.22,.14,.21,.22];
 let x0=0;
 cells.forEach((cell,i)=>{
 const cw=Math.round(portions[i]*W),cx=x0+cw/2;
 box(g,'#344159',x0,1,cw-2,96);
 box(g,'#1d2739',x0+3,5,cw-8,88);
 if(!cell){
 const s=min(cw-14,82);
 drawPortrait(g,cx-s/2,50-s/2,s,s)
 }else{
 const [title,value]=cell;
 g.textAlign='center';g.font='bold 20px Arial';g.fillStyle='#d6dfed';
 g.fillText(title,cx,32,cw-10);g.font='900 '+(i===4&&city?28:42)+'px Arial';
 g.fillStyle=i===1?(p.hp<35?'#ff6666':'#c0fc6a'):'#ffda77';g.fillText(value,cx,80,cw-8)
 }
 x0+=cw
 })
}
