"""Cold episode entry, cache reuse, failures and cancellation over local HTTP."""
from threading import Thread
from playwright.sync_api import sync_playwright
from research.benchmark import Handler, Server, VIEW


with Server(("127.0.0.1", 0), Handler) as server, sync_playwright() as pw:
    server.sizes = {}
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch()
    try:
        for number, button in enumerate(["start", "treeButton", "cityButton", "grinchButton"], 1):
            page = browser.new_page(viewport=VIEW)
            page.set_default_timeout(10000)
            errors, requests = [], []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("request", lambda r: requests.append(r.url))
            server.sizes.clear()
            page.goto(f"http://127.0.0.1:{server.server_port}/index.html")
            page.wait_for_selector("#start:enabled")
            assert page.evaluate("Array.from(imageJobs.keys())") == ["cover"]
            assert not any("/art/" in url for url in requests)
            assert sum(server.sizes.values()) < 19_000_000, server.sizes
            if number == 1:
                # Missing winter graphics must not block other episodes.
                page.route("**/grinch/square.webp", lambda route: route.abort())
                page.click("#grinchButton")
                page.wait_for_selector("#loadAgain")
                page.click("#loadCancel")
                assert page.evaluate("mode==='intro' && winterSong.paused")
            elif number == 2:
                # Starting a second load before the cancelled one's decodes finish is safe.
                page.evaluate("()=>{$('treeButton').click(); $('loadCancel').click()}")
            elif number == 4:
                page.route("**/grinch/hall.webp", lambda route: route.abort(), times=1)
                page.click("#grinchButton")
                page.wait_for_selector("#loadAgain")
                assert "winter/hall" in page.inner_text("#loadLabel")
                button = "loadAgain"
            page.click("#" + button)
            page.wait_for_function("mode==='tree'" if number == 2 else "mode==='playing'")
            if number == 2:
                assert page.locator(".node").count() == 11
                page.click("#enterSphere")
                page.wait_for_function("hikeSong.currentTime > .1 && !hikeSongFailed")
                assert page.evaluate("hikeSong.src.endsWith('/art/zarakh-beluma.mp3') && !track")
                page.click("#skip")
                page.wait_for_function("hikeSong.volume>.3 && !hikeSong.paused")
                page.keyboard.press('Escape')
                page.wait_for_function("mode==='paused' && hikeSong.paused")
                page.click("#start")
                page.wait_for_function("mode==='playing' && !hikeSong.paused")
            page.evaluate("()=>{world();panel()}")
            if number in (2, 3):
                assert not any("/grinch/" in url for url in requests)
            if number == 4:
                assert page.evaluate("!shrine.src && !heroSheet.src && !kozhinArt.src")
                assert page.evaluate("winterImages.square.naturalWidth >= 1600")
                page.evaluate("()=>finish('paused')")
                assert page.evaluate("""async()=>{
                    let calls=0;
                    const original=world, frame=()=>new Promise(requestAnimationFrame);
                    await frame();
                    world=()=>{calls++;original()};
                    for(let n=0;n<120;n++)await frame();
                    if(calls!==0)return false;
                    resize();
                    for(let n=0;n<10;n++)await frame();
                    world=original;
                    return calls===1 && h===320 && winterSong.paused
                }""")
                files = len([url for url in requests if url.endswith(".webp")])
                page.click("#grinchButton")
                assert page.evaluate("city.grinch && mode==='playing'")
                assert len([url for url in requests if url.endswith(".webp")]) == files
            assert not errors, errors
            print("Episode", number, "OK")
            page.close()
    finally:
        browser.close()
        server.shutdown()
