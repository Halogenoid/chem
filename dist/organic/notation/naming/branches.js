(()=>{
  const view=document.querySelector('.branch-view');
  const steps=view.querySelectorAll('.steps button');
  const notes=view.querySelectorAll('.notes p');
  const parts=view.querySelectorAll('.name-parts button');
  function focusPart(selected){
    view.dataset.part=selected;
    parts.forEach((button,i)=>button.setAttribute('aria-pressed',i===selected));
  }
  steps.forEach((button,i)=>button.onclick=()=>{
    view.dataset.step=i;
    steps.forEach((item,j)=>item.setAttribute('aria-pressed',i===j));
    notes.forEach((note,j)=>note.hidden=i!==j);
    focusPart(-1);
  });
  parts.forEach((button,i)=>button.onclick=()=>focusPart(view.dataset.part===String(i)?-1:i));
})();
