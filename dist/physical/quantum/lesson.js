// Keep TeX as readable source in HTML. Only lessons with equations load KaTeX.
'use strict';
if (window.katex) {
  for (const node of document.querySelectorAll('.eq[data-no-i18n]')) {
    katex.render(node.textContent.trim(), node, {
      displayMode: true, throwOnError: false, output: 'htmlAndMathml'
    });
  }
}

// A formula-sheet link should expose its table even on a fresh page load.
function revealQuantumTable() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('.quantum details[id]')) target.open = true;
}
revealQuantumTable();
window.addEventListener('hashchange', revealQuantumTable);
