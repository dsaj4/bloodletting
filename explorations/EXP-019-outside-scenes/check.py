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
log = next(here.parents[1].glob("docs/development/tasks/T-076-*/records/2026-12-21-act1-battle.json"))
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
    if quiet:
        if file == baseline:
            frame("r1")
        else:
            lit = frame("lit")
            p.keyboard.press("j")
            assert frame("off") == (out/f"{width}-r1.png").read_bytes()
            p.keyboard.press("j")
            assert frame("on") == lit != (out/f"{width}-off.png").read_bytes()
            assert boxes == geometry()
    press("2B")
    assert ev("pin==='2B' && state.screen==='map' && !Voyage.run.path.length")
    if quiet:
        frame("locked" if file == baseline else "inspect")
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
    press("pick0")
    press("lens")
    assert ev("state.lens")
    press("lens")
    press("pick0")
    assert ev("state.picked===null")
    press("coins" if touch else "pick0")
    press("claim")
    wait("state.screen==='map'&&!anim")
    result = ev("[state.at,state.next,state.gold,state.heartL,Voyage.run.stash.map(v=>v.n)]")
    assert result == ["1A", ["2A","2B"], gains[1]+(5 if touch else 0), gains[2],
                      [] if touch else [gains[0][0]]], result
    if quiet:
        frame("returned-r1" if file == baseline else "returned")
    if file == candidate and quiet:
        p.goto(file.as_uri()+"?seed=24&view=original")
        (p.tap if touch else p.click)("#enter")
        wait('!Front.active && !anim && state.screen==="map"')
        p.keyboard.press("j")
        press("1B")
        assert ev("Voyage.run.path.join()==='1B' && Voyage.fighting")
    assert not errors, errors
    print(file.name, width, touch, quiet, gains, result, flush=True)
    p.context.close()
    return boxes, gains, result, events


with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    for w, tap in [(1024, True), (1280, False)]:
        reference = play(browser, baseline, w, tap)
        comparison = play(browser, candidate, w, tap)
        assert reference == comparison
    play(browser, candidate, 1280, False, False)
    browser.close()
