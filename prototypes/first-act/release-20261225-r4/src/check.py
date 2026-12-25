"""Offline Chrome regression, run after build.py. Only the battle uses replay inputs."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
import sys

here = Path(__file__).resolve().parent
out = here.parents[1] / ".tmp/exp019"
out.mkdir(parents=True, exist_ok=True)
baseline = Path(sys.argv[1]).resolve() / "public/index.html"
candidate = here / "play.html"
log = Path("D:/bloodletting/docs/development/tasks/T-076-demo-coordination/records/2026-12-21-act1-battle.json")
battle = json.loads(log.read_bytes())["battles"][0]


def play(browser, file, width, touch, quiet=True):
    p = browser.new_page(viewport=dict(width=width, height=width*9//16), offline=True,
                         has_touch=touch, reduced_motion="reduce" if quiet else "no-preference")
    p.set_default_timeout(8000)
    errors = []
    p.on("pageerror", lambda error: errors.append(str(error)))
    p.on("requestfailed", lambda req: errors.append(req.url[:80]))
    p.goto(file.as_uri()+"?seed=24")
    ev = p.evaluate
    wait = p.wait_for_function

    def key(k):
        return p.locator(f'[data-key="{k}"]')

    def press(k):
        button = key(k)
        (button.tap if touch else button.click)()
        wait("!anim")

    def frame(name):
        return p.screenshot(path=out/f"{width}-{name}.png")

    def geometry():
        return ev("""Array.from(document.querySelectorAll('[data-key]'),
            el=>[el.dataset.key,el.getBoundingClientRect().toJSON(),el.ariaLabel])""")

    (p.tap if touch else p.click)("#enter")
    wait('!Front.active && !anim && state.screen==="map"')
    assert ev("state.next.join()") == "1A,1B"
    p.wait_for_timeout(450)
    boxes = geometry()
    def unchanged(name):
        if not quiet:
            return
        if file == baseline:
            frame(name)
        else:
            assert frame("candidate-"+name) == (out/f"{width}-{name}.png").read_bytes()

    unchanged("map")
    press("2B")
    assert ev("pin==='2B' && state.screen==='map' && !Voyage.run.path.length")
    unchanged("locked")
    press("pack")
    item = "VSL-0015~1"
    layout = "state.units.map(m=>[m.uid,m.x,m.y,m.r])"
    initial = ev(layout)
    if not touch:
        rect = key(item).bounding_box()
        p.mouse.move(rect["x"]+rect["width"]/2, rect["y"]+rect["height"]/2)
        p.mouse.down()
        p.mouse.move(12, 12, steps=5)
        assert ev("drag.refit && drag.moving")
        p.mouse.up()
        assert ev(layout) == initial
    if ev("state.picked") != item:
        press(item)
    press("details")
    assert ev("state.details")
    press("details")
    press("pocket-0")
    assert ev("state.stash.length===1")
    press("undo")
    assert ev(layout) == initial
    press("ready")
    assert ev("state.screen==='map'")
    press("1A")
    events = ev("""inputs=>{
      const r=Voyage.run;
      for(const i of inputs){r.game.advance(i.t);if(!r.game.click(i.uid))throw Error(i.uid)}
      r.game.advance(80);
      if(!r.settle()||!r.report.win)throw Error('battle');
      Voyage.finished();
      return r.report.events;
    }""", battle["inputs"])
    assert events == battle["events"]
    wait("state.screen==='loot'&&!anim", timeout=20000)
    gains = ev("[Voyage.run.loot,state.gold,state.heartL]")
    assert gains[1] == battle["cash"]
    variant = "new" if file == candidate else "old"
    def capture(scene):
        if quiet:
            frame(variant+"-"+scene)

    def reading():
        return ev("""()=>{
          const text=document.querySelector('.prize .effectBody');
          return !!text && text.textContent===Journey.prize(state).desc
        }""")

    press("pick0")
    capture("loot")
    assert reading() == (file == candidate)
    press("lens")
    assert reading() == (file == baseline)
    assert ev("state.lens")
    if file == candidate:
        press("pick1")
        assert reading()
        press("pick0")
        assert reading()
        p.keyboard.press("i")
        assert not reading()
    press("lens")
    press("pick0")
    assert ev("state.picked===null")
    press("coins" if touch else "pick0")
    press("claim")
    wait("state.screen==='map'&&!anim")
    result = ev("[state.at,state.next,state.gold,state.heartL,Voyage.run.stash.map(v=>v.n)]")
    assert result == ["1A", ["2A","2B"], gains[1]+(5 if touch else 0), gains[2],
                      [] if touch else [gains[0][0]]], result
    unchanged("returned")
    if quiet:
        # Isolate the rest screen after the verified reward. Only the route is
        # shortened here. Keep the real hero, original scene and confirmation.
        ev("""()=>{
          Voyage.run.open=['3C'];
          Voyage.sync(state);
          if(!Journey.pass(state,'3C'))throw Error('rest');
          cross(false)
        }""")
        capture("rest")
        boxes.append(geometry())
        press("heal")
        capture("heal")
        press("heal")
        assert ev("state.picked===null && state.heartL") == gains[2]
        press("heal")
        press("tend")
        wait("state.screen==='map'&&!anim")
        assert ev("[state.heartL,state.maxL,state.gold]") == [60,60,result[2]]
        ev("""()=>{
          Voyage.run.open=['7A'];
          Voyage.sync(state);
          Journey.pass(state,'7A');
          cross(false)
        }""")
        assert key("heal").is_disabled()
        assert key("tend").count()==0
        # Low health fixture separates a 40% restore from a refill to max.
        ev("Voyage.run.hero.hp=12; Voyage.sync(state); update(); draw()")
        press("heal")
        press("tend")
        wait("state.screen==='map'&&!anim")
        assert ev("[state.heartL,state.maxL,state.gold]") == [36,60,result[2]]
    if file == candidate and not quiet:
        key("2A").click()
        assert ev("anim.kind==='sail' && anim.duration===.96 && !anim.holdSeconds")
        wait("!anim && state.screen!=='map'")
    assert not errors, errors
    print(file.name, width, touch, quiet, gains, result, flush=True)
    p.context.close()
    return boxes, gains, result, events


def verify_entry(browser, width, touch):
    p = browser.new_page(viewport=dict(width=width, height=width*9//16), offline=True,
                         has_touch=touch, reduced_motion="no-preference")
    errors = []
    p.on("pageerror", lambda error: errors.append(str(error)))
    p.goto(candidate.as_uri()+"?seed=24")
    ev = p.evaluate
    wait = p.wait_for_function
    hit = p.tap if touch else p.click
    hit("#enter")
    wait('!Front.active && !anim && state.screen==="map"')
    # Observe the actual map clock until handoff, including attempts to change selection.
    ev("""()=>{
      window.samples=[];
      function sample(){
        if(anim?.kind==='sail'){
          samples.push([time-anim.from,anim.p,Voyage.run.stage,Voyage.fighting,
                        Voyage.run.path.length,anim.to,Number($('curtain').style.opacity)]);
        }
        if(!Voyage.fighting)requestAnimationFrame(sample);
        else window.enteredAt=time;
      }
      sample()
    }""")
    target = "1B" if touch else "1A"
    hit(f'[data-key="{target}"]')
    start = ev("anim.from")
    hit('[data-key="1A"]' if touch else '[data-key="1B"]')
    p.keyboard.press("b")
    wait("anim?.p>=.69")
    p.screenshot(path=out/f"{width}-seal.png")
    wait("window.enteredAt!==undefined")
    samples = ev("samples")
    elapsed = ev("enteredAt")-start
    assert 1.65-1e-6 <= elapsed <= 1.751, elapsed
    assert all(s[2:6] == ["map", False, 0, target] for s in samples)
    lit = [s[0] for s in samples if abs(s[1]-.7)<1e-6 and s[6]==0]
    assert lit and lit[-1]-lit[0] >= .48, lit
    assert any(s[6] > .5 for s in samples)
    assert ev("Voyage.run.path") == [target]
    assert not errors, errors
    print(width, target, "handoff", round(elapsed,3), "lit samples", len(lit), flush=True)
    p.context.close()


with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    for w, tap in [(1024, True), (1280, False)]:
        verify_entry(browser, w, tap)
        reference = play(browser, baseline, w, tap)
        comparison = play(browser, candidate, w, tap)
        assert reference == comparison
    play(browser, candidate, 1280, False, False)
    browser.close()
