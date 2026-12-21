/* Both documents share the same study state. F2 temporarily shows r1. */
(() => {
  const main = window === parent;
  const root = document.documentElement;
  const modes = {h:'缝合像素 12',i:'Unifont 16',j:'长坂点宋 12',k:'Noto Sans SC Bold',g:'原黑体'};
  const keys = Object.keys(modes);
  const query = new URLSearchParams(location.search).get('copy');
  let choice = keys.includes(query) ? query : 'h';
  let original = false;
  const mark = () => {
    const prefix = (original ? 'A · 原版' : choice.toUpperCase()+' · '+modes[choice])+' [F2/F3] ';
    if (!document.title.startsWith(prefix)) {
      document.title = prefix + document.title.replace(/^[AGHIJK] · .*? \[F2\/F3\] /,'');
    }
  };
  window.setCopyStudy = (key,off) => {
    root.dataset.copy = key;
    root.toggleAttribute('data-type-b', !off);
  };
  if (main) {
    new MutationObserver(mark).observe(document.querySelector('title'),{childList:true});
    window.stepCopyStudy = (key,back) => {
      if (key==='F2') original=!original;
      if (key==='F3') {
        original=false;
        choice=keys[(keys.indexOf(choice)+(back?-1:1)+keys.length)%keys.length];
      }
      window.setCopyStudy(choice,original);
      for(const f of document.querySelectorAll('#reserve,#duel')){
        f.contentWindow?.setCopyStudy?.(choice,original);
      }
      mark();
      if (quiet && !Front.active && !Ending.active && !Voyage.fighting) draw();
    };
    window.setCopyStudy(choice,original);
    mark();
  } else {
    const host=parent.document.documentElement;
    window.setCopyStudy(host.dataset.copy,!host.hasAttribute('data-type-b'));
  }
  window.addEventListener('keydown',e=>{
    if (['F2','F3'].includes(e.code) && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      if (!e.repeat) parent.stepCopyStudy(e.code,e.shiftKey);
    }
  },true);
})();
