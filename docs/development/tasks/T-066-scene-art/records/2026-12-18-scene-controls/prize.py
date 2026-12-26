"""Trace the real canvas projections as a prize crosses the front of the chest."""
from pathlib import Path
import json,os,sys
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
tmp=here/'.tmp'
tmp.mkdir(exist_ok=True)
os.environ.update(TEMP=str(tmp),TMP=str(tmp))
game=here.parents[5]/'explorations/EXP-011-scenes'
record=json.loads((game/'demo/proofs/elite.json').read_text('utf8'))
old='--before' in sys.argv
demo=tmp/'before.html' if old else here.parent/'2026-12-18-pack/demo.html'
tag='old' if old else 'new'
errors=[]
def shot(name):
    if '--capture' in sys.argv:p.screenshot(path=here/(tag+'-'+name+'.png'))
def tap(k):p.locator('[data-key="'+k+'"]').first.click(force=True)
def advance(ms):
    p.clock.run_for(ms)
    assert not errors,errors
def test(i,drag,early=False):
    global p
    p=b.new_page(offline=True,viewport=dict(width=1280,height=720),reduced_motion='no-preference')
    p.set_default_timeout(6600)
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.clock.install(time=1700000000)
    p.clock.pause_at(1700000002)
    p.goto(demo.as_uri()+'?seed='+str(record['seed']))
    p.locator('#enter').click(force=True)
    p.keyboard.press('Enter')
    advance(720)
    # Replay the existing 1A log directly to isolate post-victory motion.
    p.evaluate("""r=>{
      const g=Voyage.run;
      if(!g.enter(r.node))throw Error('enter');
      for(const item of r.spec.items)if(!g.move(item))throw Error('move');
      g.start();
      for(const i of r.inputs)g.game.advance(i.t).click(i.uid);
      g.game.advance(Math.ceil(r.t)+1);
      if(!g.settle()||g.report.left!==r.left||!g.report.win)throw Error('replay');
      g.after();
      const {cash,restore,left}=g.report;
      Fall.prepare(g.report.spec,g.opponent);
      Voyage.sync(state);
      state.victory={elite:false,cash,restore,left,pass:BL.config.pass,gifts:g.loot.map(n=>BL.cards[n].id)};
      cross(false);
    }""",record['battles'][0])
    p.keyboard.press('Space')
    advance(288)
    p.mouse.move(4,5)
    before=p.evaluate('state.stash.length')
    p.evaluate("""i=>{
      window.projections=[];
      const draw=vessel,id=state.victory.gifts[i];
      window.focusItem=id;
      vessel=function(...args){
        if(args[0]===id&&(anim?.kind==='claim'||drag?.moving))
          projections.push([args[1],args[2],args[3],args[4],args[5]]);
        return draw(...args)
      }
    }""",i)
    if drag:
        box=p.locator('[data-key="pick'+str(i)+'"]').bounding_box()
        p.mouse.move(box['x']+box['width']*.5,box['y']+box['height']*.5)
        p.mouse.down()
        for x,y in [(530,460),(615,540),(695,649)]:
            p.mouse.move(x,y,steps=4)
            advance(48)
        p.mouse.up()
    else:
        tap('pick'+str(i))
        p.mouse.move(4,4)
        advance(96 if early else 608)
        tap('claim')
    p.mouse.move(4,4)
    assert p.evaluate("anim.kind==='claim'")
    prior=0
    for ms,name in [(672,'lift'),(912,'above'),(1120,'inside'),(1410,'in'),(2736,'map')]:
        advance(ms-prior)
        prior=ms
        if not drag and not early and name in ('above','inside'):shot(name)
    log=p.evaluate("projections")
    assert len(log)>24
    widths=set(row[2] for row in log)
    angles=set((a[3],a[4]) for a in log)
    if not old:
        assert len(widths)==len(angles)==1
        assert log[-1][1]-log[-1][2]/2>746 and abs(log[-1][0]-800)<1
    assert p.evaluate("state.screen==='map'&&state.stash.length==="+str(before+1))
    print(tag,'drag' if drag else 'early' if early else 'click',p.evaluate("focusItem"),len(log),'frames',min(widths),max(widths),len(angles),'poses. One prize.',flush=True)
    p.close()
with sync_playwright() as api:
    b=api.chromium.launch(channel='chrome')
    test(0,False)
    if not old:
        test(1,False,True)
        test(2,True)
    b.close()
