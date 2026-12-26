"""Replay the 5C review via offline file URLs. --capture writes new evidence."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'tide'/'proofs'/'frames'
capture='--capture' in sys.argv
if capture:OUT.mkdir(parents=True,exist_ok=True)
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
    page.keyboard.press('m')
    def shortcut(k='tide'):
        page.locator('#'+k).click(force=True)
    def sequence(*keys):
        for k in keys:hit(k).click(force=True)

    sequence('5C')
    see('no-skip',"state.at==='1A' && !anim && state.stash.length===1")
    sequence('2B','gift','seal','3C','hone','VSL-0002','tend','4B','leave','5B')
    see('fork',"state.at==='4B' && state.screen==='map' && state.next.join()==='5B,5C'")
    sequence('5B')
    page.keyboard.press('m')
    wait(1870)
    hit('5C').hover(force=True)
    page.clock.run_for(80);snap('route')
    click('5C',1360)
    see('arrival',"state.screen==='tide' && $('place').textContent==='听潮' && state.gold===12")
    snap('arrive')
    wait(294);snap('knock')
    wait(784);snap('wake')
    wait(1446);snap('tide');silent()
    page.keyboard.press('g');snap('gray');page.keyboard.press('g')
    assert '浸没抽满' in hit('claw').get_attribute('aria-label') and '淹顶' in hit('gift').get_attribute('aria-label')
    click('claw',808)
    see('lift-both',"state.armed && state.heartL===45.33 && state.stash.length===2")
    snap('lift')
    effects=page.locator('#itemText')
    assert effects.count()==1 and effects.is_visible()
    assert effects.locator('span').all_text_contents()==page.evaluate('Journey.gifts.map(id=>packSample[id].desc)')
    assert not any(ch.isalpha() for ch in page.locator('#stage').inner_text().replace(effects.inner_text(),'',1))
    page.keyboard.press('g');snap('lift-gray');page.keyboard.press('g')
    page.keyboard.press('b');wait(456)
    click('VSL-0002');page.keyboard.press('q')
    see('inspect-only',"Refit.fixed(state) && state.armed && !document.querySelector('[data-key=dock]')")
    snap('read-only')
    page.keyboard.press('Escape');wait(750)
    see('return-without-paying',"state.screen==='tide' && state.armed && state.stash.length===2")
    page.keyboard.press('Escape')
    see('released',"!state.armed && state.heartL===45.33")
    silent()
    click('seal',60);click('gift',172)
    see('cancel-early',"!state.armed && state.heartL===45.33 && !anim")
    hit('gift').focus();page.keyboard.press('Enter')
    see('focus',"state.armed && document.activeElement.dataset.key==='seal'")
    wait(970)
    page.keyboard.press('Enter');page.keyboard.press('Enter')
    page.keyboard.press('Escape');page.keyboard.press('b');wait(611)
    see('confirm-once',"anim.kind==='flood' && state.screen==='tide' && state.armed && state.heartL===45.33")
    snap('bead')
    wait(595);snap('red')
    wait(335);snap('release')
    wait(587);snap('fly')
    wait(1414)
    see('paid',"""state.screen==='map' && state.at==='5C' && state.gold===12 &&
        state.next.join()==='6B' && state.heartL===38.33 && state.temper==='VSL-0002' &&
        state.stash.join()==='VSL-0003,VSL-0009,VSL-0012,RLC-0003'""")
    wait(1860);snap('after');silent()
    click('5C');click('6B')
    see('preview-only',"state.screen==='map' && !anim && state.stash.length===4")
    click('pack',412);click('VSL-0012');page.keyboard.press('i');wait(175)
    see('claw-detail',"state.details && state.picked==='VSL-0012'")
    snap('claw')
    click('RLC-0003',184);snap('relic')
    page.keyboard.press('i')
    click('cell-2-4',343);click('VSL-0012');click('cell-3-4',356)
    see('shared-kit',"""state.stash.length===2 && Bloodlines.preview(state).relics[0].targets.size>0 &&
        Bloodlines.preview(state).byId['VSL-0012'].cap>=4""")
    snap('joined')
    click('ready',651)
    see('packed',"state.screen==='map' && state.heartL===38.33")
    shortcut();wait(2152);click('gift',91);click('leave',872)
    see('decline',"state.at==='5C' && state.screen==='map' && state.heartL===45.33 && state.gold===12 && state.stash.length===2")
    page.keyboard.press('m')
    for value in [7,7.99,8]:
        shortcut()
        page.evaluate('v=>{state.heartL=v;update()}',value)
        sequence('gift')
        if value<8:
            see('locked-'+str(value),"!state.armed && state.stash.length===2")
            assert hit('seal').get_attribute('aria-disabled')=='true'
            if value>7:
                wait(1370);snap('denied')
            sequence('leave')
            assert page.evaluate('state.heartL')==value
        else:
            sequence('seal')
            see('minimum',"state.heartL===1 && state.screen==='map' && state.stash.length===4")
    shortcut('temple')
    sequence('bottle','offer2','accept','ready','5C','gift','seal')
    see('overflow',"state.bottle===2 && state.stash.length===5 && state.gold===20 && state.heartL===38.33")
    sequence('pack','ready')
    see('cannot-close',"state.screen==='arrange' && state.stash.length===5")
    snap('over')
    sequence('VSL-0002','cell-2-5','ready')
    see('resolved',"state.screen==='map' && state.stash.length===4 && state.temper==='VSL-0002'")
    shortcut('reset')
    sequence('2B','leave','3C','grow','tend','4B','heart','offer1','accept','ready','5C','leave')
    see('new-heart',"state.screen==='map' && state.heart===1 && state.at==='5C' && state.stash.length===1 && state.gold===20")
    page.goto((ROOT/'tide'/'index.html').as_uri(),wait_until='commit')
    page.wait_for_url('**/index.html#tide')
    wait(2200)
    see('direct',"state.screen==='tide' && state.heartL===45.33 && !state.armed")
    click('gift');click('seal',320)
    assert page.evaluate("""()=>{
      const original=vessel,prior=anim.p;let ok=true,n=0;
      try{
        vessel=(id,x,y,w)=>{if(Journey.gifts.includes(id)){ok &&= y-w/2>=0 && x-w/2>=0;n++}};
        for(let i=40;i<=84;i++){anim.p=i/100;draw()}
      }finally{vessel=original;anim.p=prior;draw()}
      return ok && n>65
    }""")
    page.keyboard.press('m')
    see('skip-motion',"quiet && !anim && state.screen==='map' && state.heartL===38.33")
    for w,h in [(1280,720),(1024,768),(844,390),(390,844),(320,680)]:
        page.set_viewport_size(dict(width=w,height=h));page.evaluate('fit()')
        shortcut()
        assert page.evaluate("frame.getBoundingClientRect().right<=innerWidth+.1 && $('tools').scrollWidth<=innerWidth+1")
        sequence('claw','seal')
        see('viewport-'+str(w),"state.heartL===38.33 && state.stash.length===4 && state.screen==='map'")
    touch=browser.new_page(viewport=dict(width=844,height=390),offline=True,has_touch=True,reduced_motion='reduce')
    touch.on('pageerror',lambda e:errors.append(str(e)))
    touch.goto((ROOT/'index.html').as_uri()+'#temple')
    for k in ['leave','5C','claw','seal','pack','VSL-0012','details']:
        touch.locator('[data-key="'+k+'"]').tap()
    assert touch.evaluate("state.details && state.picked==='VSL-0012' && state.heartL===38.33")
    assert not errors,errors
    print('Edge',browser.version,len(states),'states, touch OK, frames',len(shots))
    if capture:
        (OUT/'checks.json').write_text(json.dumps(dict(states=states,frames=shots,engine=browser.version,touch=True,offline=True,errors=errors),ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    browser.close()
