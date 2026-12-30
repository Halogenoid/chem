'use strict';
(()=>{
  if (!window.ChemFormulaData || !window.katex) return;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const running = new Map();
  // Measure the natural and currently displayed heights. Reversals start at
  // the current frame, including on engines without interpolate-size.
  function setExpanded(region,open,animate=true){
    const before = region.hidden ? {height:'0px',opacity:'0',marginTop:'0px'} : {
      height:region.getBoundingClientRect().height+'px',
      opacity:getComputedStyle(region).opacity,
      marginTop:getComputedStyle(region).marginTop
    };
    running.get(region)?.cancel();
    running.delete(region);
    region.inert = !open;
    region.hidden = false;
    const after = open ? {height:region.getBoundingClientRect().height+'px',
      opacity:'1',marginTop:getComputedStyle(region).marginTop} :
      {height:'0px',opacity:'0',marginTop:'0px'};
    if (!animate || !motion.matches || !region.animate){
      region.hidden = !open;
      return;
    }
    const animation = region.animate([before,after],{
      duration:180,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'
    });
    running.set(region,animation);
    animation.onfinish = () => {
      if (running.get(region)!==animation) return;
      region.hidden = !open;
      animation.cancel();
      running.delete(region);
    };
  }
  motion.addEventListener('change', () => {
    if (!motion.matches) for (const region of [...running.keys()]) {
      const button = document.getElementById('toggle-'+region.id);
      setExpanded(region,button.getAttribute('aria-expanded')==='true',false);
    }
  });
  const headers = [
    ['記号','意味','式・値','単位'],
    ['符号','含义','公式或数值','单位'],
    ['Symbol','Meaning','Expression or value','Unit']
  ];
  const language = () => ({ja:0,zh:1,en:2})[window.ChemLanguage?.language] ?? 0;
  const math = (cell,expression) => {
    if (expression) katex.render(expression,cell);
    else cell.textContent = '—';
  };
  function render(box,region) {
    const lang = language();
    const keys = box.dataset.symbols.split(' ');
    // Typeset each expression once. Only the prose changes with the language.
    let table = region.querySelector('table');
    if (!table) {
      table = document.createElement('table');
      const head = table.createTHead().insertRow();
      for (let i=0;i<headers[lang].length;i++) {
        const th = document.createElement('th');
        th.scope = 'col';
        head.append(th);
      }
      const body = table.createTBody();
      for (const key of keys) {
        const [symbol,value] = window.ChemFormulaData[key];
        const row = body.insertRow();
        const th = document.createElement('th');
        th.scope = 'row';
        math(th,symbol);
        row.append(th);
        row.insertCell();
        math(row.insertCell(),value);
        row.insertCell();
      }
      region.append(table);
    }
    headers[lang].forEach((label,i) => table.tHead.rows[0].cells[i].textContent = label);
    keys.forEach((key,i) => {
      const [,,unit,...meanings] = window.ChemFormulaData[key];
      const cells = table.tBodies[0].rows[i].cells;
      cells[1].textContent = meanings[lang];
      cells[3].textContent = Array.isArray(unit) ? unit[lang] : unit;
    });
  }
  for (const box of document.querySelectorAll('[data-formula][data-symbols]')) {
    const bar = document.createElement('div');
    bar.className = 'formula-header';
    const title = box.querySelector(':scope > strong, :scope > h2');
    if (title) bar.append(title);
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '記号';
    const region = document.createElement('div');
    region.id = 'symbols-'+box.dataset.formula;
    region.className = 'formula-scroll';
    region.dataset.noI18n = '';
    region.hidden = true;
    button.id = 'toggle-'+region.id;
    if (title?.matches('h2')) {
      title.id = 'heading-'+box.dataset.formula;
      button.setAttribute('aria-labelledby',button.id+' '+title.id);
    }
    region.tabIndex = 0;
    region.setAttribute('role','group');
    region.setAttribute('aria-labelledby',button.id);
    button.setAttribute('aria-controls',region.id);
    button.setAttribute('aria-expanded','false');
    button.addEventListener('click',()=>{
      if (!region.firstChild) render(box,region);
      const open = button.getAttribute('aria-expanded')!=='true';
      button.setAttribute('aria-expanded',String(open));
      setExpanded(region,open);
    });
    bar.append(button);
    box.prepend(bar);
    box.append(region);
  }
  document.addEventListener('chem-language',()=>{
    for (const region of document.querySelectorAll('.formula-scroll:has(table)')) {
      render(region.parentElement,region);
      if (running.has(region)) {
        const button = document.getElementById('toggle-'+region.id);
        setExpanded(region,button.getAttribute('aria-expanded')==='true');
      }
    }
  });
})();
