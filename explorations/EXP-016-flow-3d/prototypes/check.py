"""Offline browser checks for EXP-016. Requires Playwright, installed Chrome or Edge."""
import argparse
import hashlib
from pathlib import Path
from statistics import median
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
REF = Path("D:/bloodletting/.tmp/T-078-079/reference/workspaces/audiovisual-interaction/ui/audio/ebb-tide.html")
TICKS = [0, 5, 14, 15, 16, 21, 39, 239, 240, 270, 324, 399, 400, 438, 443, 450, 451, 463,
         480, 532, 719, 720, 780, 799, 800, 825, 847, 865, 959, 960, 961, 999, 1009, 1010,
         1026, 1080, 1199, 1200, 1222, 1223, 1239, 1240, 1248, 1279, 1398, 1440, 1500, 1545, 1560]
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
    # Each page draws A once per sampled tick. Interleaving extra passes
    # can change the browser's 2D canvas acceleration and edge antialiasing.
    p.evaluate("review.view('a')")
    samples = {}
    for tick in TICKS:
        table.evaluate("""i=>{
          const f=Game.run.game;f.advance(i/120);if(i===960)f.click(1);
          document.querySelector('#stage').dispatchEvent(new Event('pointerleave'))
        }""", tick)
        ref = table.evaluate("(" + SNAPSHOT + ")(Game.run.game)")
        p.evaluate("t=>review.seek(t)", tick)
        a = p.evaluate("(" + SNAPSHOT + ")(review.game)")
        assert ref == a, (tick, [key for key in ref if ref[key] != a[key]])
        samples[tick] = a
    original.close()
    p.evaluate("review.view('b')")
    for tick,a in samples.items():
        p.evaluate("t=>review.seek(t)", tick)
        b = p.evaluate("(" + SNAPSHOT + ")(review.game)")
        assert b.pop("hash") != a.pop("hash") or tick == 0, tick
        assert a == b, (tick, [key for key in a if a[key] != b[key]])
        audit = p.evaluate("review.liquid.audit")
        for side, data in enumerate(audit):
            assert len(data["jets"]) == len(b["state"][side][5]), tick
            for jet in data["jets"]:
                if jet["from"]:
                    assert jet["launch"][1]<jet["land"][1], (tick,jet)
                    dx = jet["land"][0]-jet["launch"][0]
                    assert dx*(jet["col"]-jet["from"])>0 and abs(dx)<8, (tick,jet)
            if tick >= 16:
                assert min(data[k] for k in ("rim", "open", "behind")) > 0, tick
            assert data["jets"][0]["contact"] == (tick >= (16 if side else 14)), tick
        if tick in (239, 960, 1199):
            assert len(audit[0]["jets"]) == 1
        if tick in (240, 720, 959, 1200):
            assert len(audit[0]["jets"]) > 1
    print(len(TICKS), "original canvas, HUD, state, inputs, events, rim and channel checks passed")


def branches(p):
    # Dense samples include the first pair of catches, longer falls with
    # two drops aloft and the asymmetric ends of the two-cell hammer.
    frames = p.evaluate("""()=>{
      review.view('b');
      const frames=[];
      for(const [lo,hi] of [[240,420],[421,480],[720,780],[1440,1510]]) {
        for(let i=lo;i<=hi;i++) {
          review.seek(i);
          frames.push([i,...review.liquid.audit.map(s=>s.jets.filter(j=>j.from))]);
        }
      }
      return frames;
    }""")
    launches, last = [], [None,None]
    drift, empty, hits = [], [], set()
    for tick,left,right in frames:
        for side,jets in enumerate([left,right]):
            for jet in jets:
                x,y = jet["launch"]
                u,v = jet["land"]
                assert y<v and jet.get("lag",0)>=0, (tick,jet)
                if jet["end"]:
                    assert abs(u-jet["x"])>9
                    drift.append(abs(x-u))
                    if jet["contact"]:
                        hits.add((side,jet["col"]))
                else:
                    empty.append(abs(x-u))
                for a,b in jet["drops"]:
                    assert min(x,u)-1e-6<=a<=max(x,u)+1e-6 and y<=b<=v, (tick,jet)
        if tick<=420:
            assert [j["col"] for j in left]==[2,4]
            for i,jet in enumerate(left):
                if jet["drop"]>=0 and jet["drop"]!=last[i]:
                    launches.append((i,tick))
                    last[i]=jet["drop"]
    assert hits=={(0,2),(0,4),(1,3)}
    assert max(drift)<8 and max(empty)<2
    assert len(launches)>=9 and all(i!=j for (i,_),(j,_) in zip(launches,launches[1:]))
    gaps=[b-a for (_,a),(_,b) in zip(launches,launches[1:])]
    assert min(gaps)>=14 and max(gaps)<=23
    print(len(frames), "branch ticks, max catch/free drift %.2f/%.2f, stagger %d-%d ticks" %
          (max(drift),max(empty),min(gaps),max(gaps)))
    # Scrub backwards. A pointer should only expose the logical path while
    # paused in B. Inspecting one item must not change the scene or timing.
    p.evaluate("review.seek(324)")
    assert p.evaluate("review.liquid.audit[0].jets.filter(j=>j.from)")==frames[84][1]
    before = p.evaluate("(" + SNAPSHOT + ")(review.game)")
    box = p.locator('#scene').bounding_box()
    x,y = p.evaluate("()=>{const l=Art.layout(review.game.me,0);return [l.X(3),l.Y(5)]}")
    p.mouse.move(box['x']+box['width']*x/1600,box['y']+box['height']*y/900)
    assert p.locator('#guide').is_visible()
    assert p.evaluate("""()=>{
      const g=document.querySelector('#guide').getContext('2d'),l=Art.layout(review.game.me,0);
      return [2,4].every(i=>g.getImageData(l.X(i)-8,l.Y(4)-8,16,16).data.some(v=>v));
    }""")
    assert before==p.evaluate("(" + SNAPSHOT + ")(review.game)")
    p.mouse.move(0,0)
    assert p.locator('#guide').is_hidden()
    print("Re-seek, hover and both cell centres passed")


def releases(p):
    # Sample all release ticks through the last falling drop. Read actual
    # rendered liquid extents as well as volume and impact progression.
    rows = p.evaluate("""()=>{
      review.view('b');review.seek(0);
      const rows=[];
      for(const [start,side] of [[400,1],[800,1],[960,0],[1200,1]]) {
        for(const dt of [...Array.from({length:81},(_,i)=>i),100,150,197,199]) {
          review.seek(start+dt);
          const a=review.liquid.audit[side], s=side?review.game.foe:review.game.me;
          rows.push({start,dt,pool:s.pool,release:s.ledger.release,level:a.level,crest:a.crest,
            spills:a.spills,body:a.body,floor:a.floor});
        }
      }
      return rows;
    }""")
    expected = {400: (4,[51]), 800: (8,[47]), 960: (4,[50]), 1200: (16,[23,40])}
    for start,(released,frames) in expected.items():
        series = {row['dt']:row for row in rows if row['start']==start}
        for dt,row in series.items():
            events = row['spills']
            assert row['release'] == released, row
            assert len(events) == (len(frames) if dt<198 else 0), row
            assert all(e['volume']==4 and 0<=e['pending']<=4 for e in events)
            assert abs(row['pool']-row['level']-sum(e['pending'] for e in events)) < 1e-7, row
            assert row['floor'] <= .81, row
            if dt == 0 or dt>=80:
                assert row['body'] == 0, row
        assert series[25]['body']>1000
        assert series[0]['pool']-series[0]['level']==4*len(frames)
        assert series[80]['pool']==series[80]['level']
        contacts = [next(i for i,row in series.items() if row['spills'][n]['hit']>=0)
                    for n in range(len(frames))]
        assert contacts==frames
        peak = max(row['crest'] for row in series.values())
        assert peak>6 and series[197]['crest']<2
        if start==1200:
            assert series[0]['spills'][0]['power'] < series[0]['spills'][1]['power']
            assert series[30]['crest'] < series[50]['crest'] < peak
        print("tick %d, contacts %s, peak %.2f, late %.2f" %
              (start, [start+i for i in contacts], peak, series[197]['crest']))
    print(len(rows), "release samples checked")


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
    for label,tick,lens in [('分流',324,2), ('倾落',438,5), ('单浪',1026,4), ('双浪',1248,5)]:
        p.locator('#marks button',has_text=label).click()
        assert p.evaluate('review.tick')==tick
        assert p.locator(f'[data-lens="{lens}"]').get_attribute('aria-pressed')=='true'
    p.keyboard.press('5')
    assert p.locator('[data-lens="4"]').get_attribute('aria-pressed')=='true'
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
    p.set_viewport_size({"width":390,"height":844})
    p.locator('[data-mode="ab"]').click()
    p.locator('#marks button',has_text="分流").click()
    assert p.evaluate("""()=>{
      const buttons=Array.from(document.querySelectorAll('#lenses button'));
      const marks=Array.from(document.querySelectorAll('#marks button'),b=>b.getBoundingClientRect());
      return buttons.every(b=>b.scrollWidth<=b.clientWidth+1 && b.scrollHeight<=b.clientHeight+1) &&
             marks.every((b,i)=>!i || b.left>=marks[i-1].right)
    }""")
    p.set_viewport_size(SIZE)
    p.keyboard.press('2')
    p.keyboard.press('b')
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
        branches(p)
        releases(p)
        ticks = [21, 270, 324, 438, 463, 780, 825, 960, 1010, 1026, 1210, 1248, 1279, 1500]
        count = p.evaluate("review.lenses.length")
        for tick in ticks:
            for i in range(count):
                assert p.evaluate(CROP, [tick, i]) == 0, (tick, i)
        print(len(ticks)*count, "pairs match full frames")
        controls(p)
        if args.timing:
            for mode in ("b", "a", "ab"):
                playback(p, mode)
        assert not errors, errors
        context.close()
        browser.close()


if __name__ == '__main__':
    main()
