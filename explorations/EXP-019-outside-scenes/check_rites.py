"""Offline comparison of the two special nodes with the pinned r1 game."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys

here = Path(__file__).resolve().parent
out = here.parents[1]/'.tmp/rites'
out.mkdir(parents=True,exist_ok=True)


def check(browser, file, touch, updated):
    width = 1024 if touch else 1280
    page = browser.new_page(offline=True, has_touch=touch, reduced_motion='reduce',
                            viewport=dict(width=width,height=width*9//16))
    errors, trace = [], []
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_default_timeout(6000)
    page.goto(file.resolve().as_uri()+'?seed=24')
    click = page.tap if touch else page.click
    click('#enter')
    wait, ev = page.wait_for_function, page.evaluate
    wait("!Front.active&&!anim")
    def record():
        trace.append(ev("""()=>[state.screen,state.heartL,state.gold,state.maxL,state.extra,
            state.heart,state.bottle,state.marks,state.armed,Voyage.run.stash.map(m=>m.n),
            Array.from(document.querySelectorAll('[data-key]'),e=>[e.dataset.key,e.style.cssText,e.disabled])]"""))
    def visit(node, hp=31):
        # Reset between branches. Only the approach path and starting hp are shortened.
        ev("""([node,hp])=>{
          state=Journey.reset();
          const r=Voyage.run;
          r.hero.hp=hp;r.open=[node];Voyage.sync(state);
          if(!Journey.pass(state,node))throw Error(node);
          cross(false)
        }""",[node,hp])
        record()
    def press(*keys):
        for key in keys:
            click('[data-key="'+key+'"]')
            wait('!anim')
            record()
    def shot(name):
        if not touch:
            page.mouse.move(1,1)
            page.wait_for_timeout(250)
            dest=out/(name+('-new' if updated else '-old')+'.png')
            frame = page.screenshot(path=dest)
            if name in ('tide','temple'):
                assert frame == page.screenshot()
    visit('5C',7)
    assert page.locator('[data-key=seal]').is_disabled()
    press('leave')
    assert ev('state.heartL===7 && state.screen==="map"')
    visit('5C')
    shot('tide')
    press('gift','claw')
    assert ev('!state.armed && state.heartL===31')
    press('claw')
    shot('raised')
    press('seal')
    assert ev('state.heartL===24 && Voyage.run.stash.length===2')
    visit('4A')
    shot('temple')
    press('heart')
    shot('hearts')
    press('back','bottle')
    shot('bottles')
    press('back','leave')
    assert ev('state.heartL===31 && state.screen==="map"')
    for axis in ('heart','bottle'):
        visit('4A')
        press(axis,'transfer','accept')
        assert ev('state.heartL===26')
        press('offer0','accept')
        assert ev('state.screen==="map"')
        visit('4A')
        press(axis,'offer1','accept')
        assert ev('state.screen==="arrange" && state.gold===8')
        press('ready')
        assert ev('state.screen==="map"')
    assert not errors,errors
    page.close()
    print(file.name,width,len(trace),flush=True)
    return trace


with sync_playwright() as api:
    b=api.chromium.launch(channel='chrome')
    for touch in (False,True):
        reference=check(b,Path(sys.argv[1])/'public/index.html',touch,False)
        assert reference==check(b,here/'play.html',touch,True)
    b.close()
