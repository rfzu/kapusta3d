from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={"width":960,"height":600})
 p.on('pageerror',lambda e: print(e))
 p.goto(Path('Kapusta3D.html').resolve().as_uri())
 p.wait_for_timeout(350)
 p.screenshot(path='intro.png')
 p.click('#start')
 p.wait_for_timeout(180)
 p.screenshot(path='play.png')
 p.mouse.down(); p.wait_for_timeout(100); p.mouse.up(); p.wait_for_timeout(350); print(p.evaluate('player.ammo')); print(p.evaluate("""()=>{
 const result=[mode];finish('paused');result.push(mode);play();result.push(mode);
 function route(X,Y){
 let queue=[[Math.floor(player.x),Math.floor(player.y),[]]], seen=new Set();
 for(const [x,y,path] of queue){
 if(seen.has(x+','+y))continue;
 seen.add(x+','+y);
 if(x===X&&y===Y)return path;
 for(let [i,j] of [[1,0],[0,1],[-1,0],[0,-1]])if(tile(x+i,y+j)!=='#')queue.push([x+i,y+j,[...path,[x+i,y+j]]])
 }
 }
 for(const goal of [[17,1],[1,14]]){
 for(const [x,y] of route(...goal)){
 for(let i=0;i<180&&mode==='playing';i++){
 const dx=x+.5-player.x,dy=y+.5-player.y;
 if(hypot(dx,dy)<.07)break;
 const enemy=objects.find(o=>o.hp&&hypot(o.x-player.x,o.y-player.y)<2.6&&visible(o));
 keys.clear();keys.add(enemy?'Space':'KeyW');
 player.a=enemy?Math.atan2(enemy.y-player.y,enemy.x-player.x):Math.atan2(dy,dx);
 update(1/60);
 }
 }
 result.push([mode,{...player}])
 }
 play();result.push([mode,player.hp,player.key]);keys.clear();
 for(let i=0;i<1000&&mode==='playing';i++)update(.02);
 result.push(mode);return result
 }"""))
 b.close()
