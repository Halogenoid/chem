"""Read-only release checks. Run with Python 3 and Node.js 20+."""
from html.parser import HTMLParser
import json
import re
from pathlib import Path
import subprocess
from urllib.parse import unquote, urljoin, urlsplit

root = Path(__file__).resolve().parents[1]
dist = root / 'dist'
origin = 'https://chem.invalid/'
issues = []


class Page(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.file = file
        self.links = []
        self.breadcrumb = False
        self.home = False
        self.redirect = False
        self.feed(file.read_text(encoding='utf-8'))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'nav':
            self.breadcrumb = attrs.get('aria-label') == '上位ページ'
        if tag == 'meta' and attrs.get('http-equiv') == 'refresh':
            self.redirect = True
            self.links.append(attrs['content'].split('url=', 1)[1])
        if tag == 'a' and self.breadcrumb and attrs.get('href') == '/':
            self.home = True
        for key in ('href', 'src', 'poster'):
            if attrs.get(key):
                self.links.append(attrs[key])

    def handle_endtag(self, tag):
        if tag == 'nav':
            self.breadcrumb = False


pages = [Page(file) for file in sorted(dist.rglob('*.html'))]
count = 0
for page in pages:
    name = page.file.relative_to(dist).as_posix()
    base = urljoin(origin, name)
    if name != 'index.html' and not page.redirect and not page.home:
        issues.append(f'{name}: missing home link in breadcrumb')
    # MathML and visual markup are both present. KaTeX CSS hides the
    # accessible copy visually and positions fractions, roots and scripts.
    assets = {urlsplit(item).path for item in page.links}
    for asset in assets:
        if asset.endswith('/katex.min.js') and asset[:-3] + '.css' not in assets:
            issues.append(f'{name}: missing matching KaTeX stylesheet')
    for link in page.links:
        url = urljoin(base, link)
        if not url.startswith(origin):
            continue
        target = dist / unquote(urlsplit(url).path).lstrip('/')
        if target.is_dir():
            target /= 'index.html'
        if not target.is_file():
            issues.append(f'{name}: missing target {link}')
        count += 1

manifest = json.loads((dist / 'manifest.webmanifest').read_text(encoding='utf-8'))
for icon in manifest['icons']:
    if not (dist / urlsplit(icon['src']).path.lstrip('/')).is_file():
        issues.append('Missing icon ' + icon['src'])

# Lesson text, model captions and release notes share these dictionaries.
# Flag wording that may assume a particular class or book. A source title
# or a genuine citation may be appropriate, so this is an editorial prompt.
source_context = re.compile(
    r'第\s*[0-9０-９]+\s*回の|講義(?:資料|では|の|と同じ)|(?:教科書|教材|参考書)(?:の|に|で|\s*p\.)'
    r'|第\s*\d+\s*(?:回|讲|课)的|讲义(?:中|的|上)|(?:教材|课本)(?:中|的|第)'
    r'|\b(?:lecture\s*\d+|lecture notes|in the (?:textbook|handout)|the textbook (?:shows|uses|reports))\b',
    re.IGNORECASE,
)
locales = {}
for lang in ('en', 'zh'):
    data = json.loads((dist / 'assets' / f'locale-{lang}.json').read_text(encoding='utf-8'))
    locales[lang] = set(data)
    for key, value in data.items():
        if not isinstance(value, str) or not value.strip():
            issues.append(f'{lang}: empty translation for {key}')
            continue
        if source_context.search(value):
            print(f'Editorial review ({lang}): check that this stands alone: {value[:110]}')
for key in sorted(locales['zh'] | locales['en']):
    if source_context.search(key):
        print(f'Editorial review (ja): check that this stands alone: {key[:110]}')
for key in sorted(locales['zh'] ^ locales['en']):
    issues.append('Translation key mismatch: ' + key)
# Check the shared token and its use in the actual card illustrations.
palette = (dist / 'organic/directory.css').read_text(encoding='utf-8')
if re.findall(r'--directory-purple\s*:\s*([^;]+);', palette.lower()) != ['#ad8bd5']:
    issues.append('Directory purple must be #AD8BD5')
for section, topics in [('physical', ('quantum', 'kinetics', 'thermodynamics')),
                        ('organic/common', ('selectivity',))]:
    source = (dist / section / 'index.html').read_text(encoding='utf-8')
    if not re.search(r'href="(?:/organic/)?directory\.css(?:\?[^"]*)?"', source):
        issues.append(f'{section}: missing shared directory stylesheet')
    prefix = '../' if section == 'organic/common' else ''
    for topic in topics:
        card = re.search(fr'<a href="{prefix}{topic}/">\s*(<svg\b.*?</svg>)', source, re.S)
        if not card or 'var(--directory-purple)' not in card[1]:
            issues.append(f'{section}/{topic}: missing shared purple')
        elif re.search(r'#[0-9a-f]{6}\b', card[1], re.I):
            issues.append(f'{section}/{topic}: use directory variables instead of literal colors')
if issues:
    raise SystemExit('\n'.join(issues))
print(f'{len(pages)} pages, {count} local references, {len(data)} matching locale keys', flush=True)

for script in ('assets', 'history', 'carbonyl-index', 'reaction-trails',
               'check-organic-links', 'check-acids', 'check-pathways', 'check-analytical'):
    subprocess.run(['node', f'scripts/{script}.cjs', '--check'], cwd=root, check=True)
