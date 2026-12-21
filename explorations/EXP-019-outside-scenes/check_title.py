"""Offline title controls and round trip, after build.py."""
from pathlib import Path
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
out = here.parents[1] / ".tmp/exp019"
out.mkdir(parents=True, exist_ok=True)


def run(browser, width, touch, mode):
    p = browser.new_page(viewport=dict(width=width, height=width*9//16),
                         offline=True, has_touch=touch,
                         reduced_motion="reduce" if touch else "no-preference")
    p.set_default_timeout(6000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("requestfailed", lambda r: errors.append(r.url[:80]))
    p.goto((here / f"title-{mode}.html").as_uri())
    hit = p.tap if touch else p.click
    wait, ev = p.wait_for_function, p.evaluate
    p.wait_for_url(f"**/play.html?title={mode}")
    wait("Front.active && !document.querySelector('#cover').hidden")
    assert p.inner_text('#enter') == '开始游戏'
    assert ev("""Array.from(document.querySelectorAll('#cover button')).every(e=>{
      const r=e.getBoundingClientRect();
      return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight
        &&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    })""")
    before = p.screenshot(path=out/f"title-{mode}-{width}.png")
    p.wait_for_timeout(350)
    assert (before == p.screenshot()) == touch
    if touch:
        for k in "09876452":
            p.keyboard.press(k)
            assert (p.screenshot() == before) == (k == mode)
        p.keyboard.press(mode)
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
    if touch and mode == "2":
        p.goto((here / "play.html").as_uri()+"?seed=24&title=voyage")
        wait("Front.active")
        assert p.screenshot() == (here / "evidence/title-1024.png").read_bytes()
        hit("#enter")
        wait("!Front.active && state.screen==='map'")
    assert not errors, errors
    print(mode, width, "OK", flush=True)
    p.context.close()


with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    for mode in "09876452":
        run(browser, 1024, True, mode)
        run(browser, 1280, False, mode)
    browser.close()
