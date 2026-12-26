"""Inspect the actual frozen-to-pour handoff. 1A is default. The 3B fixture
supplies the same piercing hammer as the separate full-route check."""
import sys,io
import numpy as np
from PIL import Image
import shots as s

def seam(p,channel,elite):
    node='3B' if elite else '1A'
    if elite:
        p.evaluate("""()=>{
          const a=Voyage.run;
          Object.assign(a.item(1),{x:1,y:1});
          Object.assign(a.item(3),{x:5,y:1});
          a.item(2).pierce=1;Voyage.sync(state)
        }""")
    f=s.arena(node)
    if not s.old:
        # Observe the data copies without modifying graphics or combat state.
        p.evaluate("""()=>{
          const render=Voyage.packArt.settled;
          window.mounted=[];
          Voyage.packArt.settled=()=>{
            const a=render();
            mounted.push(a.map(s=>[s.pool,s.max,s.fork,s.stretch,s.heart.width,s.texture.w]));
            return a
          }
        }""")
    p.clock.fast_forward(8360 if elite else 6400)
    assert f.evaluate("!Art.arriving&&Game.run.game.t===0")
    points=f.evaluate("""()=>{
      const me=Game.run.game.me,b=Art.layout(me,0);
      return Object.fromEntries(me.groups.map(g=>[g.id,[b.X(g.parts[0].x),b.Y(g.parts[0].y)]]))
    }""")
    for i in range(251):
        p.clock.fast_forward(180)
        if p.evaluate("Voyage.run.stage!=='fight'"):break
        keys=p.evaluate('Voyage.run.game.me.groups.filter(g=>BL.full(g)).map(g=>g.id)')
        for uid in keys:
            if not elite and uid!=1:continue
            x,y=points[str(uid)]
            p.mouse.click(x*s.w/1600,y*s.w/1600)
            if p.evaluate("Voyage.run.stage!=='fight'"):break
        if p.evaluate("Voyage.run.stage!=='fight'"):break
    s.check("Voyage.run.stage==='report'&&Voyage.run.report.win")
    totals=p.evaluate("[Voyage.run.game.me,Voyage.run.game.foe].map(s=>[s.pool,s.maxV])")
    if not s.old:
        seen=p.evaluate('mounted')
        assert len(seen)==1 and [a[:2] for a in seen[0]]==totals,(seen,totals)
        a,b=seen[0]
        assert a[2]==0 and bool(b[2])!=elite and (b[3]>1)==elite
        assert all(h[4]>180 and h[5]==336 for h in (a,b))
    report=p.evaluate("JSON.stringify(Voyage.run.report)")
    p.clock.fast_forward(815)
    name='wide' if elite else 'seam'
    def frame(suffix,keep=False):
        rgb=p.screenshot()
        if channel=='chrome':
            out=s.out if keep else s.tmp
            (out/(s.prefix+name+suffix+'.png')).write_bytes(rgb)
        return np.asarray(Image.open(io.BytesIO(rgb)),dtype=int)[:,:,:3]
    pre=frame('-hit',elite)
    p.clock.fast_forward(305)
    s.check("anim?.kind==='pour'&&state.screen==='loot'")
    delta=round(252-p.evaluate("anim.p*Fall.ready*1000"))
    assert delta>0
    s.wait(delta)
    post=frame('',True)
    # At .252 s the 215 ms dissolve has ended. Follow the exposed upper
    # surface across several columns away from the crack and the HUD.
    def line(a,x):
        area=a[443:610,x:x+44]
        red=(area[:,:,0]>65)&(area[:,:,0]>area[:,:,1]*2.5)&(area[:,:,0]>area[:,:,2]*1.48)
        rows=np.flatnonzero(red.mean(axis=1)>.75)
        return int(rows[0]+443) if len(rows) else 0
    # In the elite fixture the far left lower cell contains the blade on
    # one rack and the pump on the other. Sample empty columns instead.
    levels=[(line(pre,x),line(post,x)) for x in ((352,1025) if elite else (213,774))]
    print(channel,node,totals,'edge y',levels,flush=True)
    if not s.old:
        assert all(a and b and abs(a-b)<17 for a,b in levels),levels
    s.wait(2140);frame('-heel')
    if elite:
        s.wait(280)
        frame('-impact',True)
    p.keyboard.press('Space');s.wait(540)
    s.check("!anim&&!Voyage.fighting&&state.screen==='loot'")
    assert p.evaluate("JSON.stringify(Voyage.run.report)")==report
    s.hit('pick0');s.hit('claim');s.wait(2820)
    s.check("state.screen==="+repr('bonus' if elite else 'map'))
    p.close()

if __name__=='__main__':
    assert s.w==1280
    with s.sync_playwright() as pw:
        for channel in (['chrome'] if s.old or '--quick' in sys.argv else ['chrome','msedge']):
            s.b=pw.chromium.launch(channel=channel)
            for elite in (False,True):seam(s.scene(),channel,elite)
            s.b.close()
    assert not s.errors,s.errors
