"""Generate clean canonical URLs and sitemap for the primary Firebase site."""
import re
from pathlib import Path
from urllib.parse import quote
from xml.sax.saxutils import escape

base = "https://bioalternativa.web.app/"
pages = []
urls = []
canon = re.compile(r"""<link\b[^>]*\brel\s*=\s*["']canonical["'][^>]*>""", re.I)
for page in sorted(Path(".").rglob("index.html")):
    if any(part.startswith(".") or part == "node_modules" for part in page.parts):
        continue
    rel = page.parent.as_posix()
    url = base if rel == "." else base + quote(rel.rstrip("/"), safe="/-._~") + "/"
    html = page.read_text(encoding="utf-8")
    tag = f'<link rel="canonical" href="{url}">'
    if canon.search(html):
        html = canon.sub(lambda _: tag, html, count=1)
    else:
        html, count = re.subn(r"</head\s*>", lambda m: "  "+tag+"\n"+m.group(0), html, count=1, flags=re.I)
        if not count:
            raise SystemExit(f"No closing head tag: {page}")
    pages.append((page, html))
    if not re.search(r"<meta\b[^>]*\bnoindex\b[^>]*>", html, re.I):
        urls.append(url)
if not pages or base not in urls:
    raise SystemExit("The indexable home page was not found.")

for page, html in pages:
    # Preserve original bytes when no actual change is needed.
    if page.read_text(encoding="utf-8") != html:
        page.write_text(html, encoding="utf-8")

sitemap = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
sitemap.extend(f"  <url><loc>{escape(url)}</loc></url>" for url in urls)
sitemap.append("</urlset>")
Path("sitemap.xml").write_text("\n".join(sitemap)+"\n", encoding="utf-8")

robots = Path("robots.txt")
body = robots.read_text(encoding="utf-8") if robots.exists() else "User-agent: *\nAllow: /\n"
body = "\n".join(line for line in body.splitlines() if not re.match(r"^\s*Sitemap\s*:", line, re.I))
robots.write_text(body.rstrip()+"\n\nSitemap: "+base+"sitemap.xml\n", encoding="utf-8")
print(f"SEO ready: {len(pages)} pages; {len(urls)} sitemap URLs.")
