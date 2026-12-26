"""Offline UI study. Capture the two layers via the same frame, then exercise real controls."""
import argparse
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
proof = here.parents[5] / 'explorations/EXP-011-scenes/demo/proofs'
args = argparse.ArgumentParser()
args.add_argument('--check', action='store_true', help='do not write screenshots')
args.add_argument('--channel', default='chrome')
opt = args.parse_args()
os.environ.update(TEMP=str(here), TMP=str(here), NODE_DISABLE_COMPILE_CACHE='1')

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=opt.channel)
    page = browser.new_page(offline=True, viewport={'width':1280, 'height':816})
    page.set_default_timeout(9000)
    errors, requests = [], []
    page.on('pageerror', lambda e:errors.append(e.stack))
    page.on('request', lambda r:requests.append(r.url))
    page.goto((here/'index.html').as_uri())
    desk = page.locator('#desk')
    frame = page.frame_locator('#desk')
    frame.locator('.heart').first.wait_for()
    # Observe only. Both views always share the same live game.
    page.evaluate("""() => {
      const update=Voyage.update;
      Voyage.update=(f,...args)=>{window.observed=f;update(f,...args)}
    }""")

    def snap(name):
        if not opt.check:
            desk.screenshot(path=here/(name+'.png'))

    def mark(i):
        page.locator('#marks button').nth(i).click()

    def move(x,y):
        r=desk.bounding_box()
        page.mouse.move(r['x']+x*r['width']/1600, r['y']+y*r['height']/900)

    def has(selector):
        return frame.locator(selector).first.is_visible()

    def inspect(x,y):
        move(x,y)
        page.mouse.down(button='right')
        assert has('.focusStrip')
        assert frame.locator('#ink').evaluate("""ink=>{
          const bar=ink.querySelector('.focusStrip');
          const p=bar.getBoundingClientRect();
          return p.top>=innerHeight*.89 && [...bar.children].every(el=>{
            const b=el.getBoundingClientRect();
            return b.left>=0 && b.right<=innerWidth && b.top>=p.top && b.bottom<=p.bottom
          })
        }""")

    def lift():
        page.mouse.up(button='right')
        assert not has('.focusStrip') and not has('#tip')

    mark(2)
    assert page.evaluate('observed.t===11.1')
    assert frame.locator('.danger').inner_text()=='0.5'
    snap('duel')
    page.keyboard.down('Space')
    assert has('#cue')
    snap('before')
    page.keyboard.up('Space')
    move(387,503)
    assert not has('.focusStrip') and not has('#tip')
    inspect(387,503)
    assert '重击骨锤' in frame.locator('.focusStrip').inner_text()
    assert has('.danger') and not has('#tip')
    snap('inspect')
    page.keyboard.down('Space')
    assert has('#tip') and page.evaluate('observed.t===11.1')
    snap('before-inspect')
    page.keyboard.up('Space')
    lift()
    move(800,305)
    page.mouse.down(button='right')
    assert has('.clock') and has('.heart small') and has('.pool small')
    lift()
    assert not has('.clock')
    mark(3)
    assert sorted(frame.locator('.hurt').all_text_contents())==['−10','−14']
    assert frame.locator('.guard').inner_text()=='7'
    assert frame.locator('.pool.low').inner_text()=='+10'
    snap('impact')
    mark(4)
    assert frame.locator('.hurt').all_text_contents()==['−12']
    assert frame.locator('.pool.low').all_text_contents()==['+6']
    snap('double')
    mark(5)
    snap('wet')
    mark(1)
    assert has('.interrupt') and not has('.danger')
    page.click('#gray')
    assert desk.evaluate("el=>getComputedStyle(el).filter==='grayscale(1)'")
    page.click('#gray')
    print('Still frames, held comparison, tooltip, overview, block, simultaneous hits and interrupt OK',flush=True)

    for width in (1600,1280,960):
        page.set_viewport_size({'width':width,'height':width*9//16+96})
        assert desk.bounding_box()['width']==width
        for i, (route, battle) in enumerate([('bell',2),('steady',0),('elite',2)]):
            page.select_option('#record',str(i))
            for j in range(page.locator('#marks button').count()):
                mark(j)
                assert frame.locator('#ink').evaluate("""ink=>[...ink.querySelectorAll('.at')].every(el=>{
                  const r=el.getBoundingClientRect();
                  return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight
                })""")
            if i==0:
                mark(2)
                for pt in [(387,503),(520,503),(430,672),(1170,505)]:
                    inspect(*pt)
                    lift()
            if i==2:
                for pt in [(966,360),(1370,360)]:
                    inspect(*pt)
                    lift()
            page.locator('#seek').press('Home')
            assert page.evaluate('observed.t===0')
            page.locator('#seek').press('End')
            ref=json.loads((proof/(route+'.json')).read_text(encoding='utf8'))['battles'][battle]
            final=page.evaluate("""()=>{const {done,t,win,reason,me,inputs,events}=observed;
                return {done,t,win,reason,left:me.hp,inputs,events}}""")
            assert final.pop('done')
            for field,v in final.items():
                assert v==ref[field], (width,route,field)
        print(width,'three replays including full event streams matched; all marks in bounds',flush=True)

    page.set_viewport_size({'width':1280, 'height':816})
    page.select_option('#record','0')
    mark(0)
    page.click('#play')
    page.wait_for_function('observed.t>8.87')
    page.click('#play')
    t=page.evaluate('observed.t')
    page.wait_for_timeout(160)
    assert page.evaluate('observed.t')==t
    page.click('#try')
    # Wait for a real warning. Hold RMB, then release the bell with a real left click.
    page.wait_for_function('observed.t>7.7',timeout=11500)
    inspect(431,335)
    page.wait_for_function('observed.t>8.12')
    assert has('.danger') and has('.focusStrip')
    lift()
    page.mouse.down()
    page.mouse.up()
    assert page.evaluate("""observed.inputs.length===1&&observed.inputs[0].uid===4&&
          observed.events.some(e=>e.type==='quake'&&e.cancel)""")
    assert has('.interrupt') and not has('.danger')
    page.click('#back')
    assert has('.danger') and page.evaluate('observed.t===11.1')
    assert not errors,errors
    assert all(url.startswith(('file:','data:','blob:')) for url in requests),requests
    print(browser.version,'real-time right-hold + left-click interrupt OK; offline, no page errors')
    browser.close()
