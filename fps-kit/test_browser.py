"""Optional end-to-end checks for source, isolated releases and editor exports."""
from pathlib import Path
from shutil import copyfile
from tempfile import TemporaryDirectory
import os
import subprocess

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent


def open_page(browser, src, mobile=False, isolated=False):
    page = browser.new_page(viewport={"width": 844, "height": 390} if mobile else {"width": 1200, "height": 720},
                            has_touch=mobile, is_mobile=mobile, offline=True)
    page.set_default_timeout(6000)
    page.on("pageerror", lambda err: errors.append(str(err)))
    if isolated:
        page.on("request", lambda req: errors.append(req.url[:100])
                if req.url != src.as_uri() and req.url.startswith(("file:", "http:", "https:")) else None)
    page.goto(src.as_uri())
    return page


def desktop(browser, src, isolated=False):
    page = open_page(browser, src, isolated=isolated)
    page.click("#play")
    page.wait_for_selector("#hud")
    page.keyboard.press("m")
    page.wait_for_function("document.querySelector('#notice').textContent.includes('Маршрут')")
    page.keyboard.press("m")
    if page.evaluate("!!GAME.dash"):
        page.keyboard.press("Shift")
        page.wait_for_function("document.querySelector('#dash').disabled")
    page.keyboard.press("p")
    page.wait_for_selector("#reset")
    page.click("#reset")
    assert page.inner_text("#title").casefold() == page.title().casefold()
    page.close()


def mobile(browser, src):
    page = open_page(browser, src, mobile=True, isolated=True)
    page.tap("#play")
    page.wait_for_selector("#fire")
    client = page.context.new_cdp_session(page)
    button = page.locator("#fire").bounding_box()
    fire = dict(x=button["x"] + button["width"]/2, y=button["y"] + button["height"]/2, id=2)
    def send(event, *points):
        client.send("Input.dispatchTouchEvent", dict(type="touch"+event, touchPoints=list(points)))
    stick = dict(x=170, y=210, id=1)
    send("Start", stick)
    send("Start", stick, fire)
    send("Move", dict(stick, y=170), dict(fire, x=fire["x"]-22))
    page.wait_for_selector("#stick")
    send("Cancel")
    page.wait_for_selector("#stick", state="hidden")
    page.tap("#pause")
    page.wait_for_selector("#reset")
    page.set_viewport_size({"width":390, "height":844})
    page.tap("#play")
    page.wait_for_selector("#hud")
    page.close()


def editor(browser, src, folder, packed=False):
    page = open_page(browser, src, isolated=packed)
    page.click("#settings")
    page.fill('[name=title]', "Тестовая игра")
    page.fill('[name=health]', "125")
    with page.expect_download() as download:
        page.click("#configSave")
    game = folder / "game.js"
    download.value.save_as(game)
    subprocess.run(["node", "--check", str(game)], check=True)
    assert page.inner_text("#project") == "Тестовая игра"
    page.click("#add")
    page.fill("#name", "Проверка")
    page.fill("#story", "Тест </script> & кавычки '\"")
    page.select_option("#sky", "deck")
    # Break a boundary tile, check blocked export, then undo.
    page.locator("#grid").click(position={"x":2, "y":2}, button="right")
    assert page.is_disabled("#save") and page.is_disabled("#test")
    page.click("#undo")
    assert page.is_enabled("#save")
    page.click("#test")
    frame = page.frame_locator("iframe")
    frame.locator("#play").wait_for()
    assert frame.locator("#title").text_content() == "Тестовая игра"
    assert "Проверка".casefold() in frame.locator("#label").inner_text().casefold()
    frame.locator("#play").click()
    frame.locator("#hud").wait_for()
    page.click("#back")
    with page.expect_download() as download:
        page.click("#save")
    levels = folder / "levels.js"
    download.value.save_as(levels)
    subprocess.run(["node", "--check", str(levels)], check=True)
    page.locator("#info button").click()
    if packed:
        with page.expect_download() as download:
            page.click("#export")
        saved = folder / "export.html"
        download.value.save_as(saved)
        exported = open_page(browser, saved, isolated=True)
        exported.wait_for_selector("#play")
        assert exported.title() == "Тестовая игра" and exported.evaluate("GAME.health") == 125
        assert exported.evaluate("LEVELS.at(-1).name") == "Проверка"
        assert exported.evaluate("LEVELS.at(-1).story") == page.input_value("#story")
        exported.close()
    page.close()


if __name__ == "__main__":
    subprocess.run(["node", str(ROOT / "build.cjs")], check=True)
    errors = []
    with TemporaryDirectory() as temp:
        folder = Path(temp)
        previous = Path.cwd()
        os.chdir(folder)
        try:
            game = copyfile(ROOT / "dist/index.html", folder / "solo.html")
            studio = copyfile(ROOT / "dist/editor.html", folder / "studio.html")
            with sync_playwright() as pw:
                browser = pw.chromium.launch()
                desktop(browser, ROOT / "index.html")
                desktop(browser, game, isolated=True)
                mobile(browser, game)
                editor(browser, ROOT / "editor.html", folder)
                editor(browser, studio, folder, packed=True)
                browser.close()
        finally:
            os.chdir(previous)
    assert not errors, errors
    print("OK · ПК, два касания, пауза, поворот, редакторы, предпросмотр, экспорт без сети")
