"""Select checks from the actual patch, including local untracked files."""
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
BASIC = ('assets', 'history', 'check-history-review')
ORGANIC = ('carbonyl-index', 'reaction-trails', 'check-organic-links', 'check-acids', 'check-pathways')
ANALYTICAL = ('check-analytical',)
FORMULAS = ('formula-keys',)
ORGANIC_SCRIPTS = {'scripts/' + s + '.cjs' for s in ORGANIC}
ALL = BASIC + ORGANIC + ANALYTICAL + FORMULAS
LOCALES = {'dist/assets/locale-en.json', 'dist/assets/locale-zh.json'}
FULL = 'full'


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT).decode('utf-8')


def normalize(path, source):
    # Ignore only generated tokens. Do not discard a whole file or line
    # because it also contains a changed fingerprint.
    if path.endswith('.html'):
        source = re.sub(r'((?:src|href)="[^"]+\.(?:js|css)\?v=)[0-9a-f]{12}"', r'\1"', source)
        if path == 'dist/index.html':
            source = re.sub(r'(<span class="credit-version">Version )\d+(</span>)', r'\1\2', source)
    elif path == 'dist/assets/language.js':
        source = re.sub(r"(\.json\?v=)[0-9a-f]{12}'", r"\1'", source)
    return source


def notes(source):
    return {line.split(' ', 3)[3] for line in source.splitlines() if line.startswith('- ')}


def markup(html):
    # Keep scripts and styles intact. A prose-only edit doesn't need an engine matrix.
    return re.findall(r'<(?:script|style)\b.*?</(?:script|style)>|<[^>]+>', html, re.I | re.S)


def check_history(old, new):
    def versions(log):
        return re.findall(r'^- (\d+ \d{4}-\d{2}-\d{2}) ', log, re.M)
    original = versions(old)
    if versions(new)[:len(original)] != original:
        raise SystemExit('Earlier release numbers or dates were lost or changed. Restore the original entries.')
    if not new.startswith(old.rstrip() + '\n') and new.rstrip() != old.rstrip():
        print('REVIEW: earlier release entries changed. Confirm the historical correction.')


def changes(base):
    # Resolve a commit, never treat a user-supplied option as a revision.
    base = git('rev-parse', '--verify', '--end-of-options', base + '^{commit}').strip()
    names = set(git('diff', '--no-renames', '--name-only', '-z', base, '--').split('\0'))
    names.update(git('ls-files', '--others', '--exclude-standard', '-z', '--').split('\0'))
    names.discard('')
    old_log = git('show', base + ':CHANGELOG.md')
    log = (ROOT / 'CHANGELOG.md').read_text(encoding='utf-8')
    check_history(old_log, log)
    history_keys = notes(old_log) | notes(log)
    previous = set(git('ls-tree', '-r', '--name-only', '-z', base).split('\0'))
    # One batch for all old blobs, even if every page got a new locale hash.
    compare = sorted(p for p in names & previous if (ROOT / p).is_file() and
                     (p in LOCALES or p.endswith('.html') or p == 'dist/assets/language.js'))
    query = ''.join(f'{base}:{p}\0' for p in compare)
    blobs = subprocess.check_output(['git', 'cat-file', '--batch', '-z'], cwd=ROOT, input=query.encode())
    pos = 0
    prose = set()
    for path in compare:
        end = blobs.index(b'\n', pos)
        size = int(blobs[pos:end].split()[-1])
        before = blobs[end + 1:end + 1 + size].decode('utf-8')
        pos = end + size + 2
        after = (ROOT / path).read_text(encoding='utf-8')
        if path in LOCALES:
            old, new = json.loads(before), json.loads(after)
            if all(old.get(k) == new.get(k) for k in (old.keys() | new.keys()) - history_keys):
                names.remove(path)
        elif normalize(path, before) == normalize(path, after):
            names.remove(path)
        elif path.endswith('.html') and markup(normalize(path, before)) == markup(normalize(path, after)):
            prose.add(path)
    return names, prose


def plan(paths, prose=frozenset()):
    """Return ordered Node checks and browser scope (none, focused or full)."""
    if paths is None:
        return ALL, FULL
    checks = set(BASIC)
    browser = 'none'
    for path in paths:
        if path in ('CHANGELOG.md', 'AGENTS.md', 'DEVELOPMENT.md', 'PALETTE.md',
                    'dist/history/index.html', 'scripts/history.cjs', 'scripts/history-review.cjs',
                    'scripts/check-history-review.cjs'):
            continue
        if path.startswith('dist/organic/') or path in ORGANIC_SCRIPTS:
            checks.update(ORGANIC)
        elif path.startswith('dist/analytical/') or path == 'scripts/check-analytical.cjs':
            checks.update(ANALYTICAL + FORMULAS)
        elif path.startswith(('dist/physical/', 'scripts/physical-symbols.', 'scripts/formula-keys.')):
            checks.update(FORMULAS)
            if path == 'dist/physical/quantum/lesson.js':
                checks.update(ANALYTICAL)
        elif path in LOCALES:
            if not prose:
                browser = 'focused'
        elif path.startswith(('dist/inorganic/', 'dist/ionic-radius/', 'dist/electron-configuration/',
                              'dist/biochemistry/')) or path == 'dist/index.html':
            pass
        elif path.startswith('dist/assets/') and path.endswith(('.png', '.svg', '.ico')):
            continue
        else:
            # Shared runtime, workflow, checker infrastructure or unknown dependency.
            return ALL, FULL
        if path not in prose and path.endswith(('.css', '.js', '.mjs', '.html')):
            browser = 'focused'
    return tuple(s for s in ALL if s in checks), browser
