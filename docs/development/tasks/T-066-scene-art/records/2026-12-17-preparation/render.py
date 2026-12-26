"""Reproducible native frames, stage transitions and actual input. Chrome offline."""
import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

here=Path(__file__).resolve().parent
os.environ.update(TEMP=str(here),TMP=str(here),NODE_DISABLE_COMPILE_CACHE='1')
parser=argparse.ArgumentParser()
parser.add_argument('--check',action='store_true')
args=parser.parse_args()
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    p=browser.new_page(offline=True,viewport={'width':1600,'height':990})
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.on('request',lambda r:errors.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
    p.set_default_timeout(13500)
    p.goto((here/'index.html').as_uri())
    p.wait_for_function("document.body.dataset.ready==='ok'")
    f=p.frames[-1]
    js=p.evaluate
    def cell(x,y,i=0):
        return f.evaluate("""([x,y,i])=>{
          const s=BL.preview(i?parent.Voyage.run.opponent:parent.Voyage.run.hero);
          const l=Art.layout(s,i);return [l.X(x),l.Y(y)]
        }""",[x,y,i])
    def pos(x,y):
        r=p.locator('#desk').bounding_box()
        return r['x']+r['width']*x/1600,r['y']+r['height']*y/900
    def point(x,y,i=0):
        return pos(*cell(x,y,i))
    def move(x,y,i=0):
        p.mouse.move(*point(x,y,i),steps=4)
    def drag(x,y,a,b):
        move(x,y);p.mouse.down();move(a,b);p.mouse.up()
    def preset(n):
        p.click(f'[data-test="{n}"]')
    def style(n):
        p.click(f'[data-style="{n}"]')
    def shot(n,el=None):
        if args.check:return
        if el is None:el=p.locator('#desk')
        r={k:round(v) for k,v in el.bounding_box().items()}
        p.screenshot(clip=r,path=here/(n+'.png'))
    def quiet():
        p.mouse.move(4,3)
    def wait_for_size(w):
        p.wait_for_function("""w=>Math.abs($('desk').getBoundingClientRect().width-w)<1&&
          Math.abs($('desk').contentDocument.getElementById('scene').getBoundingClientRect().width-w)<1.5""",arg=w)
    def near():
        return f.locator('#ink .near').inner_text().replace('\n','')
    def shot_pair(name,cols):
        for j,(n,kind,hover,title) in enumerate(cols):
            preset(n);style(kind);quiet()
            if hover:move(3,3)
            f.evaluate((here/'plates.js').read_text(encoding='utf8'),[name,title,j==1])
        proof=f.locator('#proof')
        assert proof.is_visible()
        shot(name,proof)
        proof.evaluate("el=>el.remove()")
    wait_for_size(1600)
    assert js('choice===2&&Voyage.view.percent===140&&Voyage.emphasis')
    js('Voyage.sampleTime=1.63;api.change()')
    shot('desk')
    shot_pair('methods',[(2,0,False,'A　完整流路'),(2,1,False,'B　首个落点')])
    shot_pair('choice',[(1,1,True,'单锤承血'),(2,1,True,'骨锤与盾杯合炉')])
    preset(2);style(0);move(3,3);shot('a')
    assert not f.locator('#ink .near').count()
    assert '12' in f.locator('.survey').inner_text()
    style(1);move(4,3);shot('b')
    assert '12' in near() and '≈6' in near()
    js('delete Voyage.sampleTime')
    preset(3)
    f.locator('[data-item="4"]').hover();p.mouse.down();move(2,6)
    assert f.locator('#ink .warning').is_visible()
    assert js('Voyage.run.item(4).x===0')
    shot('warning')
    p.mouse.up()
    assert js('Voyage.run.item(4).x===2&&BL.preview(Voyage.run.hero).relics[0].wet')
    p.keyboard.press('z')
    assert js('Voyage.run.item(4).x===0')
    preset(4);move(3,3)
    assert '上游留满' in f.locator('.survey').inner_text()
    assert not f.locator('#ink .near').count()
    print('Native plates, first intake, relic warning, indirect feed OK',flush=True)
    for w in [1600,1280,960]:
        p.set_viewport_size({'width':w,'height':w*9//16+100})
        wait_for_size(w)
        preset(0)
        p.mouse.click(*point(2,3),button='right')
        assert js('Voyage.run.item(2).r===1')
        move(2,4);p.mouse.down();move(1,4);p.mouse.up()
        assert js('Voyage.run.item(2).x===1&&Voyage.run.item(2).y===3')
        p.keyboard.press('z');p.keyboard.press('z')
        assert js('Voyage.run.item(2).r===0&&Voyage.run.item(2).x===2')
        drag(3,5,2,3)
        assert js('Voyage.run.item(1).y===5')
        move(3,5);p.mouse.down();move(1,1)
        p.keyboard.press('Escape');p.mouse.up()
        assert js('Voyage.run.item(1).y===5')
        drag(3,5,1,1)
        move(3,3)
        assert '8' in near() and '≈4' in near()
        move(4,2);p.mouse.down();move(4,3)
        assert js('Voyage.run.item(3).y===2&&!Voyage.run.game')
        assert '12' in near() and '≈6' in near() and '14' in near() and '7' in near()
        p.mouse.up();quiet()
        assert js('Voyage.run.item(3).y===3&&BL.preview(Voyage.run.hero).byId[2].cap===12')
        p.wait_for_timeout(610)
        assert not f.locator('.survey').count()
        assert f.locator('#ink .plates g').count()==1
        p.keyboard.press('a')
        assert not js('Voyage.emphasis')
        p.keyboard.press('b')
        assert js('Voyage.emphasis')
        p.click('#gray')
        assert js("getComputedStyle($('room')).filter==='grayscale(1)'")
        p.click('#gray')
        move(4,3);p.mouse.down();p.mouse.move(*pos(315,847),steps=4);p.mouse.up()
        assert js('Voyage.run.stash.length===1')
        f.locator('[data-item="3"]').hover();p.mouse.down();move(4,3);p.mouse.up()
        assert js('!Voyage.run.stash.length&&Voyage.run.item(3).y===3')
        f.locator('[data-id=intel]').click();quiet()
        assert f.locator('.brief').is_visible()
        p.keyboard.press('Escape')
        assert not f.locator('.brief').is_visible()
        print(w,'rotation, second cell grip, undo, invalid drop, cancel, preview, storage, controls OK',flush=True)
    p.set_viewport_size({'width':1280,'height':820})
    wait_for_size(1280)
    for n,at,x,shield in [(1,4,3,0),(2,6,4,7)]:
        preset(n)
        before=js('Voyage.run.hero')
        f.locator('[data-id=go]').click()
        p.wait_for_function("phase==='fight'")
        assert f.locator('#rig').is_hidden()
        move(2,3)
        assert not f.locator('.focusStrip').count()
        p.mouse.down(button='right')
        assert f.locator('.focusStrip').is_visible()
        p.mouse.up(button='right')
        p.wait_for_function("t=>Voyage.run.game.t>=t",arg=at+.06)
        p.mouse.click(*point(x,3))
        data=js("Voyage.run.game.events.filter(e=>!e.side&&e.type==='fire')")
        assert len(data)==1 and data[0]['hit']==14 and data[0]['shield']==shield,data
        assert js("Voyage.run.game.events.some(e=>!e.side&&e.type==='ready'&&Math.abs(e.t-"+str(at)+")<.02)")
        if n==2:
            p.wait_for_function("Voyage.run.game.t>=7.16")
            assert js("Voyage.run.game.me.shield===2")
        print(n,'fire at',data[0]['t'],'hit 14, shield',shield,flush=True)
        p.click('#restore')
        assert js("Voyage.run.hero")==before and js("phase==='prep'&&!Voyage.run.game")
    assert not errors,errors
    print('Chrome',browser.version,'offline OK')
    browser.close()
