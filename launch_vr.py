"""Serve only the self-contained VR game on this PC."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import copyfileobj
import webbrowser

GAME = Path(__file__).with_name("Kapusta3D.html")


class GamePage(BaseHTTPRequestHandler):
    def do_GET(self):
        path = self.path.partition("?")[0]
        if path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return
        if path not in ("/", "/Kapusta3D.html"):
            self.send_error(404)
            return
        with GAME.open("rb") as html:
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(GAME.stat().st_size))
            self.send_header("Permissions-Policy", "xr-spatial-tracking=(self)")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            copyfileobj(html, self.wfile)


if __name__ == "__main__":
    if not GAME.is_file():
        raise SystemExit("Положите Kapusta3D.html рядом с VR.cmd")
    with ThreadingHTTPServer(("127.0.0.1", 8765), GamePage) as server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"Откройте {url} в браузере с WebXR и выберите «VR-шлем».")
        print("Оставьте это окно открытым во время игры. Для выхода нажмите Ctrl+C.")
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
