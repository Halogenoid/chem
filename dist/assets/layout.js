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
  const keyboardActivation = event => event.detail === 0 && !event.pointerType;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const top = document.createElement('button');
  top.type = 'button';
  top.className = 'back-to-top';
  top.hidden = true;
  top.title = 'ページの先頭へ';
  top.setAttribute('aria-label', top.title);
  top.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7"/></svg>';
  main.append(top);
  // Reuse the visible chapter links, including the current language and filter.
  const index = main.querySelector('nav:is(.jump,.contents,.topics)');
  const sections = [...index?.querySelectorAll('a[href^="#"]') || []]
    .map(link => ({link, target:document.getElementById(link.hash.slice(1))}))
    .filter(item => item.target);
  const visible = () => sections.filter(({link,target}) =>
    link.getClientRects().length && target.getClientRects().length);
  let trigger;
  if (sections.length > 1 && window.HTMLDialogElement) {
    const dialog = document.createElement('dialog');
    dialog.className = 'chapter-dialog';
    dialog.id = 'chapter-dialog';
    dialog.setAttribute('aria-labelledby','chapter-title');
    dialog.innerHTML = '<header><strong id="chapter-title">このページの目次</strong><button type="button" aria-label="閉じる">×</button></header><div></div>';
    const list = dialog.querySelector('div');
    // Keep the native top layer until the exit finishes. WebKit removes a
    // closed dialog's backdrop immediately, even with discrete transitions.
    let closing = null, closeTimer, afterClose;
    function finishClose(){
      clearTimeout(closeTimer);
      closing = null;
      const next = afterClose;
      afterClose = null;
      dialog.removeAttribute('data-visible');
      if (dialog.open) dialog.close();
      next?.();
    }
    function closeMenu(next){
      if (!dialog.open) return;
      afterClose = next || null;
      // A second action during exit completes it immediately using the latest
      // destination. No queue of clicks or deferred navigation accumulates.
      if (closing || !motion.matches || !dialog.hasAttribute('data-visible')){
        finishClose();
        return;
      }
      closing = true;
      dialog.removeAttribute('data-visible');
      closeTimer = setTimeout(finishClose,180);
    }
    dialog.addEventListener('transitionend', event => {
      if (closing && event.target===dialog && event.propertyName==='opacity' && !event.pseudoElement) finishClose();
    });
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      closeMenu();
    });
    motion.addEventListener('change', () => {
      if (!motion.matches && closing) finishClose();
    });
    document.body.append(dialog);
    trigger = document.createElement('button');
    trigger.className = 'back-to-top chapter-trigger';
    trigger.type = 'button';
    trigger.hidden = true;
    trigger.title = 'このページの目次';
    trigger.setAttribute('aria-label',trigger.title);
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.setAttribute('aria-controls',dialog.id);
    trigger.innerHTML = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11"/></svg>';
    main.append(trigger);
    // Native dialogs can give the close button or opener a focus ring even
    // after a tap. Keep focus restoration, but only show rings for keyboard use.
    const pointerNav = on => document.documentElement.toggleAttribute('data-pointer-nav',on);
    for (const el of [trigger,dialog]) {
      el.addEventListener('pointerdown', () => pointerNav(true));
    }
    document.addEventListener('keydown', () => pointerNav(false), true);
    trigger.addEventListener('click', event => {
      pointerNav(!keyboardActivation(event));
      trigger.focus({preventScroll:true});
      const entries = visible();
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const current = atEnd ? entries.at(-1) :
        entries.filter(({target}) => target.getBoundingClientRect().top <= innerHeight * .22).pop() || entries[0];
      list.replaceChildren();
      for (const item of entries) {
        const {link,target} = item;
        const a = document.createElement('a');
        a.href = link.hash;
        const label = document.createElement('span');
        label.dataset.noI18n = '';
        label.textContent = (link.querySelector('strong') || link).textContent.trim();
        a.append(label);
        if (item === current) {
          a.setAttribute('aria-current','location');
          const badge = document.createElement('small');
          badge.textContent = '現在地';
          a.append(badge);
        }
        a.addEventListener('click', e => {
          if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          pointerNav(!keyboardActivation(e));
          e.preventDefault();
          closeMenu(() => {
            if (target instanceof HTMLDetailsElement) target.open = true;
            if (location.hash !== a.hash) location.hash = a.hash;
            // Also handle choosing the fragment already in the address bar.
            target.scrollIntoView({block:'start',behavior:'instant'});
            const heading = target.querySelector(':scope > :is(h2,h3,h4,summary),:scope > header > h2') || target;
            if (!heading.matches('summary,[tabindex]')) heading.tabIndex = -1;
            heading.classList.add('chapter-destination');
            heading.addEventListener('blur', () => heading.classList.remove('chapter-destination'), {once:true});
            heading.focus({preventScroll:true});
          });
        });
        list.append(a);
      }
      dialog.showModal();
      // Establish the starting state without relying on @starting-style.
      getComputedStyle(dialog).opacity;
      getComputedStyle(dialog,'::backdrop').opacity;
      dialog.setAttribute('data-visible','');
      const active = list.querySelector('[aria-current]');
      if (active) list.scrollTop = active.offsetTop - (list.clientHeight - active.offsetHeight)/2;
    });
    dialog.querySelector('button').onclick = event => {
      pointerNav(!keyboardActivation(event));
      closeMenu();
    };
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeMenu();
    });
  }
  // Keep the floating pair clear of the controls and readouts in the right margin.
  // Observe visible obstacles only, including tables opened after initial load.
  const nearby = new Set();
  if (trigger && window.IntersectionObserver) {
    const observer = new IntersectionObserver(entries => {
      for (const item of entries) {
        if (item.isIntersecting) nearby.add(item.target);
        else nearby.delete(item.target);
      }
      refresh();
    });
    document.addEventListener('DOMContentLoaded', () => {
      const targets = 'input,select,button:not(.back-to-top),.formula-scroll,.eq,canvas,.lab .bar';
      main.querySelectorAll(targets).forEach(node => observer.observe(node));
    });
  }
  const refresh = () => {
    const hide = scrollY < innerHeight || main.offsetHeight < innerHeight * 2;
    if (top.hidden !== hide) top.hidden = hide;
    if (trigger) {
      const hidden = main.offsetHeight < innerHeight * 2 || index.getBoundingClientRect().bottom > 0 || visible().length < 2;
      if (trigger.hidden !== hidden) trigger.hidden = hidden;
      if (hidden) main.classList.remove('tools-above');
      if (!hidden && !trigger.matches(':focus-visible') && !top.matches(':focus-visible')) {
        const {left,right,height} = trigger.getBoundingClientRect();
        const margin = height * 2.7;
        let lower = false, upper = false;
        for (const el of nearby) {
          const rect = el.getBoundingClientRect();
          if (rect.right <= left + 1 || rect.left >= right || rect.bottom <= 0 || rect.top >= innerHeight) continue;
          if (rect.bottom > innerHeight - margin) lower = true;
          if (rect.top < margin) upper = true;
        }
        main.classList.toggle('tools-above',lower && !upper);
      }
    }
  };
  top.addEventListener('click', event => {
    const keyboard = keyboardActivation(event);
    const smooth = !keyboard && motion.matches && scrollY <= innerHeight * 2;
    window.scrollTo({top: 0, behavior: smooth ? 'smooth' : 'instant'});
    // The button disappears at the top. Give keyboard and assistive activations
    // a visible next focus target without moving pointer users onto the home link.
    if (keyboard) {
      main.querySelector('.site-toolbar a')?.focus({preventScroll: true});
    }
    refresh();
  });
  let pending = false;
  window.addEventListener('scroll', () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; refresh(); });
  }, {passive:true});
  window.addEventListener('resize', refresh);
  window.addEventListener('pageshow', refresh);
  new ResizeObserver(refresh).observe(main);
})();
