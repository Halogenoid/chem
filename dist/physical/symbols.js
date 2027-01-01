'use strict';
{
  const input = document.querySelector('#lookup');
  const groups = [...document.querySelectorAll('.symbols')];
  const normalize = s => s.normalize('NFKC').replace(/[\s\\_{}]/g, '');
  function filterSymbols() {
    const q = normalize(input.value);
    // A subscripted symbol such as Eₙ should not match 'en' in English words.
    const symbolOnly = /[₀-₉ₐ-ₜᵢⱼᵣᵤᵥ]/.test(input.value);
    for (const section of groups) {
      const rows = [...section.querySelectorAll('[data-keys]')];
      for (const row of rows) {
        const symbols = normalize(row.dataset.keys);
        const description = normalize([section.querySelector('h2'),row.querySelector('small'),row.cells[1]]
          .map(el => el.textContent).join(' '));
        const match = /^[A-Za-z]$/.test(q)
          ? row.dataset.keys.replace(/\\[A-Za-z]+/g,'').includes(q)
          : symbols.includes(q) || (!symbolOnly && description.toLowerCase().includes(q.toLowerCase()));
        row.hidden = !match;
      }
      section.hidden = rows.every(row => row.hidden);
      document.querySelector('.jump a[href="#'+section.id+'"]').hidden = section.hidden;
    }
    document.querySelector('[role="status"]').hidden = groups.some(section => !section.hidden);
  }
  input.addEventListener('input',filterSymbols);
  document.addEventListener('chem-language',filterSymbols);
  window.addEventListener('pageshow',filterSymbols);
}
