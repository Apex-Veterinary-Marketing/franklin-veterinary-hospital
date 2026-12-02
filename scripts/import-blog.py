"""Import Franklin's Webflow blog (the site's only CMS collection) into src/content/blog/.

Sources:
  client-docs/webflow/blog.json      the Blogs collection, exported through the Webflow connector
  client-docs/live/blog/<slug>.html  each post's PUBLISHED page (the body is taken from it, so the
                                     replica shows exactly what is live, not unpublished CMS edits)

Writes one Markdown file per published post (front matter per docs/BLOG-POST-CONTRACT.md, body =
the live rich text with its Webflow-CDN images/files downloaded into public/images/cms/), and the
thumbnail as src/assets/blog/<slug>.<ext>. Unpublished drafts stay out, like on the live site.

Usage (repo root): python -I scripts/import-blog.py
"""
import datetime as dt, json, os, re, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from bs4 import BeautifulSoup

sys.stdout.reconfigure(encoding="utf-8")
WF = "client-docs/webflow/blog.json"
# the call-tracking number from src/data/site.ts, in the same form phoneHref() builds
_site = open("src/data/site.ts", encoding="utf-8").read()
TEL = "tel:" + re.sub(r"[^\d+]", "", (re.search(r'callTrackingNumber: "([^"]+)"', _site) or re.search(r'phoneNumber: "([^"]+)"', _site)).group(1))
LIVE = "client-docs/live/blog"
OUT = "src/content/blog"
downloads = []


def q(s):
    return json.dumps(s, ensure_ascii=False)


def eastern_date(iso):
    """YYYY-MM-DD of a UTC timestamp in US Eastern time (Franklin, NC)."""
    t = dt.datetime.fromisoformat(iso.replace("Z", "+00:00"))
    y = t.year

    def nth_sunday(month, n):
        d = dt.datetime(y, month, 1, tzinfo=dt.timezone.utc)
        d += dt.timedelta(days=(6 - d.weekday()) % 7)
        return d + dt.timedelta(weeks=n - 1)

    dst_start = nth_sunday(3, 2) + dt.timedelta(hours=7)
    dst_end = nth_sunday(11, 1) + dt.timedelta(hours=6)
    return (t + dt.timedelta(hours=-4 if dst_start <= t < dst_end else -5)).date().isoformat()


CDN = re.compile(r"https://(?:cdn\.prod\.website-files\.com|uploads-ssl\.webflow\.com|assets-global\.website-files\.com)/[^\s\"'<>,]+")


def local_cms(m):
    url = m.group(0)
    name = urllib.parse.unquote(url.split("/")[-1])
    name = re.sub(r"^[0-9a-f]{24}_", "", name)
    name = re.sub(r"[^A-Za-z0-9._-]+", "-", name).strip("-").lower()
    downloads.append((url, os.path.join("public", "images", "cms", name)))
    return f"/images/cms/{name}"


def rich(html):
    html = re.sub(r"https?://(?:www\.)?franklinvethospital\.com(?=/)", "", html)
    # the posts dial the practice in four spellings ("(828) 369 8080", "+18283698080", ...): one number, one form,
    # the same tel: href phoneHref(site) builds (check:links allows a single number site-wide)
    html = re.sub(r'href="tel:[^"]*"', f'href="{TEL}"', html)
    return CDN.sub(local_cms, html)


items = json.load(open(WF, encoding="utf-8"))["items"]
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    os.remove(os.path.join(OUT, f))
n = 0
for it in items:
    f = it["fieldData"]
    slug = f["slug"]
    page = os.path.join(LIVE, slug + ".html")
    if it.get("isArchived") or not it.get("lastPublished") or not os.path.exists(page):
        print("skip (not published):", slug)
        continue
    soup = BeautifulSoup(open(page, encoding="utf-8").read(), "html.parser")
    body = soup.select_one(".page-rt.w-richtext").decode_contents()
    L = ["---", f"name: {q(soup.select_one('.blog-page-title').get_text())}", f"pubDate: {eastern_date(it['createdOn'])}"]
    if f.get("title-tag"):
        L.append(f"titleTag: {q(f['title-tag'])}")
    if f.get("meta-description"):
        L.append(f"metaDescription: {q(f['meta-description'])}")
    if f.get("post-summary"):
        L.append(f"postSummary: {q(f['post-summary'])}")
    th = f.get("post-thumbnail-image") or {}
    if th.get("url"):
        ext = os.path.splitext(urllib.parse.urlparse(th["url"]).path)[1].lower() or ".jpg"
        ext = ".jpg" if ext == ".jpeg" else ext
        downloads.append((th["url"], os.path.join("src", "assets", "blog", slug + ext)))
        L.append(f"postThumbnail: {q('../../assets/blog/' + slug + ext)}")
        # the live <img> has an empty alt (decorative); the contract still wants a description
        L.append(f"thumbnailAlt: {q(th.get('alt') or f['name'])}")
    L.append("category: []")
    L.append("---")
    open(os.path.join(OUT, slug + ".md"), "w", encoding="utf-8", newline="\n").write("\n".join(L) + "\n" + rich(body) + "\n")
    n += 1


def fetch(job):
    url, dest = job
    if os.path.exists(dest):
        return None
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    req = urllib.request.Request(url.replace(" ", "%20"), headers={"User-Agent": "Mozilla/5.0"})
    for attempt in range(3):
        try:
            data = urllib.request.urlopen(req, timeout=60).read()
            open(dest, "wb").write(data)
            return None
        except Exception as e:  # noqa
            err = e
    return f"{url} ({err})"


with ThreadPoolExecutor(12) as ex:
    failed = [x for x in ex.map(fetch, downloads) if x]
print(f"{n} posts; {len(downloads)} files; failed: {failed}")
