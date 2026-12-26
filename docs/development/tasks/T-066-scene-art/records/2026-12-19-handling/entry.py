"""Exercise regular and elite entrances with virtual time in the offline current
demo. A fixture opens only the named gate. The route runner verifies actual travel."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
import shots as s
sys.path.insert(0,str(s.here.parent/'2026-12-18-arrival'))
from check import frozen,started
from PIL import Image
import numpy as np
import io,base64

def dark(f):
    raw=f.evaluate("document.getElementById('scene').toDataURL()")
    a=np.array(Image.open(io.BytesIO(base64.b64decode(raw.split(',')[1]))))
    # The strips are between the foot and the near edge of the two incisions.
    return [int(a[519:523,x:x+92,0].mean()) for x in (225,708)]
def run(node,channel,method='watch'):
    p=s.scene(quiet=method=='reduce')
    elite=node in ('3B','6B')
    delay=1960 if elite else 0
    if method=='reduce':
        p.evaluate("id=>{Voyage.run.open=[id];state.next=[id];Journey.pass(state,id)}",node)
        p.wait_for_selector('#duel');f=p.frames[-1]
        started(f)
        p.clock.fast_forward(260)
        assert f.evaluate('Math.abs(Game.run.game.t-.26)<.012')
    else:
        f=s.arena(node)
        f.evaluate("""()=>{window.beats=[];document.addEventListener('elite-gaze',ev=>beats.push(ev.detail.node))}""")
        assert f.evaluate("!parent.Voyage.glass&&!!parent.Voyage.paneBreak")
        if method=='watch':
            sequence=([340,765,853,1500,1940] if elite else [])+[delay+t for t in [0,1110,1160,1190,1251,1370,1610,1690,1720,1775,1912,3100,4190,6300,6400]]
            samples={}
            last=0
            for at in sequence:
                if at>last:p.clock.fast_forward(at-last)
                last=at
                if at==delay+6400:started(f)
                else:frozen(f)
                assert f.evaluate('beats')==([node] if elite and at>=790 else []),at
                if 0<=at-delay<=1912:samples[at-delay]=dark(f)
            print(channel,node,'entry ms',last,'red at bases',samples,flush=True)
            for slot,(before,contact,early,mid,after) in enumerate([(1110,1160,1190,1251,1370),(1610,1690,1720,1775,1912)]):
                def at(t):return samples[t][slot]
                assert at(before)>=at(0)-3 and at(early)>=at(0)-3 and at(contact)>=at(0)-3,(node,slot,samples)
                assert at(early)>at(mid)>at(after) and at(after)<at(0)*.4,(slot,samples)
            p.clock.fast_forward(285)
            assert f.evaluate('Math.abs(Game.run.game.t-.285)<.012&&!Game.run.game.inputs.length')
        else:
            p.clock.fast_forward(458 if method=='Space' else 1010)
            frozen(f)
            if method=='button':f.locator('#passage').click(force=True)
            else:p.keyboard.press(method)
            p.clock.fast_forward(32);started(f)
            assert f.evaluate('beats')==([] if method=='Space' else [node])
            p.clock.fast_forward(330)
            assert f.evaluate('Math.abs(Game.run.game.t-.33)<.013&&!Game.run.game.inputs.length')
    print(node,method,'OK',flush=True)
    p.close()

with sync_playwright() as pw:
    for channel in ['chrome','msedge']:
        s.b=pw.chromium.launch(channel=channel)
        for node in (['1A','3B','8A'] if channel=='chrome' else ['1B','6B']):run(node,channel)
        for method in (['button','Space','reduce'] if channel=='chrome' else ['Enter','Escape','reduce']):run('3B' if channel=='chrome' else '6B',channel,method)
        s.b.close()
assert not s.errors,s.errors
