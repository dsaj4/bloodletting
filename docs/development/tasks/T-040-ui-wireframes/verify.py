"""Run from the project root with Playwright and Microsoft Edge. Opens local files only."""
from pathlib import Path
from urllib.parse import unquote, urlparse
from playwright.sync_api import sync_playwright
import xml.etree.ElementTree as ET
ui=Path("explorations/EXP-007-ui-wireframes").resolve()
svg=list((ui/'svg').glob('*.svg'))
assert len(svg)==45,len(svg)
for f in svg:
    root=ET.parse(f).getroot()
    ids=[q.attrib['id'] for q in root.iter() if 'id' in q.attrib]
    assert len(ids)==len(set(ids)),(f,ids)
for i in range(1,8):
    value=lambda name:(ui/'svg'/f'{name}-{i}.svg').read_text(encoding='utf8').rsplit('<g id=',1)[0]
    assert value('trial')==value('plain'),i
print('45 standalone SVGs, 7 matched pairs OK')
with sync_playwright() as api:
    b=api.chromium.launch(channel='msedge',headless=True)
    p=b.new_page()
    p.set_default_timeout(3600)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('requestfailed',lambda req:errors.append(req.url))
    uri=(ui/'index.html').as_uri()
    def ok():
        p.evaluate("async()=>await Promise.all([...document.images].map(x=>x.decode()))")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),p.url
        for link in p.eval_on_selector_all('a[href]',"a=>a.map(x=>x.href)"):
            if link.startswith('file:'):
                assert Path(unquote(urlparse(link).path).lstrip('/')).is_file(),link
    for width in [1366,390]:
        p.set_viewport_size({'width':width,'height':870})
        p.goto(uri+'#V01')
        for section in ['V01','V02','V03','V04','V05','V06','current']:
            p.goto(uri+'#'+section)
            p.wait_for_selector('.step')
            p.click('[data-action="style"][data-v="pair"]')
            for j in range(3 if section=='current' else 4):
                p.locator('.step').nth(j).click()
                ok()
                sizes=p.eval_on_selector_all('main img',"a=>a.map(x=>x.naturalWidth/x.naturalHeight)")
                assert len(sizes)==2 and abs(sizes[0]-sizes[1])<.001,(sizes,p.url)
            p.click('[data-action="style"][data-v="wipe"]')
            p.focus('input[type=range]')
            p.keyboard.press('ArrowRight')
            assert str(p.locator('input').input_value())+'%' in p.locator('.wipe').get_attribute('style')
            ok()
            p.click('[data-action="style"][data-v="single"]')
            p.click('.art')
            assert p.locator('dialog[open]').count()==1
            p.keyboard.press('Escape')
            ok()
        p.goto(uri+'#trial/1')
        p.wait_for_selector('.chips')
        for i in range(8):
            p.locator('.chips button').nth(i).click()
            ok()
            if i>0:
                for m in ['ab','plain','time']+(['diff'] if i<7 else []):
                    p.click(f'[data-action="test"][data-v="{m}"]')
                    ok()
                    assert p.locator('.art').count()==(2 if m in ['ab','diff'] else 1)
        p.click('[href="#review/1"]')
        for i in range(3):
            p.locator('.hit').nth(i).hover()
            assert p.locator('#replay').get_attribute('src').endswith(f'review-{i}.svg')
            p.locator('.event-buttons button').nth(i).click()
            ok()
        p.reload()
        assert p.locator('#replay').get_attribute('src').endswith('review-2.svg')
        p.click('nav a[href="#gallery"]')
        assert p.locator('.archive img').count()==24
        ok()
        print(width,'24 + 3 refs, slider, zoom, 8 states, 3 review, gallery, links and width OK')
    assert not errors,errors
    b.close()
