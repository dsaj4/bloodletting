"""Inspect a freshly extracted package and visit the guide and game without a seed or server."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
source=Path(__file__).resolve().parents[1]
root=Path(sys.argv[1]).resolve()
files=[Path("index.html"),Path("启动游戏.cmd")]
for folder in ("assets","src"):
    files.extend(p.relative_to(source) for p in (source/folder).glob("*") if p.is_file())
for path in files:
    assert (source/path).read_bytes()==(root/path).read_bytes(),str(path)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="msedge",headless=True)
    page=browser.new_page(offline=True,viewport={"width":1366,"height":768})
    page.set_default_timeout(7000)
    errors=[];requests=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:requests.append(r.url))
    def click(k):
        page.locator('[data-do="'+k+'"]').first.click()
    page.goto((root/'index.html').as_uri())
    click('help');click('book:0')
    ids=set()
    for i in range(26):
        click('book:'+str(i))
        ids.add(page.locator('#folio small').inner_text().split()[0])
        assert page.evaluate("""()=>{
        const dialog=document.querySelector('.book'),box=dialog.getBoundingClientRect()
        return box.top>=0&&box.bottom<=innerHeight&&dialog.scrollHeight<=dialog.clientHeight+2}"""),i
    assert len(ids)==26
    page.keyboard.press('Escape')
    click('new');click('go:1A')
    click('intel');click('close')
    w=1920
    page.set_viewport_size({"width":w,"height":1080})
    click('start')
    page.wait_for_timeout(2150)
    page.mouse.click(470*w/1600,402*w/1600)
    assert page.evaluate('Game.run.game.me.ledger.release===4')
    assert not errors,errors
    assert all(url.startswith('file:') for url in requests)
    print('package identical',len(files),'files /',len(ids),'unique folios /',len(requests),'local requests, 4 L released')
    browser.close()
