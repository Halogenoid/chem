"""Run from the repo root, then node scripts/assets.cjs --write.
Each subject selects shared and subject-specific groups from the TSV.
"""
from pathlib import Path
from html import escape
import json

root = Path('dist/physical')
data = Path('scripts/physical-symbols.tsv')
translations = {}
def label(ja, zh, en):
    translations[ja] = (zh, en)
    return escape(ja)

def build(subject):
    directory = root / subject
    sheet = (directory/'formulas/index.html').read_text()
    title = label('記号一覧','符号一览','Symbols')
    search = label('記号・読み方・意味で検索','按符号、日语读法或含义搜索','Search by symbol, Japanese reading or meaning')
    note = label('単位の 1 は無次元、— は単位が定まらない場合や、単位を付けない記号を示す。','单位栏中，1 表示无量纲，— 表示单位不固定或不适用。','In the unit column, 1 means dimensionless and — means the unit varies or does not apply.')
    empty = label('該当する記号がありません。','没有匹配的符号。','No matching symbols.')
    headings = [label('記号と読み方','符号与日语读法','Symbol and Japanese reading'),label('意味','含义','Meaning'),label('SI 単位','SI 单位','SI unit')]
    groups = {}
    for line in data.read_text().splitlines():
        if not line or line.startswith('#'):
            continue
        fields = line.split('\t')
        if line.startswith('@'):
            scope, key = fields[0][1:].split()
            include = scope in ('shared',subject)
            if include:
                groups[key] = (label(*fields[1:]), [])
        elif include:
            tex, reading, unit, ja, zh, en, *aliases = fields
            words = escape(' '.join([tex,*aliases]))
            groups[key][1].append(f'<tr data-keys="{words}"><th scope="row" data-no-i18n><div class="eq" data-no-i18n>{escape(tex)}</div><small lang="ja">{escape(reading)}</small></th><td>{label(ja,zh,en)}</td><td data-no-i18n>{escape(unit)}</td></tr>')
    head = sheet.split('<h1>')[0].replace('公式一覧 | Chem', '記号一覧 | Chem')
    head = head.replace('</head>', '''<link rel="stylesheet" href="/physical/symbols.css">
<script defer src="/physical/symbols.js"></script>
</head>''')
    parts = [head, f'<h1>{title} <small lang="en">Symbols</small></h1>',
             f'<label class="lookup">{search}<input type="search" id="lookup" autocomplete="off"></label>',
             '<nav class="jump">' + ''.join(f'<a href="#{k}">{name}</a>' for k,(name,_) in groups.items()) + '</nav>',
             f'<p class="hint">{note}</p><p role="status" hidden>{empty}</p>']
    for key,(name,rows) in groups.items():
        parts.extend([f'<section class="symbols panel" id="{key}"><h2>{name}</h2>',
                      f'<table aria-label="{name}"><thead><tr>' + ''.join(f'<th scope="col">{h}</th>' for h in headings) + '</tr></thead><tbody>',
                      *rows, '</tbody></table></section>'])
    parts.append('<nav class="topic-navigation"><a data-quantum-sheet href="../formulas/">公式一覧</a>' + sheet.split('<nav class="topic-navigation">')[1])
    (directory/'symbols/index.html').write_text('\n'.join(parts))

build('quantum')
for i,lang in enumerate(('zh','en')):
    path = Path(f'dist/assets/locale-{lang}.json')
    table = json.loads(path.read_text())
    table.update({k:v[i] for k,v in translations.items() if k not in table})
    path.write_text(json.dumps(table,ensure_ascii=False,indent=1)+'\n')
