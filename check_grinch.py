"""Play both orders of the holiday errands, using normal movement and attacks."""
from pathlib import Path
from playwright.sync_api import sync_playwright

walk = """([south,stop])=>{
 const p=player,history=[];
 const dist=o=>hypot(o.x-p.x,o.y-p.y);
 let phase='';
 for(let tick=0;tick<12000;tick++){
   const now=[city.gifts,city.bottles,city.lina.hp<=0,city.burned,city.encore].join('/');
   if(now!==phase){
     phase=now;
     history.push([now,p.hp,p.weapon,p.ammo,holidayMood()]);
     world();map();panel()
   }
   if(mode!=='playing'||(stop&&(city.gifts===city.giftCount||city.bottles===city.bottleCount)))break;
   keys.clear();
   const aim=o=>p.a=Math.atan2(o.y-p.y,o.x-p.x);
   const nearby=objects.filter(o=>o.hp>0&&dist(o)<(activeWeapon()?10:1.15)&&visible(o))
    .sort((a,b)=>dist(a)-dist(b));
   const enemy=nearby.find(o=>!o.sabotage);
   const pickup=objects.find(o=>o.type==='weapon'&&o.id>p.weapon&&dist(o)<1.6&&visible(o));
   const drink=south&&city.bottles<8;
   const item=nearby.find(o=>o.sabotage&&!(o.type==='bottle'&&drink));
   if(!city.encore){
     if(!pickup&&(enemy||item)){
       aim(enemy||item);
       // When saving every bottle to drink, avoid shooting one in front of an enemy.
       if(drink&&aimTarget(weapons[activeWeapon()].range)?.type==='bottle'){
         aim(city.guidance.arrow);keys.add('KeyW')
       }else keys.add('Space')
     }else{
       const turnSouth=south&&city.out&&p.x>15&&!city.gifts&&!city.bottles&&p.y<=23;
       aim(pickup||(turnSouth?{x:p.x,y:26}:city.guidance.arrow));
       keys.add('KeyW')
     }
   }
   update(1/60)
 }
 keys.clear();
 return [mode,history,p.x,p.y,city.guidance,city.drinks]
}"""

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for file,mobile in [('index.html',False),('Kapusta3D.html',True)]:
        page=browser.new_page(viewport={'width':844,'height':390} if mobile else {'width':1200,'height':800},
                              is_mobile=mobile,has_touch=mobile)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(Path(file).resolve().as_uri())
        page.set_default_timeout(5000)
        if mobile:
            page.tap('#grinchButton')
            page.tap('#mapBtn')
            assert page.evaluate('showMap')
            page.tap('#mapBtn')
            page.tap('#pauseBtn')
            page.tap('#start')
        else:
            page.click('#grinchButton')
        assert page.evaluate("""city.grinch && mode==='playing' && !activeWeapon() &&
            tile(37,22)==='S' && tile(47,22)==='S' && holidayMood()==='100%' &&
            objects.every(o=>o.type==='street'||clear(o.x,o.y))""")
        before=page.evaluate(walk,[mobile,True])
        print(file,before[0],before[1][-1])
        assert before[0]=='playing' and page.evaluate("city.out && city.checkpoint"), before
        assert page.evaluate("tile(37,22)==='S' && holidayMood()==='75%'")
        assert page.evaluate("city.bottles===8" if mobile else "city.gifts===8")
        page.evaluate("()=>finish('lost')")
        page.click('#grinchButton')
        assert page.evaluate("holidayMood()==='75%' && player.hp===100")
        result=page.evaluate(walk,[mobile,False])
        print(file,result[0],result[1][-1])
        assert result[0]=='win',result
        assert page.evaluate("""city.burned && city.lina.hp===0 && city.king.hp===0 && holidayMood()==='0%' &&
              city.gifts===8 && city.bottles===8 && player.weapon===3""")
        assert result[5]==(8 if mobile else 0),result
        page.click('#cityButton')
        assert page.evaluate("mode==='playing' && city && !city.grinch && city.kolos.hp>0")
        page.evaluate("()=>finish('paused')")
        page.click('#grinchButton')
        assert page.evaluate("city.grinch && !city.checkpoint && holidayMood()==='100%'")
        page.evaluate("()=>finish('paused')")
        page.click('#treeButton')
        page.click('#backTree')
        page.click('#start')
        assert page.evaluate("mode==='playing' && !city && !branch && player.stage===1")
        assert not errors,errors
        page.close()
    browser.close()
