## Self-contained explanations

- Readers should be able to understand any page without access to a particular class, handout, PDF or textbook. Apply this to lessons, captions, interactive models, examples, calculator hints and release notes in Japanese, Chinese and English.
- State what a figure shows, what a symbol means or why a calculation changes. Replace class numbers, textbook page references in prose and accounts of how the material was adapted with the relevant chemical observation. Keep conditions, assumptions, uncertainty, units and any limits on interpreting a result.
- In the history, describe the change on Chem itself, for example 「平衡定数と pH の式を整理しました。」. Keep source comparisons and preparation details in maintenance notes when needed.
- Preserve citations, attribution, quotation credits and useful links in the appropriate reference or credit area. Keep them separate from the explanation. The reference should be optional for understanding the page.

## Release history

Keep one chronological list in `CHANGELOG.md`. Each public release gets one Japanese line in the form `- <version> YYYY-MM-DD <note>`. Use the next number after the last entry and the actual release date in Japan (Asia/Tokyo). Use the same zero-padded date immediately after the version in all languages. Omit times, update counts and stage headings. Keep the original version and date for historical corrections. Wording fixes alone do not require a new release. Record substantive changes to maintenance tools and guidelines as release outcomes, including maintenance-only releases. Keep the homepage at the latest release. Never move work between releases to avoid repetition. For example, V243 documented design guidelines and V244 refined them. Include unrecorded changes since the last release when preparing the next one.

### Writing a note

Use V238–V240 as examples for routine edits. Draft the affected area and outcome first. Omit button text, icon appearance and item-by-item moves unless needed to find or use a feature. Use 掲載順 for page order. Compare against the diff again after shortening, as in V233. Resolve editorial prompts in all three languages before publishing.

Before drafting, inspect the actual changes for this release, including work from earlier in the session. For a historical correction, compare the original note with the release diff when available. List each independent change to the site, maintenance tools and guidelines privately. Run `node scripts/history.cjs --examples "レイアウト ナビゲーション 略号検索"` with keywords in Japanese, Chinese or English for the work at hand. Use comparable entries for phrasing and level of detail. The generator also shows earlier examples automatically. If the suggestions miss the topic, search the log directly.

After shortening, match every outcome back to the draft. For example, V233 covers site layout and navigation, reference links and organic abbreviation search. “Search and navigation” alone loses information. In V236 the three model names are details of one reorganization, while collapsible supplements are a separate change. Keep both outcomes. Verify the same coverage in all three languages. Automated suggestions cannot establish completeness.

Write for a student scanning the list. Start with the main change they can find or use. Check comparable entries and the preceding note for terminology and context. Prefer one natural Japanese sentence ending in 「。」. Keep implementation details, step-by-step work and exhaustive lists in the commit message.

Judge each detail by what the reader learns. Would removing it hide a new feature, obscure a correction or make this release indistinguishable from the previous one? If so, keep it. When several edits have the same effect, describe that effect once. Complex releases can take as much space as needed. There is no character target or limit.

Choose the level of detail by its relevance to learning and using Chem. Use these distinctions when reviewing the draft.

- For chemistry content, describe the shared topic and the learning outcome first. Use the name of the topic to group related formulas, examples and subtopics, even when the details are chemistry-related. V258 groups the various arithmetic operations, functions and pH examples under uncertainty propagation. V259 groups the kinds of deviations and confidence limits under statistics while keeping concentration and the expanded calculation feature as separate outcomes. Include a particular item when it is needed to identify a distinct new topic, significant correction or meaningful change to a learning tool. Compare the draft with these examples instead of treating every modified subheading as a separate release outcome.
- For learning tools such as molecular and crystal models, calculators, experiment graphs and chemistry-specific search or reference features, identify the affected tool and meaningful changes to its behavior, even when the implementation is purely technical. V74 and V75 retain the rotation correction and the new view reset because they affect working with chemical structures.
- For general site navigation, language switching, animation, appearance and maintenance, summarize the affected feature and visible outcome. Include a specific symptom only when it matters to the reader. Preserve independent new features and important fixes. Leave implementation details in the commit description.
- For wording adjustments to Version History, use 「更新履歴の表現を調整しました」 / “调整了历史版本的表述” / “Adjusted the wording in Version History” (V253–V254). Omit the individual words and phrases being standardized, including bug terminology. Record substantive changes to writing guidelines and checks separately in the same note when applicable.

| Change | What to keep | Example |
| --- | --- | --- |
| Minor | A standard phrase is enough for an incidental adjustment. | 図を調整しました。 |
| Routine | Name the affected topic and the result. | 分析化学の数式表示を改善しました。 |
| Complex | Retain distinct changes, even across sections. | 分析化学に「公式と記号一覧」を追加し、計算機能を修正しました。また、量子化学の解説を改訂しました。 |

- For a new section, use its name. For a rename, include the new title. For a move, removal or feature change, state the effect readers will notice. For quotations, use wording such as 「物理化学の引用を変更・追加しました。」.
- For formula and symbol work, compare the formula sheet, lesson pages and symbol data together before drafting. Follow V220, V227 and V251 when regrouping and supplementing existing formulas or notation: 「公式と記号解説を整理し」 / “整理了公式与符号说明” / “Reorganized formulas and symbol explanations”. Use 「追加」 for a genuinely new resource or feature, as in V250. When content work also includes a small visual adjustment (such as matching the appearance of existing reference links), retain that outcome as 「表示を調整しました。」 / “调整了显示效果” / “Adjusted the display”. State the specific link or color only when the detail matters. Do not hide a new feature, a substantive correction or a change of page scope in a generic phrase. Check the previous comparable wording against the full diff before and after editing.
- Group related edits. For example, changes to equations in lessons, reference lists and calculators can share the single sentence in the routine example. Omit styling incidental to a content change; preserve an independent visual adjustment. Keep the distinguishing notation, model, corrected result or broken action when its omission could mislead. Preserve scientific accuracy even when the note runs longer.
- For wording-only edits, follow V187, V197 and V202 and use 「表現を調整しました。」 even when several pages, captions or models are involved. List the affected areas only if the underlying content changed. Use 「表示を調整しました。」 for visual changes.
- Reserve general phrases for small changes. Use 「レイアウトを調整しました。」 for spacing or line breaks, 「レイアウトと図を調整しました。」 for both, 「表示を調整しました。」 for visual styling, 「表現を調整しました。」 for wording and 「翻訳を修正しました。」 for translation fixes. Use 「英語表記を追加しました。」 when English labels first appear.
- If two consecutive notes sound identical, add the topic when it helps readers tell them apart. Never pad, truncate or split a release to make entries look uniform.
- Refer to the hidden interface only as 隠し画面 and never publish access details.

### Classifying fixes

- Verify the old behavior and the change in the release diff, including tests. For older releases with incomplete evidence, keep the documented scope. A generic 「修正」 alone does not establish a software bug.
- For confirmed failures of an interaction, display or calculator, name the affected feature. Use 「不具合を修正しました」, “修复了…的问题” and “Fixed a bug” or “Fixed … bugs” as appropriate. Use natural word order in combined notes (V245, V246, V248). Keep a symptom when it identifies what was wrong, such as reversed arrows (V87). Leave routine focus outlines and language flashes in the commit description.
- For incorrect scientific content, notation or translations, describe the correction (V43). For a calculation, distinguish the written formula from the calculator's behavior (V216). Use 「表示を調整」 for intentional styling and 「操作性を改善」 for usability. Keep independent changes such as new checks (V211) and display adjustments (V235) in all three languages.
- Before publishing, compare each action and affected feature across languages. Review warnings against the diff. Never replace every occurrence of “issue” or “corrected” automatically. Check all uses of a shared key before changing its translation.

### Release wording in Japanese, Chinese and English

Choose the action by comparing the old and new behavior. Use the same meaning in all three languages. These are examples, not required literal translations.

| Change | 日本語 | 简体中文 | English |
| --- | --- | --- | --- |
| Organize existing content, menus or records | 整理しました | 整理了、梳理了 | Organized, reorganized |
| Establish or refine standards and maintenance procedures | 整備しました | 制定了、完善了 | Established, documented, refined |
| Reconsider the structure, order or reasoning | 見直しました | 重新编排了、修订了、调整了…的顺序 | Revised, restructured, reordered |
| Improve an existing capability or its usability | 改善しました | 改进了、改善了 | Improved, made … easier to use |
| Make a small layout, diagram or wording change | 調整しました | 调整了、微调了 | Adjusted, fine-tuned |
| Introduce new content or a feature | 追加しました | 新增、添加了 | Added, introduced |
| Fix a software bug | 不具合を修正しました | 修复了…的问题 | Fixed a bug, fixed … bugs |
| Correct content | 誤りを修正しました | 修正了错误 | Corrected |
| Make existing variants consistent | 統一しました | 统一了 | Standardized, aligned |

- Japanese: use concise polite past tense. Combine shared actions. Use 「整備」 when establishing or refining a system, not for every edit to an existing rule.
- 中文：用简体中文，按语境选动词。新增功能、改进现有功能、修复故障要分清。章节顺序可以“调整”，推导可以“修订”。合并相同动作，避免连续堆叠“了”。
- English: lead with a past-tense verb when natural. Use “Fixed” for a defect and “Corrected” for an error in content. Avoid generic “Updated” if it hides what changed. Split long clauses where needed.
- Use the site's section names (更新履歴 / 历史版本 / Version History, 共通内容 / 通用知识 / Core Concepts). Keep the same scope and facts in each language. Read each translation independently, then check every action and its object side by side. Keep valid earlier wording unless it misstates a change or conflicts with a site term.

### Translation and checks

1. Use the full Japanese sentence as the key in `dist/assets/locale-zh.json` and `dist/assets/locale-en.json`. Match the meaning, section names and level of detail in natural Chinese and English. When rewording an entry, check other uses before removing the old key. Identical Japanese notes share one translation.
2. Run `node scripts/history.cjs --review 206` with the first version being edited in place of 206. This read-only view shows all three languages from that version onward. Compare the text and confirm version numbers and dates against the original. Character counts are informational only. Check prompts for action or topic mismatches, excess detail, punctuation and repetition. They are advisory. Compare with the change itself before editing. Missing, blank or verbatim Japanese translations fail validation for any version.
3. Run `node scripts/history.cjs` to regenerate the history and homepage version, then `node scripts/assets.cjs --write` to refresh language and page asset references. Keep the generated HTML in sync with the sources.
4. Run `node scripts/history.cjs --check` and `python3 scripts/check-site.py`. Generation shows comparable examples for the latest note and prompts a coverage review when the patch suggests independent formula or visual changes. Resolve each cue by checking the actual diff rather than inserting stock wording. The site check reviews translation cues across all versions and enforces 历史版本 in Chinese for the section name. Verify the homepage version, latest link, dates and rendered entries in Japanese, Chinese and English before deployment.

## Shared assets and release checks

- Use the same house SVG for every home link, including footers and related navigation. Outside the breadcrumb, use the history footer’s `a.home-link` markup with localized title and accessible name.

- Edit manifest and icon tags in `scripts/app-head.html` and language tags in `scripts/language-head.html`. Keep the matching `chem:app` and `chem:language` comment pairs in each HTML page. Redirects use only the app block. Preserve the order of page-specific styles and scripts.
- After editing assets or running generators, run `node scripts/assets.cjs --write`. This expands the blocks into static HTML and versions local CSS and JS by file content. Keep additional nested asset imports in sync with the dependency list in that script. The history and symbols generators use the same renderer.
- Run `python3 scripts/check-site.py --base HEAD` for local work before committing. Compare a push with its actual previous tip, including all commits. Basic checks always cover navigation, assets, translations and history. Keep subject checks for content edits. Exercise interaction changes in Chromium, WebKit and Firefox. Shared runtime and unknown dependencies require the full suite. See DEVELOPMENT.md for offline and manual modes.
- Keep test dependencies out of dist. For reproducible defects, add a focused regression where feasible. Check an interrupted action before, during and after reversal, including stale callbacks and focus. Report untested browsers explicitly. Engine results do not certify branded browsers or hardware.

## Shared page layout

- Use `dist/assets/layout.css` and `layout.js` for page spacing, the home icon and breadcrumb, headings, chapter links and the return-to-top button. Keep the homepage grid and the wider crystal viewer independent. Use `directory-page` on directory main elements. Put English subtitles in a separate `small[lang=en]` inside the heading or card title. Hide duplicates in English.
- Place compact reference links in `header.reference-heading` alongside the title. Let the links wrap on narrow screens. Keep searchable topics in their ordinary directory too. Use `pending` labels for unfinished topics, chevrons for links and disclosure arrows for expandable rows.
- In English, label adjacent chapters and steps `Prev` and `Next` without periods. Keep `Back` for returning or dismissing a dialog.
- Use `nav.study-nav` with `rel=prev`, `contents-link` and `rel=next` for chapters in reading order. Omit links without a relevant destination. Check all three languages on phone, tablet and desktop, including narrow English labels and model controls.
- Edit the abbreviation table in `scripts/symbols-template.html`. After layout or text changes run `python3 scripts/build-symbols.py --reuse-structures` to refresh the table and search index together. Regenerate with RDKit and no flag for molecule changes. Check exact matches and ordinary reaction searches.

## Chemistry illustration palette

Green, purple, golden yellow and red are recurring illustration colors. Reuse the closest existing diagram's palette for the same role. A diagram need only use the colors it needs.

- Green: #286b5e for the main structure, axes and curves. Use #88b3a5 for receding edges. Organic directory sketches use #347266 for the skeleton.
- Purple: #744497 for reaction-center or arrow accents in reaction models. Inline directory illustrations use var(--directory-purple) for light purple, including the crossed-out selectivity path. Maintain the shared --directory-* variables in dist/organic/directory.css. Run python3 scripts/check-site.py to check these cards.
- Golden yellow: #dc8b30 for a contrasting center such as the central atom in the octahedral homepage icon.
- Red: #c33838 for the homepage oxygen and energy levels. Organic sketches use #c63536 for oxygen or key bonds.
- In organic reaction diagrams, use solid red (#c63536) for forming bonds and dashed green (#18824c) for breaking bonds. Keep the line-style distinction visible without color. Preserve established subject-specific legends, atom colors and orbital colors.
- Homepage thumbnail background: #edf5ee. Reuse shared classes for inline drawings (see dist/organic/guide-search.css). Standalone SVG files loaded via img carry their own colors. Keep the same palette when editing these assets.

### Color reference for future illustrations

Consult PALETTE.md for current colors and source paths. Use #AD8BD5 as the light purple for directory illustrations and #744497 as the deep purple for reaction-model accents. Retain dedicated orbital, ion and crystal palettes. Match colors by purpose, preserving lighter and darker tones. The inventory includes UI colors and transparent overlays as references. When adding or changing colors, update representative roles in scripts/palette.py and run `python3 scripts/palette.py` from the project root. For a searchable offline swatch sheet, run `python3 scripts/palette.py /tmp/chem-colors.html`.

## Deciding what to add

- Match feature complexity to the current size of the site and the task readers actually face. Before adding a feature, identify what readers will understand more clearly or which steps they can skip. Weigh that benefit against extra controls, reading effort and maintenance.
- Match the amount of guidance to the difficulty of the concept. If the diagram already makes a step clear, keep it uncluttered. Add a label, arrow or animation only when it resolves a specific ambiguity. Check that the key chemical change is still easy to see on a phone.
- Record why a proposal was deferred and what would make it worth revisiting. Distinguish an open design question from a feature with little benefit at the current scale. Reassess when the content or reader needs change. See the examples in [DEVELOPMENT.md](DEVELOPMENT.md).

## Lesson design and interactions

- Start with the question a reader has at this step. Keep essential reasoning, assumptions and units in reading order. Put optional references beside the relevant formula. Keep lessons readable without JavaScript.
- Use one source for each definition and calculation. Scope a symbol by its meaning in that formula. Review the derivation, notation, unit convention, significant figures, graph, calculator and all three translations together.
- For comparisons, share experimental conditions, axes and one control per independent variable. Update marks, numbers and explanation together. Use text, shape or stroke patterns in addition to color. Prefer SVG with the existing line weights, margins and role-based colors. Preserve the homepage card layout.
- Reuse the site's HTML, CSS, JavaScript, KaTeX and calculation modules. Consider benefit, loading cost, maintenance, licensing and fallback reading before adding dependencies. See [DEVELOPMENT.md](DEVELOPMENT.md) for the six design references and examples.
- Use consistent labels and placement. Check focus, Escape, touch, deep links, back/forward, reduced motion and rapid input. Keep transitions optional and interruptible. Check narrow screens, enlarged text, orientation changes and all three languages, including dynamic controls and their accessible names.
- Before publishing changes to animations or dynamic layout, exercise the feature in both Chromium and WebKit. Check entry and exit, rapid reversals, a new action during a transition, keyboard focus, scroll position and reduced motion. Prefer short transitions driven by rendered state and ensure a direct fallback when an API is unavailable. Distinguish browser-engine simulation from actual-device checks.
- For in-place symbol tables, edit the relevant lesson and the sources described in [DEVELOPMENT.md](DEVELOPMENT.md). Regenerate with `node scripts/formula-keys.cjs` before refreshing shared assets. Verify existing table expansion, language switching and the shortcut menu on a rendered page.
