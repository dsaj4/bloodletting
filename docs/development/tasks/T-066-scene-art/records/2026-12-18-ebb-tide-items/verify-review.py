"""Check links, presentation controls and title launch from inside the local review."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit,unquote
import os
here=Path(__file__).resolve().parent
tmp=here/'scratch'
tmp.mkdir(exist_ok=True)
os.environ.update(TEMP=str(tmp),TMP=str(tmp),NODE_DISABLE_COMPILE_CACHE='1')
with sync_playwright() as a:
 b=a.chromium.launch(channel='chrome')
 p=b.new_page(viewport=dict(width=1280,height=720),offline=True,reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e:errors.append(e.message))
 p.on('request',lambda r:errors.append(r.url[:180]) if not r.url.startswith(('file:','data:','blob:')) else None)
 p.set_default_timeout(9000)
 def snap(k):p.screenshot(path=tmp/(k+'.png'))
 def review():
  p.goto((here/'index.html').as_uri());p.wait_for_selector('#catalog details',state='attached')
  assert p.locator('details').count()==56 and p.locator('article').count()==10
 review()
 p.wait_for_function("document.querySelector('video').readyState>=1")
 snap('gallery')
 links=p.evaluate("Array.from(document.querySelectorAll('[href],[src]'),a=>a.getAttribute('href')||a.getAttribute('src'))")
 for url in links:
  file=unquote(urlsplit(url).path)
  if file:assert (here/file).is_file(),file
 print('links',len(links))
 for k in ['lens','pack','duel','loot','mirror']:
  p.click('[data-set="'+k+'"]')
  for s in ['a','b']:
   p.click('#'+s)
   p.locator('#scene').evaluate('i=>i.decode()')
   assert p.locator('#scene').evaluate('i=>i.naturalWidth')==1280
 def frame(k):
  p.locator('#frame').evaluate('e=>e.scrollIntoView({block:"center"})')
  p.locator('#frame').screenshot(path=tmp/(k+'.png'))
 p.click('#tone');p.click('#size');frame('gray')
 p.click('#tone');p.click('#size');p.click('#zoom');frame('crop')
 p.set_viewport_size(dict(width=960,height=540))
 p.fill('#search','VSL-0023')
 p.click('#catalog summary')
 assert p.locator('details').count()==1
 p.locator('#list').evaluate('e=>e.scrollIntoView()')
 snap('register')
 p.click('#catalog .go')
 p.wait_for_selector('[data-key="ready"]',timeout=20000)
 p.wait_for_function("window.Voyage&&state.screen==='arrange'&&state.details&&!anim",timeout=20000)
 assert p.evaluate("state.picked==='VSL-0023~1'")
 snap('helm')
 review()
 p.locator('a[href="demo.html"]').first.click()
 assert p.url.endswith('/demo.html')
 p.click('#enter')
 p.wait_for_selector('[data-key="1A"]')
 p.click('[data-key="1A"]')
 p.wait_for_function("Voyage.run.game.t>=6.01",timeout=16000)
 p.mouse.click(*p.frames[-1].evaluate("()=>{const l=Art.layout(Game.run.game.me,0);return [l.X(2)*.6,l.Y(3)*.6]}"))
 assert p.evaluate("Voyage.run.game.events.some(e=>e.type==='fire'&&!e.side&&e.hit===7)")
 assert not errors,errors
 print('review passed, 960 no query / first hit 7',b.version)
 b.close()
