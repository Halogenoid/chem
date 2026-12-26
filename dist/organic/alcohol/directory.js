'use strict';
{
  const directory=document.getElementById('alcoholDirectory');
  const index=pathways.merge(createAlcoholIndex(),'alcohol');
  for(const panel of directory.querySelectorAll('details')){
    const rows=new Map();
    for(const entry of index.entries.filter(e=>
      (e.section===panel.id && e.href!=='/organic/grignard/') ||
      (panel.id==='epoxide' && e.section==='grignard' && e.group==='エポキシドの開環'))){
      if(!rows.has(entry.group)){
        const row=document.createElement('div'),heading=document.createElement('strong'),links=document.createElement('nav');
        row.className='method';
        heading.textContent=panel.id==='epoxide' && entry.section==='grignard'?'グリニャール試薬':entry.group;
        links.setAttribute('aria-label',heading.textContent);
        row.append(heading,links);
        panel.querySelector('.methods').append(row);
        rows.set(entry.group,links);
      }
      const link=document.createElement('a');
      link.textContent=entry.label;
      link.href=entry.href;
      rows.get(entry.group).append(link);
    }
  }
  bindGuideExpansion(document.getElementById('expandAlcohol'),[...directory.querySelectorAll('details')]);
  const finder=mountGuideSearch({input:document.getElementById('alcoholFilter'),directory,...index});
  function reveal(){
    if(finder.saved())return;
    const target=document.getElementById(location.hash.slice(1));
    if(target instanceof HTMLDetailsElement){
      finder.show();
      target.open=true;
      target.scrollIntoView({block:'start'});
    }
  }
  window.addEventListener('hashchange',reveal);
  reveal();
}
