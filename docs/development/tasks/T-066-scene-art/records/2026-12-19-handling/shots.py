"""Reproducible scene photographs of the standalone Demo, using a fixed seed and real input.
The elite study moves only the starting map gate. The separate route runner does the full journey."""
from pathlib import Path
import os,sys
from playwright.sync_api import sync_playwright

here=Path(__file__).resolve().parent
tmp=here/'.tmp'
tmp.mkdir(exist_ok=True)
os.environ.update(TEMP=str(tmp),TMP=str(tmp))
old='--before' in sys.argv
out=here if '--capture' in sys.argv else tmp
prefix='before-' if old else 'now-'
pairs={'pack','lift','elite','lower','impact','glass','bounce','loot','shop','forge'}
extra={'blade','tide','court','refined-lens','relic-narrow'}
demo=tmp/'start.html' if old else here.parent/'2026-12-18-pack/demo.html'
w=int(next((a for a in sys.argv if a.isnumeric()),1280))
errors=[]
def scene(quiet=False,sound=False):
    global p
    p=b.new_page(offline=True,viewport=dict(width=w,height=round(w*9/16)),reduced_motion='reduce' if quiet else 'no-preference')
    p.set_default_timeout(6900)
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.on('request',lambda r:errors.append(r.url) if not r.url.startswith(('blob:','data:','file:')) else None)
    p.clock.install(time=1700000000);p.clock.pause_at(1700000002)
    p.goto(demo.as_uri()+'?seed=24')
    if sound:p.locator('#bell').click(force=True)
    p.locator('#enter').click(force=True)
    if not quiet:p.keyboard.press('Enter')
    wait(680)
    p.wait_for_function('!!Voyage.packArt')
    check("!Front.active&&!anim&&state.screen==='map'")
    return p
def check(s):
    assert not errors,errors
    assert p.evaluate(s),(s,p.evaluate('[state.screen,state.picked,state.at,anim?.kind,anim?.p,state.dish]'))
def wait(ms):
    while ms>0:
        dt=min(64,ms)
        p.clock.fast_forward(dt)
        ms-=dt
    assert not errors,errors
def key(k):return p.locator('[data-key="'+k+'"]').first
def hit(k):key(k).click(force=True)
def at(k):
    bb=key(k).bounding_box()
    return (bb['x']+bb['width']/2,bb['y']+bb['height']/2)
def photo(name):
    assert not errors,errors
    if out==here and name not in pairs and (old or name not in extra):return
    p.screenshot(path=out/(prefix+name+'.png'))
    print(prefix+name,flush=True)
def bench():
    scene(sound=True)
    p.keyboard.press('b');wait(437)
    check("state.screen==='arrange'")
    hit('VSL-0005~2');p.mouse.move(3,3);wait(508)
    photo('pack')
    p.mouse.move(*at('VSL-0001~1'))
    p.mouse.down()
    x0,y0=at('VSL-0001~1')
    x1,y1=p.evaluate('()=>Refit.frame(state).cell(1,1)')
    for j in range(1,10):
        a=j/9
        p.mouse.move(x0+(x1*w/1600-x0)*a,y0+(y1*w/1600-y0)*a)
        wait(42)
        if j==5:photo('lift')
    wait(126)
    photo('hover')
    p.mouse.up()
    wait(88)
    photo('land')
    wait(550)
    check("state.units[0].x===1&&state.units[0].y===1")
    p.close()
def arena(name):
    if name!='1A':
        p.evaluate("id=>{Voyage.run.open=[id];state.next=[id];Journey.pass(state,id)}",name)
    else:hit(name)
    p.wait_for_selector('#duel')
    f=p.frames[-1]
    p.mouse.move(5,5)
    assert f.evaluate("Art.arriving&&Game.run.stage==='fight'&&!Game.run.editable&&Game.run.game.t===0")
    return f
def introduction(name):
    scene()
    f=arena(name)
    prev=0
    seq=[(690,'empty'),(1110,'lower'),(1320,'heel'),(1600,'right'),(1900,'both'),(5190,'hands')] if name=='1A' else [(370,'rise'),(1120,'elite'),(1670,'look'),(2410,'lifted'),(3460,'pair'),(5400,'hook')]
    for ms,shot in seq:
        p.clock.fast_forward(ms-prev);prev=ms
        assert f.evaluate("Art.arriving&&Game.run.game.t===0")
        photo(shot)
    p.close()
def battle():
    f=arena('1A')
    p.clock.fast_forward(6400)
    assert f.evaluate('!Art.arriving&&Game.run.game.t===0')
    x,y=f.evaluate('()=>{const a=Art.layout(Game.run.game.me,0);return [a.X(3),a.Y(5)]}')
    for i in range(170):
        p.clock.fast_forward(180)
        if p.evaluate("Voyage.run.stage!=='fight'"):break
        if p.evaluate("BL.full(Voyage.run.game.me.byId[1])"):p.mouse.click(x*w/1600,y*w/1600)
    check('Voyage.run.report.win')
    p.clock.fast_forward(720)
    photo('impact')
    p.clock.fast_forward(390)
    check("state.screen==='loot'&&anim.kind==='pour'")
def table():
    scene()
    battle()
    for ms,title in [(930,'crack'),(2410,'before-hit'),(2520,'break'),(2650,'glass'),(2820,'bounce'),(3090,'skid'),(3670,'rest'),(5450,'spill')]:
        remain=round(ms-p.evaluate('anim.p*Fall.ready*1000'))
        wait(remain)
        photo(title)
    p.keyboard.press('Space')
    p.mouse.move(3,3)
    wait(448)
    hit('pick0');p.mouse.move(3,3);wait(518);photo('loot')
    hit('claim');wait(2890);hit('2A');wait(1620)
    hit('pick2');p.mouse.move(3,3);wait(492)
    photo('shop')
    hit('forge');hit('part2');hit('mod-hit');p.mouse.move(3,3);wait(528)
    photo('forge')
    p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome')
        parts=set(sys.argv[1:])&{'pack','table','elite','regular'} or {'pack','table','elite','regular'}
        if 'pack' in parts:bench()
        if 'elite' in parts:introduction('3B')
        if 'regular' in parts:introduction('1A')
        if 'table' in parts:table()
        b.close()
    assert not errors,errors
