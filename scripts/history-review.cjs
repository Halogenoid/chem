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
  [/記号解説|記号の解説/, /符号/, /\bsymbols?\b/i],
  [/ショートカット/, /快捷|快速/, /\bshortcuts?\b/i],
  [/滴定曲線/, /滴定曲线/, /\btitration curves?\b/i],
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

module.exports = {reviewTranslations};
