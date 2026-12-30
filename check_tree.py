"""Exercise the standalone episode with the same movement, shooting and clocks as the game."""
from pathlib import Path
from playwright.sync_api import sync_playwright

# Follow the navigation field. Do not place the player or change HP, flags or enemy state.
walk = """id=>{
 const p=player;
 if(branch!==id||!keeper||!objects.some(o=>o.type==='cabbage'))throw Error('actors');
 for(const i of routeInfo.plan.rooms){
   const {x,y}=chamber(i);
   if(raid.cache.field[Math.floor(x)+35*Math.floor(y)]<0)throw Error('disconnected '+i);
 }
 for(let tick=0;tick<8000;tick++){
   if(mode!=='playing')return [mode,p.key,p.hp,p.weapon,p.kills,clock];
   keys.clear();
   const dist=o=>hypot(o.x-p.x,o.y-p.y);
   const target=targetOfRaid(),path=raid.guidance.path;
   const enemy=objects.filter(o=>o.hp&&dist(o)<(activeWeapon()?10:1.13)&&visible(o))
    .sort((a,b)=>dist(a)-dist(b))[0];
   function aim(o){p.a=Math.atan2(o.y-p.y,o.x-p.x)}
   if(enemy){
     aim(enemy);keys.add('Space');
     if((enemy.pulse>0||dist(enemy)<1.2)&&!charge)rush()
   }else{
     const pickup=objects.find(o=>o.type==='weapon'&&dist(o)<1.3);
     aim(pickup||(visible(target)?target:path[Math.min(1,path.length-1)]||target));
     keys.add('KeyW');
   }
   update(1/60);
   if(tick%100===0&&mode==='playing'){world();panel();map()}
 }
 throw Error('stuck '+JSON.stringify([id,mode,player.x,player.y,player.hp,player.ammo,keeper.hp,targetOfRaid()]))
}"""
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width":1120,"height":740})
    page.set_default_timeout(5000)
    page.set_default_navigation_timeout(30000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(Path(__file__).with_name("Kapusta3D.html").resolve().as_uri())
    page.click("#treeButton")
    page.wait_for_function("mode==='tree'")
    assert page.locator(".node").count()==11 and page.locator("#paths line").count()==22
    page.screenshot(path="tree-map.png")
    assert not page.locator("#dark,#light,#diagram button").count()
    assert page.evaluate("nextSphere()===10")
    page.click("#chapterBtn")
    page.click('#tabs [data-value="primer"]')
    for n in range(6):
        page.click(f'.chapterList [data-value="{n}"]')
        if n==1:
            assert page.locator('.alphabet button').count()==22
        if n==3:
            page.click('.demo [data-value="1"]')
            assert page.evaluate("document.getElementById('demo').innerText.includes(spheres[11][0])")
    page.click('#tabs [data-value="excerpts"]')
    for n in range(5):
        page.click(f'.chapterList [data-value="{n}"]')
        assert page.locator('.original').inner_text()
    page.click('#tabs [data-value="notes"]')
    assert page.locator('#matrix button').count()==49
    page.click('#matrix [data-value="7"]')
    page.locator('#reflection').press_sequentially("book")
    page.click('#closeStudy')
    page.reload()
    page.click('#treeButton')
    page.click('#chapterBtn')
    page.click('#tabs [data-value="notes"]')
    page.click('#matrix [data-value="7"]')
    assert page.locator('#reflection').input_value()=="book"
    page.click("#closeStudy")
    order=[10,9,7,8,6,4,5,2,3,11,1]
    page.click("#enterSphere")
    for pos,node in enumerate(order):
        page.wait_for_function("id=>mode==='playing'&&branch===id",arg=node,timeout=8000)
        if node==10:
            page.keyboard.press('b')
            assert page.evaluate("mode==='study' && bookTab==='chapter'")
            page.click("#closeStudy")
        status=page.evaluate(walk,node)
        assert status[:2]==['movie' if node==1 else 'crossing',True],(node,status)
        assert page.evaluate("keeper.second && cleared.has(branch)")
        assert status[3]==(1 if node in [10,9] else 2 if node in [7,8] else 3),status
        if node!=1:
            assert not page.locator('#enterSphere').is_visible()
            assert page.evaluate("nextSphere()")==order[pos+1]
        print(node,'OK',status)
    assert page.evaluate("film.id==='summit' && ascentComplete()")
    page.evaluate("()=>{while(film)renderClip(.05)}")
    assert page.evaluate("mode==='ending' && totals.kills>0 && totals.seconds>0")
    assert page.locator('#treeEnd').is_visible()
    page.click('#replayEnding')
    page.keyboard.press('Enter')
    assert page.evaluate("mode==='ending'")
    page.click('#endMenu')
    page.click('#treeButton')
    page.click('#chapterBtn')
    page.click('[data-value="descent"]')
    for i in range(1,11):
        page.click(f'[data-action="relay"][data-value="{i}"]')
    assert page.evaluate("stepDown===10")
    page.click("#closeStudy")
    page.reload()
    page.click("#treeButton")
    page.wait_for_function("mode==='tree'")
    assert page.locator(".node.done").count()==11
    page.click("#chapterBtn")
    page.click('#tabs [data-value="review"]')
    for i in range(11):
        answer=page.evaluate("reply.ok")
        page.click(f'.answers [data-value="{answer}"]')
        page.click('[data-action="again"]')
    assert page.evaluate("correctCount===11")
    page.click('#closeStudy')
    page.click("#backTree")
    page.click("#start")
    page.wait_for_function("mode==='playing'")
    assert page.evaluate("!branch && !keeper && mode==='playing'")
    assert not errors,errors
    browser.close()
