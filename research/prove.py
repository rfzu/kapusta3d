"""Ablate Markdown, compare builds and require specific failures for single edits."""
import argparse
import filecmp
import os
from pathlib import Path
import re
from shutil import copytree, ignore_patterns
import subprocess
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
BUILD = ("node", "build.cjs")
RULES = (sys.executable, "-B", "check_contracts.py")

# Each change must be rejected for its own reason, not just for stale HTML.
CASES = [
    ("index.html", '</script></html>', '</script><script src="extra.js"></script></html>', "Script order"),
    ("index.html", "</title>", "</title><img src='extra.png'>", "Unbundled HTML"),
    ("index.html", "</title>", " v2</title>", "Stale Kapusta3D.html"),
    ("episode.js", "AB BC CD BF EF EI FJ", "AC BC CD BF EF EI FJ", "invalid corridor AC"),
    ("weapons.js", "delay:.19", "delay:-.19", "weapon stats 1"),
    ("course.js", "Йесод.',refs:['body','flow']", "Йесод.',refs:['missing','flow']", "lesson references 10"),
    ("cinema.js", "5.2,'Игорь'", "9.2,'Игорь'", "clip timing igorSolo"),
    ("winter.js", "1448,0,724,712", "1448,0,9999,712", "atlas bounds kozhin"),
    ("game.js", "p.power>0?2:1", "p.power>0?1:1", "double damage"),
    ("city.js", "city.drunk&&city.strong&&tile", "city.strong&&tile", "Relax access"),
    ("grinch.js", "objects.filter(o=>o.type!=='bullet')", "objects", "checkpoint isolation voeslav"),
    ("touch.js", "(auto&&o.sabotage)", "false", "no automatic sabotage"),
    ("grinch.js", "20*city.gifts", "10*city.gifts", "gift mood"),
    ("grinch.js", "&&city.gifts===city.giftCount&&", "&&", "banquet requirements"),
]


def art_sources(folder: Path) -> set[bytes]:
    url = re.compile(rb"https://github\.com/rfzu/Chat_tree/blob/[\da-f]+/(?:photos|images/tarot)/\d+\.(?:jpg|png)")
    links = set()
    for path in folder.rglob("*"):
        if path.suffix in {".md", ".js", ".cjs", ".html", ".css", ".py", ".json"}:
            links.update(url.findall(path.read_bytes()))
    return links


def reject(folder: Path, file: str, old: str, new: str, diagnostic: str) -> None:
    path = folder / file
    original = path.read_bytes()
    if original.count(old.encode()) != 1:
        raise ValueError(f"Expected one mutation site for {diagnostic!r} in {file}")
    campaign = file in {"episode.js", "weapons.js", "game.js"}
    path.write_bytes(original.replace(old.encode(), new.encode()))
    try:
        if campaign:
            # The pre-existing walkthrough exercises the bundle, so rebuild it with the fault.
            subprocess.run(BUILD, cwd=folder, check=True)
            control = subprocess.run([sys.executable, "-B", "check.py"], cwd=folder, capture_output=True)
            print("check.py exit", control.returncode, "for", diagnostic, flush=True)
        command = (*BUILD, "--check") if file == "index.html" else RULES
        run = subprocess.run(command, cwd=folder, capture_output=True, encoding="utf-8",
                             env={**os.environ, "PYTHONUTF8": "1", "PYTHONOPTIMIZE": "0"})
        if not run.returncode or diagnostic not in run.stderr:
            raise RuntimeError(f"Expected failure {diagnostic!r} in {file}\n{run.stdout}{run.stderr}")
        print("Rejected", file, diagnostic, flush=True)
    finally:
        path.write_bytes(original)
        if campaign:
            subprocess.run(BUILD, cwd=folder, check=True)


def prove(temp: Path, revision: str | None) -> None:
    # Only the main game participates in this comparison against its historical docs.
    full = copytree(ROOT, temp / "full", ignore=ignore_patterns(".git", "__pycache__", "debug.log", "node_modules", "fps-kit"))
    docs = list(full.rglob("*.md"))
    if revision:
        for doc in docs:
            name = doc.relative_to(full).as_posix()
            doc.write_bytes(subprocess.check_output(["git", "show", f"{revision}:{name}"], cwd=ROOT))
    bare = copytree(full, temp / "bare", ignore=ignore_patterns("*.md"))
    print("Omitted", len(docs), "Markdown files,", sum(len(p.read_text("utf-8")) for p in docs), "characters")
    lost = art_sources(full) - art_sources(bare)
    print("Unique sources lost:", sum(b"/photos/" in url for url in lost), "photos,",
          sum(b"/images/tarot/" in url for url in lost), "Tarot cards")
    for folder in (full, bare):
        print(folder.name, flush=True)
        subprocess.run([sys.executable, "-B", "verify.py"], cwd=folder, check=True)
        subprocess.run(BUILD, cwd=folder, check=True)
    if not filecmp.cmp(full / "Kapusta3D.html", bare / "Kapusta3D.html", shallow=False):
        raise RuntimeError("Markdown affected the generated HTML")
    print("Byte-identical builds", flush=True)
    for case in CASES:
        reject(bare, *case)
    print(f"{len(CASES)}/{len(CASES)} mutations rejected without Markdown")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--docs-from", help="use the Markdown contents at this Git revision")
    with TemporaryDirectory() as work:
        prove(Path(work), parser.parse_args().docs_from)
