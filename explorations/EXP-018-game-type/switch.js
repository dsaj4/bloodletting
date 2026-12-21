// The main document owns the choice, including preloaded srcdoc frames.
(() => {
  const main = window === parent;
  const mark = () => {
    const prefix = (root.hasAttribute('data-type-b') ? 'B · 统一' : 'A · 原版') + ' [F2] ';
    if (!document.title.startsWith(prefix)) {
      document.title = prefix + document.title.replace(/^[AB] · (统一|原版) \[F2\] /, '');
    }
  };
  const root = document.documentElement;
  const apply = on => {
    root.toggleAttribute('data-type-b', on);
    if (main) mark();
  };
  if (main) {
    new MutationObserver(mark).observe(document.querySelector('title'), {childList:true});
    window.toggleStudy = () => {
      const on = !root.hasAttribute('data-type-b');
      apply(on);
      for (const f of document.querySelectorAll('#reserve,#duel')) {
        f.contentDocument?.documentElement.toggleAttribute('data-type-b', on);
      }
      if (quiet && !Front.active && !Ending.active && !Voyage.fighting) draw();
    };
  }
  apply(main ? new URLSearchParams(location.search).get('type') !== 'a'
             : parent.document.documentElement.hasAttribute('data-type-b'));
  window.addEventListener('keydown', e => {
    if (e.code === 'F2' && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      (main ? window : parent).toggleStudy();
    }
  }, true);
})();
