"""Exercise shop and smith by actual input, with an offline replay up to the fork."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,os
here=Path(__file__).resolve().parent
tmp=here/'.tmp'
tmp.mkdir(exist_ok=True)
os.environ.update(TEMP=str(tmp),TMP=str(tmp))
root=here.parents[5]/'explorations/EXP-011-scenes'
demo=here.parent/'2026-12-18-pack/demo.html'
record=json.loads((root/'demo/proofs/elite.json').read_text('utf8'))
errors=[]
replay="""r=>{
    const g=Voyage.run;
    if(!g.enter(r.node))throw Error('enter');
    for(const item of r.spec.items)if(!g.move(item))throw Error('move');
    g.start();
    for(const i of r.inputs)g.game.advance(i.t).click(i.uid);
    g.game.advance(Math.ceil(r.t)+1);
    if(!g.settle()||g.report.left!==r.left||!g.report.win)throw Error('replay');
    g.after();
    if(!g.reward(0))throw Error('claim');
    Voyage.sync(state);
    Estuary.home(state);
    update()
}"""

def item(k):return p.locator('[data-key="'+k+'"]').first
def check(s):
    assert not errors,errors
    assert p.evaluate(s),(s,p.evaluate('[state.screen,state.at,anim?.kind,state.dish,state.picked,state.gold,state.sold,state.heartL,document.activeElement?.dataset?.key,lastTap]'))
    assert not item('pay').count()
def wait(ms):
    p.clock.run_for(ms)
    assert not errors,errors
def click(k):
    if touch:item(k).tap(force=True)
    else:item(k).click(force=True)
def double(k):
    if touch:
        click(k)
        wait(85)
        click(k)
    else:item(k).dblclick(force=True,delay=38)
def snap(k):
    if '--capture' in sys.argv and not touch:p.screenshot(path=here/(k+'.png'))
def begin(channel,width,quiet):
    global p,b,touch
    touch=channel=='msedge'
    b=pw.chromium.launch(channel=channel)
    p=b.new_page(offline=True,viewport=dict(width=width,height=round(width*9/16)),has_touch=touch,
        reduced_motion='reduce' if quiet else 'no-preference')
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.on('request',lambda r:errors.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
    p.set_default_timeout(5600)
    p.clock.install(time=1700000000)
    p.clock.pause_at(1700000002)
    p.goto(demo.as_uri()+'?seed='+str(record['seed']))
    p.locator('#enter').click(force=True)
    if not quiet:p.keyboard.press('Enter')
    wait(740)
    p.evaluate(replay,record['battles'][0])
    click('2A')
    wait(1472)
    check("!anim&&state.screen==='shop'&&state.gold===17&&state.sold.length===0")
    print(channel,b.version,width,'shop',flush=True)

def orders(quiet):
    click('pick2')
    check("state.picked===2&&state.gold===17")
    assert item('pick2').get_attribute('aria-pressed')=='true'
    wait(720)
    click('pick2')
    check("state.picked===2&&state.gold===17&&!state.sold.length")
    click('pick1')
    click('pick2')
    check("state.picked===2&&state.gold===17")
    p.keyboard.press('Escape')
    check('state.picked===null&&state.gold===17')
    click('pick2')
    wait(512)
    p.mouse.click(1284*scale,702*scale)
    check("state.gold===17&&state.picked===2")
    click('forge')
    click('part2')
    click('mod-hit')
    check("state.dish?.key==='hit'&&state.gold===17&&!Voyage.run.item(2).hit")
    click('mod-spout')
    click('mod-hit')
    check("state.dish.key==='hit'&&state.gold===17")
    click('part1')
    check("state.dish.uid===1&&!state.dish.key&&state.gold===17")
    click('mod-hit')
    p.keyboard.press('Escape')
    check("!state.dish&&state.gold===17&&!Voyage.run.item(1).hit")
    click('forge')
    click('part2')
    double('mod-hit')
    check("!state.dish&&state.gold===11&&Voyage.run.item(2).hit===1&&!Voyage.run.item(1).hit")
    if not quiet:
        check("anim.kind==='forge'")
        click('pick0')
        wait(2192)
        snap('forge-fire')
        wait(2176)
    check("!anim&&state.gold===11&&state.counter==='forge'")
    click('again')
    click('part2')
    double('mod-pierce')
    check("state.dish.key==='pierce'&&state.gold===11&&!Voyage.run.item(2).pierce")
    wait(528)
    snap('insufficient')
    click('cancelDish')
    double('pick0')
    check("state.picked===0&&state.gold===11&&state.sold.length===0")
    wait(430)
    double('pick4')
    check("Math.abs(state.heartL-44.33)<.001&&state.gold===11&&state.sold.join()==='4'")
    if not quiet:
        check("anim.kind==='buy'")
        double('pick2')
        wait(1220)
        snap('buy-blood')
        wait(1500)
    check("!anim&&state.stash.length===1&&state.sold.join()==='4'&&state.gold===11")
    click('redrawGold')
    check("state.dish.kind==='stock'&&state.gold===11")
    click('resupply')
    check("state.sold.length===0&&state.gold===7&&!state.dish")
    click('leave')
    wait(976)
    check("state.screen==='map'&&state.at==='2A'&&state.stash.length===1&&state.gold===7")
    snap('after-shop')
    print('Selection, slow repeats, target switch, cancel, double confirm, insufficient, blood, reroll and exit OK',flush=True)
    b.close()

def keyboard():
    item('pick0').focus()
    p.keyboard.press('Enter')
    check("state.picked===0&&state.gold===17")
    wait(900)
    p.keyboard.press('Enter')
    check("state.sold.join()==='0'&&state.gold===5&&state.stash.length===1")
    item('pick4').focus()
    p.keyboard.press('Space')
    check("state.picked===4&&state.heartL===51.33")
    p.keyboard.press('Space')
    check("state.sold.join()==='0,4'&&state.heartL===44.33&&state.stash.length===2")
    print('Keyboard single selection, deliberate activation, both currencies OK',flush=True)
    b.close()

def keyboard_forge():
    for key in ['forge','part2','mod-hit']:
        item(key).focus()
        p.keyboard.press('Enter')
    check("state.dish?.uid===2&&state.dish.key==='hit'&&state.gold===17&&!Voyage.run.item(2).hit")
    check("document.activeElement?.dataset.key==='mod-hit'")
    wait(720)
    p.keyboard.press('Enter')
    check("!state.dish&&state.gold===11&&Voyage.run.item(2).hit===1&&!Voyage.run.item(1).hit")
    print('Keyboard smith keeps focus and applies once to the chosen unit',flush=True)
    b.close()

with sync_playwright() as pw:
    for channel,width,quiet in [('chrome',1280,False),('msedge',844,True),('chrome',960,True)]:
        scale=width/1600
        begin(channel,width,quiet)
        if channel=='chrome' and quiet:keyboard()
        else:orders(quiet)
    begin('chrome',1024,True)
    keyboard_forge()
