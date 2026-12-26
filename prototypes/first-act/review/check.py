"""Exercise the review edition offline. Use --all for the complete catalog."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
tide = "--tide" in sys.argv
url = (root / "dist/index.html").as_uri()
if tide:
    url = (root.parent / "candidate-20261226-tide/dist/review/index.html").as_uri()
with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    p = browser.new_page(offline=True, viewport={"width":1280,"height":720}, reduced_motion="no-preference")
    p.set_default_timeout(12000)
    errors = []
    p.on("pageerror", lambda err: errors.append(str(err)[:190]))
    p.on("requestfailed", lambda req: errors.append(req.url[:80]))
    p.on("console", lambda msg: errors.append(msg.text[:180]) if msg.type == "error" else None)
    wait, ev = p.wait_for_function, p.evaluate

    def loaded(key):
        wait("!loading || $('status').textContent.includes('请重播')")
        assert ev("id") == key and not ev("loading"), (key, errors)
        assert not errors, (key,errors)

    def go(key):
        ev("key=>desk.go(key)", key)
        loaded(key)

    def child():
        return p.locator("#stage iframe").element_handle().content_frame()

    def screen():
        return ev("frame.contentWindow.reviewInfo()")

    p.goto(url)
    loaded("5C" if tide else "title")
    assert ev("profile.tide") == tide and "r4" in p.title()
    if tide:
        assert screen()["screen"]=="tide" and not ev("$('compare').hidden")
        p.click("#open")
    assert ev("!$('mask').hidden")
    all_ids = ev("Array.from(new Set(all().map(row=>row.id)))")
    assert len(all_ids)==132
    assert ev("['route','items','kits'].map(mode=>groups.filter(g=>g.mode===mode).flatMap(g=>g.records).length)") == [18,73,15]
    if "--all" in sys.argv:
        for key in all_ids:
            go(key)
            info = screen()
            if key.startswith(("VSL-","RLC-")):
                assert info["picked"].startswith(key+"~"), info
            if len(key)==2 and key[0].isdigit():
                assert info["node"]==key, info
            if info["screen"]=="fight" and key not in ("intro","warden","break"):
                wait("frame.contentWindow.reviewInfo().t>.02")
            print(key,info["screen"],info["picked"] or "", flush=True)
        assert not errors, errors
        print("All entries",len(all_ids))
    else:
        p.click('[data-id="2B"]')
        loaded("2B")
        child().click('[data-key="gift"]')
        child().wait_for_function("!anim && state.armed")
        child().click('[data-key="seal"]')
        child().wait_for_function("!anim && state.screen==='map'")
        assert child().evaluate("Voyage.run.stash.at(-1).n===9")
        p.click("#replay")
        loaded("2B")
        assert child().evaluate("!state.armed && !Voyage.run.stash.length")
        p.keyboard.press("]")
        loaded("5C")
        assert screen()["screen"]=="tide"
        p.reload()
        loaded("5C")
        p.click("#open")
        p.fill("#filter","沉底血祭碑")
        p.press("#filter","Enter")
        loaded("RLC-0003")
        assert screen()["picked"].startswith("RLC-0003")
        p.click("#swap")
        loaded("5C")
        p.keyboard.press("j")
        loaded("RLC-0003")
        go("charged")
        wait("frame.contentWindow.reviewInfo().t>6")
        p.click("#pause")
        old=screen()["t"]
        p.wait_for_timeout(250)
        assert screen()["t"] == old
        p.click("#step")
        assert 0 < screen()["t"]-old < .03
        p.click("#pause")
        wait("t=>frame.contentWindow.reviewInfo().t>t",arg=old+.1)
        p.keyboard.press("Backquote")
        assert ev("!$('mask').hidden")
        p.click('[data-id="break"]')
        loaded("break")
        wait("frame.contentWindow.reviewInfo().screen==='report'")
        go("bonus")
        p.wait_for_timeout(1300)
        assert screen()["screen"]=="bonus"
        child().click('[data-key="heart"]')
        child().click('[data-key="claim"]')
        child().wait_for_function("state.screen==='map'&&!anim")
        go("break")
        wait("frame.contentWindow.reviewInfo().animation==='pour'")
        wait("frame.contentWindow.reviewInfo().screen==='loot' && !frame.contentWindow.reviewInfo().animation")
        child().click('[data-key="pick0"]')
        child().click('[data-key="claim"]')
        child().wait_for_function("state.screen==='map'&&!anim")
        go("journal")
        with p.expect_download() as dl:
            child().click("#writeLog")
        assert dl.value.suggested_filename.endswith(".json")
        go("shelf")
        child().click("#toBoss")
        loaded("trial-lantern")
        child().click('[data-key="ready"]')
        wait("frame.contentWindow.reviewInfo().screen==='fight'")
        p.click("#hide")
        p.click("#return")
        ev("desk.go('8A');desk.go('charged');desk.go('manual3')")
        loaded("manual3")
        assert "沿河而上" in child().inner_text("#leaf")
        assert not errors, errors
        print("Interaction, pause, reset, claim, export and replay OK")
    browser.close()
