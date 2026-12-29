'use strict';
const assert = require('node:assert/strict');
const {reviewTranslations} = require('./history-review.cjs');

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
console.log('Checked release wording in Japanese, Chinese and English.');
