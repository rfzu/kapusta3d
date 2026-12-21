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
 p.mouse.down(); p.wait_for_timeout(100); p.mouse.up(); p.wait_for_timeout(350)
 result=p.evaluate("""()=>{
 function check(condition,label){if(!condition)throw Error(label)}
 for(const fps of [20,60,144]){
 const tick=seconds=>{for(let i=0;i<Math.round(seconds*fps);i++)update(1/fps)};
 keys.clear();reset();door=false;
 window.dispatchEvent(new KeyboardEvent('keydown',{key:'Shift',code:'ShiftLeft'}));
 tick(.25);
 check(player.kills===1&&Math.abs(player.x-4.66)<.01,'ram');
 rush();check(!dash,'cooldown');
 reset();player.a=Math.PI;rush();tick(.25);
 check(player.x>=1.19&&player.x<1.32,'wall');
 reset();player.x=4.5;rush();tick(.25);
 check(door&&player.x>6.6,'door');
 reset();door=false;keys.add('Space');keys.add('KeyW');tick(.5);
 check(player.kills===1&&player.ammo<=21&&Math.abs(player.x-4.825)<.01,'run and shoot');
 }
 keys.clear();reset();door=false;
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
 }""")
 assert result[:3]==['playing','paused','playing']
 assert result[3][1]['key'] and result[4][0]=='win'
 assert result[5:]==[['playing',100,False],'lost']
 print(result)
 b.close()
