"""Check the local review board, both sides of each comparison and the silent reel."""
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import url2pathname
import os, sys
from playwright.sync_api import sync_playwright

here=Path(__file__).resolve().parent
tmp=here/'.tmp'
tmp.mkdir(exist_ok=True)
os.environ.update(TEMP=str(tmp),TMP=str(tmp))
errors=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge')
    p=b.new_page(offline=True)
    p.set_default_timeout(9000)
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.on('request',lambda r:errors.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
    for w,h in [(1366,768),(844,390),(390,844),(320,640)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.goto((here/'index.html').as_uri())
        for i in range(8):
            p.locator('#tabs button').nth(i).click()
            p.wait_for_function('Array.from(document.images).every(x=>x.complete&&x.naturalWidth===1280&&x.naturalHeight===720)')
            assert p.locator('#current').is_visible()
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            for href in p.locator('a').evaluate_all("aa=>aa.map(a=>a.href)"):
                loc=urlsplit(href)
                assert loc.scheme=='file' and Path(url2pathname(loc.path)).is_file(),href
            if '--capture' in sys.argv and i in [0,5]:p.screenshot(path=tmp/f'proof-{w}-{i}.png',full_page=True)
            p.locator('#current').click()
            assert p.locator('#original').is_visible()
            p.keyboard.press('Escape')
            assert p.locator('#current').is_visible()
        p.keyboard.press('g')
        p.keyboard.press('t')
        assert p.locator('#glass.small.gray').count()
        p.keyboard.press('ArrowRight')
        p.wait_for_function("!video.hidden&&video.readyState>=1&&video.duration===34")
        p.evaluate("video.currentTime=25.7")
        p.wait_for_function("!video.seeking&&video.videoWidth===1280")
        assert not errors,errors
        print(b.version,w,h,'eight comparisons, toggle, links, navigation and playback OK',flush=True)
    b.close()
