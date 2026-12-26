from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).resolve().parent
with sync_playwright() as w:
 b=w.chromium.launch(channel="msedge",headless=True)
 page=b.new_page(viewport={"width":1050,"height":820}, offline=True)
 page.on("pageerror",lambda msg: print(msg))
 page.goto((p/"index.html").as_uri())
 page.screenshot(path=str(p/"sample.png"),full_page=True)
 def pixels():
  return page.locator("#view").evaluate("c=>Array.from(new Uint32Array(c.getContext('2d').getImageData(0,0,48,48).data.buffer))")
 orig=pixels()
 for name in ["tip","fill","turn","light","flip"]:
  if name=="flip": page.click("#flip")
  else: page.locator("#"+name).evaluate("(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}",55 if name in ("turn","light") else 0)
  new=pixels()
  changes=sum(a!=b for a,b in zip(orig,new))
  print(name,changes,"changes; silhouette",sum(bool(a)!=bool(b) for a,b in zip(orig,new)))
  assert changes>0
  page.click("#reset")
  assert pixels()==orig
 for size in (32,24,48):
  page.click('#size')
  assert page.locator('#view').evaluate("c=>c.width") == size
  print(size, 'pixels wide')
  if size==24: page.locator('article').screenshot(path=str(p/'small.png'))
 assert pixels()==orig
 b.close()
