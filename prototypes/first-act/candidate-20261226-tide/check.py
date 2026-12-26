"""Offline 5C checks. Optionally compare with T-082's approved play.html."""
import hashlib
import json
from pathlib import Path
from runpy import run_path
import sys
from playwright.sync_api import sync_playwright

from build import HERE, VERSION, review

OUT = HERE.parents[2] / '.tmp' / 'T076-20261226-causeway'
GAME = HERE / 'dist/public/index.html'
DESK = HERE / 'dist/review/index.html'
APPROVED = '531c2330327e630ff698dabef1f57dc0b3b962f80b37c6d441a40bc39f04867f'


def unchanged(raw, version):
    s = raw.decode().replace('content="' + version + '"', 'content="VERSION"')
    start = s.index('  const Stag=(()=>{', s.index('const Rites=(()=>{'))
    end = s.index('  })();', s.index('    return {scene,lamp,content,lampDetail,surface', start))
    paint = s.index('    const wave=round(3*sin(t*1.16)', s.index('const Tide=(()=>{'))
    price = s.index('    const ok=enough(s),dx=', paint)
    return s[:start], s[end:paint], s[price:]


def open_page(browser, source, touch=False, reduce=False, suffix=''):
    width = 1024 if touch else 1280
    page = browser.new_page(offline=True, has_touch=touch,
                            viewport=dict(width=width, height=width*9//16),
                            reduced_motion='reduce' if reduce else 'no-preference')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda r: errors.append(r.url[:100]))
    page.on('console', lambda m: errors.append(m.text[:120]) if m.type == 'error' else None)
    page.set_default_timeout(15000)
    page.goto(source.resolve().as_uri() + suffix)
    return page, errors


def visit(page, hp):
    page.evaluate("""hp=>{
      state=Journey.reset();
      const r=Voyage.run;
      r.hero.hp=hp; r.open=['5C']; Voyage.sync(state);
      if(!Journey.pass(state,'5C'))throw Error('5C');
      cross(false)
    }""", hp)
    page.wait_for_function("!anim && state.screen==='tide'")


def frames(browser, source, suffix, parallel=False):
    page, errors = open_page(browser, source, reduce=True, suffix='?seed=24'+suffix)
    page.click('#enter')
    page.wait_for_function('!Front.active && !anim')
    visit(page, 31)
    # Paint only the game canvas, excluding the r1/r4 DOM typography and HUD.
    result = page.evaluate("""async parallel=>{
      const canvas=$('paint'), hashes=[];
      if(parallel)Rites.Stag.causeway=null;
      quiet=false; Tide.arrive(0);
      for(const [armed,kind,p,t] of [[false,null,0,3.4],[true,'ready',.5,4],[true,null,0,4.5],
          ...[.15,.32,.44,.45,.48,.49,.56,.61,.73,.81,.93].map(p=>[true,'flood',p,5+3.42*p])]){
        c.clearRect(0,0,1600,900);
        Tide.paint({...state,armed},t,'',kind?{kind,p}:null);
        hashes.push(crypto.subtle.digest('SHA-256',c.getImageData(0,0,canvas.width,canvas.height).data));
      }
      return (await Promise.all(hashes)).map(a=>Array.from(new Uint8Array(a)))
    }""", parallel)
    assert not errors, errors
    page.context.close()
    return result


def interact(browser, source, touch):
    page, errors = open_page(browser, source, touch, suffix='?seed=24')
    hit = page.tap if touch else page.click
    hit('#enter')
    page.wait_for_function("!Front.active && state.screen==='map' && !anim")
    current = source == GAME
    assert page.evaluate('!!Rites.Stag.causeway') == current
    trace = []

    def record():
        page.wait_for_function('!anim')
        trace.append(page.evaluate("""[state.screen,state.armed,state.heartL,state.gold,state.next,
          Voyage.run.stash.map(v=>v.n),Voyage.run.random,Voyage.run.path,
          Array.from(document.querySelectorAll('[data-key]'),b=>[b.dataset.key,b.style.cssText,b.disabled])]"""))

    def point(key, x, y):
        w = page.viewport_size['width']
        pos = [round(x*w/1600), round(y*w/1600)]
        assert page.evaluate("([x,y])=>document.elementFromPoint(x,y).closest('[data-key]')?.dataset.key", pos)==key
        (page.touchscreen.tap if touch else page.mouse.click)(*pos)
        record()

    visit(page, 7)
    record()
    assert page.locator('[data-key=seal]').is_disabled()
    hit('[data-key=leave]')
    record()
    assert page.evaluate("state.heartL===7 && state.screen==='map' && Voyage.run.stash.length===0")
    visit(page, 31)
    record()
    point('gift', 542 if current else 600, 419)
    assert page.evaluate("state.armed && state.heartL===31")
    point('claw', 990 if current else 961, 378)
    assert page.evaluate("!state.armed && state.heartL===31")
    point('claw', 994 if current else 961, 586 if current else 470)
    assert page.evaluate("state.armed")
    hit('[data-key=seal]')
    assert page.evaluate("anim.kind==='flood' && anim.duration===3.42 && Voyage.run.hero.hp===31")
    page.evaluate("choose('seal')")
    record()
    assert trace[-1][0]=='map' and trace[-1][2]==24 and trace[-1][5]==[12,17]
    assert not errors, errors
    page.context.close()
    return trace


def replay(browser):
    page, errors = open_page(browser, GAME)
    assert page.evaluate('!!Rites.Stag.causeway')
    page.wait_for_function('BL.cards.slice(1).every(v=>Voyage.forms.render(v.n,54).ink && Voyage.forms.render(v.n,88,.2).ink)')
    audit = run_path(str(HERE.parent/'release-20261221-r3/check.py'))['AUDIT']
    assert page.evaluate(audit) == [73,92,18,73]
    battles = json.loads(review.LOG.read_bytes())['battles']
    counts = page.evaluate("""battles=>battles.map(b=>{
      const game=BL.fight(b.spec,BL.enemy(BL.nodes[b.node].type));
      for(const hit of b.inputs){
        game.advance(hit.t);
        if(!game.click(hit.uid))throw Error('click '+b.node);
      }
      game.advance(80);
      if(JSON.stringify(game.events)!==JSON.stringify(b.events))throw Error('events '+b.node);
      return game.events.length;
    })""", battles)
    assert len(counts)==4 and sum(counts)==153
    assert not errors, errors
    page.context.close()
    print('No query: causeway, 73 items / 92 orientations, battle events', counts, flush=True)


def compare_desk(browser, touch):
    p, errors = open_page(browser, DESK, touch)
    hit = p.tap if touch else p.click
    p.wait_for_function("!loading && id==='5C' && $('mask').hidden")
    assert '听潮候选' in p.title() and '断阶' in p.title()
    assert p.evaluate('document.body.scrollWidth <= innerWidth')
    child = p.locator('iframe').element_handle().content_frame()
    child.wait_for_function("state.screen==='tide' && !anim && time>2.5")
    hit('#pause')
    def snap():
        return child.evaluate("""[reviewTime.now(),time,JSON.stringify(Voyage.run),
          JSON.stringify(state),$('paint').toDataURL()]""")
    a = snap()
    if not touch:
        p.mouse.move(1,1)
        p.wait_for_timeout(180)
        p.screenshot(path=OUT/'review-causeway.png')
    hit('#compare')
    b = snap()
    assert p.url.endswith('#5C~r4') and a[:-1]==b[:-1] and a[-1]!=b[-1]
    if not touch:
        p.mouse.move(1,1)
        p.screenshot(path=OUT/'review-parallel.png')
        p.keyboard.press('v')
    else:
        hit('#compare')
    assert a==snap() and p.url.endswith('#5C')
    hit('#step')
    assert abs(snap()[0]-a[0]-1000/60)<.001
    hit('#compare')
    p.evaluate("""()=>Object.defineProperty(navigator,'clipboard',{value:{
        writeText:async text=>{window.copied=text}
    }})""")
    hit('#copy')
    feedback = p.evaluate('window.copied')
    assert '听潮候选' in feedback and 'r4 并列' in feedback and feedback.endswith('#5C~r4')
    p.reload()
    p.wait_for_function("!loading && id==='5C' && cue.parallel")
    hit('#replay')
    p.wait_for_function("!loading && id==='5C' && cue.parallel")
    assert not p.frames[1].evaluate('!!Rites.Stag.causeway')
    p.evaluate("desk.go('tide')")
    p.wait_for_function("!loading && frame.contentWindow.reviewInfo().animation==='flood'")
    hit('#pause')
    flight = p.frames[1].evaluate('[time,anim.p,Voyage.run.hero.hp]')
    hit('#compare')
    assert p.frames[1].evaluate('[time,anim.p,Voyage.run.hero.hp]')==flight
    hit('#compare')
    hit('#pause')
    p.frames[1].wait_for_function("state.screen==='map'&&!anim")
    assert p.frames[1].evaluate("Voyage.run.hero.hp") == flight[2]-7
    assert p.frames[1].evaluate('Voyage.run.stash.slice(-2).map(p=>p.n)') == [12,17]
    assert not errors, errors
    p.context.close()


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    r4 = review.read_r4()
    base = OUT / 'original-r4.html'
    base.write_bytes(r4)
    assert unchanged(GAME.read_bytes(), VERSION) == unchanged(r4, review.VERSION)
    for key, digest in json.loads((HERE/'sha256.json').read_bytes()).items():
        assert hashlib.sha256((HERE/'dist'/key).read_bytes()).hexdigest() == digest
    with sync_playwright() as api:
        b = api.chromium.launch(channel='chrome')
        print('Offline Chrome', b.version, flush=True)
        replay(b)
        original = frames(b, base, '')
        assert original == frames(b, GAME, '', parallel=True)
        new = frames(b, GAME, '')
        assert all(x!=y for x,y in zip(new, original))
        print('r4 parallel frames matched:',len(original),flush=True)
        if len(sys.argv)>1:
            approved = Path(sys.argv[1])
            assert hashlib.sha256(approved.read_bytes()).hexdigest()==APPROVED
            assert new == frames(b, approved, '&tide=causeway')
            print('Approved T-082 frames matched:',len(new),flush=True)
        for touch in (False, True):
            baseline = interact(b, base, touch)
            trial = interact(b, GAME, touch)
            assert baseline==trial, [(i,a,b) for i,(a,b) in enumerate(zip(baseline,trial)) if a!=b][:1]
            print('5C 7 L / 31 to 24 L + [12,17], touch:', touch, flush=True)
            compare_desk(b, touch)
            print('Compare / replay / copy / step / collect, touch:', touch, flush=True)
        b.close()
