"""Chrome / Playwright smoke check on the r2 release. Optional battle logs."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
import sys
import hashlib

def cover(browser, web, width, touch):
    p = browser.new_page(viewport=dict(width=width, height=width*9//16),
                         offline=True, has_touch=touch,
                         reduced_motion="reduce" if touch else "no-preference")
    p.set_default_timeout(6000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("requestfailed", lambda r: errors.append(r.url[:80]))
    p.goto(web.as_uri()+"?seed=24")
    hit = p.tap if touch else p.click
    wait, ev = p.wait_for_function, p.evaluate
    ev("document.fonts.ready")
    wait("Front.active && !document.querySelector('#cover').hidden")
    assert p.inner_text('#enter') == '开始游戏'
    assert ev("""Array.from(document.querySelectorAll('#cover button')).every(e=>{
      const r=e.getBoundingClientRect();
      return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight
        &&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    })""")
    before = p.screenshot()
    p.wait_for_timeout(350)
    assert (before == p.screenshot()) == touch
    if touch:
        for k in "09876452":
            p.keyboard.press(k)
            assert p.screenshot() == before

    for _ in range(2):
        audible = ev("Front.audible")
        hit("#bell")
        assert ev("Front.audible") != audible
    hit("#mix-pendant")
    wait("!$('act-mix').hidden")
    hit("#mix-close")
    assert ev("$('act-mix').hidden")
    hit("#motion")
    assert ev("quiet") != touch
    hit("#motion")
    assert ev("quiet") == touch
    hit("#expand")
    wait("!!document.fullscreenElement")
    hit("#expand")
    wait("!document.fullscreenElement")
    hit("#manual")
    title = p.inner_text("#leaf")
    hit("#next")
    assert title and p.inner_text("#leaf") != title
    hit("#prev")
    assert p.inner_text("#leaf") == title
    hit("#shut")
    hit("#ebbOpen")
    p.wait_for_selector("#ebbShelf[open]")
    hit("#ebbClose")
    hit("#enter")
    wait("!Front.active && !anim && state.screen==='map'")
    state = ev("JSON.stringify(state)")
    p.keyboard.press("Escape")
    wait("Front.active")
    assert p.inner_text("#enter") == "继续旅程"
    assert ev("getComputedStyle($('cover')).opacity") == "1"
    if touch:
        hit("#seal")
    else:
        p.locator("#enter").focus()
        p.keyboard.press("Enter")
    wait("!Front.active && !anim && state.screen==='map'")
    assert ev("JSON.stringify(state)") == state
    if not touch:
        p.click('[data-key="1B"]')
        assert ev("anim.kind==='sail' && anim.duration===1.65 && anim.holdSeconds===.69")
        wait("Voyage.run.stage==='fight'")
    assert not errors, errors
    print("title", width, "OK")
    p.context.close()


here = Path(__file__).resolve().parent
root = Path(sys.argv[1])
logs = [json.loads(Path(p).read_bytes()) for p in sys.argv[2:]]
with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome')
    for file, expected in json.loads((here / 'sha256.json').read_bytes()).items():
        path = root / file
        assert hashlib.sha256(path.read_bytes()).hexdigest() == expected
        page = browser.new_page(offline=True, viewport={'width':1024,'height':576})
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.on('requestfailed', lambda req: errors.append(req.url[:100]))
        page.on('request', lambda req: errors.append(req.url[:100]) if req.url.startswith(('http:', 'https:')) else None)
        page.goto(path.resolve().as_uri())
        page.set_default_timeout(6500)
        if errors: raise RuntimeError(errors)
        assert page.evaluate('document.querySelector("meta[name=bloodletting-version]").content')=='act1-20261221-r2'
        page.wait_for_function('EbbItems.list.every(v => Voyage.forms.render(v.n,54).ink && Voyage.forms.render(v.n,88,1).ink)')
        assert page.locator('#enter').inner_text() == '开始游戏'
        assert not page.locator('.five, #salvage, #folio').count()
        result = page.evaluate("""logs => {
          let views=0, relics=0;
          for (const v of EbbItems.list) {
            if(v.relic) relics++;
            for(const turn of v.wide ? [false,true] : [false]) {
              const art=Voyage.forms.render(v.n,54,.05,turn);
              const shot=(f,w=false)=>art.paint(f,w).toDataURL();
              const base=shot(0), half=shot(.5), full=shot(1);
              if(!art.ink || full===shot(1,true) || base!==shot(0) ||
                 (v.relic ? (base!==full || half!==base) : (base===half || half===full || full===base))) throw Error(v.name);
              views++;
            }
          }
          const totals=logs.map(log => {
            let count=0;
            for(const b of log.battles){
              const match=BL.fight(b.spec,BL.enemy(BL.nodes[b.node].type));
              for(const input of b.inputs){match.advance(input.t); if(!match.click(input.uid)) throw Error(b.node)}
              match.advance(80);
              if(JSON.stringify(match.events)!==JSON.stringify(b.events)) throw Error('Replay '+b.node);
              count+=match.events.length;
            }
            return count;
          });
          return [EbbItems.list.length,views,relics,totals];
        }""", logs)
        assert result[:3] == [56,70,15], result
        assert result[3] == [153] * len(logs), result
        assert page.evaluate('document.fonts.ready.then(()=>[...document.fonts].filter(f=>f.status==="loaded").map(f=>f.family).sort().join())') == 'EbbPixel,Finial16,Jacquard24'
        assert page.evaluate("['bottle','chain','crack','ready','vein','activate'].every(name=>!!ActBank[name])")
        if file.startswith('public'):
            page.click('#bell')
            page.click('#bell')
            assert page.evaluate('!ActAudio.failed')
        page.click('#ebbOpen')
        page.wait_for_selector('#ebbShelf[open]')
        page.click('#ebbClose')
        page.click('#enter')
        page.wait_for_function('!Front.active && !anim && state.screen==="map"')
        assert not errors, errors
        print(file, result, browser.version)
        page.context.close()
        cover(browser, path.resolve(), 1024, True)
        cover(browser, path.resolve(), 1280, False)
    browser.close()
