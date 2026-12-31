'use strict';
const assert = require('node:assert/strict');
const {reviewTranslations, reviewBugWording, reviewChangeCoverage} = require('./history-review.cjs');

// A reasonable alternative must pass, but a missing action should be flagged
// for the affected language even when the other translation is correct.
for (const [ja, zh, en] of [
  ['目次を整理しました。', '整理了目录。', 'Reorganized the contents.'],
  ['保守方針を整備しました。', '完善了维护规范。', 'Refined the maintenance guidelines.'],
  ['掲載順を見直しました。', '重新编排了章节。', 'Reordered the chapters.'],
  ['操作性を改善しました。', '改善了操作体验。', 'Made the controls easier to use.'],
  ['図を調整しました。', '微调了示意图。', 'Adjusted the diagram.'],
  ['検索を追加しました。', '新增搜索功能。', 'Added search.'],
  ['誤植を修正しました。', '修正了错别字。', 'Corrected a typo.'],
  ['表記を統一しました。', '统一了写法。', 'Standardized the notation.']
]) {
  assert.deepEqual(reviewTranslations(ja, zh, en), []);
  const zhOnly = reviewTranslations(ja, '更新了内容。', en);
  const enOnly = reviewTranslations(ja, zh, 'Updated content.');
  assert(zhOnly.length && zhOnly.every(s => s.startsWith('zh:')), ja);
  assert(enOnly.length && enOnly.every(s => s.startsWith('en:')), ja);
}
const combined = '更新履歴を整理し、開発・保守方針を整備しました。';
assert.deepEqual(reviewTranslations(combined, '整理了历史版本，完善了开发与维护规范。',
  'Reorganized Version History and refined the development and maintenance guidelines.'), []);
const warnings = reviewTranslations(combined, '整理了历史版本。', 'Refined the development and maintenance guidelines.');
assert(warnings.some(s => s.startsWith('zh:') && s.includes('保守')));
assert(warnings.some(s => s.startsWith('en:') && s.includes('更新履歴')));
const missingFeature = reviewTranslations('ショートカットと滴定曲線の比較機能を追加しました。',
  '新增快捷入口。', 'Added a tool for comparing titration curves.');
assert(missingFeature.some(s => s.startsWith('zh:') && s.includes('滴定曲線')));
assert(missingFeature.some(s => s.startsWith('en:') && s.includes('ショートカット')));
// Exercise V245, V246 and V248 before and after the approved wording changes.
const symptoms = [
  ['ページの先頭に戻るとホームアイコンに枠が表示される問題を修正しました。',
    '修复了返回页面顶部时主页图标出现边框的问题。',
    'Fixed an issue where an outline appeared around the home icon after returning to the top of the page.'],
  ['ページ内目次の操作時に不要な枠が表示される問題を修正し、言語の切り替えや目次・記号表の開閉を滑らかにしました。',
    '修复了使用页内目录时出现多余边框的问题，让语言切换和目录、符号表的开合更流畅。',
    'Fixed an unwanted outline in the page contents menu and smoothed language changes and the opening and closing of the menu and symbol tables.'],
  ['初回の言語切り替えを改善し、ページ移動時に日本語が一瞬選択される問題を修正しました。',
    '改进了首次语言切换，修复了页面跳转时短暂选中日语的问题。',
    'Improved the first language switch and fixed a brief flash of Japanese as the selected language during navigation.']
];
for (const notes of symptoms) {
  const advice = reviewBugWording(...notes);
  for (const lang of ['ja', 'zh', 'en']) assert(advice.some(a => a.startsWith(lang + ':')), notes[0]);
}
for (const notes of [
  ['ページの先頭へ戻る際の不具合を修正しました。', '修复了返回页面顶部时的问题。', 'Fixed an issue with returning to the top of the page.'],
  ['ページ内目次の不具合を修正し、言語切り替えや目次・記号表の操作性を改善しました。', '修复了页内目录的问题，改善了语言切换及目录、符号表的操作体验。', 'Fixed an issue with the page contents menu and improved interactions with the language switcher, menu and symbol tables.'],
  ['言語切り替えを改善し、ページ移動時の不具合を修正しました。', '改进了语言切换，修复了页面跳转时的问题。', 'Improved language switching and fixed an issue during page navigation.'],
  ['表示を調整しました。', '调整了显示效果。', 'Adjusted the display.']
]) {
  assert.deepEqual(reviewBugWording(...notes), []);
  assert.deepEqual(reviewTranslations(...notes), []);
}
// A cosmetic adjustment alone does not preserve a bug fix in translation.
const visualOnly = reviewTranslations('ページ内目次の不具合を修正しました。', '调整了显示效果。', 'Adjusted the display.');
assert(visualOnly.some(a => a.startsWith('zh:')));
assert(visualOnly.some(a => a.startsWith('en:')));
// V251: a formula sheet and lesson equations changed, alongside an existing
// reference link's appearance. A cache-only page change is not lesson work.
const referencePatch = [
  'diff --git a/dist/physical/quantum/formulas/index.html b/dist/physical/quantum/formulas/index.html',
  '+++ b/dist/physical/quantum/formulas/index.html',
  '+<div class="eq">E=hν</div>',
  'diff --git a/dist/physical/quantum/fundamentals/index.html b/dist/physical/quantum/fundamentals/index.html',
  '+++ b/dist/physical/quantum/fundamentals/index.html',
  '+<div class="result" data-formula="energy" data-symbols="h nu">',
  'diff --git a/dist/assets/layout.css b/dist/assets/layout.css',
  '+++ b/dist/assets/layout.css',
  '+body main nav a[data-quantum-sheet]:any-link {',
  '+  color:#633984;',
  '+}'
].join('\n');
const original251 = '量子化学の公式一覧に基本公式をまとめ、式の変形と記号の説明を補いました。';
const revised251 = '量子化学の公式と記号解説を整理し、表示を調整しました。';
assert.equal(reviewChangeCoverage(original251, referencePatch).length, 2);
assert.deepEqual(reviewChangeCoverage(revised251, referencePatch), []);
const sheetOnly = [
  'diff --git a/dist/physical/quantum/formulas/index.html b/dist/physical/quantum/formulas/index.html',
  '+++ b/dist/physical/quantum/formulas/index.html',
  '+<div class="eq">E=hν</div>',
  'diff --git a/dist/physical/quantum/fundamentals/index.html b/dist/physical/quantum/fundamentals/index.html',
  '+++ b/dist/physical/quantum/fundamentals/index.html',
  '+<script defer src="/assets/language.js?v=0123456789ab"></script>'
].join('\n');
assert.deepEqual(reviewChangeCoverage('量子化学の公式一覧に式ごとの記号解説を追加しました。', sheetOnly), []);
assert.deepEqual(reviewTranslations(revised251, '整理了量子化学的公式与符号说明，并调整了显示效果。',
  'Reorganized quantum chemistry formulas and symbol explanations, and adjusted the display.'), []);
const omitted251 = reviewTranslations(revised251, '整理了量子化学的符号说明，并调整了显示效果。',
  'Reorganized quantum chemistry formulas and symbol explanations.');
assert(omitted251.some(s => s.startsWith('zh:') && s.includes('公式')));
assert(omitted251.some(s => s.startsWith('en:') && s.includes('表示を調整')));
console.log('Checked release wording in Japanese, Chinese and English.');
