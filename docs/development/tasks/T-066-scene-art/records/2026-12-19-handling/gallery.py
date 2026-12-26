"""Check the independent EXP-011 fixtures and their published stills.
--capture changes only the new inscription.png in each page's proofs folder."""
from playwright.sync_api import sync_playwright
import shots as s
from pathlib import Path
import sys
root=s.here.parents[5]/'explorations/EXP-011-scenes'
cases={'pack':['VSL-0005'],'workshop':['pick2'],'forge':[], 'loot':['pick0'],
       'blade':['gift'],'tide':['gift'],'court':['hone']}
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge')
    p=browser.new_page(offline=True,viewport={'width':1280,'height':720},reduced_motion='reduce')
    p.set_default_timeout(4200)
    p.on('pageerror',lambda e:s.errors.append(e.stack))
    p.on('request',lambda r:s.errors.append(r.url) if not r.url.startswith(('blob:','data:','file:')) else None)
    for name,keys in cases.items():
        p.goto((root/name/'index.html').as_uri(),wait_until='commit')
        p.wait_for_function("typeof state==='object' && !Front.active && !anim")
        def hit(key):
            p.locator('[data-key="'+key+'"]').first.click(force=True)
            p.wait_for_function('!anim')
        for key in keys:hit(key)
        if name=='court':
            target=p.evaluate("Journey.items(state)[0].id")
            hit(target)
        p.mouse.move(2,2)
        p.wait_for_timeout(120)
        print(name,p.evaluate("[state.picked,state.target,Array.from(document.querySelectorAll('.itemText div')).map(e=>e.dataset.item)]"),flush=True)
        assert not s.errors,s.errors
        assert p.evaluate("""()=>{
          const el=document.querySelectorAll('.itemText');
          if(el.length!==1||!el[0].querySelector('span'))return false;
          const lines=[...el[0].querySelectorAll('div')];
          return lines.every(i=>i.querySelector('span').textContent===packSample[i.dataset.item].desc)
        }"""),name
        out=root/name/'proofs'/'inscription.png' if '--capture' in sys.argv else s.tmp/('g-'+name+'.png')
        p.screenshot(path=out)
    browser.close()
