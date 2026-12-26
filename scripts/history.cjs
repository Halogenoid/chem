// Render the Japanese release log as plain HTML so even browser Find works without JavaScript.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const changeLog = read('CHANGELOG.md');
const entries = [];
let latest = 0;
let previousDate = '';
for (const line of changeLog.trim().split(/\r?\n/)) {
  if (!line || line === '# 更新履歴') continue;
  const match = line.match(/^- ([1-9]\d*) (\d{4}-\d{2}-\d{2}) (.+)$/);
  assert(match, 'Invalid release entry ' + line);
  const version = Number(match[1]);
  assert.equal(version, ++latest, 'Missing or duplicate version');
  const date = match[2];
  const parsed = new Date(date + 'T00:00:00Z');
  assert(!Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date, 'Invalid date for Version ' + version);
  assert(date >= previousDate, 'Release dates must not go backwards at Version ' + version);
  previousDate = date;
  const text = match[3].replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  entries.push({ version, date, text });
}
assert(latest >= 112);
const rows = entries.map(({ version, date, text }) => `        <div id="v${version}">
          <dt><span lang="en">Version ${version}</span> <time class="release-date" datetime="${date}" data-no-i18n>${date}</time>${version === latest ? ' <small>最新</small>' : ''}</dt>
          <dd>${text}</dd>
        </div>`).join('\n');
const {render} = require('./assets.cjs');
const page = render('history/index.html', `<!doctype html>
<html lang="ja">
<head>
<!-- chem:app --><!-- /chem:app -->
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f3f7f4">
  <title>Version History | Chem</title>
  <link rel="stylesheet" href="/history/style.css">
<!-- chem:language --><!-- /chem:language -->
</head>
<body>
  <main id="top">
    <nav aria-label="上位ページ"><a href="/">化学ツール一覧</a></nav>
    <div class="heading">
      <h1 lang="en">Version History</h1>
      <a href="#v${latest}">最新版を見る</a>
    </div>
    <dl>
${rows}
    </dl>
    <nav class="end" aria-label="ページ下部">
      <a href="/">化学ツール一覧</a>
      <a href="#top">ページの先頭へ</a>
    </nav>
  </main>
</body>
</html>
`);
const home = read('dist/index.html');
const label = /(<span class="credit-version">)Version (\d+)(<\/span>)/;
assert(label.test(home), 'Homepage version label missing');
assert(home.includes('href="/history/"'), 'Homepage history link missing');
const updated = home.replace(label, (_, start, n, end) => start + 'Version ' + latest + end);
const check = process.argv.includes('--check');
for (const [file, body] of [['dist/index.html', updated], ['dist/history/index.html', page]]) {
  if (check) assert(read(file) === body, file + ' is out of date. Run node scripts/history.cjs');
  else fs.writeFileSync(path.join(root, file), body);
}
console.log('Verified ' + entries.length + ' entries through Version ' + latest);
