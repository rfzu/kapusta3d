"""Exercise episode III through the game controls and the in-game route."""
from pathlib import Path
from playwright.sync_api import sync_playwright

walk = """stop=>{
 const p=player, milestones=[], seenClips=[];
 let previous='',stuck=0,lastX=0,lastY=0;
 const dist=o=>hypot(o.x-p.x,o.y-p.y);
 for(let tick=0;tick<20000;tick++){
   if(mode==='movie'&&film?.id&&film.id!=='relax'){
     seenClips.push(film.id);
     const id=film.id;
     for(let t=0;t<clips[id][1]+.25;t+=.25)if(film)renderClip(.25);
     if(film||mode!=='playing')break
   }
   const phase=city.encore?'encore':[city.out,city.drunk,city.strong,p.weapon].join('/');
   if(phase!==previous){
     milestones.push([phase,p.kills,p.hp,p.ammo,Math.round(clock)]);
     previous=phase;
     if(!city.encore){world();panel();map()}
   }
   if(mode!=='playing'||(stop&&city.drunk)||stuck>750)break;
   keys.clear();
   const enemy=objects.filter(o=>o.hp&&dist(o)<(activeWeapon()?10:1.13)&&visible(o))
    .sort((a,b)=>dist(a)-dist(b))[0];
   const aim=o=>p.a=Math.atan2(o.y-p.y,o.x-p.x);
   const pickup=objects.find(o=>o.type==='weapon'&&o.id>p.weapon&&dist(o)<1.55&&visible(o));
   if(enemy&&!pickup){
     aim(enemy);
     keys.add('Space');
     if(dist(enemy)<.98&&!enemy.boss&&!charge)rush()
   }else if(!city.encore){
     aim(pickup||city.guidance.arrow);
     keys.add('KeyW')
   }
   update(1/60);
   if(lastX===p.x&&lastY===p.y)stuck++;else stuck=0;
   lastX=p.x;lastY=p.y
 }
 keys.clear();
 return [mode,milestones,seenClips,p.x,p.y,city.king.hp]
}"""

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for file,mobile in [('index.html',False),('Kapusta3D.html',True)]:
        page=browser.new_page(viewport={'width':844,'height':390} if mobile else {'width':1200,'height':800},
                              is_mobile=mobile,has_touch=mobile)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(Path(__file__).with_name(file).resolve().as_uri())
        page.set_default_timeout(5000)
        if mobile:
            page.tap('#cityButton')
        else:
            page.click('#cityButton')
        page.wait_for_function("mode==='playing'")
        assert page.evaluate("""
            city && !branch && !player.weapon && mode==='playing' && tile(41,36)==='S'
            && !objects.some(o=>o.type==='cabbage')
            && objects.every(o=>!(o.hp>0)||clear(o.x,o.y))
            && objects.filter(o=>o.type==='cityMob' && !(o.x>41 && o.x<58 && o.y>29 && o.y<44)).every(o=>o.fresh)
            && objects.filter(o=>o.type==='cityMob' && o.x>41 && o.x<58 && o.y>29 && o.y<44).every(o=>o.girl)
            && city.vladislav?.type==='vladislav' && city.kolos?.type==='kolos' && city.king?.type==='king' && city.svdBoss?.type==='svdBoss'
        """)
        # Verify themed music changes per location.
        assert page.evaluate("""()=>{
            const spots=[[4.5,8.5,'home'],[22,12,'night'],[8,16,'metal'],[46,8,'kb'],[6,36,'gym'],[20,34,'park'],[48,36,'club']];
            const ox=player.x, oy=player.y;
            const ok=spots.every(([x,y,t])=>{player.x=x;player.y=y;return cityTrack()===t});
            player.x=ox;player.y=oy;return ok
        }""")
        if mobile:
            page.tap('#mapBtn')
            assert page.evaluate('showMap')
            page.tap('#mapBtn')
            page.tap('#pauseBtn')
            page.tap('#start')
        result=page.evaluate(walk,True)
        print(file,'drunk phase:',result)
        assert page.evaluate("mode==='playing' && city.drunk && !city.strong && city.out")
        page.evaluate("()=>{world();panel()}")
        page.evaluate("()=>finish('lost')")
        page.click('#cityButton')
        assert page.evaluate("city.drunk && player.hp===100 && city.checkpoint && player.weapon===2")
        result=page.evaluate(walk,False)
        print(file,'full run:',result)
        assert result[0]=='movie',result
        assert 'gymWin' in result[2],result
        assert page.evaluate("""()=>{
            if(film?.id!=='relax')return false;
            for(let t=0;t<clips.relax[1]+.25;t+=.25)if(film)renderClip(.25);
            return !film && mode==='win'
        }""")
        assert page.evaluate("city.strong && city.drunk && player.weapon===3 && tile(41,36)==='.'")
        page.click('#start')
        page.wait_for_function("mode==='playing'")
        assert page.evaluate("mode==='playing' && !city && !branch && player.stage===1")
        page.evaluate("()=>finish('paused')")
        page.click('#treeButton')
        page.click('#enterSphere')
        page.click('#skip')
        assert page.evaluate("mode==='playing' && branch && !city && keeper.hp>0")
        assert not errors,errors
        page.close()
    browser.close()
