'use strict';

// Use the same key for a directory button and its open model, even if the
// viewer has since added default parameters or a step to the URL.
function trailKey(url) {
  const page=url.pathname.replace(/\/index\.html$/,'/').split('/').filter(Boolean).pop();
  const params=url.searchParams;
  const reaction=params.get('reaction');
  if(page==='industry' || page==='oxonium')return page+url.hash;
  if(page==='synthesis' && (url.hash==='#crown'||url.hash==='#williamson-examples'))return page+url.hash;
  if(page==='epoxide' && params.get('mode')!=='formation') {
    return page+':'+(params.get('mode')||'compare');
  }
  if(!reaction || page==='pathways')return reaction ? page+':'+reaction : page;
  const variant=params.get('substrate') || (page==='dehydration' && params.get('example'));
  return page+':'+reaction+(variant?'@'+variant:'');
}

if(typeof document!=='undefined') (()=>{
  const nav=document.querySelector('nav[data-trail]');
  if(!nav) {
    // The chapter opens its own panel. Mark the exact entry without changing
    // history or any saved query from a previous visit to the directory.
    function locate(){
      document.querySelector('.trail-target')?.classList.remove('trail-target');
      const key=new URLSearchParams(location.search).get('locate');
      if(!key || !location.hash || history.state?.guideSearch)return;
      const target=document.getElementById(location.hash.slice(1));
      if(!target)return;
      const panel=target.closest('details') || target;
      const entry=[...panel.querySelectorAll('a[href]')].find(a=>trailKey(new URL(a.href))===key);
      if(!entry)return;
      entry.classList.add('trail-target');
      const rect=entry.getBoundingClientRect();
      if(rect.bottom>innerHeight-24 || rect.top<0)entry.scrollIntoView({block:'center'});
    }
    window.addEventListener('load',locate);
    window.addEventListener('hashchange',locate);
    return;
  }
  const auxiliary=nav.querySelector('.ether-index-link');
  const link=(label,href)=>{
    const el=document.createElement(href?'a':'span');
    if(href)el.href=href;
    el.textContent=label;
    return el;
  };
  let rendered=false;
  function display(slug,substrate) {
    const url=new URL(location.href);
    if(slug)url.searchParams.set('reaction',slug);
    if(substrate)url.searchParams.set('substrate',substrate);
    else if(slug)url.searchParams.delete('substrate');
    let key=trailKey(url);
    const {chapters,panels,entries}=reactionTrailIndex;
    if(!Object.hasOwn(entries,key))key=key.split('@')[0].split('#')[0];
    if(!Object.hasOwn(entries,key))return;
    const [panel,button]=entries[key];
    const [chapter,anchor]=panel.split('#');
    const home=link('', '/');
    home.setAttribute('aria-label','化学ツール一覧');
    home.title='化学ツール一覧';
    home.innerHTML='<svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 10 2l8 7M4 8v9h4v-5h4v5h4V8"/></svg>';
    const nodes=[home,link('有機化学','/organic/')];
    const base='/organic/'+chapter+'/';
    if(chapter)nodes.push(link(chapters[chapter],base));
    const mark=button || chapter==='substitution-elimination' || anchor==='common';
    const locate=mark?'?locate='+encodeURIComponent(key):'';
    if(anchor)nodes.push(link(panels[panel],(anchor==='common'?'/organic/common/':chapter?base:'/organic/')+locate+'#'+anchor));
    // The page heading itself is the last step for direct links.
    if(button && document.querySelector('h1')?.firstChild?.textContent.trim()!==button){
      const current=link(button);
      current.setAttribute('aria-current','page');
      nodes.push(current);
    }
    const list=document.createElement('ol');
    for(const item of nodes){
      const li=document.createElement('li');
      li.append(item);
      list.append(li);
    }
    nav.replaceChildren(list);
    if(auxiliary)nav.append(auxiliary);
    nav.setAttribute('aria-label','パンくずリスト');
    rendered=true;
  }
  window.showReactionTrail=display;
  if(/\/(?:industry|oxonium|synthesis)\/(?:index\.html)?$/.test(location.pathname)){
    window.addEventListener('hashchange',()=>display());
  }
  document.addEventListener('DOMContentLoaded',()=>{if(!rendered)display()});
})();
