"""Fixed light, camera, deal and pointer. Run without switches to check only."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, json, os

here = Path(__file__).resolve().parent
game = here.parents[5] / "explorations/EXP-011-scenes"
demo = here.parent / "2026-12-18-pack/demo.html"
record = json.loads((game/"demo/proofs/elite.json").read_text(encoding="utf8"))
ap = argparse.ArgumentParser()
ap.add_argument("--width", type=int, default=1280)
ap.add_argument("--channel", default="chrome")
ap.add_argument("--capture", action="store_true")
ap.add_argument("--film", action="store_true")
ap.add_argument("--map", action="store_true")
ap.add_argument("--forge", action="store_true")
ap.add_argument("--source", type=Path, default=demo)
ap.add_argument("--prefix", default="new-")
args = ap.parse_args()
w=args.width
cache=here/".tmp"
cache.mkdir(exist_ok=True)
os.environ.update(TEMP=str(cache), TMP=str(cache), NODE_DISABLE_COMPILE_CACHE="1")
errors=[]

# For identical resource values, replay the actual recorded battle on the Run,
# just as in the approved 2A UI study. All scene actions use browser inputs.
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

def key(name):
    return p.locator('[data-key="'+name+'"]').first

def click(name):
    if name=='pay' and not key(name).count():
        p.locator('#ui :is(.stock,.upgrade)[aria-pressed=true]').dblclick(force=True)
    else:key(name).click(force=True)
    assert not errors, errors

def rest(ms):
    p.mouse.move(10,w*.53)
    p.clock.run_for(ms)
    assert not errors, errors

def snap(name):
    if args.source.resolve()==demo and p.evaluate("state.screen==='shop'&&!Voyage.fighting"):
        checks()
    if args.capture and name in {"start","summit","route","sail","upgrade","lift","carry",
                                 "ledger","tide","phone","lost"}:
        dest = here / (args.prefix+name+".png")
        assert dest.resolve().is_relative_to(here)
        p.screenshot(path=dest)
    assert not errors,errors

def checks():
    assert p.evaluate("""()=>{
      const glyphs=document.getElementById('glyphs')
      const bounds=[...glyphs.children].map(c=>c.getBoundingClientRect())
      return !glyphs.hidden && !glyphs.innerHTML.includes("undefined") &&
        bounds.length>=3 && bounds.every((r,i)=>r.width&&r.height&&r.top>=0&&r.left>=0&&
        r.bottom<=innerHeight+.1&&r.right<=innerWidth+.1&&bounds.slice(i+1).every(b=>
        r.left>=b.right||r.right<=b.left||r.bottom<=b.top||r.top>=b.bottom))
    }"""),p.locator("#glyphs").inner_text()

def check_grips():
    # Reject non-finite canvas paths, even if Chrome silently drops the stroke.
    # Exercise both left and right reaches without adding anything to the Run.
    n=p.evaluate("""()=>{
      const saved=c, tile=document.createElement('canvas');
      const amounts=[.12,.33,.59,.69,.83];
      let total=0;
      try{
        c=tile.getContext('2d');
        for(const name of ['moveTo','lineTo','ellipse','translate','rotate']){
          const call=c[name].bind(c);
          c[name]=(...a)=>{
            if(a.some(n=>!Number.isFinite(n)))throw Error('grip '+name+' '+a);
            return call(...a)
          }
        }
        for(const card of BL.cards.slice(1))for(const x of [172,1414]){
          for(const p of amounts){
            const job=Keeper.motion({kind:'buy',slot:0,p,item:card,
              origin:{x,y:310,w:190,yaw:.27}},{x:797,y:620,w:247,yaw:.25});
            Keeper.carry(job,5); total++
          }
        }
      }finally{c=saved}
      return total
    }""")
    print(n,'delivery poses with finite coordinates',flush=True)

def ledger():
    global p
    p=b.new_page(viewport={"width":1280,"height":720}, offline=True, reduced_motion="reduce")
    p.on("pageerror",lambda e:errors.append(e.stack))
    p.goto((game/"ledger/index.html").as_uri())
    p.wait_for_selector("#fold")
    snap("ledger")
    p.locator("#trail button").nth(4).click()
    p.mouse.move(3,5)
    snap("tide")
    p.set_viewport_size({"width":390,"height":844})
    snap("phone")
    p.keyboard.press("Escape")
    p.keyboard.press("d")
    p.keyboard.press("i")
    assert p.locator("#trail button").count()==1
    snap("lost")
    p.close()

with sync_playwright() as api:
    b=api.chromium.launch(channel=args.channel)
    p=b.new_page(viewport={"width":w,"height":w*9//16}, offline=True)
    p.set_default_timeout(5000)
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.clock.install(time=1700000000)
    p.clock.pause_at(1700000002)
    p.goto(args.source.resolve().as_uri()+"?seed="+str(record["seed"]))
    p.locator("#enter").click(force=True)
    rest(3008)
    assert p.evaluate("!Front.active&&!anim&&state.at==='0A'")
    rest(1264)
    snap("start")
    key("1A").hover(force=True)
    p.clock.run_for(304)
    snap("fork")
    p.keyboard.press("Home")
    rest(864)
    assert p.evaluate("Estuary.scroll===Estuary.limit")
    snap("summit")
    p.keyboard.press("End")
    rest(864)
    p.evaluate(replay,record["battles"][0])
    rest(352)
    assert p.evaluate("state.gold===17 && state.heartL===51.33 && state.at==='1A'")
    snap("port")
    if args.film:
        from reel import record_take
        record_take(p,here/"workshop.mp4")
        assert not errors,errors
        b.close()
        raise SystemExit(0)
    key("2A").hover(force=True)
    p.clock.run_for(256)
    snap("route")
    click("2A")
    p.clock.run_for(352)
    snap("sail")
    rest(2608)
    assert p.evaluate("state.screen==='shop'&&!anim")
    snap("shelf")
    print(args.channel,b.version,w,'map -> 2A',p.evaluate("specimen.shop.shelf.map(x=>x.id)"),flush=True)
    if args.forge:
        click("forge")
        click("part1")
        rest(160)
        snap("smith")
        click("mod-hit")
        rest(160)
        snap("upgrade")
        click("pay")
        for step,name in [(1040,"bite"),(1120,"runes"),(1264,"lift"),(1392,"tempered")]:
            rest(step)
            snap(name)
        assert p.evaluate("!anim&&state.gold===11&&Voyage.run.item(1).hit===1")
        click("again")
        click("mod-hit")
        rest(64)
        assert p.evaluate("(state.dish?.key==='hit'||state.picked==='forge')&&state.gold===11")
        snap("again")
        print('2A improve and select again OK',flush=True)
    elif not args.map:
        click("pick1")
        rest(608)
        snap("pay")
        click("pay")
        p.clock.run_for(1040)
        snap("catch")
        p.clock.run_for(496)
        snap("land")
        rest(1280)
        assert p.evaluate("!anim&&state.gold===3&&state.counter===1&&state.sold.join()==='1'")
        snap("sold")
        click("pick4")
        rest(608)
        snap("blood")
        click("pay")
        p.clock.run_for(1200)
        snap("carry")
        rest(1616)
        assert p.evaluate("state.gold===3&&state.heartL===44.33&&state.sold.join()==='1,4'")
        print('2A two transactions OK',flush=True)
        check_grips()
        if args.capture and args.source.resolve()==demo and w==1280:
            ledger()
    b.close()
