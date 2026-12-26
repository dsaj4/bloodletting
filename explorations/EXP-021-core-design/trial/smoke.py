"""Play the local test as a browser user, with no network and no backdoor advance()."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
import sys

root = Path('.tmp/t084-r1')
url = (root / 'Bloodletting-T084.html').resolve().as_uri()
compact = len(sys.argv) > 1 and sys.argv[1] == 'mobile'
view = (390, 844) if compact else (1280, 720)
prefix = 'touch' if compact else 'desk'
errors = []


def shot(name):
    page.screenshot(path=str(root / (prefix + '-' + name + '.png')))
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    assert not errors, errors


def status():
    return page.evaluate('TrialUI.status()')


def until(condition, timeout=50000):
    page.wait_for_function('()=>{const s=TrialUI.status();return '+condition+'}', timeout=timeout)
    assert not errors, errors


def act(label, key=None):
    code = '[data-act="'+label+'"]'
    if key is not None:
        code += '[data-key="'+str(key)+'"]'
    page.locator(code).click(timeout=6000)


def start():
    act('start')
    until("s.phase==='playing'&&s.frozen&&s.ready")
    assert status()['frame'] == 1058
    page.wait_for_timeout(140)
    assert status()['frame'] == 1058
    rect = page.locator('#trigger').bounding_box()
    assert rect['y']+rect['height'] <= view[1], rect


def first():
    start()
    shot('decision')
    act('gear', 3)
    assert page.get_by_role('dialog').is_visible()
    assert '破壳' in page.locator('#dialogBody').inner_text()
    page.keyboard.press('Escape')
    assert status()['frozen'] and status()['frame'] == 1058
    if compact:
        act('commit')
    else:
        page.keyboard.press('f')
    assert status()['press'] == 1058
    until("s.phase==='result'")
    assert status()['first'] == 1184
    shot('report')
    act('expect', '符合预期')
    act('detail')
    assert '9.87' in page.locator('#dialogBody').inner_text()
    page.keyboard.press('Escape')


def second():
    start()
    act('speed', '0.5')
    act('pause')
    until('s.now>14')
    if compact:
        act('commit')
    else:
        page.keyboard.press('f')
    assert 1664 <= status()['press'] <= 2065
    until("s.phase==='result'")
    assert status()['first'] == status()['press']


with sync_playwright() as api:
    b = api.chromium.launch(channel='chrome')
    page = b.new_page(offline=True, accept_downloads=True, viewport={'width':view[0],'height':view[1]})
    page.on('pageerror', lambda exc: errors.append(exc.stack) if len(errors)<2 else None)
    page.on('requestfailed', lambda req: errors.append(req.url[:120]))
    page.on('request', lambda req: errors.append(req.url[:120]) if req.url.startswith(('http:', 'https:')) else None)
    page.on('console', lambda msg: errors.append(msg.text[:160]) if msg.type == 'error' else None)
    page.goto(url)
    assert status()['foe'] == 'rush' and status()['phase'] == 'offer'
    shot('intro')
    page.click('#help')
    assert page.get_by_role('dialog').is_visible()
    page.keyboard.press('Escape')
    act('select', 'elite')
    assert status()['foe'] == 'elite'
    if compact:
        second()
    else:
        act('select', 'rush')
        first()
    act('next')
    assert status()['foe'] == ('rush' if compact else 'elite')
    if compact:
        first()
    else:
        second()
    act('next')
    assert status()['phase'] == 'pack'
    shot('pack')
    act('pair')
    act('skip')
    assert status()['phase'] == 'paired'
    act('repack')
    act('upper', 4)
    act('store', 2)
    assert status()['upper'] == 4 and status()['stored'] == 2
    act('pair')
    act('pause')
    assert status()['frozen']
    act('skip')
    shot('paired')
    assert page.locator('#panel .win').count() == 2
    act('match', 1)
    page.keyboard.press('Escape')
    act('done')
    page.locator('#memo').fill('试航测试 <test>')
    act('brief')
    assert '<test>' in page.locator('#record').input_value()
    page.keyboard.press('Escape')
    with page.expect_download(timeout=5000) as download:
        act('save')
    dest = root / (prefix + '-log.json')
    download.value.save_as(dest)
    data = json.loads(dest.read_bytes())
    assert data['notes'] == '试航测试 <test>'
    assert all(f['win'] for f in data['fights'])
    assert [[s['self'] for s in item['matches']] for item in data['layouts']] == [['17.62','0'],['12.02','3.52']]
    fired=next(f for f in data['fights'] if f['foe']=='rush')['first']
    assert fired['bells']==5 and fired['leftBells']==4
    shot('finish')
    page.click('#restart')
    act('reset')
    assert status()['phase'] == 'offer' and status()['step'] == 0
    print(prefix, b.version, [s['press']['frame'] for s in data['fights']], 'passed')
    assert not errors, errors
    b.close()
