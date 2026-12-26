'use strict';
(()=>{
  const path=location.pathname.replace(/index\.html$/,'');
  const key='chem-directory:'+path;
  const panels=()=>[...document.querySelectorAll('details')].filter(p=>!p.closest('dialog'));
  const id=(p,i)=>p.id||'@'+i;
  // Keep native Back per history entry and breadcrumb returns per tab.
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href]');
    if(!a||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||
       a.target||a.origin!==location.origin||a.pathname===location.pathname||a.closest('dialog'))return;
    const state={to:a.pathname,open:panels().map((p,i)=>p.open?id(p,i):null).filter(Boolean)};
    history.replaceState({...history.state,directoryReturn:state},'');
    history.scrollRestoration='manual';
    try{sessionStorage.setItem(key,JSON.stringify(state))}catch{}
  });
  const initialHash=location.hash;
  function restore(){
    let state=history.state?.directoryReturn;
    const back=!!state;
    if(!back){
      const ref=document.referrer&&new URL(document.referrer);
      if(!ref||ref.origin!==location.origin)return;
      try{state=JSON.parse(sessionStorage.getItem(key))}catch{}
      if(!state||!(ref.pathname===state.to||ref.pathname.startsWith(path)&&path!=='/'))return;
    }
    const target=!back&&initialHash&&document.getElementById(initialHash.slice(1));
    panels().forEach((p,i)=>{p.open=state.open.includes(id(p,i))||!!(target&&p.contains(target))});
    if(back&&!history.state.guideSearch)window.scrollTo({top:0,left:0,behavior:'instant'});
  }
  window.addEventListener('pageshow',restore);
})();
