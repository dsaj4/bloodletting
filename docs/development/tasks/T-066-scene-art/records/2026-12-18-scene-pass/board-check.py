"""Read all plates offline, check fit and change versions. Decode two movie cues."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
from urllib.request import url2pathname
import os,sys

here=Path(__file__).resolve().parent
cache=here/".tmp"
cache.mkdir(exist_ok=True)
os.environ.update(TEMP=str(cache),TMP=str(cache))
errors=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge')
    p=b.new_page(offline=True)
    p.set_default_timeout(6600)
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("requestfailed",lambda r:errors.append(r.url) if not r.url.endswith('.mp4') else None)
    p.on("request",lambda r:errors.append(r.url) if not r.url.startswith("file:") else None)
    p.goto((here/'index.html').as_uri())
    for w,h in [(1440,900),(960,600),(390,844),(320,640)]:
        p.set_viewport_size(dict(width=w,height=h))
        if w==1440 or w==390:
            p.locator("#tabs button").nth(1).click()
            p.evaluate("scrollTo(0,0)")
            if "--capture" in sys.argv:p.screenshot(path=cache/f'board{w}.png')
        for n in range(9):
            p.locator("#tabs button").nth(n).click()
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(n,w)
            if n<8:
                p.wait_for_function("Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)")
                p.locator('#past').click()
                assert p.locator('#original').is_visible()
                p.locator('#original').click()
                assert p.locator('#current').is_visible()
                assert p.evaluate("original.naturalWidth===current.naturalWidth&&original.naturalHeight===current.naturalHeight")
                if w==1440:
                    for key in ("g","t"):
                        p.keyboard.press(key)
                        if "--capture" in sys.argv and n in [1,4,5,6]:
                            p.locator("#glass").screenshot(path=cache/f'{n}-{key}.png')
                    p.keyboard.press("t")
                    p.keyboard.press("g")
            for url in p.locator("a").evaluate_all("links=>links.map(a=>a.href)"):
                assert Path(url2pathname(urlsplit(url).path)).is_file(),url
        print(w,'all plates fit',flush=True)
    p.wait_for_function("video.duration===17")
    p.set_viewport_size(dict(width=1280,height=840))
    for t in [8.5,15.1]:
        p.evaluate("t=>video.currentTime=t",t)
        p.wait_for_function("!video.seeking&&video.readyState>=2")
        if "--capture" in sys.argv:p.locator("video").screenshot(path=cache/f'seek{t}.png')
    p.evaluate("video.play()")
    p.wait_for_function("video.currentTime>15.35")
    p.evaluate("video.pause()")
    assert not errors,errors
    print(b.version,'offline, all links, seek and playback OK')
    b.close()
