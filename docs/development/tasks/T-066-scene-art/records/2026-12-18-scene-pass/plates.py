"""Capture only the new EXP-011 cover frames. Use --capture to write them."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parent
root = base.parents[5]/"explorations/EXP-011-scenes"
errors = []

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
    shot("map/wake")
    p.close()
    visit("workshop")
    shot("workshop/trade")
    key("pick2")
    p.clock.run_for(608)
    p.locator('[data-key="pick2"]').dblclick(force=True)
    p.clock.run_for(1200)
    assert p.evaluate("anim.kind==='buy'&&state.gold===4")
    shot("workshop/reach")
    p.close()
    visit("forge")
    p.locator('[data-key="forge"]').dblclick(force=True)
    for dt,name in [(1040,"swallow"),(1120,"glow"),(1264,"return")]:
        p.clock.run_for(dt)
        assert p.evaluate("anim.kind==='forge'")
        shot("forge/"+name)
    p.close()
    visit("ledger")
    p.locator("#trail button").nth(4).click()
    p.mouse.move(3,3)
    shot("ledger/route")
    p.keyboard.press("Escape")
    p.keyboard.press("d")
    p.keyboard.press("i")
    assert p.locator("#trail button").count()==1
    shot("ledger/stop")
    p.close()
    b.close()
