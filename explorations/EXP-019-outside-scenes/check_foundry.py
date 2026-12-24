"""Run after build.py. Compare workshop inputs, hand-offs and payments with r1."""
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
release = Path(sys.argv[1]).resolve()/'public/index.html'
out = here.parents[1]/'.tmp/kiln'
out.mkdir(exist_ok=True)


def visit(browser, file, touch=False, motion=False, plain=False):
    size = dict(width=760, height=703) if touch else dict(width=1440, height=810)
    page = browser.new_page(viewport=size, offline=True, has_touch=touch,
                            reduced_motion='no-preference' if motion else 'reduce')
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(file.as_uri()+'?seed=24'+('&workshop=plain' if plain else ''))
    if file.name != 'workshop.html':
        page.click('#enter')
        page.wait_for_function('!Front.active&&!anim')
        page.evaluate("""()=>{
          const r=Voyage.run;
          r.hero.hp=31;r.gold=48;r.open=['5A'];Voyage.sync(state);
          if(!Journey.pass(state,'5A'))throw Error('5A');
          cross(false)
        }""")
    page.wait_for_function('!anim&&state.screen==="shop"')
    page.mouse.move(2, 2)
    return page, errors


def controls(browser, file, touch):
    page, errors = visit(browser, file, touch)
    trace = []

    def record():
        trace.append(page.evaluate("""()=>[state.screen,state.gold,state.heartL,state.sold,
            state.counter,state.picked,state.dish,Voyage.run.random,Voyage.run.shelf,
            Voyage.run.hero.items,Array.from(ui.querySelectorAll('[data-key]'),el=>[
              el.dataset.key,el.style.cssText,el.getAttribute('aria-label'),el.disabled])]"""))

    def press(*keys):
        for k in keys:
            (page.tap if touch else page.click)('[data-key="'+k+'"]')
            record()

    def confirm(key):
        el = page.locator('[data-key="'+key+'"]')
        if touch:
            el.tap()
            el.tap()
        else:
            el.dblclick()
        record()

    record()
    if file.name=='workshop.html' and touch:
        page.evaluate('fadeName(performance.now()+3000)')
        assert page.screenshot(path=out/'touch.png') == page.screenshot()
    press('pick2')
    page.keyboard.press('Escape')
    record()
    assert page.evaluate('state.picked==null&&state.gold===48')
    press('forge','cancelDish','redrawBlood','cancelDish')
    assert page.evaluate('state.heartL===31&&!state.dish')
    confirm('pick0')
    assert page.evaluate('state.sold.includes(0)&&state.gold===40')
    confirm('pick4')
    assert page.evaluate('state.heartL===24&&Voyage.run.stash.length===2')
    press('forge')
    confirm('mod-shield')
    assert page.evaluate('state.gold===34&&state.counter==="forge"')
    press('again','cancelDish','redrawGold','resupply','redrawBlood','resupply')
    assert page.evaluate('state.gold===30&&state.heartL===20&&!state.sold.length')
    press('leave')
    assert page.evaluate('state.screen==="map"')
    assert not errors, errors
    page.close()
    return trace


def frames(browser, file, name):
    page, errors = visit(browser, file, motion=True, plain=name=='plain')
    # Hold scene time at identical poses. Sample actual draws and original
    # Keeper state without relying on the browser's scheduling jitter.
    page.evaluate('()=>{window.requestAnimationFrame=()=>0}')
    page.wait_for_timeout(150)
    page.evaluate("""()=>{
      fadeName(performance.now()+3000);time=3;draw();
      const original=Keeper.motion;
      Keeper.motion=(a,b)=>window.pose=original(a,b)
    }""")
    trace, shots = [], {}

    def sample(key):
        shots[key] = page.screenshot(path=out/(name+'-'+key+'.png'))

    sample('idle')
    for kind, choice, duration in [('forge','mod-shield',4.18),('buy','pick4',2.54)]:
        page.evaluate("""key=>{
            if(key.startsWith('mod-'))choose('forge');
            choose(key);choose(key,false,null,true)
        }""", choice)
        assert page.evaluate('[anim.kind,anim.duration]') == [kind,duration]
        for phase in (.08,.17,.3,.4,.49,.61,.68,.72,.81,.913,.97):
            trace.append(page.evaluate("""p=>{
              anim.p=p;time=anim.from+p*anim.duration;draw();
              return [pose,state.heartL,state.gold,state.sold,Inscriptions.count]
            }""", phase))
            if (kind,phase) in [('forge',.3),('forge',.49),('buy',.4)]:
                sample(kind+str(round(100*phase)))
        page.evaluate('finish()')
    assert page.evaluate('state.gold===42&&state.heartL===24')
    assert not errors, errors
    page.close()
    return trace, shots


with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome')
    for touch in (True,False):
        expected = controls(browser, release, touch)
        assert expected == controls(browser, here/'workshop.html', touch)
        print('tap' if touch else 'mouse', len(expected), 'matched states', flush=True)
    old, original = frames(browser, release, 'before')
    plain, check = frames(browser, here/'workshop.html', 'plain')
    new, updated = frames(browser, here/'play.html', 'after')
    assert old == plain == new
    assert check == original
    assert all(original[k]!=updated[k] for k in original)
    print(len(old), 'poses matched, baseline pixel check:', list(check), flush=True)
    browser.close()
