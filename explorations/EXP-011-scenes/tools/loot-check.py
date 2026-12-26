"""Replay the post-victory choices via offline file URLs. --capture writes new evidence."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'loot'/'proofs'/'frames'
capture='--capture' in sys.argv
if capture:OUT.mkdir(parents=True,exist_ok=True)
shots,states,errors,takes=[],[],[],[]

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
    assert page.evaluate(expr), (k,expr,page.evaluate('Journey.view(state)'),errors)
    state=page.evaluate("""() => ({
      ...Journey.view(state),max:state.maxL,bottle:state.bottle,extra:state.extra,heart:state.heart,
      picked:state.picked,marks:state.marks,units:state.units?.map(p=>[p.id,p.x,p.y,p.r]),temper:state.temper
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
    key=page.keyboard.press
    def shortcut(k='loot'):
        page.locator('#'+k).click(force=True)
    def sequence(*keys):
        for k in keys:hit(k).click(force=True)
    def gray(k):
        key('g');snap(k);key('g')
    def drag(k,x,y):
        r=hit(k).bounding_box()
        page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2)
        page.mouse.down()
        page.mouse.move(x,y,steps=5)
        page.clock.run_for(44)
    def shot(what):
        previous=0
        initial=page.evaluate('Journey.view(state)')
        page.mouse.move(17,404)
        assert page.evaluate("anim?.kind==='pour' && !$('place').textContent")
        for ms,name in what:
            page.clock.run_for(ms-previous)
            previous=ms
            stamp=page.evaluate("""()=>{
                const a=anim?.kind==='pour'?anim.p*anim.duration:null;
                return {elapsed:a, current:Journey.view(state), hidden:getComputedStyle(ui).visibility==='hidden',
                        heading:$('place').textContent}
            }""")
            assert initial==stamp.pop('current'),name
            if ms<6520:
                assert stamp['hidden'] and not stamp['heading'] and abs(stamp['elapsed']-ms/1000)<.04,(name,stamp)
            else:
                assert not stamp['hidden'] and stamp['elapsed'] is None,(name,stamp)
            takes.append(dict(name=name,**stamp))
            snap(name)
            if name in ['duel','heel','flood','boil']:gray(name+'-gray')
    bounds=page.evaluate("""()=>{
        let count=0,min=900,max=0;
        for(const elite of [false,true])for(let k=130;k<=246;k++){
          const t=k/100,q=Fall.rock(t),{P}=Fall.camera(t,elite);
          const r=elite?265:225,p=q<0?-r:r;
          for(const [x,h] of [[-r,460],[-r,0],[r,0],[r,460],[-125,555],[125,555]]){
            for(const z of [-118,118]){
              const [u,v]=P(p+(x-p)*cos(q)+h*sin(q),(p-x)*sin(q)+h*cos(q),z);
              if(u<0||u>1600)throw Error('edge '+k);
              min=Math.min(min,v);max=Math.max(max,v);count++
            }
          }
        }
        return {count,min,max}
    }""")
    assert bounds['min']>0 and bounds['max']<900,bounds
    print('Both footprints and rim bounds',bounds)
    def direct(k):
        page.goto((ROOT/'loot'/('elite.html' if k=='elite' else 'index.html')).as_uri(),wait_until='commit')
        page.wait_for_url('**/index.html#'+k)
        if k=='elite':
            shot([(110,'elite-duel'),(1210,'elite-focus'),(2090,'elite-heel'),(2480,'elite-hit'),
                  (3150,'elite-flood'),(5030,'elite-boil'),(5840,'elite-surface'),(8660,'elite-end')])
        else:
            wait(164)
            page.mouse.click(403,456)
            see('skip-click',"!anim && state.screen==='loot' && state.picked===null && !state.stash.length")
        assert page.evaluate("state.screen==='loot' && !quiet && state.victory.elite==="+('true' if k=='elite' else 'false'))

    shortcut()
    shot([(90,'duel'),(692,'fracture'),(1352,'focus'),(1690,'lean'),(2072,'heel'),(2331,'corner'),
          (2474,'impact'),(2640,'breach'),(2820,'strike'),(3226,'flood'),(3592,'lake'),
          (3980,'pressure'),(4480,'break'),(4915,'boil'),(5270,'rise'),(5660,'last'),
          (6090,'case'),(6460,'settle'),(7030,'paid'),(8640,'loot')])
    see('ordinary-ready',"state.screen==='loot' && state.at==='1A' && state.gold===12 && state.heartL===51.33 && !state.stash.length && !Journey.take(state)")
    silent();gray('gray')
    assert hit('claim').count()==0
    click('pick0',510);snap('choose')
    card=page.evaluate('Journey.prize(state)')
    line=page.locator('#itemText')
    assert line.count()==1 and line.is_visible()
    assert line.locator('b').text_content()==card['name']
    assert line.locator('span').text_content()==card['desc']
    assert not any(ch.isalpha() for ch in page.locator('#stage').inner_text().replace(line.inner_text(),'',1))
    click('lens');snap('inspect')
    assert line.locator('span').text_content()==card['desc'] and 'enlarged' in line.get_attribute('class')
    assert '斜嘴导流皿' in page.locator('#stage').inner_text()
    key('Escape');key('Escape')
    see('two-escapes',"!state.lens && state.picked===null && !state.stash.length")
    key('2');wait(510);key('i')
    see('inspect-other',"state.lens && state.picked===1")
    key('b');wait(560)
    click('VSL-0002');key('q')
    see('read-only',"Refit.fixed(state) && !document.querySelector('[data-key=dock]')")
    key('Escape');wait(600)
    see('retain-pick',"state.screen==='loot' && state.picked===1 && state.stash.length===0")
    click('pick2',540);snap('bulwark')
    click('claim',380);snap('sink')
    key('b');key('Escape');key('3');key('Enter')
    see('no-double-claim',"anim.kind==='claim' && !state.stash.length && state.gold===12")
    wait(463);snap('stow')
    wait(600);snap('shut')
    wait(1520);snap('after')
    see('keep-one',"state.screen==='map' && state.stash.join()==='VSL-0006' && state.gold===12 && state.next.join()==='2A,2B' && !Journey.take(state)")
    click('pack',460);click('VSL-0006',465);snap('packed')
    see('wide-available',"!Refit.fixed(state) && state.units.some(m=>m.id==='VSL-0006' && m.wide)")
    click('rotate');click('cell-3-4')
    see('equip-wide',"state.units.some(m=>m.id==='VSL-0006' && m.x && m.r)")
    click('ready',550);click('2B',1520)
    see('continue-2B',"state.screen==='blade' && state.gold===12")
    direct('loot')
    key('4');wait(550);snap('coins')
    see('defer-payment',"state.gold===12 && state.picked==='coins'")
    click('coins')
    assert hit('claim').count()==0
    key('4');wait(510);key('Enter');wait(1300);snap('collect')
    wait(1680)
    see('cash',"state.gold===17 && !state.stash.length && state.screen==='map'")
    click('2A',1580)
    see('continue-2A',"state.screen==='shop' && state.gold===17")
    direct('elite');snap('elite');gray('elite-gray');silent()
    see('elite-ready',"state.gold===26 && state.stash.length===2 && state.heartL===45.33 && state.victory.cash===22")
    drag('pick0',143,613);page.mouse.up();wait()
    see('outside-box',"!anim && state.picked===null && state.stash.length===2")
    drag('pick2',799,739);snap('drag');page.mouse.up();wait(750);snap('drop')
    wait(3600);snap('bonus');gray('bonus-gray');silent()
    see('elite-drag',"state.screen==='bonus' && state.gold===26 && state.stash[2]==='VSL-0013' && !Journey.take(state)")
    click('heart',540);snap('heart')
    click('bottle',620);snap('bottle');silent()
    key('b');wait(475)
    see('bonus-fixed',"Refit.fixed(state) && state.back.picked==='bottle'")
    key('Escape');wait(585)
    click('claim',830);snap('bind')
    see('bonus-delayed',"state.screen==='bonus' && state.extra===0 && !Journey.take(state)")
    wait(2120);snap('fork')
    see('extra-row',"state.screen==='map' && state.extra===1 && state.maxL===60 && state.next.join()==='4A,4B' && !Journey.bestow(state,true)")
    key('m')
    sequence('4A','bottle','offer0')
    see('stack-preview',"state.screen==='temple' && state.marks.join()==='1,1' && Rite.plan(state,0).extra===2")
    sequence('accept')
    see('stacked',"state.at==='4A' && state.extra===2 && state.screen==='map'")
    shortcut('elite');sequence('coins','claim','heart','claim')
    see('pass-still-blesses',"state.at==='3B' && state.maxL===66 && state.heartL===45.33 && state.gold===31 && state.stash.length===2")
    sequence('4B','leave','5C','leave')
    see('continue-4B-5C',"state.at==='5C' && state.maxL===66 && state.gold===31 && state.screen==='map'")
    shortcut('elite');sequence('pick0','claim','heart','leave')
    see('decline-bonus',"state.screen==='map' && state.stash[2]==='VSL-0009' && state.maxL===60 && state.gold===26")
    shortcut();sequence('pick0','claim')
    see('sample-path',"state.screen==='map' && state.stash[0]==='VSL-0003'")
    shortcut();sequence('pick1','claim')
    see('amber-cup',"state.screen==='map' && state.stash[0]==='VSL-0011'")
    shortcut('elite');sequence('pick1','lens')
    assert '回心血泵' in page.locator('#stage').inner_text()
    snap('pump')
    sequence('claim','leave','pack','VSL-0014','details')
    see('pump-details',"state.screen==='arrange' && state.details && state.picked==='VSL-0014'")
    key('m')
    shortcut('elite');wait(220);key('Space')
    see('skip-space',"!anim && state.screen==='loot' && state.picked===null && state.stash.length===2 && state.gold===26")
    shortcut();wait(115);key('Escape')
    see('skip-escape',"state.screen==='loot' && !anim && state.picked===null")
    shortcut('elite');wait(116);key('m')
    see('reduce-in-flight',"!anim && quiet && state.screen==='loot' && state.picked===null && state.gold===26")
    key('m');shortcut();wait(117)
    key('1');key('Enter');wait(312);key('m')
    see('skip-motion',"quiet && !anim && state.screen==='map' && state.stash.length===1")
    for w,h in [(1280,720),(1024,768),(844,390),(390,844),(320,680)]:
        page.set_viewport_size(dict(width=w,height=h));page.evaluate('fit()')
        shortcut('elite')
        assert page.evaluate("frame.getBoundingClientRect().right<=innerWidth+.1 && $('tools').scrollWidth<=innerWidth+1"),w
        sequence('pick2','lens','claim','bottle','claim')
        see('viewport-'+str(w),"state.extra===1 && state.stash.length===3 && state.screen==='map'")
    touch=browser.new_page(viewport=dict(width=844,height=390),offline=True,has_touch=True,reduced_motion='reduce')
    touch.on('pageerror',lambda e:errors.append(str(e)))
    touch.goto((ROOT/'index.html').as_uri()+'#elite')
    for k in ['pick0','pick1','lens','lens','pick1','coins','claim','bottle','heart','claim']:
        touch.locator('[data-key="'+k+'"]').tap()
    assert touch.evaluate("state.screen==='map' && state.maxL===66 && state.gold===31 && state.stash.length===2")
    touch.keyboard.press('m')
    touch.locator('#loot').tap()
    assert touch.evaluate("anim.kind==='pour'")
    touch.locator('#paint').tap()
    assert touch.evaluate("state.picked===null && state.screen==='loot' && !anim")
    assert not errors,errors
    print('Edge',browser.version,len(states),'states, touch OK, frames',len(shots))
    if capture:
        (OUT/'checks.json').write_text(json.dumps(dict(states=states,frames=shots,sequence=takes,projection=bounds,engine=browser.version,touch=True,offline=True,errors=errors),ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    browser.close()
