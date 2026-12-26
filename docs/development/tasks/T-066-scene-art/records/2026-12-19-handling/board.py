"""Exercise the local film, before and after comparison, and responsive layouts."""
import shots as s
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import url2pathname

errors=[]
with sync_playwright() as pw:
    for channel,w,h in [('chrome',1440,900),('msedge',390,844)]:
        browser=pw.chromium.launch(channel=channel)
        p=browser.new_page(offline=True,viewport={'width':w,'height':h})
        p.set_default_timeout(6400)
        p.on('pageerror',lambda e:errors.append(e.stack))
        p.on('request',lambda req:errors.append(req.url) if not req.url.startswith(('data:','blob:','file:')) else None)
        p.goto((s.here/'index.html').as_uri()+'#elite')
        p.wait_for_function('current.naturalWidth===1280')
        p.screenshot(path=s.tmp/('board-'+channel+'.png'))
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        for u in p.locator('a').evaluate_all('els=>els.map(e=>e.href)'):
            assert Path(url2pathname(urlsplit(u).path)).is_file(),u
        pairs=p.locator('#menu button').count()-1
        assert pairs==13
        for i in range(1,pairs+1):
            p.locator('#menu button').nth(i).click()
            p.wait_for_function("Array.from(document.images).every(i=>i.complete&&i.naturalWidth===1280)")
            assert p.evaluate("current.src!==document.querySelector('#old').src")
            p.locator('#before').click()
            assert p.evaluate('range.value===\'100\'')
            p.locator('#after').click()
            assert p.evaluate('range.value===\'0\'')
            a=p.locator('#still').bounding_box()
            p.mouse.click(a['x']+a['width']*.62,a['y']+a['height']*.35)
            assert p.evaluate('Math.abs(range.value-62)<2')
        p.locator('#film').click()
        p.wait_for_function('movie.duration>34&&movie.duration<35')
        for at in ['7.54','15.97','19.24','23.95','29.42']:
            p.locator('[data-t="'+at+'"]').click()
            p.wait_for_function('t=>movie.currentTime>Number(t)&&!movie.paused&&movie.readyState>=2',arg=at)
        p.locator('#slow').click()
        assert p.evaluate('movie.playbackRate===.5')
        p.locator('#back').click()
        assert p.evaluate('movie.paused')
        prev=p.evaluate('movie.currentTime')
        p.locator('#forward').click()
        assert abs(p.evaluate('movie.currentTime')-prev-1/30)<.003
        assert not errors,errors
        print(channel,w,pairs,'pairs, comparison, seek, speed and single-frame OK',flush=True)
        browser.close()
