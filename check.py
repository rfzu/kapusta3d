from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={"width":960,"height":600})
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(Path('Kapusta3D.html').resolve().as_uri())
 p.wait_for_timeout(350)
 p.screenshot(path='intro.png')
 p.click('#start')
 p.wait_for_timeout(180)
 p.screenshot(path='play.png')
 p.mouse.down(); p.wait_for_timeout(100); p.mouse.up(); p.wait_for_timeout(350)
 p.mouse.down()
 p.evaluate('player.xp=need();levelUp()')
 p.mouse.up()
 p.keyboard.press('1')
 assert p.evaluate("mode==='upgrade' && selected===-1 && !player.skills.length")
 p.wait_for_selector('#choices button:enabled')
 p.locator('#choices button').first.dblclick()
 p.keyboard.press('Space')
 assert p.evaluate("mode==='upgrade' && selected===0 && !player.skills.length")
 p.keyboard.press('2')
 p.keyboard.press('Enter')
 assert p.evaluate("mode==='playing' && player.skills[0]===offers[1][0]")
 p.evaluate('player.xp=need();levelUp()')
 p.locator('#choices button').last.click()
 p.click('#confirmSkill')
 assert p.evaluate("mode==='playing' && player.skills.length===2")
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
 if(mode==='upgrade')choose(offers.findIndex(a=>a===perks[2])>=0?offers.indexOf(perks[2]):0);
 check(mode==='playing','died '+stage);
 const dx=x+.5-player.x,dy=y+.5-player.y;
 if(hypot(dx,dy)<.07)break;
 const enemy=objects.find(o=>o.hp&&hypot(o.x-player.x,o.y-player.y)<5.9&&visible(o));
 keys.clear();keys.add(enemy?'Space':'KeyW');
 player.a=enemy?Math.atan2(enemy.y-player.y,enemy.x-player.x):Math.atan2(dy,dx);
 update(1/60)
 }
 }
 testMovie()
 }
 keys.clear();reset();
 check(campaign&&objects.some(o=>o.role===0),'campaign');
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
 campaign=false;play();
 for(const fps of [20,60,144]){
 const tick=seconds=>{for(let i=0;i<Math.round(seconds*fps);i++)update(1/fps)};
 keys.clear();reset();door=false;
 window.dispatchEvent(new KeyboardEvent('keydown',{key:'Shift',code:'ShiftLeft'}));
 tick(.25);
 check(player.kills===1&&Math.abs(player.x-4.66)<.01,'ram');
 rush();check(!dash,'cooldown');
 reset();player.a=Math.PI;rush();tick(.25);
 check(player.x>=1+radius-inset&&player.x<1+radius-inset+.13,'wall');
 reset();player.x=4.5;rush();tick(.25);
 check(door&&player.x>6.6,'door');
 reset();door=false;keys.add('Space');keys.add('KeyW');tick(.5);
 check(player.kills===1&&player.ammo<=27&&Math.abs(player.x-4.825)<.01,'run and shoot');
 }
 keys.clear();reset();door=false;
 const result=[mode];finish('paused');result.push(mode);play();result.push(mode);
 function route(X,Y){
 let queue=[[Math.floor(player.x),Math.floor(player.y),[]]], seen=new Set();
 for(const [x,y,path] of queue){
 if(seen.has(x+','+y))continue;
 seen.add(x+','+y);
 if(x===X&&y===Y)return path;
 for(let [i,j] of [[1,0],[0,1],[-1,0],[0,-1]])if(!['#','?'].includes(tile(x+i,y+j))&&(tile(x+i,y+j)!=='E'||(x+i===X&&y+j===Y)))queue.push([x+i,y+j,[...path,[x+i,y+j]]])
 }
 }
 for(let n=0;n<150;n++){
 reset();
 const key=objects.find(o=>o.type==='K');
 check(route(Math.floor(key.x),Math.floor(key.y))&&route(1,14),'unreachable');
 }
 for(let stage=1;stage<=3;stage++){
 const key=objects.find(o=>o.type==='K');
 for(const goal of [[Math.floor(key.x),Math.floor(key.y)],[1,14]]){
 const current=player.stage;
 for(const [x,y] of route(...goal)){
 for(let i=0;i<350&&player.stage===current&&mode!=='win';i++){
 if(mode==='upgrade'){check(offers.length===3,'perks');choose(0)}
 check(mode==='playing','died');
 const dx=x+.5-player.x,dy=y+.5-player.y;
 if(hypot(dx,dy)<.07&&!objects.some(o=>o.boss&&o.hp>0&&visible(o)))break;
 const enemy=objects.find(o=>o.hp&&hypot(o.x-player.x,o.y-player.y)<(o.boss?6:2.6)&&visible(o));
 keys.clear();keys.add(enemy?'Space':'KeyW');
 player.a=enemy?Math.atan2(enemy.y-player.y,enemy.x-player.x):Math.atan2(dy,dx);
 update(1/60);
 }
 }
 if(goal[0]===1)check(player.stage===stage+1,'exit '+stage);
 else check(player.key,'key '+stage);
 result.push([mode,{...player}])
 }
 }
 check(dictator&&player.stage===4,'arena');
 keys.clear();keys.add('Space');
 for(let i=0;i<500&&mode==='playing';i++){
 player.a=Math.atan2(dictator.y-player.y,dictator.x-player.x);
 update(1/60);
 }
 testMovie();check(mode==='win'&&dictator.angry,'final fight');
 result.push([mode,{...player}]);
 check(player.skills.length>0&&best>=1500,'progress');
 play();result.push([mode,player.hp,player.key]);keys.clear();
 check(!player.skills.length&&player.stage===1&&player.rank===1,'reset');
 for(let i=0;i<1000&&mode==='playing';i++)update(.02);
 result.push(mode);return result
 }""")
 assert result[:3]==['playing','paused','playing']
 assert result[3][1]['key'] and result[9][0]=='win'
 assert result[10:]==[['playing',100,False],'lost']
 assert not errors,errors
 print(result[9:])
 b.close()
