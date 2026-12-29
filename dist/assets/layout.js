'use strict';
(()=>{
  const main = document.querySelector('main:not(.tools)');
  if (!main) return;

  // Keep each page's original URLs. Reaction pages can also supply their own
  // ordered list and update it as the selected reaction changes.
  const path = main.querySelector('.site-toolbar nav');
  if (path && !path.querySelector('ol')) {
    const anchors = [...path.querySelectorAll(':scope > a:not(.ether-index-link)')];
    const extra = path.querySelector('.ether-index-link');
    const home = anchors[0];
    if (home) {
      home.title = home.textContent.trim();
      home.setAttribute('aria-label', home.title);
      home.innerHTML = '<svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 10 2l8 7M4 8v9h4v-5h4v5h4V8"/></svg>';
      const list = document.createElement('ol');
      for (const a of anchors) {
        const li = document.createElement('li');
        li.append(a);
        list.append(li);
      }
      path.replaceChildren(list);
      if (extra) path.append(extra);
    }
  }

  // Watch the actual height: opening a table or changing language can turn
  // a short page into a long one. Returning to the top keeps the URL intact.
  const top = document.createElement('button');
  top.type = 'button';
  top.className = 'back-to-top';
  top.hidden = true;
  top.title = 'ページの先頭へ';
  top.setAttribute('aria-label', top.title);
  top.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7"/></svg>';
  main.append(top);
  const refresh = () => {
    const hide = scrollY < innerHeight || main.offsetHeight < innerHeight * 2;
    if (top.hidden !== hide) top.hidden = hide;
  };
  top.addEventListener('click', () => {
    window.scrollTo({top: 0, behavior: 'instant'});
    main.querySelector('.site-toolbar a')?.focus({preventScroll: true});
    refresh();
  });
  window.addEventListener('scroll', refresh, {passive:true});
  window.addEventListener('resize', refresh);
  window.addEventListener('pageshow', refresh);
  new ResizeObserver(refresh).observe(main);
})();
