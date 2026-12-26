"""Exercise the real offline gate, painted guide, title and return to map."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'title'/'proofs'
OUT.mkdir(exist_ok=True)
URL=(ROOT/'index.html').as_uri()
log=dict(passed=[],errors=[],views=[])
def check(label,expr):
    assert p.evaluate(expr),(label,p.evaluate("[document.title,state.screen,Front.active,quiet,anim?.kind]"),log['errors'])
    log['passed'].append(label)
def click(id):
    p.locator('#'+id).click(force=True)
def choose(*keys):
    for k in keys:p.locator('[data-key="'+k+'"]').click(force=True)
def photo(name,ms=0):
    p.mouse.move(4,360)
    if ms:p.clock.run_for(ms)
    folder=ROOT/'manual'/'proofs' if name.startswith('leaf') else OUT
    p.screenshot(path=folder/(name+'.png'),clip=p.locator('#frame').bounding_box())
def observe(page):
    page.set_default_timeout(6500)
    page.on('pageerror',lambda err:log['errors'].append(str(err)))
    page.on('request',lambda r:log['errors'].append(r.url) if not r.url.startswith(ROOT.as_uri()+'/') else None)

with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge')
    p=b.new_page(offline=True,viewport=dict(width=1600,height=950))
    observe(p)
    p.clock.install(time=1700000000);p.clock.pause_at(1700000002)
    p.goto((ROOT/'title'/'index.html').as_uri(),wait_until='commit')
    p.wait_for_url('**/index.html#title')
    key=p.keyboard.press
    check('clean start',"Front.active && stage.hidden && $('tools').hidden && $('enter').textContent==='开始游戏'")
    photo('binding',284)
    # Look in the water, away from the heart, the candles and all buttons.
    p.evaluate("""()=>{
        window.pool=()=>{
          const a=$('chapel').getContext('2d').getImageData(106,190,135,22).data;
          return Array.from(a).join(',')
        };
        window.windows=()=>{
          const a=$('chapel').getContext('2d').getImageData(128,79,102,46).data;
          return a.reduce((v,n,i)=>v+(i%4===3?0:n),0)
        };
        window.water=pool();window.initialLight=windows()
    }""")
    p.clock.run_for(372)
    check('moving reflections','water!==pool()')
    key('g');photo('gray');key('g')
    click('bell')
    check('opt in',"""$('bell').getAttribute('aria-pressed')==='true'""")
    photo('bell',165)
    key('s')
    check('mute',"""$('bell').getAttribute('aria-pressed')==='false'""")
    click('motion')
    check('reduce',"quiet && $('motion').getAttribute('aria-pressed')==='true'")
    p.evaluate("window.water=pool()")
    p.clock.run_for(360)
    check('still water in reduced motion','water===pool()')
    key('m')
    click('manual')
    for i,title in enumerate(['心与瓶','合炉与水路','沿河而上']):
        photo('leaf-'+str(i+1),454)
        check('leaf '+str(i+1),"!$('codex').hidden && $('cover').hidden && $('leaf').querySelector('h2').textContent==='"+title+"'")
        assert p.evaluate("Array.from($('leaf').querySelectorAll('p')).at(-1).getBoundingClientRect().bottom<$('leaf').querySelector('.page').getBoundingClientRect().top")
        if i==0:click('next')
        if i==1:key('ArrowRight')
    key('ArrowLeft');click('prev')
    check('back to first',"$('prev').disabled && !$('next').disabled")
    key('Escape')
    check('close',"$('codex').hidden && $('cover').hidden===false")
    p.mouse.move(799,739);p.mouse.down()
    p.mouse.move(799,778,steps=5);p.clock.run_for(46)
    check('pull down',"$('enter').getBoundingClientRect().top>708")
    p.mouse.up()
    photo('release',335);photo('stream',342)
    check('dimming windows','windows()<initialLight*.76')
    photo('dark',420)
    check('pendants fade under curtain',"Number(getComputedStyle($('blackout')).zIndex)>Number(getComputedStyle(document.querySelector('#motion svg')).zIndex)")
    check('gate closed before crossing',"Front.active && Number($('blackout').style.opacity)>.4")
    photo('map',804)
    check('first fork',"!Front.active && !anim && state.at==='1A' && state.next.join()==='2A,2B' && state.gold===12 && state.heartL===51.33 && state.stash[0]==='VSL-0003'")
    key('m')
    choose('2A','pick2','pick2','leave')
    key('ArrowUp')
    before=p.evaluate("[Journey.view(state),Estuary.scroll]")
    check('trade survives',"state.gold===4 && state.stash.length===2 && Estuary.scroll>0")
    click('home')
    check('continue caption',"Front.active && $('enter').textContent==='继续旅程'")
    photo('resume')
    click('enter')
    assert before==p.evaluate("[Journey.view(state),Estuary.scroll]")
    check('same scroll and inventory',"!Front.active && state.gold===4 && state.heartL===51.33")
    key('Escape')
    check('keyboard home','Front.active')
    key('Escape')
    check('keyboard resume','!Front.active')
    click('elite')
    choose('pick1','claim','bottle','claim')
    before=p.evaluate("[Journey.view(state),state.extra,Estuary.scroll]")
    click('home');click('seal')
    assert before==p.evaluate("[Journey.view(state),state.extra,Estuary.scroll]")
    check('heart shortcut on elite route',"!Front.active && state.extra===1 && state.at==='3B' && state.next.join()==='4A,4B'")
    p.goto(URL)
    check('legacy map',"""!Front.active && state.screen==='map' && $('place').textContent==='赤潮圣堂'""")
    p.goto(URL+'#title')
    key('Enter');p.clock.run_for(216);key('Space')
    check('skip transition',"!Front.active && state.screen==='map'")
    for width,height in [(1366,768),(844,390),(390,844),(320,640)]:
        p=b.new_page(offline=True,viewport=dict(width=width,height=height),has_touch=True,reduced_motion='reduce')
        observe(p);p.goto(URL+'#title')
        check(str(width)+' reduced title',"quiet && Front.active")
        assert p.evaluate("""['manual','enter','bell','motion','expand'].every(k=>{
          const a=$(k).getBoundingClientRect();
          return a.left>=0 && a.right<=innerWidth+.1 && a.top>=0 && a.bottom<=innerHeight+.1
        })""")
        if width==844:p.screenshot(path=OUT/'touch.png')
        def tap(id):p.locator('#'+id).tap()
        tap('manual')
        for n in [1,2,3]:
            assert p.evaluate("""()=>{
              const edge=$('leaf').querySelector('.page').getBoundingClientRect();
              const bottom=Array.from($('leaf').querySelectorAll('p')).at(-1).getBoundingClientRect().bottom;
              return edge.bottom<innerHeight && bottom<edge.top
            }"""),(width,n)
            if width==390 and n==3:p.screenshot(path=OUT/'phone.png')
            if n<3:tap('next')
        tap('shut');tap('enter')
        check(str(width)+' instant map',"!Front.active && !anim && state.next[1]==='2B'")
        tap('home');tap('enter')
        assert p.evaluate('!Front.active && state.at==="1A"')
        log['views'].append([width,height])
    p=b.new_page(offline=True)
    observe(p);p.goto(URL+'#title')
    click('expand')
    p.wait_for_function('document.fullscreenElement!==null')
    click('expand')
    p.wait_for_function('document.fullscreenElement===null')
    check('fullscreen round trip','Front.active')
    click('enter')
    p.wait_for_function("!Front.active && !anim && state.at==='1A'")
    check('live gate',"state.screen==='map'")
    log['browser']=b.version
    b.close()
assert not log['errors'],log['errors']
(OUT/'checks.json').write_text(json.dumps(log,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
print(len(log['passed']),'checks',log['views'],'pass',log['browser'])
