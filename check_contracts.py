"""Exercise the same data and rules in source and offline builds, with real browser APIs."""
from pathlib import Path
from shutil import copyfile
from tempfile import TemporaryDirectory
from typing import TypedDict

from playwright.sync_api import Browser, sync_playwright

ROOT = Path(__file__).resolve().parent


class AssetManifest(TypedDict):
    groups: dict[str, list[str]]
    images: dict[str, list[int]]


def inspect_game(browser: Browser, path: Path, standalone: bool) -> AssetManifest:
    page = browser.new_page(offline=standalone)
    errors, requests = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda request: requests.append(request.url.split(":", 1)[0]))
    try:
        page.goto(path.as_uri())
        page.wait_for_selector("#start:enabled")
        manifest = page.evaluate((ROOT / "tests/data.js").read_text("utf-8"), standalone)
        page.evaluate((ROOT / "tests/rules.js").read_text("utf-8"))
        assert not errors, errors
        if standalone:
            assert [scheme for scheme in requests if scheme != "data"] == ["file"], requests
        return manifest
    finally:
        page.close()


with TemporaryDirectory() as folder, sync_playwright() as pw:
    browser = pw.chromium.launch()
    source = inspect_game(browser, ROOT / "index.html", False)
    isolated = copyfile(ROOT / "Kapusta3D.html", Path(folder) / "Kapusta3D.html")
    offline = inspect_game(browser, isolated, True)
    assert offline == source, "Different episode resources"
    print("Source and isolated offline build OK", len(source["images"]), "images")
    browser.close()
