"""Offline UI checks. Python Playwright, locally installed Edge or Chrome. Never writes game state."""
from pathlib import Path
from time import monotonic
from playwright.sync_api import sync_playwright
import argparse, json

parser=argparse.ArgumentParser()
parser.add_argument("route",choices=["steady","loss","elite","bell"])
parser.add_argument("--channel",default="msedge")
parser.add_argument("--width",type=int,default=1600)
parser.add_argument("--out",default=".tmp/qa")
args=parser.parse_args()
root=Path(__file__).resolve().parents[1]
out=root/args.out/args.route
out.mkdir(exist_ok=True,parents=True)
k=args.width/1600
errors=[]; urls=[]

def shot(name,delay=450):
    if name in ('report','loss','contribution'): delay=900
    if delay: page.wait_for_timeout(delay)
    page.screenshot(path=str(out/(name+".png")))
    check_bounds()
def check_bounds():
    clipped=page.evaluate("""()=>Array.from(document.querySelectorAll('button, .panel, .card')).filter(el=>{
    const r=el.getBoundingClientRect();
    return r.width>0&& !el.closest('.scroll') && (r.top<-1||r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+1);
    }).map(el=>el.textContent.slice(0,18))""")
    assert not clipped, clipped
def state():
    return page.evaluate('Game.mode')
def verify(where):
    assert state()==where, (state(),where)
def click(key):
    page.locator('[data-do="'+key+'"]').first.click()
def drag(x,y,a,b):
    page.mouse.move(x*k,y*k)
    page.mouse.down()
    page.mouse.move(a*k,b*k,steps=8)
    page.mouse.up()
def from_stock(uid,x,y):
    box=page.locator('[data-item="'+str(uid)+'"]').bounding_box()
    drag((box['x']+box['width']/2)/k,(box['y']+box['height']/2)/k,x,y)
def press(x,y):
    page.mouse.click(x*k,y*k)
def pin(seconds):
    deadline=monotonic()+seconds+8
    while state()=='fight' and page.evaluate('Game.run.game.t')<seconds:
        assert monotonic()<deadline
        page.wait_for_timeout(21)
def win():
    pin(62)
    verify('report')
    record=page.evaluate('Game.run.report')
    print(record['node'],record['win'],record['t'],record['left'],flush=True)
    assert record['win']
def arrangement():
    drag(470,402,322,698)
    drag(544,624,618,698)
    assert page.evaluate('Game.run.hero.items[0].x===1&&Game.run.hero.items[2].x===5')
def hammer():
    click('start');verify('fight')
    points=page.evaluate("""()=>{const s=Game.run.game.me,l=Art.layout(s,0);
    return Object.fromEntries(s.groups.map(g=>[g.id,[l.X(g.parts[0].x),l.Y(g.parts[0].y)]]))}""")
    while state()=='fight':
        home=page.evaluate("""()=>Game.run.game.me.groups.filter(g=>g.v>=g.cap).map(g=>g.id)""")
        for uid in home:
            press(*points[str(uid)])
        page.wait_for_timeout(48)
    win()
def restart():
    verify('end')
    click('new');verify('map')
    assert page.evaluate('Game.run.hero.hp===60 && !Game.run.gold && !Game.run.path.length && !Game.run.stash.length && !Game.run.game')
def arrive(id):
    verify("map")
    click("go:"+id)
    page.wait_for_timeout(380)
    check_bounds()
def walkthrough():
    page.wait_for_selector('[data-do=new]')
    # Sample frame spacing on the normal render loop. No changes to game state or time.
    page.evaluate("""()=>{window.measurements=[];let last=0;
      function sample(t){
        if(Game.mode==="fight"&&Game.run.game.t>.1&&last)measurements.push(t-last);
        last=t;requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    }""")
    shot('title');page.keyboard.press('m');assert '静音' in page.locator('#tools').inner_text()
    page.keyboard.press('m');click('help');shot('manual');click('guide:1');click('book:0')
    assert page.locator('.tile').count()==26
    page.keyboard.press('ArrowLeft')
    assert 'ENM-0003' in page.locator('#folio').inner_text()
    click('book:4');shot('book');click('close')
    click('new');verify('map')
    page.mouse.move(90,810*k);shot('map')
    if args.route=='loss':
        arrive('1B');shot('right')
        click('start');press(470,402)
        pin(62);verify("report")
        assert not page.evaluate('Game.run.report.win')
        shot('loss');click('after');shot('end')
        with page.expect_download() as dl:click('save')
        dl.value.save_as(out/"run.json")
        restart()
        return
    arrive('1A');page.mouse.move(500*k,780*k);shot('prep')
    page.mouse.move(544*k,624*k);page.mouse.down()
    page.mouse.move(544*k,550*k,steps=9);shot('preview')
    page.mouse.up();assert page.evaluate('Game.run.hero.items[2].y===3')
    page.keyboard.press('z')
    page.mouse.move(396*k,550*k);page.keyboard.press('r')
    assert page.evaluate('Game.run.hero.items[1].r===1')
    page.keyboard.press('r')
    assert page.evaluate('Game.run.hero.items[1].r===0')
    page.mouse.down();page.mouse.move(396*k,546*k,steps=2)
    page.mouse.click(396*k,546*k,button='right')
    page.mouse.up()
    assert page.evaluate('Game.run.hero.items[1].r===1')
    page.keyboard.press('z')
    drag(544,624,470,402)
    assert page.evaluate('Game.run.hero.items[2].y===2')
    arrangement()
    page.wait_for_timeout(1650)
    click('start');pin(2.3)
    page.mouse.move(396*k,550*k)
    assert not page.locator('#tip').is_visible()
    page.mouse.down(button='right');assert page.locator('#tip').is_visible()
    shot('read',80);page.mouse.up(button='right');assert not page.locator('#tip').is_visible()
    pin(4.05);press(396,550)
    pin(8.2);press(396,550)
    pin(11.6)
    if state()=='fight': press(396,550)
    win()
    page.wait_for_timeout(790);page.locator('.contrib').first.hover();shot('contribution')
    assert page.locator('.trace [opacity="1"]').count()>=1
    click('after');verify('loot');shot('loot')
    if args.route=='elite':
        click('take:0');arrive('2A');shot('shop')
        click('forge');click('sel:2');click('refine:pierce');shot('forge')
        click('forge');click('reroll:0');click('leave')
        arrive('3B');shot('enemy')
        hammer();click('after');page.locator('.card').first.click();verify('bonus')
        shot('bonus');click('up:0');arrive('4A');click('axis:1');shot('bottles')
        click('replace:2');verify('arrange');shot('narrow')
        assert page.evaluate('Game.run.hero.bottle===2&&Game.run.stash.some(p=>p.uid===3)')
        click('start');verify('map')
        arrive('5A');click('forge');click('sel:2')
        while page.locator('[data-do="refine:hit"]').is_enabled():click('refine:hit')
        click('forge');click('leave');arrive('6B');hammer()
        click('after');click('take:0');click('up:1')
        arrive('7A')
        if page.locator('[data-do=rest]').is_enabled(): click('rest')
        else: click('up:0')
        arrive('8A');shot('narrow_gate')
        hammer();shot('report');click('after');shot('end')
        with page.expect_download() as dl:click('save')
        dl.value.save_as(out/"run.json")
        restart();return
    click('take:4')
    arrive('2B');shot('blade');click('pact' if args.route=='bell' else 'leave')
    arrive('3C');shot('rest');click('rest')
    arrive('4B');shot('temple');click('axis:0');shot('heart')
    click('replace:2');verify('arrange');shot('refit');click('start')
    if args.route=='bell':
        arrive('5C');shot('pact');click('pact')
        arrive('6B')
        from_stock(5,544,550)
        shot('elite')
        hammer();click('after');click('take:0');click('up:0')
        arrive('7A')
        if page.locator('[data-do=rest]').is_enabled():click('rest')
        else:click('up:0')
        arrive('8A')
        drag(544,550,465,845)
        drag(618,698,544,550)
        from_stock(4,470,402);from_stock(6,618,698);from_stock(7,470,698)
        page.mouse.move(854*k,760*k)
        shot('gate')
        print('阵型',page.evaluate('Game.run.hero.items'))
        click('start');pin(8.18);shot('warn',0)
        pin(8.48);press(470,402);shot('break',112)
        assert page.evaluate("Game.run.game.events.some(e=>e.cancel)")
        pin(10.16);shot('rewarn',0)
        pin(11.12);press(396,550)
        pin(11.60);shot('impact',0)
        pin(12.6);shot('deep',0)
        pin(14.38);press(322,698);press(618,698)
        pin(17.6)
        if state()=='fight':press(322,698);press(618,698);press(470,402)
        win();shot('report')
        click('after');shot('end')
        with page.expect_download() as dl:click('save')
        dl.value.save_as(out/"run.json")
        restart();return
    arrive('5B');hammer();click('after');click('take:0')
    arrive('6C');shot('shop')
    click('forge');click('sel:2');shot('forge')
    for _ in range(4): click('refine:hit')
    click('forge')
    # Purchase on the blood tab, test both cancellation and irreversible salvage.
    hp=page.evaluate('Game.run.hero.hp');click('buy:4')
    assert abs(page.evaluate('Game.run.hero.hp')-hp+7)<1e-6
    click('arrange')
    page.locator('[data-item="5"]').click()
    click('recycle:5');click('close');assert page.locator('[data-item="5"]').count()
    click('recycle:5');click('melt:5')
    assert not page.locator('[data-item="5"]').count()
    click('start');verify('shop')
    click('buy:0');shot('purchase');click('leave')
    arrive('7A')
    if page.locator('[data-do=rest]').is_enabled(): click('rest')
    else:
        click('forge');click('sel:2');click('refine:hit')
    arrive('8A');shot('gate')
    click('start');pin(4.9);press(396,550)
    pin(8.5);shot('warn',30)
    pin(9.1);press(396,550)
    pin(9.60);shot('incoming',0)
    pin(10.3);shot('tide',0)
    pin(12.9);press(396,550);pin(13.8)
    if state()=='fight':press(396,550)
    win();shot('report');click('after');shot('end')
    with page.expect_download() as dl:click('save')
    dl.value.save_as(out/"run.json")
    restart()
with sync_playwright() as pw:
    b=pw.chromium.launch(channel=args.channel,headless=True)
    page=b.new_page(viewport={"width":args.width,"height":int(900*k)},offline=True)
    page.set_default_timeout(4800)
    page.on("request",lambda r:urls.append(r.url))
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto((root/'index.html').as_uri()+'?seed=24')
    try:
        walkthrough()
        assert not errors,errors
        assert all(u.startswith(('file:','blob:','data:')) for u in urls),urls
        frames=page.evaluate('measurements')
        from statistics import median
        performance=dict(browser=b.version,channel=args.channel,width=args.width,requests=len(urls),
                         frames=len(frames),median_ms=round(median(frames),2),
                         p95_ms=round(sorted(frames)[int(len(frames)*.95)],2))
        (out/'metrics.json').write_text(json.dumps(performance,indent=2),encoding='utf8')
        print(args.route,performance,"offline OK",flush=True)
    except Exception:
        print(state(),errors,page.locator('#page').inner_text()[:240])
        page.screenshot(path=str(out/'error.png'))
        raise
    finally:
        b.close()
