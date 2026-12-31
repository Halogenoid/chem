// Render the Japanese release log as plain HTML so even browser Find works without JavaScript.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {parseArgs} = require('node:util');
const {values: {check, review, examples}} = parseArgs({
  options: {check: {type: 'boolean'}, review: {type: 'string'}, examples: {type: 'string'}}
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
const {reviewTranslations, reviewBugWording, reviewChangeCoverage} = require('./history-review.cjs');
const translations = row => {
  const key = row.text.trim().replace(/\s+/g, ' ');
  return [key, zh[key], en[key]];
};

// Match changes by reader-facing action, not by the length of the note.
const topics = [
  /更新履歴|历史版本|version history/i, /開発|保守|メンテナンス|开发|维护|development|maintenance/i,
  /表記|ボタン名/, /掲載順|学習順|並び順|構成/,
  /レイアウト|余白|行間|改行/, /ナビゲーション|リンク|戻れ/, /検索/,
  /折りたた|折り畳|開閉|展開/, /目次|構成|分類/, /共通内容/, /操作性|操作方法/,
  /引用|名言/, /表現|措辞|言い回し/, /翻訳|英語表記/, /表示|配色|显示|display|appearance|styling/i,
  /公式|記号解説|記号一覧|略号|符号说明|\b(?:formulas?|symbol explanations?)\b/i, /整理|まとめ|梳理|\b(?:re)?organi[sz]ed\b|\bgrouped\b/i, /導出|途中式/, /例題|計算例/, /図を|図表|示意図/,
  /立体模型|反応模型/, /アイコン/, /不具合|問題を修正|誤り|誤植|修复|故障|\b(?:fixed|bug)\b/i
];
function showExamples(draft, before) {
  const groups = topics.filter(pattern => pattern.test(draft));
  const previous = entries.slice(0, before - 1).reverse();
  const terms = draft.toLowerCase().split(/\s+/u).filter(term => term.length > 1);
  const covered = new Set();
  const seen = new Set();
  // Prefer an example for each kind of change before showing similar repeats.
  while (seen.size < Math.max(3, groups.length)) {
    let row, best = 0;
    for (const candidate of previous) {
      if (seen.has(candidate.text)) continue;
      const values = translations(candidate).join(' ').toLowerCase();
      let score = terms.filter(term => values.includes(term)).length * 2;
      for (const group of groups) {
        if (group.test(candidate.text)) score += covered.has(group) ? 1 : 5;
      }
      if (score && candidate.text === draft) score += 5;
      if (score > best) { best = score; row = candidate; }
    }
    if (!row) break;
    for (const group of groups) if (group.test(row.text)) covered.add(group);
    seen.add(row.text);
    console.log(`  参考 V${row.version}  ${translations(row).join(' | ')}`);
  }
  if (!seen.size) console.log('  No matching note. Check the nearest comparable change in CHANGELOG.md.');
}

// Before writing, surface files behind the draft, including untracked pages.
// Never require a Git checkout to render or validate a packaged site.
if (!check && review === undefined) {
  const {spawnSync} = require('node:child_process');
  const git = args => spawnSync('git', args, {cwd: root, encoding: 'utf8'}).stdout || '';
  const scope = ['dist', 'scripts', 'AGENTS.md', 'DEVELOPMENT.md', 'PALETTE.md'];
  // Translation edits update the script fingerprint on every page.
  const token = '^<script defer src="/assets/language.js[?]v=[a-f0-9]+"></script>$';
  const lastRelease = git(['log', '-1', '--format=%H', '--', 'CHANGELOG.md']).trim() || 'HEAD';
  const tracked = git(['diff', '--numstat', '-I', token, lastRelease, '--', ...scope])
    .split('\n').map(line => line.split('\t').at(-1));
  const untracked = git(['ls-files', '--others', '--exclude-standard', '--', ...scope]);
  const areas = new Set([...tracked, ...untracked.split('\n')].filter(Boolean)
    .filter(file => !/^dist\/(history\/|assets\/(locale-.*\.json|language\.js)$)/.test(file))
    .map(file => file.replace(/^dist\//, '').replace(/\/index\.html$/, '/')));
  if (areas.size) console.log('Check changes since the last history commit:', [...areas].join(', '));
  if (examples === undefined) {
    const patch = git(['diff', '--no-color', '--no-ext-diff', '--no-renames', '--unified=0', lastRelease, '--', 'dist']);
    for (const cue of reviewChangeCoverage(entries.at(-1).text, patch)) console.warn('Coverage review: ' + cue);
  }
  if (examples === undefined && (areas.has('AGENTS.md') || areas.has('DEVELOPMENT.md')) &&
      !/方針|基準|規約|ガイドライン|保守|メンテナンス/.test(entries.at(-1).text)) {
    console.warn('Check whether the development or maintenance guidelines changed enough to mention.');
  }
}
if (examples !== undefined) {
  assert(examples.trim() && review === undefined && !check, 'Use --examples "keywords or draft" alone');
  showExamples(examples.trim(), latest + 1);
  return;
}

const problems = [];
// The home link, page heading and browser title use the same name.
for (const key of ['更新履歴', 'Version History', 'Version History | Chem']) {
  if (zh[key] !== (key.endsWith(' | Chem') ? '历史版本 | Chem' : '历史版本')) {
    problems.push('Use 历史版本 for ' + key);
  }
}
const from = review === undefined ? latest : Number(review);
assert(Number.isInteger(from) && from >= 1 && from <= latest, 'Use --review <first version>');
for (const { version, date, text } of entries) {
  const key = text.trim().replace(/\s+/g, ' ');
  if (key.includes('更新履歴') && !String(zh[key]).includes('历史版本')) {
    problems.push(`V${version}: use 历史版本 for 更新履歴`);
  }
  if (!key) problems.push(`V${version}: empty Japanese note`);
  for (const [lang, table] of [['zh', zh], ['en', en]]) {
    const value = table[key];
    if (!Object.hasOwn(table, key) || typeof value !== 'string' || !value.trim() || value.trim() === key) {
      problems.push(`V${version}: missing or untranslated ${lang} note for "${key}"`);
    }
  }
  // Check translations across the full log in CI, including edits to older versions.
  // Limit examples and style reminders to the requested range.
  const advice = reviewTranslations(key, zh[key], en[key]);
  if (version < from) {
    if (check && advice.length) console.warn(`V${version} editorial review: ${advice.join(' / ')}`);
    continue;
  }
  if (review !== undefined) {
    console.log(`V${version} ${date} (${[...key].length}字)\n  ja  ${key}\n  zh  ${zh[key]}\n  en  ${en[key]}`);
  } else {
    console.log(`V${version}  ${key}`);
  }
  showExamples(key, version);
  advice.push(...reviewBugWording(key, zh[key], en[key]));
  // Flag details for comparison, without deleting independent outcomes.
  if (/リンクを.{1,16}のアイコンに統一/u.test(key)) {
    advice.push('name the affected icon directly if its appearance adds no useful distinction');
  }
  if (/「[^」]+」(?:・|と|、)?「[^」]+」に統一/u.test(key) && /ボタン|ナビゲーション|リンク|表記/u.test(key)) {
    advice.push('consider summarizing the label change without quoting individual controls');
  }
  if (/を「[^」]+」(?:に|へ)(?:移し|移動|移設)/u.test(key) && /構成|順|整理/u.test(key)) {
    advice.push('consider naming the section and its new organization unless readers need the destination');
  }
  if (/学習順/u.test(key)) advice.push('use 掲載順 when only the order on the site changed');
  // Lists of formatting details can often share one outcome. Length and lists
  // of scientific terms alone say nothing about the usefulness of a note.
  const formatting = /表示|レイアウト|余白|行間|文字サイズ|配色|フォント|書式/u;
  if (formatting.test(key) && /(?:本文|一覧|計算欄|表|見出し|リンク|ボタン|余白|行間|フォント)[・、].*?[・、]/u.test(key)) {
    advice.push('consider grouping related formatting edits by their visible effect');
  }
  if (/・[^。]+・[^。]+(?:に分け|にまとめ|に分類)/u.test(key)) {
    advice.push('consider describing the new organization instead of listing every subtopic');
  }
  if (!key.endsWith('。')) advice.push('end the note with 。');
  if (entries[version - 2]?.text === text) advice.push('consider naming the section to distinguish consecutive notes');
  if (advice.length) console.warn(`V${version} editorial review: ${advice.join(' / ')}`);
}
console.log('Compare all three languages with this release: check site changes, maintenance tools and guidelines. Keep distinct outcomes together in their original version.');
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
      <h1>Version History</h1>
      <a href="#v${latest}">最新版を見る</a>
    </div>
    <dl>
${rows}
    </dl>
    <nav class="end" aria-label="ページ下部">
      <a class="home-link" href="/" aria-label="化学ツール一覧" title="化学ツール一覧"><svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 10 2l8 7M4 8v9h4v-5h4v5h4V8"/></svg></a>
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
