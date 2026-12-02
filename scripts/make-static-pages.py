"""Port static live pages: for each <name> in the list below, port the page content to
src/ported/<name>.html (scripts/port-home.py) and write src/pages/<name>.astro that renders it
with PortedPage (title + description come from the live page's <head>).
Usage (repo root): python -I scripts/make-static-pages.py <live-file-stem>[=<route>] ...
"""
import html as htmlmod, os, re, subprocess, sys
sys.stdout.reconfigure(encoding="utf-8")
from bs4 import BeautifulSoup

pages = []
for arg in sys.argv[1:]:
    stem, _, route = arg.partition("=")
    route = route or stem
    src = f"client-docs/live/pages/{stem}.html"
    subprocess.run([sys.executable, "-I", "scripts/port-home.py", src, route], check=True, stdout=subprocess.DEVNULL)
    soup = BeautifulSoup(open(src, encoding="utf-8").read(), "html.parser")
    title = soup.title.get_text() if soup.title else ""
    desc = (soup.find("meta", attrs={"name": "description"}) or {}).get("content", "")
    rel = "../" * (route.count("/") + 1)
    body_class = ""
    bare = "true" if not soup.select_one("body > .navbar") else "false"
    no_footer = bare == "false" and not soup.select_one("body > .footer")
    page = f'''---
// Exact replica of {route} on www.franklinvethospital.com: the live page's own markup
// (src/ported/{route}.html, made by scripts/port-home.py). Styles: webflow.css + site.css.
import PortedPage from "{rel}components/PortedPage.astro";
import html from "{rel}ported/{route}.html?raw";
---

<PortedPage html={{html}} title={{{title!r}}} description={{{desc!r}}}{" bare" if bare == "true" else ""}{" noFooter" if no_footer else ""}{body_class} />
'''
    os.makedirs(os.path.dirname(f"src/pages/{route}.astro"), exist_ok=True)
    open(f"src/pages/{route}.astro", "w", encoding="utf-8").write(page)
    pages.append({"route": "/" + route, "title": title, "description": desc, "h1": (soup.h1.get_text(" ", strip=True) if soup.h1 else "")})
    print("ported", route)
import json
idx_file = "src/lib/data/portedPages.json"
old = json.load(open(idx_file, encoding="utf-8")) if os.path.exists(idx_file) else []
merged = {p["route"]: p for p in old}
merged.update({p["route"]: p for p in pages})
json.dump(sorted(merged.values(), key=lambda p: p["route"]), open(idx_file, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
