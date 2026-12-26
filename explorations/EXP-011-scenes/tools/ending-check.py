"""Test both real offline title exits, replayed samples, log and review controls."""
from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'victory'/'proofs'
capture='--capture' in sys.argv
if capture:OUT.mkdir(exist_ok=True)
log=dict(passed=[],errors=[],views=[])
def open_page(name,w=1600,h=950,reduced=False,touch=False):
    global page
    page=browser.new_page(offline=True,viewport=dict(width=w,height=h),has_touch=touch,
                          reduced_motion='reduce' if reduced else 'no-preference')
    page.set_default_timeout(6400)
    page.on('pageerror',lambda err:log['errors'].append(str(err)))
    page.on('request',lambda r:log['errors'].append(r.url) if not r.url.startswith((ROOT.as_uri()+'/','blob:')) else None)
    page.clock.install(time=1700000000)
    page.clock.pause_at(1700000002)
    page.goto((ROOT/name/'index.html').as_uri(),wait_until='commit')
    page.wait_for_url('**/index.html#'+name)
    page.mouse.move(2,2)
def check(label,js):
    assert page.evaluate(js),(label,log['errors'],page.evaluate('document.title'))
    log['passed'].append(label)
def wait(frames):
    for _ in range(frames):page.clock.fast_forward(50)
def key(name):
    page.keyboard.press(name)
def click(id):
    page.locator('#'+id).click(force=True)
def shot(label):
    if not capture:return
    page.mouse.move(2,2)
    module='ledger' if label.endswith('log') else 'defeat' if label.startswith('defeat') else 'victory'
    page.screenshot(path=ROOT/module/'proofs'/(label+'.png'),clip=page.locator('#frame').bounding_box())
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',downloads_path=str(OUT))
    log['browser']=browser.version
    for name,file,count in [('victory','bell',3),('defeat','loss',1)]:
        open_page(name)
        def ok(label,expr):check(name+' '+label,expr)
        ok('isolated',"Ending.active && stage.hidden && $('tools').hidden && $('epitaph').inert && !Front.active")
        for step,tag in [(8,'first'),(10,'strike'),(11,'change'),(15,'reveal'),(22,'')]:
            wait(step);shot(name+tag)
        ok('landed',"!$('epitaph').inert && $('epitaph').style.opacity==='1'")
        key('g');shot(name+'gray');key('g')
        click('reprise');wait(9)
        ok('replay',"$('epitaph').inert")
        key('Space')
        ok('skip',"!$('epitaph').inert")
        click('ledger')
        ok('read',f"!$('chronicle').hidden && $('battles').children.length==={count}")
        shot(name+'log')
        data=json.loads((ROOT.parent.parent/'prototypes'/'first-playable'/'evidence'/(file+'.json')).read_text(encoding='utf8'))
        stops=page.locator('#trail button')
        assert stops.all_text_contents()==data['path']
        for i,visit in enumerate(data['visits']):
            stop=stops.nth(i)
            stop.hover(force=True)
            line=page.locator('#trail p').inner_text()
            assert f"{float(round(visit['hp'],2)):g} L" in line and line.endswith('凝血 '+str(visit['gold'])),line
            assert stop.evaluate("b=>b.classList.contains('reading') && !!b.querySelector('canvas')")
        stops.first.focus()
        key('ArrowLeft')
        ok('keyboard trail',"document.activeElement===$('trail').querySelector('button:last-child')")
        key('Enter')
        assert stops.last.get_attribute('aria-pressed')=='true'
        with page.expect_download() as target:
            click('writeLog')
        download=target.value
        assert download.suggested_filename==file+'.json'
        assert download.path().read_bytes()==(ROOT.parent.parent/'prototypes'/'first-playable'/'evidence'/(file+'.json')).read_bytes()
        log['passed'].append(name+' exact export')
        key('Escape')
        ok('fold',"""$('chronicle').hidden && !$('epitaph').inert""")
        key('m')
        ok('quiet','quiet')
        key('i');click('fold')
        other='defeat' if name=='victory' else 'victory'
        key(other[0])
        ok('switch',f"$('ending').classList.contains('won')==={str(other=='victory').lower()} && !$('epitaph').inert")
        key(name[0]);key('m')
        click('toTitle');wait(13)
        ok('home',"Front.active && !Ending.active && $('enter').textContent==='开始游戏'")
        click('enter');wait(45)
        ok('title start',"!Front.active && !Ending.active && !anim && state.at==='1A' && state.gold===12 && state.next.join()==='2A,2B'")
        page.close()
        open_page(name);key('Enter');key('Enter');wait(24)
        ok('restart',"!Front.active && !Ending.active && !anim && state.at==='1A' && state.stash.join()==='VSL-0003' && state.heartL===51.33")
        page.close()
    for w,h in [(1366,768),(844,390),(390,844),(320,640)]:
        for name in ['victory','defeat']:
            open_page(name,w,h,True,True)
            def tap(id):page.locator('#'+id).tap()
            def fits(ids):
                return page.evaluate("""ids=>ids.every(id=>{
                  const r=$(id).getBoundingClientRect();
                  return r.left>=0 && r.right<=innerWidth+.1 && r.top>=0 && r.bottom<=innerHeight+.1 &&
                         document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===$(id)
                })""",ids)
            assert fits(['toTitle','again','ledger','reprise']),(w,name,'buttons')
            check(name+' quiet '+str(w),"quiet && Ending.active && !$('epitaph').inert")
            if w==390:shot(name+'phone')
            tap('ledger')
            assert fits(['fold','writeLog']),(w,name,'paper')
            first=page.locator('#trail button').first
            first.tap()
            assert first.get_attribute('aria-pressed')=='true'
            assert page.evaluate("""()=>{
              const trail=$('trail'),p=trail.querySelector('p');
              const b=$('battles').getBoundingClientRect();
              return p.scrollWidth<=trail.clientWidth && b.top>=p.getBoundingClientRect().bottom &&
                b.bottom<=$('fold').getBoundingClientRect().top
            }""")
            assert page.evaluate("Array.from($('battles').children).every(row=>row.offsetHeight<100)")
            if w==320:shot(name+'paper')
            tap('fold')
            page.set_viewport_size(dict(width=h,height=w))
            page.wait_for_function("$('ending').classList.contains('tall')===(innerHeight>innerWidth*1.13)",polling=40)
            assert fits(['toTitle','again','ledger','reprise']),(w,name,'rotate')
            tap('again')
            check(name+' touch '+str(w),"!Ending.active && state.screen==='map' && state.gold===12 && state.next[1]==='2B'")
            page.close()
        log['views'].append([w,h])
    page=browser.new_page(offline=True)
    page.on('pageerror',lambda err:log['errors'].append(str(err)))
    page.goto((ROOT/'index.html').as_uri()+'#victory')
    page.wait_for_function("!$('epitaph').inert",timeout=11000)
    check('live victory','Ending.active')
    key('d')
    page.wait_for_function("!$('epitaph').inert",timeout=11000)
    check('live defeat',"Ending.active && !$('ending').classList.contains('won')")
    key('Escape')
    page.wait_for_function('Front.active')
    check('live home','!Ending.active && Front.active')
    page.close()
    # Test expiry and intent independently of the length of a fight. Use the
    # browser clock for both event timestamps and the overlapping press.
    for move in [False,True]:
        page=browser.new_page(offline=True,viewport=dict(width=1360,height=765),reduced_motion='reduce')
        page.on('pageerror',lambda err:log['errors'].append(str(err)))
        page.goto((ROOT/'index.html').as_uri()+'#victory')
        page.wait_for_selector('#toTitle')
        box=page.locator('#toTitle').bounding_box()
        x,y=box['x']+box['width']/2,box['y']+box['height']/2
        page.mouse.move(x,y)
        page.evaluate("([x,y])=>Ending.open('victory',[{x,y,at:performance.now()}])",[x,y])
        if move:
            page.mouse.click(x+38,y)
            check('moved exit','Front.active && !Ending.active')
        else:
            page.mouse.click(x,y)
            check('same spot blocked','Ending.active && !Front.active')
            page.wait_for_timeout(1290)
            page.mouse.click(x,y)
            check('rested exit','Front.active && !Ending.active')
        page.close()
    browser.close()
assert not log['errors'],log['errors']
if capture:(OUT/'checks.json').write_text(json.dumps(log,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
print(len(log['passed']),'checks',log['views'],'passed',log['browser'])
