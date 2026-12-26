## Release history

Append one short Japanese entry to CHANGELOG.md per new website release in the form `- <version> YYYY-MM-DD <Japanese note>`. Record the actual release date in Japan Standard Time (Asia/Tokyo), including zero-padded month and day; never add a time or update count. Use the same date format in all three languages, immediately to the right of each version number. The history generator validates dates and chronological order; preserve confirmed historical dates. Use the next public Version number. Use the latest entry in CHANGELOG.md to determine the next number. Refer to the hidden interface only as 隠し画面 and do not publish access details. Run `node scripts/history.cjs` to update dist/history/index.html and the homepage version. Run `node scripts/history.cjs --check` before packaging and verify the latest changelog version matches the homepage before deployment.
Keep a single chronological list without stage headings. Use 「図を調整しました。」 for illustration-only changes. Keep UI notes short in all three languages. Name the change category without describing individual edits. Use 「レイアウトを調整しました。」 for layout, spacing or line breaks, 「レイアウトと図を調整しました。」 for layout and illustration changes together, and 「表示を調整しました。」 for colors, font sizes, font weights and similar styling. Use 「表現を調整しました。」 for wording refinements in any language and 「翻訳を修正しました。」 for translation corrections. Use 「英語表記を追加しました。」 when English labels are first added. Preserve specific descriptions of chemistry additions, scientific notation corrections, model changes, and functional fixes. Keep one entry per version.

## Shared assets and release checks

- Edit manifest and icon tags in `scripts/app-head.html` and language tags in `scripts/language-head.html`. Keep the matching `chem:app` and `chem:language` comment pairs in each HTML page. Redirects use only the app block. Preserve the order of page-specific styles and scripts.
- After editing assets or running generators, run `node scripts/assets.cjs --write`. This expands the blocks into static HTML and versions local CSS and JS by file content. Keep additional nested asset imports in sync with the dependency list in that script. The history and symbols generators use the same renderer.
- Run `python3 scripts/check-site.py` before packaging (Python 3 and Node.js 20+). It checks local file targets, home links, locale key parity, shared assets, release history, directories and existing reaction checks. Verify dynamic interactions separately.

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
