"""Local startup and frame samples. Run with Python and Playwright Chromium."""
import json
import mimetypes
import os
import tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from statistics import median, mean
from threading import Thread
from urllib.parse import urlsplit, unquote

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
VIEW = {"width": 1280, "height": 720}


class Server(ThreadingHTTPServer):
    request_queue_size = 128


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass

    def do_GET(self):
        name = unquote(urlsplit(self.path).path).lstrip("/")
        path = (ROOT / name).resolve()
        if (not path.is_relative_to(ROOT) or not path.is_file()
                or path.suffix not in {".js", ".css", ".webp", ".jpg", ".html", ".mp3"}):
            self.send_error(404)
            return
        data = path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mimetypes.guess_type(name)[0])
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.server.sizes[name] = len(data)
        self.wfile.write(data)


OBSERVE = """new MutationObserver((rows, observer) => {
    if (document.getElementById('start')?.disabled === false) {
        window.__ready = performance.now();
        observer.disconnect();
    }
}).observe(document, {subtree:true, attributes:true, attributeFilter:['disabled']})"""

SAMPLE = """async () => {
    const result = {}, original = world;
    let costs = [];
    world = function() {
        const start = performance.now();
        original();
        costs.push(performance.now() - start);
    };
    async function sample(name, expected = 'playing', rotate = false) {
        for(let i=0; i<20; i++) await new Promise(requestAnimationFrame);
        const times = [await new Promise(requestAnimationFrame)];
        costs = [];
        for(let i=0; i<120; i++) {
            if(rotate) player.a = i * 2 * Math.PI / 120;
            times.push(await new Promise(requestAnimationFrame));
            if(mode !== expected) throw Error(name + ' unexpected mode ' + mode);
        }
        result[name] = {width:w, height:h, costs:costs.slice(),
            intervals:times.slice(1).map((t,i) => t-times[i])};
    }
    try {
        await prepareEpisode(1);
        play();
        await sample('I_spawn');
        await prepareEpisode(3);
        launchCity();
        await sample('III_spawn');
        await prepareEpisode(4);
        launchCity(false,true);
        await sample('IV_spawn');
        Object.assign(player,{x:16.5,y:22.5,a:0,hp:10000});
        await sample('IV_street');
        for(let i=1;i<=3;i++) await sample('IV_turn_'+i, 'playing', true);
        finish('paused');
        player.a=0;
        await sample('IV_pause','paused');
        h=scene.height=240;
        w=scene.width=Math.round(h*scene.clientWidth/scene.clientHeight);
        F=touchUI?max(w*.72,min(h*.76,w*.86)):max(h*.76,w*.72);
        depth=new Float32Array(w);
        ctx.imageSmoothingEnabled=false;
        await sample('IV_pause_240','paused');
        launchCity(false,true);
        Object.assign(player,{x:16.5,y:22.5,a:0,hp:10000});
        await sample('IV_street_240');
        for(let i=1;i<=3;i++) await sample('IV_turn_240_'+i, 'playing', true);
    } finally { world = original; }
    return result;
}"""


def measure_frames(page):
    results = page.evaluate(SAMPLE)
    for row in results.values():
        intervals, costs = row.pop("intervals"), row.pop("costs")
        row["fps"] = round(1000 / mean(intervals), 1)
        row["world_calls"] = len(costs)
        for key, values in [("raf", intervals), ("world", costs)]:
            if values:
                row[key + "_median_ms"] = round(median(values), 2)
                row[key + "_p95_ms"] = round(sorted(values)[(95*len(values)-1)//100], 2)
    return results


def run(server, browser):
    output = {"chromium": browser.version, "viewport": VIEW, "startup": {}}
    cases = ["index", "standalone"]
    for i in range(3):
        for case in (cases if i % 2 == 0 else reversed(cases)):
            server.sizes = {}
            standalone = ROOT / "Kapusta3D.html"
            url = (standalone.as_uri() if case == "standalone" else
                   f"http://127.0.0.1:{server.server_port}/index.html")
            page = browser.new_page(viewport=VIEW)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.add_init_script(OBSERVE)
            page.goto(url, timeout=60000)
            page.wait_for_function("window.__ready > 0", timeout=60000)
            ms = round(page.evaluate("window.__ready"), 1)
            print(case, ms, "ms", flush=True)
            row = output["startup"].setdefault(case, {"ready_ms": []})
            row["ready_ms"].append(ms)
            files = server.sizes.copy() if case != "standalone" else {
                standalone.name: standalone.stat().st_size}
            totals = {"files": len(files), "bytes": sum(files.values())}
            if case != "standalone":
                assert not any(k.startswith("art/") for k in files), files
            for k, value in totals.items():
                assert row.setdefault(k, value) == value, (case, k, row, value)
            if i == 2 and case == "index":
                output["frames"] = measure_frames(page)
            elif i < 2:
                # Time to the first playable frame, including decoding and map setup.
                button = "start" if i == 0 else "grinchButton"
                row[button + "_ms"] = page.evaluate("""async id => {
                    const start = performance.now();
                    document.getElementById(id).click();
                    while(mode !== 'playing') {
                        if(performance.now()-start>30000)throw Error('Episode timeout');
                        await new Promise(requestAnimationFrame);
                    }
                    await new Promise(requestAnimationFrame);
                    return Math.round(performance.now() - start);
                }""", button)
            page.close()
            if errors:
                raise RuntimeError(errors)
    for row in output["startup"].values():
        row["median_ms"] = median(row["ready_ms"])
    return output


if __name__ == "__main__":
    os.chdir(tempfile.gettempdir())
    with Server(("127.0.0.1", 0), Handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            browser = pw.chromium.launch(headless=True)
            report = run(server, browser)
            browser.close()
        finally:
            server.shutdown()
    print(json.dumps(report, indent=2))
