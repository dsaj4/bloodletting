// Added only to the pixel trial. F2 keeps the last chosen pixel role set.
(() => {
  const root = document.documentElement;
  const main = parent === window;
  const enabled = () => root.hasAttribute('data-full-pixel');
  root.toggleAttribute('data-full-pixel', main ? new URLSearchParams(location.search).has('full')
    : parent.document.documentElement.hasAttribute('data-full-pixel'));
  if (main) {
    window.changePixelRole = () => {
      const full = !enabled();
      root.toggleAttribute('data-full-pixel', full);
      for (const frame of document.querySelectorAll('#reserve,#duel')) {
        frame.contentDocument?.documentElement.toggleAttribute('data-full-pixel', full);
      }
      if (!root.hasAttribute('data-type-b')) window.toggleStudy();
      else {
        document.title = document.title.replace(/^[CD] · (像素标题|像素正文) /, '');
        if (quiet && !Front.active && !Ending.active && !Voyage.fighting) draw();
      }
    };
  }
  window.addEventListener('keydown', e => {
    if (e.code === 'F3' && !e.altKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      if (!e.repeat) (main ? window : parent).changePixelRole();
    }
  }, true);
})();
