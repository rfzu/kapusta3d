"""Run every repository check without rewriting the distributable or screenshots."""
from pathlib import Path
import os
import subprocess
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parent


def run(*command: str, cwd: Path = ROOT) -> None:
    result = subprocess.run(command, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                            env={**os.environ, "PYTHONOPTIMIZE": "0", "PYTHONUTF8": "1"})
    if result.returncode:
        sys.stderr.buffer.write(result.stdout)
        raise SystemExit(result.returncode)
    print("OK", Path(command[-1]).name if command[0] != "node" else "build.cjs --check", flush=True)


if __name__ == "__main__":
    run("node", "build.cjs", "--check")
    # Screenshots and Chromium's debug.log belong to the run, not the checkout.
    with TemporaryDirectory() as work:
        for check in sorted(ROOT.glob("check*.py")):
            run(sys.executable, "-B", str(check), cwd=Path(work))
