'use strict';

// These are editorial cues, never substitutions. One change can have several
// natural translations, and several changes can share a verb.
const actions = [
  [/整理し/, /整理|梳理/, /\b(?:re)?organi[sz]ed\b/i],
  [/整備し/, /完善|制定|建立|健全/, /\b(established|documented|refined|improved|set up)\b/i],
  [/見直し/, /修订|调整|重排|重新|梳理|改写/, /\b(revised|restructured|reordered|reorganized|clarified|reviewed)\b/i],
  [/改善し/, /改进|改善|优化|提升/, /\b(improved|enhanced|easier to use)\b/i],
  [/調整し/, /调整|微调/, /\b(adjusted|fine-tuned|tweaked)\b/i],
  [/追加し|を加え/, /新增|添加|加入|增加|补充|加上|加了|增设/, /\b(added|introduced|included)\b/i],
  [/修正し/, /修正|修复|纠正|更正|改正/, /\b(fixed|corrected|resolved)\b/i],
  [/統一し/, /统一|一致/, /\b(standardi[sz]ed|aligned|matched|consistent|the same)\b/i]
];

// Compare key subjects separately. Matching verbs alone can hide an omitted
// feature, especially when two features were added in the same sentence.
const subjects = [
  [/更新履歴/, /历史版本/, /\bVersion History\b/],
  [/共通内容/, /通用知识/, /\bCore Concepts\b/],
  [/開発/, /开发/, /\bdevelopment\b/i],
  [/保守|メンテナンス/, /维护/, /\bmaintenance\b/i],
  [/量子化学/, /量子化学/, /\bquantum chemistry\b/i],
  [/分析化学/, /分析化学/, /\banalytical chemistry\b/i],
  [/公式と記号解説|公式・記号解説/, /公式/, /\b(?:formulas?|equations?)\b/i],
  [/表示を調整/, /显示|呈现|排版/, /\b(?:display|appearance|presentation|styling|formatting|layout|view)\b/i],
  [/記号解説|記号の解説/, /符号/, /\bsymbols?\b/i],
  [/ショートカット/, /快捷|快速/, /\bshortcuts?\b/i],
  [/滴定曲線/, /滴定曲线/, /\btitration curves?\b/i],
  [/記載方針/, /撰写|记载|记录规范/, /\b(?:writing|editorial) guidelines\b/i],
  [/チェック機能/, /检查|校验|核对/, /\b(checks?|checked|checking|validation)\b/i]
];

function reviewTranslations(ja, zh, en) {
  const notes = [ja, zh, en];
  const advice = [];
  for (const patterns of [...actions, ...subjects]) {
    const match = ja.match(patterns[0]);
    if (!match) continue;
    for (const [index, lang] of [[1, 'zh'], [2, 'en']]) {
      if (!patterns[index].test(notes[index])) advice.push(lang + ': verify the wording for ' + match[0]);
    }
  }
  for (const [lang, note, end, details] of [
    ['zh', zh, /。$/, /(?:按钮|导航|链接).*“[^”]+”(?:和|、|与)“[^”]+”|从.+移至.+(?:结构|顺序)/],
    ['en', en, /\.$/, /(?:button|navigation|link).*“[^”]+” and “[^”]+”|moved .+ (?:into|to) .+ (?:order|structure)/i]
  ]) {
    if (typeof note !== 'string') continue; // Missing translations fail in history.cjs.
    if (!end.test(note)) advice.push(lang + ': check final punctuation');
    if (details.test(note)) advice.push(lang + ': verify that labels or move details are necessary');
  }
  return advice;
}

// A symptom can be useful, especially for a significant correction. These
// cues cover routine interface symptoms and leave the decision to the editor.
function reviewBugWording(ja, zh, en) {
  const advice = [];
  for (const [lang, note, fix, symptom] of [
    ['ja', ja, /(?:問題|不具合)を修正/, /(?:枠|輪郭|フォーカス).{0,18}(?:表示|残|出)|(?:一瞬|一時的に).{0,18}(?:表示|選択|切り替)/u],
    ['zh', zh, /修复|修正|解决/, /(?:出现|显示|残留).{0,10}(?:边框|黄框|焦点框)|(?:短暂|一瞬间|闪现|闪一下)/u],
    ['en', en, /\b(?:fixed|corrected|resolved)\b/i, /\bunwanted outline\b|\b(?:outline|focus ring|border)\b.{0,35}\b(?:appeared|appears|remained|showed)\b|\b(?:brief flash|momentarily|briefly)\b/i]
  ]) {
    if (fix.test(note) && symptom.test(note)) {
      advice.push(lang + ': consider naming the affected operation and bug fix without the routine symptom; keep the symptom if needed for clarity');
    }
  }
  return advice;
}

// Use changed lines, rather than generated HTML file counts, to prompt a
// review of independent outcomes. These checks do not establish completeness.
function reviewChangeCoverage(ja, patch) {
  const files = new Map();
  let file;
  for (const line of patch.split('\n')) {
    if (line.startsWith('diff --git ')) file = undefined;
    else if (line.startsWith('+++ b/')) {
      file = line.slice(6);
      if (!files.has(file)) files.set(file, []);
    } else if (file && /^[+-][^+-]/.test(line)) files.get(file).push(line.slice(1));
  }
  const formulaChanges = ([file, lines]) =>
    file.endsWith('.html') && lines.some(line => /data-(?:formula|symbols)=|class="[^"]*\beq\b/.test(line));
  const advice = [];
  // A formula sheet may be edited at the same time as the lesson itself.
  // A note limited to the sheet then merits a scope check.
  for (const [directory, name] of [['dist/physical/quantum/', 'Quantum Chemistry'], ['dist/analytical/', 'Analytical Chemistry']]) {
    const body = [...files].some(item => item[0].startsWith(directory) &&
      !item[0].includes('/formulas/') && !item[0].includes('/symbols/') && formulaChanges(item));
    const sheet = [...files].some(item => item[0].startsWith(directory + 'formulas/') && formulaChanges(item));
    if (sheet && body && /公式(?:と記号)?一覧(?:に|の|を)/.test(ja)) {
      advice.push('ja: ' + name + ' lesson pages and the formula sheet both changed; verify the note covers both');
    }
  }
  // Existing reference controls can get a separate visual adjustment.
  // Styling needed solely to introduce a new feature need not be listed.
  const referenceStyle = [...files].some(([file, lines]) => file.endsWith('.css') &&
    lines.some(line => /(?:[^\w]nav\b|^nav\b|\.reference\b|a\[data-[\w-]*sheet\])/.test(line)) &&
    lines.some(line => /\b(?:color|border|background|padding|margin|gap)(?:-[\w-]+)?\s*:/.test(line)));
  if (referenceStyle && !/表示|配色|色|レイアウト|外観|デザイン|スタイル/.test(ja)) {
    advice.push('ja: reference/navigation styles changed; decide whether an independent display adjustment belongs in the note');
  }
  return advice;
}

module.exports = {reviewTranslations, reviewBugWording, reviewChangeCoverage};
