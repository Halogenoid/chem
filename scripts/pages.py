"""Run once on the disposable Pages checkout after source checks."""
from pathlib import Path
import re
from urllib.parse import urlsplit

root = Path("dist")
base = "/chem"
names = "|".join(re.escape(p.name) for p in root.iterdir())
pattern = re.compile(r"""(?<=["'])/(?=(?:%s)(?:[/?"'#]|$))""" % names)
for p in root.rglob("*"):
    if p.suffix not in {".html", ".js", ".mjs", ".css", ".webmanifest", ".json"}:
        continue
    s = p.read_text()
    out = pattern.sub(base + "/", s)
    if p.suffix == ".html":
        out = out.replace('href="/"', 'href="/chem/"')
    if p.suffix == ".webmanifest":
        out = out.replace('"/"', '"/chem/"')
    if p.name == "trail.js":
        out = out.replace("link('', '/')", "link('', '/chem/')")
    if p.name == "directory-return.js":
        out = out.replace("path!=='/'", "path!=='/chem/'")
    if out != s:
        p.write_text(out)

for page in root.rglob("*.html"):
    for url in re.findall(r"""(?:href|src)=["'](/[^"']*)["']""", page.read_text()):
        path = urlsplit(url).path
        assert path.startswith(base + "/"), (page, url)
        assert (root / path[len(base)+1:]).exists(), (page, url)
