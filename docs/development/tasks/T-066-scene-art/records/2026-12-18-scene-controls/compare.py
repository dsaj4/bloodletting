"""Replay 1A from the existing journey and record matching points in the current Demo."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,sys,json
here=Path(__file__).resolve().parent
tmp=here/'.tmp'
tmp.mkdir(exist_ok=True)
os.environ.update(TEMP=str(tmp),TMP=str(tmp))
root=here.parents[5]/'explorations/EXP-011-scenes'
demo=here.parent/'2026-12-18-pack/demo.html'
record=json.loads((root/'demo/proofs/elite.json').read_text('utf8'))
tag='old' if '--before' in sys.argv else 'new'
out=here if '--capture' in sys.argv else tmp
w=1280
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
def L(k):return p.locator('[data-key="'+k+'"]').first
def shot(name,ms=0):
 p.mouse.move(3,3)
 if ms:p.clock.run_for(ms)
 assert not errors, errors
 if name in ('shop','smith','part','sail'):return
 p.screenshot(path=out/(tag+'-'+name+'.png'))
 print(name,flush=True)
def click(k,ms=0):
 L(k).click(force=True)
 p.mouse.move(3,3)
 if ms:p.clock.run_for(ms)
 assert not errors, errors
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(offline=True,viewport=dict(width=w,height=round(w*9/16)),reduced_motion='no-preference')
 p.on('pageerror',lambda e:errors.append(e.stack))
 p.on('request',lambda r:errors.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
 p.clock.install(time=1700000000)
 p.clock.pause_at(1700000002)
 p.set_default_timeout(4500)
 p.goto((tmp/'before.html' if tag=='old' else demo).as_uri()+'?seed=24')
 p.clock.fast_forward(2240)
 shot('cover')
 p.keyboard.press('i')
 for j in range(2):p.keyboard.press('ArrowRight')
 shot('book',448)
 p.keyboard.press('Escape')
 p.locator('#enter').click(force=True)
 p.keyboard.press('Enter')
 shot('start',1456)
 p.evaluate(replay,record['battles'][0])
 shot('route',704)
 click('2A')
 shot('sail',416)
 shot('shop',1312)
 click('pick2')
 shot('pick',480)
 if tag=='old':click('pick2',32)
 click('forge',48)
 shot('smith')
 click('part2',80)
 shot('part')
 click('mod-hit',256)
 shot('mod')
 assert p.evaluate('state.gold===17&&!state.sold.length')
 if tag=='new':
    assert p.evaluate("state.dish?.uid===2&&state.dish.key==='hit'&&!ui.querySelector('[data-key=pay]')")
 b.close()
