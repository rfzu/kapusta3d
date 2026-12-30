from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={"width":960,"height":600})
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(Path(__file__).with_name('Kapusta3D.html').resolve().as_uri())
 p.wait_for_selector('#start:enabled')
 p.screenshot(path='intro.png')
 p.click('#start')
 p.wait_for_function("mode==='playing'")
 p.evaluate("()=>new Promise(requestAnimationFrame)")
 p.screenshot(path='play.png')
 assert p.evaluate("activeWeapon()===0 && player.ammo===0 && !document.querySelector('#random,#upgrade')")
 result=p.evaluate("""()=>{
 function check(condition,label){if(!condition)throw Error(label)}
 function testMovie(){
 if(mode!=='movie')return;
 const id=film.id;
 soundtrack();
 for(let t=0;t<clips[id][1];t+=.25)renderClip(.25);
 check(!film,'clip did not end '+id)
 }
 function runTo(X,Y){
 const stage=player.stage;
 const path=route(X,Y);
 check(path,'no path '+stage);
 for(const [x,y] of path){
 for(let i=0;i<500&&player.stage===stage;i++){
 check(mode==='playing','died '+stage);
 const dx=x+.5-player.x,dy=y+.5-player.y;
 if(hypot(dx,dy)<.07)break;
 const enemy=objects.find(o=>o.hp&&hypot(o.x-player.x,o.y-player.y)<(activeWeapon()?5.9:1.1)&&visible(o));
 keys.clear();keys.add(enemy?'Space':'KeyW');
 player.a=enemy?Math.atan2(enemy.y-player.y,enemy.x-player.x):Math.atan2(dy,dx);
 update(1/60)
 }
 }
 testMovie()
 }
 keys.clear();reset();
 check(objects.some(o=>o.role===0),'campaign');
 for(let stage=1;stage<=10;stage++){
 player.stage=stage;enterFloor();
 check(objects.every(o=>!o.hp||clear(o.x,o.y)),'blocked enemy '+stage);
 check(routeInfo.tiles.every(t=>tile(t.x,t.y)==='#'),'unmounted picture '+stage);
 if(stage!==9){
 check(route(...routeInfo.key)&&route(...routeInfo.exit.map(Math.floor))&&route(routeInfo.sx,23),'unreachable room '+stage);
 }
 }
 reset();runTo(...routeInfo.key);runTo(...routeInfo.exit.map(Math.floor));
 check(player.stage===2&&!player.secret,'regular exit');
 keys.clear();reset();
 runTo(3,22);keys.clear();player.a=Math.PI/2;
 check(secretShot(),'secret');
 runTo(4,27);check(player.stage===10,'lift');
 for(const stage of [10,2,3,4,5,6,7,8]){
 check(player.stage===stage,'floor '+stage+' got '+player.stage);
 if(stage===3||stage===5){
 runTo(8,4);check(activeWeapon()===(stage===3?2:3),'gun '+stage)
 }
 const key=objects.find(o=>o.type==='K');
 runTo(Math.floor(key.x),Math.floor(key.y));
 check(player.key,'missing key '+stage);
 runTo(...routeInfo.exit.map(Math.floor));
 }
 check(player.stage===9&&dictator,'final arena');
 keys.clear();keys.add('Space');
 for(let i=0;i<500&&mode==='playing';i++){
 player.a=Math.atan2(dictator.y-player.y,dictator.x-player.x);
 update(1/60)
 }
 check(film?.id==='win','victory movie');testMovie();check(mode==='win','episode victory');
 check(player.weapon===3&&best>0,'progress');
 play();check(activeWeapon()===0&&player.weapon===0,'restart');
 function route(X,Y){
 let queue=[[Math.floor(player.x),Math.floor(player.y),[]]], seen=new Set();
 for(const [x,y,path] of queue){
 if(seen.has(x+','+y))continue;
 seen.add(x+','+y);
 if(x===X&&y===Y)return path;
 for(let [i,j] of [[1,0],[0,1],[-1,0],[0,-1]])if(!['#','?'].includes(tile(x+i,y+j))&&(tile(x+i,y+j)!=='E'||(x+i===X&&y+j===Y)))queue.push([x+i,y+j,[...path,[x+i,y+j]]])
 }
 }

 for(const fps of [20,60,144]){
 const tick=seconds=>{for(let i=0;i<Math.round(seconds*fps);i++)update(1/fps)};
 keys.clear();reset();rush();tick(.25);
 check(player.kills===1&&activeWeapon()===1&&player.ammo===30,'dash pickup');
 rush();check(!dash,'cooldown');
 reset();player.a=Math.PI;rush();tick(.25);
 check(player.x>=1+radius-inset&&player.x<1+radius-inset+.13,'wall');
 reset();player.x=4.5;rush();tick(.25);
 check(tile(6,4)==='.'&&player.x>6.6,'door');
 reset();keys.add('Space');keys.add('KeyW');tick(.5);
 check(player.ammo<30&&activeWeapon()===1&&Math.abs(player.x-4.825)<.14,'run and shoot');
 keys.clear();player.ammo=1;fire();check(activeWeapon()===0,'empty');
 objects.push({type:'a',x:player.x,y:player.y});update(.01);
 check(activeWeapon()===1,'ammo restored');
 for(const stage of [2,3,4,5,6,8]){
 player.stage=stage;enterFloor();
 player.x=8.5;update(.01);
 check(stage%2?activeWeapon()===(stage===3?2:3):player.power===20,'pickup '+stage);
 player.power=.01;update(.02);check(!player.power,'bonus expiry');
 world();panel()
 }
 }
 reset();finish('paused');play();check(mode==='playing','pause');
 for(let i=0;i<1000&&mode==='playing';i++)update(.02);
 check(mode==='lost','defeat');
 return 'Campaign, secret floor, weapons, bonuses, victory and defeat passed'
 }""")
 assert not errors,errors
 print(result)
 b.close()
