// Keep TeX as readable source in HTML. Only lessons with equations load KaTeX.
'use strict';
if (window.katex) {
  for (const node of document.querySelectorAll('.eq[data-no-i18n]')) {
    katex.render(node.textContent.trim(), node, {
      displayMode: true, throwOnError: false, output: 'htmlAndMathml'
    });
  }
}
