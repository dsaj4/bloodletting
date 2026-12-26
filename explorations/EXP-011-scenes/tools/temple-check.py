"""Replay the 4B review via offline file URLs. --capture writes new evidence."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'temple'/'proofs'
capture='--capture' in sys.argv
if capture:OUT.mkdir(exist_ok=True)
shots,states,errors=[],[],[]

def hit(k):
    return page.locator('[data-key="'+k+'"]')

def wait(ms=0):
    page.mouse.move(8,349)
    page.clock.run_for(ms+16)

def click(k,ms=0):
    hit(k).click(force=True)
    wait(ms)

def snap(k):
    if capture:
        page.screenshot(path=OUT/(k+'.png'),clip=dict(x=0,y=0,width=1600,height=900))
        shots.append(k)

def see(k,expr):
    assert page.evaluate(expr), (k,expr,page.evaluate('state'))
    state=page.evaluate("""() => ({
      ...Journey.view(state),max:state.maxL,bottle:state.bottle,extra:state.extra,heart:state.heart,
      marks:state.marks,units:state.units?.map(p=>[p.id,p.x,p.y,p.r]),temper:state.temper
    })""")
    states.append(dict(case=k,**state))
    print(k,state['screen'],state['heartL'],state['gold'],len(state['stash']),flush=True)

def silent():
    assert not any(ch.isalpha() for ch in page.locator('#stage').inner_text()),page.locator('#stage').inner_text()

def restart():
    page.locator('#temple').click(force=True)
    wait(1860)

def drag(k,x,y):
    box=hit(k).bounding_box()
    page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
    page.mouse.down()
    page.mouse.move(x,y,steps=12)
    wait_drag=page.evaluate('drag?.moving')
    assert wait_drag
    page.clock.run_for(80);snap('place')
    page.mouse.up();wait(240)

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge')
    page=browser.new_page(viewport=dict(width=1600,height=950),offline=True)
    page.set_default_timeout(5500)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('requestfailed',lambda r:errors.append(r.url))
    page.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
    page.clock.install(time=1700000000)
    page.clock.pause_at(1700000002)
    page.goto((ROOT/'index.html').as_uri())
    wait(1800)
    click('4B')
    see('no-skip',"state.at==='1A' && !anim")
    click('2B',1540);click('gift',1330);click('seal',3910)
    click('3C',2750);click('hone',634);click('VSL-0002');click('tend',4360)
    see('from-garden',"state.screen==='map' && state.next.join()==='4B' && state.temper==='VSL-0002'")
    snap('garden-map')
    click('4B',525);snap('sail')
    wait(1040)
    assert page.locator('#place').inner_text()=='器脏圣所'
    snap('entry');wait(1434)
    see('4B',"state.screen==='temple' && state.marks.join()==='1,2' && state.gold===12")
    silent();snap('temple')
    page.keyboard.press('g');snap('temple-gray');page.keyboard.press('g')
    click('heart',349);snap('unveil');wait(527);silent();snap('hearts')
    click('offer2',236)
    see('unmarked',"Rite.plan(state,state.picked).hp===54 && state.maxL===60")
    snap('bell')
    page.keyboard.press('Escape');wait()
    see('cancel',"state.axis===0 && state.picked===null && state.heartL===45.33")
    click('transfer',340);silent();snap('transfer')
    click('accept',810);snap('shift')
    click('accept');page.mouse.click(1472,802);page.keyboard.press('Escape')
    wait(1163)
    see('stamp-once',"!anim && state.marks.join()==='2,2' && state.heartL===40.33")
    click('offer2',442);snap('stamped')
    click('accept',862);snap('lift')
    wait(608);snap('light')
    wait(2010)
    see('bell-refit',"state.screen==='arrange' && state.heart===2 && state.maxL===78 && state.heartL===52 && state.gold===20")
    silent();snap('bell-fit')
    click('ready',2600)
    see('bell-return',"state.screen==='map' && state.next.join()==='5B,5C' && state.gold===20")
    snap('map')
    click('pack')
    assert '上限 78' in page.locator('[data-key=core]').get_attribute('aria-label')
    snap('loadout')
    page.keyboard.press('Escape');wait(700)
    click('4B');click('5B')
    see('no-repeat',"!anim && state.at==='4B' && state.gold===20")
    restart()
    click('bottle',818);snap('bottles')
    click('offer1',282);snap('wide')
    click('offer2',366);silent();snap('narrow')
    page.keyboard.press('g');snap('narrow-gray');page.keyboard.press('g')
    click('accept',1218);snap('exchange')
    wait(1903)
    see('narrow-refit',"state.screen==='arrange' && state.extra===1 && state.bottle===2 && state.stash.length===3 && Journey.items(state)[2].value===8")
    snap('rack')
    click('pack')
    assert '每行 7' in page.locator('[data-key=shell]').get_attribute('aria-label')
    page.keyboard.press('Escape');wait()
    drag('VSL-0002',*page.evaluate('Refit.frame(state).cell(2,5)'))
    see('drag-shield',"state.units[2].x===2 && state.units[2].y===5 && state.stash.length===2")
    snap('routed')
    page.keyboard.press('u');wait(86)
    see('undo',"state.units[2].x===0 && state.stash.length===3")
    click('VSL-0002');click('cell-2-5')
    click('VSL-0005');click('rotate')
    see('turn',"state.units[1].r===1")
    snap('vertical')
    click('undo')
    click('VSL-0001');click('dock');click('VSL-0005');click('dock');click('VSL-0002');click('dock')
    hit('ready').click(force=True);wait(126)
    see('overflow',"state.stash.length===5 && !anim && state.screen==='arrange'")
    snap('overflow')
    click('VSL-0009');click('melt')
    assert page.evaluate('state.gold===20 && state.units.length===5')
    click('burn')
    see('melt',"state.gold===26 && state.units.length===4 && !state.history.length")
    click('VSL-0002');click('cell-1-2');click('ready',2652)
    see('bottle-return',"state.screen==='map' && state.bottle===2 && state.extra===1")
    restart();click('heart',865);click('offer1');click('accept',3034)
    see('split',"state.heart===1 && state.maxL===60 && state.heartL===45 && Rite.flow(state).filter(p=>!p.from).length===2")
    snap('dual')
    click('ready',919)
    restart();click('heart',860);click('offer0',260);snap('keep')
    click('accept',1004);snap('strengthen')
    page.keyboard.press('m');wait()
    see('keep-heart',"!anim && state.screen==='map' && state.maxL===66 && state.heartL===45.33 && state.gold===12")
    restart();click('bottle');click('offer0');click('accept')
    see('keep-glass',"state.screen==='map' && state.extra===1 && state.gold===12")
    restart();click('heart')
    for _ in range(8):
        click('transfer');click('accept')
    assert hit('transfer').get_attribute('aria-disabled')=='true'
    page.mouse.click(368,792);wait()
    see('floor',"state.heartL===5.33 && state.picked===null")
    snap('locked')
    click('back');click('leave')
    see('leave',"state.screen==='map' && state.heartL===5.33 && state.gold===12")
    page.locator('#reset').click(force=True)
    for k in ['2B','leave','3C','grow','tend','4B','heart','offer1','accept']:
        hit(k).focus()
        page.keyboard.press('Enter')
    see('decline-grow-keyboard',"state.screen==='arrange' && state.maxL===60 && state.heartL===46 && state.stash.length===1")
    for w,h in [(1280,720),(1024,768),(844,390)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.evaluate('fit()')
        restart();click('bottle');click('offer1');click('accept');click('ready')
        see('wide-'+str(w),"state.bottle===1 && state.screen==='map' && state.gold===20")
    touch=browser.new_page(viewport=dict(width=844,height=390),offline=True,has_touch=True,reduced_motion='reduce')
    touch.on('pageerror',lambda e:errors.append(str(e)))
    touch.goto((ROOT/'index.html').as_uri()+'#temple')
    for k in ['bottle','offer2','accept','VSL-0002','cell-2-5','ready']:
        touch.locator('[data-key="'+k+'"]').tap()
    assert touch.evaluate("state.screen==='map' && state.units[2].y===5 && state.gold===20")
    assert not errors,errors
    print('4B',browser.version,len(states),'checks, touch OK, snapshots',len(shots))
    if capture:
        (OUT/'temple-checks.json').write_text(json.dumps(dict(states=states,frames=shots,engine=browser.version,touch=True,offline=True,errors=errors),ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    browser.close()
