"""Sample the standalone scenes. Keep the earlier baseline plates intact."""
from pathlib import Path
import os,sys
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parent
root = base.parents[5]/"explorations/EXP-011-scenes"
errors = []
tmp=base/'.tmp'
tmp.mkdir(exist_ok=True)
os.environ.update(TEMP=str(tmp),TMP=str(tmp))

def visit(scene):
    global p
    p = b.new_page(viewport=dict(width=1280,height=760),offline=True)
    p.on("pageerror",lambda e:errors.append(e.stack))
    p.set_default_timeout(6000)
    p.clock.install(time=1700000000)
    p.clock.pause_at(1700000002)
    p.goto((root/scene/"index.html").as_uri())
    p.wait_for_function("typeof state==='object'")
    p.mouse.move(3,3)
    p.clock.run_for(2240)

def shot(file):
    assert not errors,errors
    group,name=file.split("/")
    if "--capture" in sys.argv:
        p.screenshot(path=root/group/"proofs"/(name+".png"),clip=p.locator("#frame").bounding_box())
    print(file,flush=True)

def key(name):
    p.locator('[data-key="'+name+'"]').first.click(force=True)
    p.mouse.move(3,3)

with sync_playwright() as pw:
    b=pw.chromium.launch(channel="chrome")
    visit("map")
    assert p.evaluate("state.at==='1A'")
    p.locator('[data-key="2A"]').hover(force=True)
    p.clock.run_for(256)
    shot("map/sigil")
    p.close()
    visit("workshop")
    key("pick2")
    p.clock.run_for(608)
    assert p.evaluate("state.gold===12&&state.picked===2&&!ui.querySelector('[data-key=pay]')")
    shot("workshop/price")
    p.close()
    visit("loot")
    p.keyboard.press('Space')
    p.clock.run_for(304)
    key("pick0")
    p.clock.run_for(608)
    key("claim")
    p.clock.run_for(1120)
    assert p.evaluate("anim.kind==='claim'&&anim.origin.w>200")
    shot("loot/entry")
    p.close()
    b.close()
