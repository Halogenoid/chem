'use strict';
const tabs = [...document.querySelectorAll('.symbol-tabs a')];
const area = document.getElementById('reagents');
const lookup = document.getElementById('lookup');
const kind = document.getElementById('kind');
const filters = area.querySelector('.filters');
const statusLine = filters.querySelector('[role="status"]');
const categories = [...area.querySelectorAll('.category')];
const library = simpleGuideIndex(compoundIndex);
for (const category of categories) {
  const name = category.querySelector('h3').textContent;
  const group = document.createElement('optgroup');
  group.label = name;
  for (const title of category.querySelectorAll('h4')) {
    const key = title.closest('.family').querySelector('article').id;
    title.closest('.family').dataset.filterKey = key;
    group.append(new Option(title.textContent,key));
  }
  kind.append(group);
}
function filterCompounds(){
  const matches=lookup.value.trim()?library.search(lookup.value):library.entries;
  const hits=window.ChemLanguage?.search(matches,library.entries,lookup.value)??matches;
  const ids = new Set(hits.map(e => e.href.split('#')[1]));
  let count = 0;
  for(const category of categories){
    for(const family of category.querySelectorAll('.family')){
      const selected = !kind.value || family.dataset.filterKey === kind.value;
      for(const card of family.querySelectorAll('article')){
        card.hidden = !selected || !ids.has(card.id);
        if(!card.hidden) count++;
      }
      family.hidden = !family.querySelector('article:not([hidden])');
    }
    category.hidden = !category.querySelector('.family:not([hidden])');
  }
  statusLine.textContent = count ? count + ' / ' + library.entries.length + ' 件' : '該当する項目がありません。';
}
document.addEventListener('chem-language',filterCompounds);
function navigate(){
  const target = document.getElementById(location.hash.slice(1));
  const active = target?.closest('main > section') || area;
  for(const tab of tabs){
    const section = document.querySelector(tab.hash);
    section.hidden = section !== active;
    if(section === active) tab.setAttribute('aria-current','page');
    else tab.removeAttribute('aria-current');
  }
  if(target?.matches('article')){
    if(target.hidden){
      lookup.value=''; kind.value=''; filterCompounds();
    }
    target.scrollIntoView({block:'start'});
  } else if (target?.matches('#groups tr')) {
    target.scrollIntoView({block:'center'});
  } else if (target) document.querySelector('.symbol-tabs').scrollIntoView({block:'nearest'});
}
for(const family of area.querySelectorAll('.family')){
  const back=document.createElement('a');
  back.className='back-search';
  back.href='#reagents';
  back.textContent='検索・分類に戻る';
  family.append(back);
}
const zoom=document.createElement('dialog');
zoom.setAttribute('aria-labelledby','structureName');
zoom.innerHTML='<header><b id="structureName"></b><form method="dialog"><button>閉じる</button></form></header><img alt=""><p></p>';
document.body.append(zoom);
if(typeof zoom.showModal==='function'){
  for(const img of area.querySelectorAll('figure img')){
    const button=document.createElement('button');
    button.type='button';
    button.className='enlarge';
    button.setAttribute('aria-label',img.alt+'を拡大');
    const card=img.closest('article');
    img.replaceWith(button);
    button.append(img);
    button.addEventListener('click',()=>{
      zoom.querySelector('b').textContent=card.querySelector('h5').textContent+'　'+card.querySelector('b').textContent;
      zoom.querySelector('img').src=img.src;
      zoom.querySelector('img').alt=img.alt;
      zoom.querySelector('p').textContent=card.querySelector('figcaption').textContent;
      zoom.showModal();
    });
  }
  zoom.addEventListener('click',e=>{if(e.target===zoom)zoom.close()});
}
function saveFilters(){
  filterCompounds();
  history.replaceState({query:lookup.value,kind:kind.value},'',location.pathname+location.search+'#reagents');
}
function restoreFilters(){
  if(history.state?.query !== undefined){
    lookup.value=history.state.query;
    kind.value=history.state.kind;
    if(kind.selectedIndex<0)kind.value='';
    filterCompounds();
  }
}
filters.hidden=false;
restoreFilters();
filterCompounds();
navigate();
lookup.addEventListener('input',saveFilters);
kind.addEventListener('change',saveFilters);
window.addEventListener('hashchange',navigate);
window.addEventListener('pageshow',restoreFilters);
window.addEventListener('popstate',restoreFilters);
