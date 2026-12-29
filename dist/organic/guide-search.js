'use strict';
// The organic directory, local chapter lists and in-model dialog share one result view.
function mountGuideSearch({input, directory, entries, search, dialog, grouped=false}) {
  const finder=input.closest('.finder');
  const list=document.getElementById(input.getAttribute('aria-controls'));
  const status=finder.querySelector('[role="status"]');
  const toggle=finder.querySelector('button');
  let all=false;
  const element=(tag,cls,text)=>{
    const node=document.createElement(tag);
    node.className=cls;
    if(text)node.textContent=text;
    return node;
  };
  function result(entry, index, matches) {
    const row=element('div','result-row');
    const main=element('a','result-main');
    if(entry.definition){
      row.classList.add('definition-row');
      row.append(element('h3','result-heading','略号・記号'));
      const [ab,name]=entry.title.split('｜');
      const label=element('span','result-label');
      const formula=element('small','',entry.formula);
      const english=element('span','definition-en',entry.english);
      english.lang='en';
      label.append(element('strong','',name),formula,' ',english);
      if(entry.note) label.append(element('small','',entry.note));
      main.href=entry.href;
      main.append(element('b','definition-key',ab),label);
      if(entry.href.includes('#group-')){
        if(ab==='Ph'||ab==='Bn'){
          const ring=element('span','definition-ring');
          ring.setAttribute('aria-hidden','true');
          ring.innerHTML='<svg viewBox="0 0 86 50" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M35 25 46 6H68L79 25 68 44H46Z M40 25 48.5 10.4 M65.5 10.4 74 25 M48.5 39.6H65.5"/><path d="'+(ab==='Ph'?'M13 25H35':'M2 25 18.5 14 35 25')+'"/></svg>';
          main.append(ring);
        }
      }else{
        const image=element('img','definition-structure');
        image.alt='';
        image.src=entry.href.split('#')[0]+'structures/'+entry.href.split('#')[1]+'.svg';
        main.append(image);
      }
      row.append(main);
      return row;
    }
    if(matches[index-1]?.definition){
      row.classList.add('after-definition');
      row.append(element('h3','result-heading','関連する項目'));
    }
    if(grouped && matches[index-1]?.group!==entry.group){
      row.append(element('h3','result-heading',entry.group));
    }
    main.href=entry.href;
    const label=element('span','result-label');
    // Keep textbook numbers searchable without showing them in the result list.
    const note=/^(?:第7章|(?:7|10)\.)/.test(entry.ref) ? '' : entry.ref;
    const context=[entry.chapter,grouped||entry.group===entry.title?'':entry.group,note].filter(Boolean).join('　');
    label.append(element('strong','',entry.title));
    if(context)label.append(element('small','',context));
    main.append(label,element('span','result-type',entry.resultType ?? (entry.textOnly?'解説':'模型')));
    row.append(main);
    if(!entry.textOnly) {
      const read=element('a','result-read','解説');
      read.href=entry.href+(entry.explanationAnchor||'#explanations');
      read.setAttribute('aria-label',entry.title+'の解説');
      row.append(read);
    }
    return row;
  }
  function refresh(){
    const value=input.value.trim();
    if(value)all=false;
    const active=!!value||all;
    const results=value?search(value):all?entries:[];
    // Exact abbreviations and directory names already have a complete result
    // set. Substring expansion would add unrelated hits such as "phase" for Ph.
    const exact=results[0]?.definition || results[0]?.directoryItem;
    const found=exact ? results : window.ChemLanguage?.search(results,entries,value)??results;
    directory.hidden=active;
    list.hidden=!found.length;
    list.replaceChildren(...found.map(result));
    list.scrollTop=0;
    toggle.textContent=active?'目次に戻る':'全'+entries.length+'件を見る';
    toggle.setAttribute('aria-expanded',String(active));
    status.textContent=!active?'':found.length?(all?'全':'検索結果　')+found.length+' 件':
      '一致する反応がありません。試薬名や基質名だけでも検索できます。';
  }
  document.addEventListener('chem-language',()=>{
    const y=list.scrollTop;
    refresh();
    list.scrollTop=y;
  });
  function show(value='',showAll=false){
    all=showAll;
    input.value=value;
    refresh();
  }
  toggle.addEventListener('click',()=>{
    forget();
    show('',!directory.hidden);
    if(!directory.hidden)input.focus({preventScroll:true});
  });
  input.addEventListener('input',()=>{forget();all=false;refresh()});
  input.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='Escape'&&directory.hidden){e.preventDefault();forget();show()}
    if(e.key==='Enter'&&list.childElementCount===1){
      e.preventDefault();
      list.querySelector('a').click();
    }
    if(e.key==='ArrowDown'&&list.firstElementChild){
      e.preventDefault();
      list.querySelector('a').focus();
    }
  });
  list.addEventListener('keydown',e=>{
    if(!['ArrowUp','ArrowDown','Escape'].includes(e.key))return;
    e.preventDefault();
    const row=e.target.closest('.result-row');
    const next=e.key==='ArrowUp'?row.previousElementSibling:e.key==='ArrowDown'?row.nextElementSibling:null;
    (next?.querySelector('a')??input).focus();
  });
  // Save on result activation, not on every keystroke. Each entry survives
  // repeated Back/Forward visits even if the browser discards the document.
  function saved(){
    const state=history.state?.guideSearch;
    return state?.id===input.id && state.url===location.href ? state : null;
  }
  function forget(){
    if(!saved())return;
    const state={...history.state};
    delete state.guideSearch;
    history.replaceState(state,'');
  }
  list.addEventListener('click',e=>{
    if(!e.target.closest('a') || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
    const guideSearch={id:input.id,url:location.href,value:input.value,all,
      pageY:window.scrollY,listY:list.scrollTop,dialogY:dialog?.scrollTop};
    history.replaceState({...history.state,guideSearch},'');
    if(dialog)dialog.close('follow');
  });
  if(dialog)dialog.addEventListener('close',()=>{
    if(!dialog.open && dialog.returnValue!=='follow')forget();
  });
  function restore(){
    const state=saved();
    if(!state)return false;
    show(state.value,state.all);
    if(dialog){
      dialog.returnValue='';
      if(!dialog.open)dialog.showModal();
      dialog.scrollTop=state.dialogY;
    }
    list.scrollTop=state.listY;
    window.scrollTo(0,state.pageY);
    return true;
  }
  window.addEventListener('pageshow',()=>{if(!restore())refresh()});
  window.addEventListener('popstate',()=>{
    if(!restore() && dialog?.open)dialog.close();
  });
  refresh();
  return {show,saved};
}

function bindGuideExpansion(button,panels) {
  const expanded=()=>panels.every(p=>p.open);
  const sync=()=>{
    button.textContent=expanded()?'すべて閉じる':'すべて開く';
    button.setAttribute('aria-expanded',String(expanded()));
  };
  button.addEventListener('click',()=>{
    const open=!expanded();
    panels.forEach(p=>{p.open=open});
    sync();
  });
  panels.forEach(p=>p.addEventListener('toggle',sync));
  sync();
}

// Plain-text guides use the same matching rules for subscripts, kana and dashes.
function guideKey(value){
  return value.normalize('NFKC').toLowerCase()
    .replace(/alpha|アルファ/g,'α').replace(/beta|ベータ/g,'β')
    .replace(/[\s−–—・()ー-]/g,'')
    .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
}
// Keep short reaction codes distinct from formulas and names such as Me₂CuLi,
// CHBr₃, (E)-2-butene and Schiff, even when the broad search drops punctuation.
function guideCodes(fields){
  const raw=fields.join(' ').normalize('NFKC').toLowerCase();
  return new Set(raw.match(/(?<![a-z0-9])(?:e[12]|hi|hbr|hcl)(?![a-z0-9])/g));
}
function guideMatch(record,term){
  if(/^(?:e[12]|hi|hbr|hcl)$/.test(term))return record.codes.has(term);
  return Array.isArray(record.index)?record.index.some(v=>v.includes(term)):record.index.includes(term);
}
function simpleGuideIndex(entries){
  const indexed=entries.map(entry=>{
    const fields=[entry.title,entry.group,entry.terms,entry.ref].filter(Boolean);
    return {entry,index:fields.map(guideKey),codes:guideCodes(fields)};
  });
  function search(query){
    const terms=query.trim().split(/\s+/).map(guideKey).filter(Boolean);
    if(!terms.length)return [];
    return indexed.filter(record=>terms.every(t=>guideMatch(record,t))).map(r=>r.entry);
  }
  return {entries,search};
}
