"""Offline browser checks for EXP-016. Requires Playwright, installed Chrome or Edge."""
import argparse
import hashlib
from pathlib import Path
from statistics import median
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
REF = Path("D:/bloodletting/.tmp/T-078-079/reference/workspaces/audiovisual-interaction/ui/audio/ebb-tide.html")
TICKS = [0, 5, 14, 15, 16, 21, 39, 239, 240, 270, 400, 443, 532, 719, 720,
         780, 825, 959, 960, 961, 1010, 1199, 1200, 1248, 1440, 1500, 1545, 1560]
SIZE = {"width": 1440, "height": 900}

SNAPSHOT = """async f=>{
  const canvas=document.querySelector('#scene'), ctx=canvas.getContext('2d');
  const rgba=ctx.getImageData(0,0,1024,576).data;
  const digest=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)));
  const state=[f.me,f.foe].map(s=>[s.hp,s.shield,s.pool,s.flow.q,s.flow.floor,s.flow.visible,
    s.groups.map(g=>[g.id,g.v,g.sub]),s.ledger]);
  return {t:f.t,hash:await digest(rgba),hud:document.querySelector('#ink').innerHTML,
    state,events:f.events,inputs:f.inputs,rim:await digest(ctx.getImageData(255,194,565,6).data)};
}"""

# Discard only the original page's wall-clock driver. Keep Game, Art, draw(),
# the loader and the Run in the actual unmodified, pinned file.
def compare(context, p, source):
    assert hashlib.sha256(source.read_bytes()).hexdigest() == \
        "7bea36b97d487c83d530ea57fac7a4965a3ff58855a5bcf283e7a8793f4b66ad"
    original = context.new_page()
    original.goto(source.resolve().as_uri() + "?seed=24")
    original.wait_for_function("!!Voyage.packArt")
    table = original.frames[1]
    table.evaluate("""()=>{
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=cb=>cb.name==='tick'?0:raf(cb)
    }""")
    original.evaluate("reset();choose('1A')")
    original.wait_for_function("Voyage.fighting")
    table.evaluate("Art.skip()")
    table.wait_for_function("document.getElementById('stage').dataset.place==='fight'")
    for tick in TICKS:
        table.evaluate("""i=>{
          const f=Game.run.game;f.advance(i/120);if(i===960)f.click(1);
          document.querySelector('#stage').dispatchEvent(new Event('pointerleave'))
        }""", tick)
        ref = table.evaluate("(" + SNAPSHOT + ")(Game.run.game)")
        p.evaluate("t=>{review.seek(t);review.view('a')}", tick)
        a = p.evaluate("(" + SNAPSHOT + ")(review.game)")
        assert ref == a, (tick, [key for key in ref if ref[key] != a[key]])
        p.evaluate("review.view('b')")
        b = p.evaluate("(" + SNAPSHOT + ")(review.game)")
        assert b.pop("hash") != a.pop("hash") or tick == 0, tick
        assert a == b, (tick, [key for key in a if a[key] != b[key]])
        audit = p.evaluate("review.liquid.audit")
        for side, data in enumerate(audit):
            assert len(data["jets"]) == len(b["state"][side][5]), tick
            if tick >= 16:
                assert min(data[k] for k in ("rim", "open", "behind")) > 0, tick
            assert data["jets"][0]["contact"] == (tick >= (16 if side else 14)), tick
        if tick in (239, 960, 1199):
            assert len(audit[0]["jets"]) == 1
        if tick in (240, 720, 959, 1200):
            assert len(audit[0]["jets"]) > 1
    original.close()
    print(len(TICKS), "original canvas, HUD, state, inputs, events, rim and channel checks passed")


CROP = """([t,index])=>{
  const {seek,focus,view}=review;
  const dst=document.createElement('canvas');dst.width=1024;dst.height=576;
  const ref=dst.getContext('2d',{willReadFrequently:true});
  ref.imageSmoothingEnabled=false;
  const [x,y,w]=review.lenses[index],h=w*9/8;
  const scene=document.querySelector('#scene');
  focus(index);seek(t);
  for (const [i,m] of ['a','b'].entries()){
    view(m);ref.drawImage(scene,x-w/2,y-h/2,w,h,i*512,0,512,576);
  }
  view('ab');
  const l=new Uint32Array(ref.getImageData(0,0,1024,576).data.buffer);
  const r=new Uint32Array(document.querySelector('#loupe').getContext('2d').getImageData(0,0,1024,576).data.buffer);
  let diff=0;
  for(let n=0;n<l.length;n++) if(l[n]!==r[n]) diff++;
  return diff;
}"""


def controls(p):
    p.locator('#marks button').first.click()
    assert p.evaluate('review.tick') == 21
    p.locator('#next').click()
    assert p.evaluate('review.tick') == 22
    p.keyboard.press('ArrowLeft')
    assert p.evaluate('review.tick') == 21
    p.locator('[data-mode="ab"]').click()
    p.locator('[data-lens="1"]').click()
    p.locator('#slider').fill('780')
    assert p.evaluate('review.tick') == 780
    p.locator('[data-speed="0.25"]').click()
    p.locator('#replay').click()
    p.wait_for_function('review.tick>5')
    p.keyboard.press('Space')
    assert 5 < p.evaluate('review.tick') < 120
    p.keyboard.press('h')
    assert p.locator('#panel').is_hidden()
    p.keyboard.press('Escape')
    assert p.locator('#panel').is_visible()
    p.keyboard.press('b')
    for w,h in [(390,844),(820,600),(1280,720),(1440,900)]:
        p.set_viewport_size({"width":w,"height":h})
        p.wait_for_function("""()=>{
          const r=document.querySelector('#stage').getBoundingClientRect();
          const b=document.querySelector('#panel').getBoundingClientRect();
          return r.left>=-.1 && r.bottom<=b.top+.1 && document.body.scrollWidth<=innerWidth &&
            b.bottom<=innerHeight+1 && Math.abs(r.width/r.height-16/9)<.001
        }""", timeout=2500)
    print("Playback, step, shortcuts, controls and 4 viewport sizes passed")


def playback(p, mode):
    p.evaluate("m=>{review.rate(1);review.view(m);review.seek(0,true)}", mode)
    intervals = p.evaluate("""()=>new Promise(resolve=>{
      const times=[];let prev;
      function frame(ms){
        if(prev)times.push(ms-prev);
        prev=ms;
        if(review.tick<1548)requestAnimationFrame(frame);
        else {review.play(false);resolve(times)}
      }
      requestAnimationFrame(frame);
    })""")
    print(mode, len(intervals), "intervals, %.1f fps, median %.1f ms, p95 %.1f ms" %
          (1000*len(intervals)/sum(intervals), median(intervals), sorted(intervals)[int(.95*len(intervals))]))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--channel", choices=["chrome", "msedge"], default="chrome")
    parser.add_argument("--reference", type=Path, default=REF)
    parser.add_argument("--timing", action="store_true")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=args.channel)
        print(args.channel, browser.version)
        context = browser.new_context(viewport=SIZE, offline=True)
        errors = []
        context.on("page", lambda tab: tab.on("pageerror", lambda e: errors.append(str(e))))
        p = context.new_page()
        p.goto((HERE / "index.html").as_uri())
        p.evaluate("review.seek(0)")
        compare(context, p, args.reference)
        for tick in [21, 270, 443, 780, 825, 960, 1010, 1210, 1500]:
            for i in range(4):
                assert p.evaluate(CROP, [tick, i]) == 0, (tick, i)
        print("36 pairs match full frames")
        controls(p)
        if args.timing:
            for mode in ("b", "a", "ab"):
                playback(p, mode)
        assert not errors, errors
        context.close()
        browser.close()


if __name__ == '__main__':
    main()
