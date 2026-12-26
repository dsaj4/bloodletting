"""Offline browser branch tests. Only control the browser clock, never call game actions or set combat state."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json

root = Path('.tmp/t084-r1')
errors = []


def act(action, key=None):
    code = f'[data-act="{action}"]'
    if key is not None:
        code += f'[data-key="{key}"]'
    assert page.locator(code).is_enabled()
    page.locator(code).dispatch_event("click")


def run(n=200):
    assert not errors, errors
    return page.evaluate("n=>{pulse(n);return TrialUI.status()}", n)


def close_modal():
    page.locator('#dismiss').dispatch_event('click')
    # <dialog> dispatches its close event on a separate browser task.
    page.wait_for_timeout(45)
    assert not page.get_by_role('dialog').is_visible()


def save(name):
    with page.expect_download(timeout=5000) as download:
        act('save')
    dest = root / (name + '-log.json')
    download.value.save_as(dest)
    return json.loads(dest.read_bytes())


def width_check():
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), page.viewport_size


with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome')
    page = browser.new_page(offline=True, accept_downloads=True, viewport={'width':320,'height':640})
    page.set_default_timeout(5000)
    page.on('pageerror', lambda exc: errors.append(exc.stack))
    page.on('requestfailed', lambda req: errors.append(req.url[:130]))
    page.on('request', lambda req: errors.append(req.url[:130]) if req.url.startswith(('http:', 'https:')) else None)
    page.on('console', lambda msg: errors.append(msg.text[:160]) if msg.type == 'error' else None)
    page.add_init_script("""
      let wall=0, queue=[];
      performance.now=()=>wall;
      window.requestAnimationFrame=f=>queue.push(f);
      window.pulse=(n)=>{for(let i=0;i<n;i++){
        wall+=50;
        const frames=queue;queue=[];
        for(const f of frames)f(wall);
      }};
      Object.defineProperty(navigator,'clipboard',{value:undefined});
    """)
    page.goto((root/'Bloodletting-T084.html').resolve().as_uri())
    width_check()
    act('select','elite')
    act('start')
    page.keyboard.press('f')
    assert run(1)['press'] is None
    page.locator('#help').dispatch_event('click')
    assert run(50)['frame'] == 6
    close_modal()
    assert run(200)['frame'] == 1058
    assert '基础 5 伤害' in page.locator('#forecast').inner_text()
    assert '此刻可破壳' not in page.locator('#shell').inner_text()
    for w,h in [(320,640),(375,667),(390,844),(768,1024),(921,640),(1024,576),(1280,720),(1920,1080)]:
        page.set_viewport_size({'width':w,'height':h})
        width_check()
        for name in ['#trigger','#pause']:
            rect=page.locator(name).bounding_box()
            assert rect['y']+rect['height']<=h, (w,h,rect)
        if w in [320,1024]:
            page.screenshot(path=str(root/f'check-{w}.png'))
    page.set_viewport_size({'width':1024,'height':576})
    page.locator('#restart').dispatch_event('click')
    close_modal()
    assert run(10)['frame'] == 1058
    # Click the visible lower cluster inside the canvas, then send a redundant key.
    rect=page.locator('#scene').bounding_box()
    page.mouse.click(rect['x']+rect['width']*.28,rect['y']+rect['height']*.775)
    assert run(0)['press']==1058
    page.keyboard.press('f')
    assert run(600)['phase']=='result'
    assert page.locator('#panel .loss').count()==1
    assert '6 → 2' in page.locator('#panel').inner_text()
    act('expect','出乎意料')
    act('retry')
    assert run()['frozen']
    page.keyboard.press('Space')
    assert run(110)['frame']==1718
    page.keyboard.press('Space')
    assert run(30)['frozen']
    page.keyboard.press('f')
    assert run(400)['phase']=='result'
    assert page.locator('#panel .win').count()==1
    act('next')
    act('start')
    assert run()['frame']==1058
    act('pause')
    assert run(110)['frame']==1718
    act('commit')
    assert run(350)['phase']=='result'
    assert page.locator('#panel .loss').count()==1
    act('retry')
    assert run()['frame']==1058
    act('pause')
    assert run(300)['phase']=='result'
    act('detail')
    assert '没有按下' in page.locator('#dialogBody').inner_text()
    close_modal()
    act('next')
    act('done')
    act('copy')
    assert '未自动试战' in page.locator('#record').input_value()
    assert page.locator('#record').evaluate('el=>el.selectionEnd===el.value.length')
    close_modal()
    data=save('declined')
    assert not data['layouts'] and [s['win'] for s in data['fights']]==[False,True,False,False]
    assert [s['first']['frame'] for s in data['fights'][1:3]]==[1718,1718]
    assert data['fights'][0]['expect']=='出乎意料'
    assert data['fights'][0]['input']['via']=='scene'
    assert data['fights'][-1]['press'] is None
    act('repack')
    act('store',4)
    act('upper',4)
    assert not run(0)['stored']
    act('resetPack')
    assert run(0)['upper']==2
    valid=[]
    for top in (2,3,4,6):
        for away in (0,2,3,4,6):
            if top==away:
                continue
            act('upper',top)
            prev=run(0)['stored']
            if prev and prev!=away:
                act('store',prev)
            if away and prev!=away:
                act('store',away)
            assert run(0)['upper']==top and run(0)['stored']==away
            act('pair')
            if top==2 and away==0:
                # Run the complete pair as animated. All others use the UI's skip.
                assert run(800)['phase']=='paired'
            else:
                act('skip')
            if page.locator('#panel .win').count()==2:
                valid.append((top,away))
            width_check()
            act('repack')
    assert valid==[(2,4),(2,6),(4,2),(4,3),(4,6)],valid
    act('done')
    data=save('coverage')
    assert len(data['layouts'])==16
    for pack in data['layouts']:
        for match in pack['matches']:
            for s in match['shots']:
                assert s['shield']-6*s['shell']+s['added']<=36 and 0<=s['leftBells']<=5
    assert not errors, errors
    print(browser.version, 'loss-retry-win, no input, pause, no clipboard, voluntary exit, 16 layouts, 8 widths passed')
    browser.close()
