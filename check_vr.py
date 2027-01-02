"""Check the real stereo renderer, controls and transitions with a simulated headset."""
from pathlib import Path
from threading import Thread
from launch_vr import GamePage, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
with ThreadingHTTPServer(('127.0.0.1', 0), GamePage) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'
    browser = pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={"width":1120,"height":740})
    page.set_default_timeout(12000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    assert page.request.get(url+'game.js').status == 404
    page.goto(url)
    page.evaluate("Object.defineProperty(navigator,'xr',{value:null,configurable:true})")
    assert page.get_attribute('#monitorMode','aria-pressed') == 'true'
    assert page.is_hidden('#enterVR')
    page.click('#vrMode')
    assert page.is_visible('#enterVR') and page.is_hidden('#controls')
    page.click('#start')
    assert 'WebXR' in page.inner_text('#vrInfo') and page.is_enabled('#enterVR')
    assert page.evaluate("mode==='intro' && !vr.active")
    page.click('#monitorMode')
    assert page.is_visible('#controls') and page.is_hidden('#vrEntry')
    page.add_init_script(path=root/'tests'/'vr.js')
    page.reload()
    page.click('#vrMode')
    page.click('#cityButton')
    page.wait_for_function("vr.active && mode==='playing' && !!city")
    page.evaluate("rig.step();rig.session.end()")
    assert page.get_attribute('#monitorMode','aria-pressed') == 'true'
    assert page.is_hidden('#vrEntry')
    page.reload()
    page.click('#vrMode')
    page.click('#enterVR')
    page.wait_for_function('!!rig.session.next')
    run=page.evaluate
    run("rig.step()")
    assert run("vr.active && mode==='intro'")
    run("rig.press('right',4)")
    page.wait_for_function("mode==='playing'")
    run("rig.step()")
    assert run("clock < .06 && player.stage===1 && !branch && !city")
    for episode in range(1,5):
        if episode>1:
            run("rig.press('right',5)")
            assert run("mode==='paused'")
            for i in range(episode):
                run("rig.left.axes[3]=1;rig.step();rig.left.axes[3]=0;rig.step()")
            run("rig.press('right',4)")
            if episode==2:
                page.wait_for_function("mode==='tree'")
                run("rig.step();rig.press('right',4)")
                assert run("mode==='movie' && film.id==='departure'")
                run("rig.press('right',4)")
            page.wait_for_function("mode==='playing'")
        run("rig.step()")
        assert run("city?city.grinch?4:3:branch?2:1")==episode
        colors,different=run("rig.stereo()")
        print(episode,colors,different,flush=True)
        assert colors>40 and different>35
        run("rig.press('left',4)")
        assert run("showMap")
        run("rig.press('left',4)")
        assert run("!showMap")
        if episode==1:
            assert run("""()=>{
                const hand=rig.hand;
                takeWeapon(1);
                const enemy=vr.target(12);
                if(!enemy)return false;
                const hp=enemy.hp;
                rig.hand=hand.rotate(60,0,0);rig.step();
                if(vr.target(12))return false;
                rig.hand=null;rig.step();
                if(vr.ray.hand||vr.target(12)!==enemy)return false;
                rig.hand=hand;rig.press('right',0);
                return vr.ray.hand && enemy.hp<hp && player.ammo===29
            }""")
            run("shot=0")
            assert run("""()=>{
                const a=player.a,t=clock;
                rig.head=new DOMMatrix().rotate(0,-25,0);
                rig.step(12);
                return Math.abs(player.a-a-25*PI/180)<.001 && Math.abs(clock-t-.012)<.00001
            }""")
            assert run("""()=>{
                const p=player.x;
                rig.head=new DOMMatrix().translate(0,0,-.1);
                rig.step();
                return Math.abs(player.x-p-.05)<.001
            }""")
            assert run("""()=>{
                const a=player.a;
                rig.right.axes[2]=1;rig.step();rig.step();rig.right.axes[2]=0;rig.step();
                return Math.abs(player.a-a-PI/6)<.001
            }""")
            assert run("""()=>{
                const p=player.x;
                rig.left.axes[3]=-1;rig.step();rig.left.axes[3]=0;rig.step();
                return player.x>p
            }""")
            run("rig.press('right',1)")
            assert run("charge>0")
            run("rig.press('right',0)")
            assert run("shot>0")
        if episode==1:
            run("for(let i=2;i<=10;i++){player.stage=i;enterFloor();rig.step()}")
        elif episode==2:
            run("for(let i=1;i<=11;i++){branch=i;reset();rig.step()}")
    run("rig.session.visibilityState='hidden';rig.session.dispatchEvent(new Event('visibilitychange'))")
    assert run("mode==='paused' && !vr.fire")
    run("rig.session.visibilityState='visible';rig.step();rig.press('right',4)")
    assert run("mode==='playing'")
    run("rig.session.end()")
    page.wait_for_function("!vr.active && mode==='paused'")
    page.click("#start")
    assert run("mode==='playing' && !vr.active")
    assert not errors,errors
    browser.close()
    server.shutdown()
