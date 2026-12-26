"""Verify the standalone review with offline mouse and keyboard. No game state writes."""
from pathlib import Path
import os,sys
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
os.environ.update(TEMP=str(here),TMP=str(here),NODE_DISABLE_COMPILE_CACHE='1')
capture='--check' not in sys.argv
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    errors=[]
    p=browser.new_page(offline=True,viewport={'width':1200,'height':727},reduced_motion='reduce')
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.on('request',lambda r:errors.append(r.url) if not r.url.startswith(('file:','blob:','data:')) else None)
    p.set_default_timeout(10000)
    p.goto((here/'index.html').as_uri())
    def sample(code):
        global f,ev
        if p.locator('#fixture').input_value()!=code:p.select_option('#fixture',code)
        p.wait_for_function('v=>desk.contentWindow.packLoaded&&desk.contentWindow.sampleId===v',arg=code)
        f=p.frames[1];ev=f.evaluate
        assert ev("state.screen==='arrange'") and not errors,errors
    def key(k):
        return f.locator('[data-key="'+k+'"]').first
    def tap(*ids):
        for k in ids:key(k).click()
        assert not errors,errors
    def save(name):
        if capture:
            p.mouse.move(890,701)
            p.screenshot(path=here/(name+'.png'),clip=p.locator('#desk').bounding_box())
    def mode(k):
        p.locator('[data-mode="'+str(k)+'"]').click()
        assert ev('Bench.mode')==k
    def start_drag(id):
        box=key(id).bounding_box()
        p.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
        p.mouse.down()
    def point(i,j):
        x,y=ev("""([i,j])=>{const [x,y]=Refit.frame(state).cell(i,j);
            const b=frame.getBoundingClientRect();return [b.left+x*b.width/1600,b.top+y*b.height/900]}""",[i,j])
        p.mouse.move(x,y,steps=5)
    def preview(y,trial):
        return ev('state.units[2].y==='+str(y)+'&&Bench.reading.seconds==='+str(trial)+'&&Bench.local&&Bench.reading.hit===14')
    sample('pocket')
    initial=ev("JSON.stringify(state.units)")
    mode(0);save('legacy')
    mode(1);save('side')
    mode(2);save('near')
    assert ev('JSON.stringify(state.units)')==initial and preview(3,6)
    assert ev('Bench.reading.cap===12&&Bench.reading.shield===7')
    p.keyboard.press('i');assert ev('state.details')
    p.keyboard.press('i');assert ev('!state.details')
    # Compare the same cell at the two sources, and test the real rollback.
    tray='VSL-0003~4'
    tap(tray,'cell-5-5')
    assert ev('state.units[3].x===5&&state.stash.length===1')
    p.keyboard.press('q')
    assert ev('state.units[3].r===1')
    p.keyboard.press('u');assert ev('state.units[3].r===0')
    p.keyboard.press('Shift+u');assert ev('state.units[3].r===1')
    tap(tray,'dock')
    assert ev('state.units[3].x===0&&state.stash.length===2')
    tap('melt','melt')
    assert ev("!state.recycle&&state.gold===0")
    tap('melt','burn')
    assert ev("state.units.length===4&&state.gold===4")
    print('Modes, move, turn, undo, redo, return and melt OK',flush=True)
    sample('tower')
    assert ev("state.bottle===2&&Bench.reading.seconds===null")
    tap('RLC-0001~3')
    assert ev("Bloodlines.preview(state).wet.has(state.picked)")
    sample('split')
    assert ev("state.heart===1&&Refit.frame(state).w===7&&Bench.reading.primary===1.2")
    sample('overflow')
    assert key('ready').get_attribute('aria-disabled')=='true'
    p.keyboard.press('b')
    assert ev("state.stash.length===5&&state.screen==='arrange'")
    tap('VSL-0008~4','cell-1-1','ready')
    assert ev("state.screen==='map'&&Voyage.run.stash.length===4")
    print('Narrow relic, dual feed, overflow lock and exit OK',flush=True)
    sample('initial')
    assert ev("Bench.reading.seconds===2")
    start_drag('VSL-0001~1');point(1,1);p.mouse.up()
    assert ev('state.units[0].x===1&&state.units[0].y===1')
    sample('solo')
    def plate(index):
        if not capture:return
        # Draw two actual canvas views into a single inspection plate. No overlay over the cells.
        f.evaluate("""i=>{
          if(!i){
            const board=window.comparison=document.createElement('canvas');
            board.width=1152;board.height=392;board.id='comparison';
            const pen=board.getContext('2d');pen.fillStyle='#0f0b0e';pen.fillRect(0,0,1152,392)
          }
          const g=comparison.getContext('2d'),k=576*i;
          g.imageSmoothingEnabled=false;
          g.fillStyle='#e0c6a2';g.font='bold 24px KaiTi,serif';g.textAlign='center';
          g.fillText(i?'盾杯上移一格 · 合炉':'骨锤单独承血',k+288,34);
          const f=Refit.frame(state),src=document.querySelector('#paint'),u=src.width/1600;
          const w=f.d*5.55,h=w*328/552;
          g.drawImage(src,(f.x-w/2)*u,(f.y+f.d*.51-h/2)*u,w*u,h*u,k+12,53,552,328);
        }""",index)
    plate(0)
    for width in (1200,960,1600):
        p.set_viewport_size({'width':width,'height':round(width*9/16)+52})
        f.wait_for_function('Math.abs(frame.getBoundingClientRect().width-innerWidth)<2')
        # The last selected hammer follows hover. After resizing, the previous
        # pointer coordinate can be a valid destination in a different row.
        p.mouse.move(width-9,13)
        assert preview(2,4)
        start_drag('VSL-0002~3');point(4,3)
        assert preview(2,6) and ev('Bench.reading.shield===7&&Bench.reading.cap===12')
        p.mouse.up()
        assert preview(3,6)
        if width==1200 and capture:
            p.mouse.move(890,701)
            plate(1)
            f.evaluate("()=>{comparison.style.cssText='position:fixed;left:0;top:0;z-index:400';document.body.append(comparison)}")
            f.locator('#comparison').screenshot(path=here/'choice.png')
            f.evaluate("comparison.remove()")
        p.keyboard.press('u')
        assert preview(2,4)
        start_drag('VSL-0002~3');point(2,3);p.mouse.up()
        assert ev('state.units[2].x===4&&state.units[2].y===2')
        tap('VSL-0005~2')
        print('drag preview, release, undo and illegal drop OK',width,flush=True)
    sample('join')
    p.keyboard.press('b')
    assert ev("state.screen==='map'&&Voyage.run.item(3).y===3")
    tap('1A')
    f.wait_for_selector('#duel')
    assert ev("Voyage.run.stage==='fight'&&!Voyage.run.game.inputs.length")
    f.wait_for_function("BL.full(Voyage.run.game.me.byId[2])")
    assert ev("Voyage.run.game.events.some(e=>!e.side&&e.type==='ready'&&e.t===6)")
    x,y=p.frames[-1].evaluate('()=>{const a=Art.layout(Game.run.game.me,0);return [a.X(2),a.Y(3)]}')
    p.mouse.click(x,y)
    assert ev("Voyage.run.game.events.some(e=>!e.side&&e.type==='fire'&&e.hit===14&&e.shield===7)")
    assert not errors,errors
    print(browser.version,'offline handoff 6 s, 14 hit, 7 shield OK')
    browser.close()
