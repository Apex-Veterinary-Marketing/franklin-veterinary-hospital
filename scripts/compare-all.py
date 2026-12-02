"""Capture live vs rebuilt pages with scripts/cdp-shot.mjs and diff them with compare-shots.py.

Usage (repo root, with `astro preview` running):
  python -I scripts/compare-all.py <width> <path> [<path> ...]
  env LOCAL=http://localhost:4380  LIVE=https://www.franklinvethospital.com  JOBS=6
Writes client-docs/shots/<name>-{live,mine}-<width>.{png,rects.json} and prints one summary line per page.
"""
import os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

sys.stdout.reconfigure(encoding="utf-8")
width, paths = sys.argv[1], sys.argv[2:]
LOCAL = os.environ.get("LOCAL", "http://localhost:4380")
LIVE = os.environ.get("LIVE", "https://www.franklinvethospital.com")
os.makedirs("client-docs/shots", exist_ok=True)


def name(p):
    return re.sub(r"[^a-z0-9]+", "_", p.strip("/").lower()) or "home"


def shot(url, prefix):
    for _ in range(3):  # a capture can hang on a third-party script: retry
        try:
            r = subprocess.run(["node", "scripts/cdp-shot.mjs", url, width, prefix], capture_output=True, text=True, timeout=150)
        except subprocess.TimeoutExpired:
            continue
        if r.returncode == 0:
            return True
    return False


def run(p):
    n = name(p)
    live, mine = f"client-docs/shots/{n}-live-{width}", f"client-docs/shots/{n}-mine-{width}"
    ok = shot(LIVE + p, live) and shot(LOCAL + p, mine)
    if not ok:
        return f"{p}: capture failed"
    out = subprocess.run([sys.executable, "-I", "scripts/compare-shots.py", live, mine], capture_output=True, text=True).stdout
    sizes = re.search(r"sizes (.*)", out).group(1)
    strips = re.search(r"strips[^:]*: (.*)", out).group(1)
    elems = re.search(r"elements: (.*)", out).group(1)
    detail = "\n".join("    " + l.strip() for l in out.splitlines()[3:13])
    return f"{p}: {sizes} | strips: {strips} | {elems}" + (f"\n{detail}" if "differences: 0" not in elems or strips != "none" else "")


with ThreadPoolExecutor(int(os.environ.get("JOBS", "4"))) as ex:
    for line in ex.map(run, paths):
        print(line, flush=True)
