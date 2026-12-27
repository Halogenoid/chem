// Render the Japanese release log as plain HTML so even browser Find works without JavaScript.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {parseArgs} = require('node:util');
const {values: {check, review}} = parseArgs({
  options: {check: {type: 'boolean'}, review: {type: 'string'}}
});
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
  entries.push({ version, date, text: match[3] });
}
assert(latest >= 221, 'Release history is incomplete');

// Matching locale key sets alone cannot detect a note omitted in both languages.
// Match the browser's lookup in dist/assets/language.js before HTML escaping.
const zh = JSON.parse(read('dist/assets/locale-zh.json'));
const en = JSON.parse(read('dist/assets/locale-en.json'));
const problems = [];
const from = review === undefined ? latest : Number(review);
assert(Number.isInteger(from) && from >= 1 && from <= latest, 'Use --review <first version>');
for (const { version, date, text } of entries) {
  const key = text.trim().replace(/\s+/g, ' ');
  if (!key) problems.push(`V${version}: empty Japanese note`);
  for (const [lang, table] of [['zh', zh], ['en', en]]) {
    const value = table[key];
    if (!Object.hasOwn(table, key) || typeof value !== 'string' || !value.trim() || value.trim() === key) {
      problems.push(`V${version}: missing or untranslated ${lang} note for "${key}"`);
    }
  }
  // Give writing advice on the latest note, or on a requested range of past notes.
  if (version < from) continue;
  if (review !== undefined) {
    console.log(`V${version} ${date} (${[...key].length}字)\n  ja  ${key}\n  zh  ${zh[key]}\n  en  ${en[key]}`);
  }
  const advice = [];
  // Lists of formatting details can often share one outcome. Length and lists
  // of scientific terms alone say nothing about the usefulness of a note.
  const formatting = /表示|レイアウト|余白|行間|文字サイズ|配色|フォント|書式/u;
  if (formatting.test(key) && /[・、][^。]+[・、]/u.test(key)) {
    advice.push('consider grouping related formatting edits by their visible effect');
  }
  if (!key.endsWith('。')) advice.push('end the note with 。');
  if (entries[version - 2]?.text === text) advice.push('consider naming the section to distinguish consecutive notes');
  if (advice.length) console.warn(`V${version} editorial review: ${advice.join(' / ')}`);
}
assert(!problems.length, problems.join('\n'));
// Review is read-only and works on the sources before the page is regenerated.
if (review !== undefined && !check) return;

const escapeHTML = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const rows = entries.map(({ version, date, text }) => `        <div id="v${version}">
          <dt><span lang="en">Version ${version}</span> <time class="release-date" datetime="${date}" data-no-i18n>${date}</time>${version === latest ? ' <small>最新</small>' : ''}</dt>
          <dd>${escapeHTML(text)}</dd>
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
for (const [file, body] of [['dist/index.html', updated], ['dist/history/index.html', page]]) {
  if (check) assert(read(file) === body, file + ' is out of date. Run node scripts/history.cjs');
  else fs.writeFileSync(path.join(root, file), body);
}
console.log('Verified ' + entries.length + ' entries through Version ' + latest);
