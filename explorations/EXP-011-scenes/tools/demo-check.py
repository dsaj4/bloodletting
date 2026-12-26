"""Play the portable demo offline using ordinary mouse and keyboard input.
Uses wall time for all battles. Never writes game state or substitutes a report.
"""
from pathlib import Path
from time import monotonic
import argparse
import json
from playwright.sync_api import sync_playwright

args = argparse.ArgumentParser()
args.add_argument('route', choices=['loss', 'steady', 'elite', 'bell', 'motion', 'table', 'west', 'east'])
args.add_argument('--width', type=int, default=1280)
args.add_argument('--channel', default='msedge')
args.add_argument('--film',action='store_true',help='Record the bell route with all scene animations')
opt = args.parse_args()
root = Path(__file__).resolve().parents[1]
out = root / 'demo' / 'proofs'
out.mkdir(exist_ok=True, parents=True)
scale = opt.width / 1600
route = opt.route
if opt.film and route!='bell':
    args.error('--film records the bell route')
errors = []
requests = []

def read(js):
    return p.evaluate(js)

def verify(js):
    assert read(js), js
    assert not errors, errors

def shot(name):
    # Keep route logs with the whole demo, page-specific stills with their design.
    targets={
        "contact": "demo",
        "film-samples": "demo",
        "catalog": "manual",
        "map": "map",
        "prep": "prepare",
        "landing": "prepare",
        "hands": "prepare",
        "turn": "prepare",
        "join": "prepare",
        "tall": "prepare",
        "ward": "combat",
        "hit": "combat",
        "claw": "combat",
        "performance": "combat",
        "tone": "combat",
        "inspect": "combat",
        "bone": "combat",
        "boss": "combat",
        "loaded": "combat",
        "cast": "combat",
        "shop": "workshop",
        "forge": "forge",
        "narrow": "temple",
        "pack": "pack",
        "refit": "pack",
        "loot": "loot",
        "spill": "loot",
        "bonus": "bonus",
        "recharge": "recharge",
        "bell-end": "victory",
        "loss-end": "defeat",
        "bell-log": "ledger",
        "loss-log": "ledger"
    }
    owner=targets.get(name,'demo')
    if name.endswith('-log'):owner='ledger'
    if name.endswith('-end'):owner='defeat' if name.startswith('loss-') else 'victory'
    if name in ('intro-first','intro-heart'):owner='prepare'
    if name=='bell-loot':owner='loot'
    if name=='title':owner='title'
    folder=root / owner / 'proofs'
    folder.mkdir(exist_ok=True,parents=True)
    p.screenshot(path=folder/(name+'.png'))

def settle_scene(hold=240):
    if opt.film:
        p.wait_for_function('!anim',timeout=26000)
        p.wait_for_timeout(hold)

def key(*keys):
    for name in keys:
        target=p.locator('[data-key="'+name+'"]').first
        if name=='pay' and not target.count():
            # The old releases have a separate payment seal. Current ones
            # confirm the selected hanger or modifier in place.
            p.locator('#ui :is(.stock,.upgrade)[aria-pressed=true]').dblclick()
        else:target.click()
        assert not errors, errors
        if opt.film and not read('Voyage.fighting'):
            settle_scene(900 if read('state.screen==="map"') else 390)

def tap(name):
    p.locator('#'+name).click()

def drag(x, y, u, v):
    p.mouse.move(x*scale, y*scale)
    p.mouse.down()
    p.mouse.move(u*scale, v*scale, steps=7)
    p.mouse.up()

def click(x, y):
    p.mouse.click(x*scale, y*scale)

def grid(x,y):
    return cells[y-1][x-1]

def enter(node):
    global cells
    verify('Voyage.run.stage==="map"&&state.next.includes("'+node+'")')
    key(node)
    if route=='table':
        p.wait_for_selector('#duel')
        f=p.frames[-1]
        f.wait_for_function("typeof Art==='object'&&Art.arriving",timeout=9000)
        p.wait_for_timeout(1160)
        shot('intro-first')
        p.wait_for_timeout(2250)
        shot('intro-heart')
        verify('Voyage.run.stage==="prep"&&!Voyage.run.game')
        p.keyboard.press('Space')
        assert f.evaluate('!Art.arriving')
    p.frame_locator('#duel').locator('[data-do=start]').wait_for(timeout=20000)
    cells=p.frames[-1].evaluate("""()=>{const l=Art.layout(BL.preview(Game.run.hero),0)
        return Array.from({length:7},(_,y)=>Array.from({length:7},(_,x)=>[l.X(x+1),l.Y(y+1)]))}""")
    verify('Voyage.run.stage==="prep"&&Voyage.run.node.id==="'+node+'"')

def start():
    if opt.film:
        p.wait_for_timeout(800)
    p.frame_locator('#duel').locator('[data-do=start]').click()
    verify('Voyage.run.stage==="fight"')

def pin(t):
    deadline = monotonic()+t+4
    while read("Voyage.run.stage==='fight'&&Voyage.run.game.t<"+str(t)):
        assert monotonic()<deadline
        p.wait_for_timeout(27)

def result(win=True):
    p.wait_for_function('!Voyage.fighting', timeout=64000)
    settle_scene(1200)
    rec=read('(()=>{let r=Voyage.run.report;return [r.node,r.win,r.t,r.left,r.restore]})()')
    print('battle', rec, flush=True)
    assert rec[1]==win and not errors, errors
    verify("Voyage.run.stage==='end'||(state.screen==='loot'&&state.precise===Voyage.run.report.left+Voyage.run.report.restore)")
    if read("Voyage.run.stage==='loot'"):
        verify('state.victory.gifts.length===3&&state.victory.gifts.every(id=>Number.isFinite(Loot.pad(packSample[id].n)))')

def hammer():
    start()
    points = p.frames[-1].evaluate("""()=>{const s=Game.run.game.me,l=Art.layout(s,0);
      return Object.fromEntries(s.groups.map(g=>[g.id,[l.X(g.parts[0].x),l.Y(g.parts[0].y)]]))}""")
    deadline=monotonic()+65
    while read("Voyage.run.stage==='fight'"):
        full=read("Voyage.run.game.me.groups.filter(g=>g.v>=g.cap).map(g=>g.id)")
        for uid in full:
            click(*points[str(uid)])
        assert monotonic()<deadline
        p.wait_for_timeout(53)
    result()

def end(win):
    verify('Ending.active')
    assert read("document.querySelector('#ending').classList.contains('won')")==win
    if opt.film:
        p.wait_for_timeout(5250)
    shot(route+'-end')
    tap('ledger')
    verify('document.querySelectorAll("#battles div").length===Voyage.run.battles.length')
    if opt.film:
        p.wait_for_timeout(1700)
    shot(route+'-log')
    with p.expect_download() as dl:
        tap('writeLog')
    dl.value.save_as(out/(route+'.json'))
    data=json.loads((out/(route+'.json')).read_text(encoding='utf8'))
    assert data['path']==read('Voyage.run.path') and data['battles']==read('Voyage.run.battles')
    print('path',data['path'],flush=True)
    tap('fold')
    if not win:
        tap('toTitle')
        verify("Front.active&&document.getElementById('enter').textContent==='开始游戏'")
        tap('enter')
    else:
        tap('again')
    if opt.film:
        p.wait_for_function('!Ending.active')
        settle_scene(1100)
    verify("!Ending.active&&Voyage.run.stage==='map'&&Voyage.run.hero.hp===60&&!Voyage.run.path.length&&!Voyage.run.gold&&!Voyage.run.battles.length&&!Voyage.run.stash.length")

def arrange():
    drag(*grid(3,5),*grid(1,1))
    drag(*grid(4,2),*grid(5,1))
    verify('Voyage.run.hero.items[0].x===1&&Voyage.run.hero.items[2].x===5')

def restore():
    if read('Voyage.run.hero.hp<Voyage.run.hero.max-1e-7'):
        key('heal','tend')
    else:
        key('grow','tend')

def table():
    enter('1A')
    frame=p.frames[-1]
    def button(name):
        frame.locator('[data-do="'+name+'"]').click()
    button('help')
    button('book:0')
    assert frame.evaluate("""()=>{
        const icons=[...document.querySelectorAll('#veil canvas[data-art]')];
        return icons.length>=26&&icons.every(c=>c.getContext('2d')
            .getImageData(0,0,c.width,c.height).data.some(v=>v>0))
    }""")
    shot('catalog')
    p.keyboard.press('Escape')
    def right(x,y):
        p.mouse.move(*(v*scale for v in grid(x,y)))
        p.mouse.down(button='right')
    right(2,3)
    p.mouse.up(button='right')
    verify('Voyage.run.item(2).r===1')
    p.mouse.move(810*scale,288*scale)
    p.wait_for_timeout(270)
    shot('turn')
    p.keyboard.press('z')
    verify('Voyage.run.item(2).r===0')
    drag(*grid(3,5),*grid(1,1))
    drag(*grid(4,2),*grid(4,3))
    p.mouse.move(805*scale,287*scale)
    p.wait_for_timeout(300)
    shot('join')
    start()
    verify("Voyage.run.game.me.byId[2]===Voyage.run.game.me.byId[3]")
    right(2,3)
    p.wait_for_timeout(360)
    shot('inspect')
    p.mouse.up(button='right')
    p.mouse.move(805*scale,287*scale)
    pin(3.87)
    shot('bone')
    pin(6.06)
    click(*grid(4,3))
    pin(6.59)
    shot('ward')
    verify("Voyage.run.game.events.some(e=>e.type==='fire'&&!e.side&&e.shield===7&&e.hit===14)")
    pin(7.2)
    verify('Voyage.run.game.me.shield===2')
    shot('hit')
    pin(9.3)
    verify('Voyage.run.game.me.shield===0')

def play():
    p.goto((root/'demo.html').as_uri()+'?seed=24')
    verify('Front.active&&BL.cards.slice(1).every(v=>Cabinet.ids.includes(v.id))')
    if route=='steady':
        shot('title')
        tap('manual')
        tap('next')
        tap('shut')
    if opt.film:
        p.wait_for_timeout(1450)
    tap('enter')
    p.wait_for_function('!Front.active&&!anim', timeout=15000)
    settle_scene(1100)
    verify('state.at==="0A"&&state.next.join()==="1A,1B"')
    if route=='steady':
        shot('map')
        key('harbor')
        verify("Front.active&&document.getElementById('enter').textContent==='继续旅程'")
        tap('enter')
        key('pack','VSL-0005~2','rotate','undo','redo','undo','ready')
        verify("Voyage.run.stage==='map'&&Voyage.run.item(2).r===0")
    if route=='table':
        table()
        return
    if route=='loss':
        enter('1B')
        start()
        result(False)
        end(False)
        return
    if route in ('east','west'):
        west=route=='west'
        enter('1A' if west else '1B')
        arrange()
        hammer()
        key('coins','claim')
        def boost():
            while read('Voyage.run.gold>=6'):
                key('forge','part2','mod-hit','pay')
            key('leave')
        if west:
            key('2A')
            boost()
            enter('3A')
            hammer()
            key('coins','claim','4A')
        else:
            enter('2C')
            hammer()
            key('coins','claim','3C','hone','VSL-0005~2','tend')
            verify('Voyage.run.item(2).hit===1')
            key('4B','heart','transfer','accept','back')
        key('heart','offer2','accept','ready')
        if west:
            key('5A')
            boost()
            enter('6A')
            hammer()
            key('coins','claim')
        else:
            enter('5B')
            hammer()
            key('coins','claim','6C')
            boost()
        key('7A')
        restore()
        enter('8A')
        hammer()
        end(True)
        return
    enter('1A')
    if route=='steady':
        shot('prep')
    arrange()
    start()
    pin(4.07)
    if route=='steady':
        shot('loaded')
    click(*grid(2,3))
    if route=='steady':
        pin(4.63)
        shot('cast')
    pin(8.2)
    # A screenshot or a slow render can move the first click past 4.2 s.
    # Wait for the real refill, just as a player waits for the gold edge.
    p.wait_for_function('BL.full(Voyage.run.game.me.byId[2])')
    click(*grid(2,3))
    result()
    if route=='motion':
        p.wait_for_function("anim?.kind==='pour'&&anim.p>.29")
        shot('spill')
        p.wait_for_function("!anim",timeout=16000)
        key('pick2','claim')
        p.wait_for_function("state.screen==='map'&&document.querySelector('#place').classList.contains('recharge')",timeout=9500)
        p.wait_for_timeout(362)
        shot('recharge')
        verify('Voyage.run.gold===12&&Voyage.run.stash[0].n===4')
        return
    if route=='elite':
        key('coins','claim','2A')
        shot('shop')
        key('forge','part2')
        shot('forge')
        key('mod-pierce','pay')
        verify('Voyage.run.item(2).pierce===1&&state.gold===5')
        key('redrawGold','resupply','pick0')
        blocked=p.locator('[data-key=pay], [data-key=pick0][aria-pressed=true]').first
        assert blocked.get_attribute('aria-disabled')=='true'
        # The pointer may still land on a disabled price. Exercise the actual
        # coordinate instead of waiting for Playwright to consider it enabled.
        box=blocked.bounding_box()
        p.mouse.dblclick(box['x']+box['width']/2,box['y']+box['height']/2)
        settle_scene()
        verify('state.gold===1&&!state.sold.length')
        key('leave')
        enter('3B')
        hammer()
        key('pick0','claim')
        verify("Voyage.run.stage==='bonus'")
        shot('bonus')
        key('heart','claim','4A','bottle','offer2','accept')
        verify("Voyage.run.hero.bottle===2&&Voyage.run.stash.some(p=>p.uid===3)")
        shot('narrow')
        key('ready','5A')
        while read('Voyage.run.gold>=6'):
            key('forge','part2','mod-hit','pay')
        key('leave')
        enter('6B')
        shot('tall')
        hammer()
        key('coins','claim','bottle','claim','7A')
        restore()
        enter('8A')
        hammer()
        end(True)
        return
    shot('loot' if route=='steady' else 'bell-loot')
    key('pick2','claim')
    verify('Voyage.run.stash[0].n===4&&Voyage.run.gold===12&&state.precise===Voyage.run.hero.hp')
    key('2B')
    if route=='bell':
        key('gift','seal')
    else:
        key('leave')
    key('3C')
    restore()
    key('4B','heart','offer2','accept')
    verify("Voyage.run.hero.heart===2&&Voyage.run.stage==='arrange'")
    if route=='steady':
        shot('refit')
    key('ready')
    if route=='bell':
        key('5C','gift','seal')
        verify('Voyage.run.stash.length===4')
        enter('6B')
        box=p.frames[-1].locator('[data-item="5"]').bounding_box()
        drag((box['x']+box['width']/2)/scale,(box['y']+box['height']/2)/scale,*grid(4,3))
        hammer()
        key('coins','claim','heart','claim','7A')
        restore()
        key('pack','VSL-0009~5','dock','VSL-0002~3','cell-4-3','VSL-0004~4','cell-3-5',
            'VSL-0012~6','cell-5-1','RLC-0003~7','cell-3-1','ready')
        enter('8A')
        start()
        pin(8.48);click(*grid(3,5))
        pin(11.12);click(*grid(2,3))
        pin(14.38);click(*grid(1,1));click(*grid(5,1))
        pin(17.6)
        if read("Voyage.run.stage==='fight'"):
            click(*grid(1,1));click(*grid(5,1));click(*grid(3,5))
        result()
        end(True)
        return
    enter('5B')
    hammer()
    key('coins','claim','6C')
    for _ in range(4):
        key('forge','part2','mod-hit','pay')
    verify('Voyage.run.item(2).hit===4')
    hp=read('Voyage.run.hero.hp')
    key('pick4','pay','pack')
    assert abs(read('Voyage.run.hero.hp')-hp+7)<1e-6
    shot('pack')
    piece=read("state.units.find(m=>m.uid===5).id")
    key(piece,'melt','melt','melt','burn','ready')
    verify('!Voyage.run.item(5)')
    key('pick0','pay','leave','7A')
    restore()
    enter('8A')
    start()
    pin(4.9);click(*grid(2,3))
    pin(9.1);click(*grid(2,3))
    pin(9.64);shot('boss')
    pin(12.9);click(*grid(2,3))
    pin(13.8)
    if read("Voyage.run.stage==='fight'"):
        click(*grid(2,3))
    result()
    end(True)

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel=opt.channel)
    size={'width':opt.width,'height':round(900*scale)}
    rec=dict(record_video_dir=out,record_video_size=size) if opt.film else {}
    p=browser.new_page(offline=True, viewport=size, **rec,
                       reduced_motion='no-preference' if route in ('motion','table') or opt.film else 'reduce')
    p.set_default_timeout(5600)
    p.on('request',lambda r:requests.append(r.url))
    p.on('pageerror',lambda e:errors.append(str(e.stack)[:650]))
    try:
        play()
        assert not errors,errors
        assert all(x.startswith(('file:','blob:','data:')) for x in requests)
        print(route,browser.version,opt.width,len(requests),'requests, offline OK')
    except Exception:
        print(errors, read('[Voyage.run.path,Voyage.run.stage,state.screen,state.picked,state.gold,state.stash]'))
        shot(route+'-error')
        raise
    finally:
        if opt.film:
            video=p.video
            p.context.close()
            Path(video.path()).replace(out/'journey.webm')
        browser.close()
