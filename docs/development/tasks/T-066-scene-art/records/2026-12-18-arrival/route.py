"""Real-time, full-motion run with two elites and a boss, using the direct route assertions."""
from pathlib import Path
import sys,os

folder=Path(__file__).resolve().parent
pack=folder.parent/"2026-12-18-pack"
direct=folder.parent/"2026-12-18-direct"/"check.py"
capture="--capture" in sys.argv
if capture:sys.argv.remove("--capture")
sys.argv=[sys.argv[0],"elite","--width","1280",*sys.argv[1:]]
__file__=str(pack/"check.py")
setup,_=direct.read_text(encoding='utf8').split("exec(compile('with sync_playwright() as pw:'")
exec(compile(setup,str(direct),'exec'))
tmp=folder/".tmp"
tmp.mkdir(exist_ok=True)
os.environ.update(TEMP=str(tmp),TMP=str(tmp))
original_key=key
original_tap=tap
seen=[]
runner=runner.replace("route in ('motion','table') or opt.film","route in ('motion','table','elite') or opt.film")

def shot(name):
    if name.endswith('-error'):p.screenshot(path=tmp/(name+'.png'))

def settle_scene(hold=0):
    if not read("Voyage.fighting"):
        p.wait_for_function("!anim",timeout=30000)

def tap(name):
    if name=='ledger':
        # The first click during the last lines of the victory animation
        # fast-forwards it. Wait past the lettering fade before opening the book.
        p.wait_for_function("document.getElementById('epitaph').style.opacity==='1'",timeout=16000)
        p.wait_for_timeout(850)
    original_tap(name)
    if name=='ledger':p.wait_for_selector('#writeLog')
    if name=='again':p.wait_for_function('!Ending.active',timeout=12000)

def key(*names):
    for name in names:
        settle_scene()
        original_key(name)
        if not read("Voyage.fighting"):
            settle_scene()
            continue
        p.wait_for_selector('#duel',timeout=12000)
        f=p.frames[-1]
        verify("!quiet&&Voyage.run.node.id==='"+name+"'&&Voyage.run.game.t===0")
        assert f.evaluate('Art.arriving&&!Game.run.editable')
        seen.append(name)
        p.wait_for_timeout(3090)
        assert f.evaluate("""Art.arriving && !document.querySelector('#rig,[data-do=start],[data-id=go]') &&
            Game.run.game.t===0 && Game.run.game.inputs.length===0""")
        print('on table',name,read("[Voyage.run.hero.heart,Voyage.run.hero.bottle,Voyage.run.game.me.hp]"),flush=True)
        if capture and name!='1A':p.screenshot(path=folder/(name+'.png'))

exec(compile('with sync_playwright() as pw:'+runner,str(source),'exec'))
assert seen==["1A","3B","6B","8A"],seen
