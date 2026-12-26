"""Use the existing first-act offline browser tests with the map as the last editable scene."""
from pathlib import Path
import os
import sys

here=Path(__file__).resolve().parent
os.environ.update(TEMP=str(here),TMP=str(here),NODE_DISABLE_COMPILE_CACHE='1')
source=here.parents[5]/'explorations/EXP-011-scenes/tools/demo-check.py'
if len(sys.argv)<2 or sys.argv[1] not in ('motion','steady','elite','loss','west','east','bell','table','overflow') or '--film' in sys.argv:
    raise SystemExit('check.py motion|steady|elite|loss|west|east|bell|table|overflow [--width 1280] [--channel chrome]')
overflow=sys.argv[1]=='overflow'
if overflow:sys.argv[1]='table'
text=source.read_text(encoding='utf8')
# Keep the helpers, journeys and original assertions. Never create the upstream output directory.
text=text.replace("root = Path(__file__).resolve().parents[1]\nout = root / 'demo' / 'proofs'", "root = out = here")
assert 'root = out = here' in text
text=text.replace("default='msedge'","default='chrome'")
text=text.replace("    dl.value.save_as(out/(route+'.json'))\n    data=json.loads((out/(route+'.json')).read_text(encoding='utf8'))",
                  "    data=json.loads(dl.value.path().read_text(encoding='utf8'))")
text=text.replace("    if route=='table':\n        table()", "    if route in ('table','motion'):\n        first()")
text=text.replace("        enter('1A' if west else '1B')\n        arrange()","        arrange()\n        enter('1A' if west else '1B')")
text=text.replace("    enter('1A')\n    if route=='steady':\n        shot('prep')\n    arrange()", "    arrange()\n    enter('1A')")
text=text[:text.index("        enter('6B')\n        box=")]+"""        key('pack','VSL-0009~5','cell-4-3','ready')
        enter('6B')
"""+text[text.index('        hammer()',text.index("        enter('6B')\n        box=")):]
helpers,runner=text.split('with sync_playwright() as pw:')
exec(compile(helpers,str(source),'exec'))

def shot(name):
    if name.endswith('-error'):
        p.screenshot(path=here/(name+'.png'))

def arrange():
    verify("Voyage.run.stage==='map'&&!Voyage.fighting")
    p.keyboard.press('b')
    verify("state.screen==='arrange'&&state.back.screen==='map'")
    key('VSL-0001~1','cell-1-1','VSL-0002~3','cell-5-1','ready')
    p.wait_for_function("state.screen==='map'&&!anim")
    verify("Voyage.run.item(1).x===1&&Voyage.run.item(3).x===5")

def enter(node):
    global cells
    verify('Voyage.run.stage==="map"&&state.next.includes("'+node+'")')
    layout=read('Voyage.run.hero.items')
    key(node)
    verify('Voyage.run.stage==="fight"&&!anim&&Voyage.run.node.id==="'+node+'"')
    p.wait_for_selector('#duel',timeout=10000)
    f=p.frames[-1]
    # Later builds play the ritual on the live table, without a preparation screen.
    if f.evaluate('Art.arriving'):
        verify("!quiet&&Voyage.run.game.t===0&&!Voyage.run.game.inputs.length")
        assert f.evaluate("""!Game.run.editable&&!document.querySelector('#rig,[data-do=start],[data-id=go]')&&
            !document.getElementById('passage').hidden""")
        f.wait_for_function("document.querySelector('#stage').dataset.place==='fight'",timeout=15000)
    assert f.evaluate("""Game.run===parent.Voyage.run&&!Art.arriving&&
        document.querySelector('#stage').dataset.place==='fight'&&
        !document.querySelector('#rig,[data-do=start],[data-id=go]')""")
    verify("!Voyage.run.game.inputs.length&&document.activeElement.id==='duel'")
    assert read('Voyage.run.hero.items')==layout
    cells=f.evaluate("""()=>{const l=Art.layout(Game.run.game.me,0)
        return Array.from({length:7},(_,y)=>Array.from({length:7},(_,x)=>[l.X(x+1),l.Y(y+1)]))}""")
    print('direct',node,'first sample',read('Voyage.run.game.t'),flush=True)

def start():
    verify("Voyage.fighting&&Voyage.run.stage==='fight'")

def first():
    enter('1A')
    pin(.35)
    verify("Voyage.run.game.me.hp<60&&Voyage.run.game.foe.hp<54&&Voyage.run.game.me.byId[1].v>0")
    p.mouse.move(*(v*scale for v in grid(2,3)))
    p.mouse.down(button='right')
    try:
        assert p.frames[-1].locator('.focusStrip').first.is_visible()
    finally:
        p.mouse.up(button='right')
    pin(2.01)
    verify("!Voyage.run.game.inputs.length&&BL.full(Voyage.run.game.me.byId[1])")
    while read("Voyage.run.stage==='fight'"):
        p.wait_for_function("Voyage.run.stage!=='fight'||BL.full(Voyage.run.game.me.byId[1])")
        if read("Voyage.run.stage==='fight'"):
            click(*grid(3,5))
            verify('Voyage.run.game.inputs.length>0')
    result()
    if overflow:
        p.wait_for_function('!anim',timeout=17000)
        key('pick2','claim','2A')
        p.wait_for_function("state.screen==='shop'&&!anim")
        for i in range(4):
            if i:key('redrawBlood','resupply')
            key('pick4','pay')
            p.wait_for_function('!anim')
        verify("Voyage.run.over===1")
        key('leave')
        p.wait_for_function("state.screen==='map'&&!anim")
        key('3A')
        verify("state.screen==='arrange'&&Voyage.run.path.join()==='1A,2A'&&Voyage.run.over===1")
        key('VSL-0004~4','cell-1-1','ready')
        p.wait_for_function("state.screen==='map'&&!anim")
        verify("Voyage.run.over===0&&Voyage.run.item(4).x===1&&Voyage.run.hero.items.length===8")
        p.locator('[data-key="3A"]').focus()
        p.keyboard.press('Enter')
        p.wait_for_selector('#duel')
        verify("Voyage.run.stage==='fight'&&Voyage.run.path.join()==='1A,2A,3A'&&!Voyage.run.game.inputs.length")
        print('overflow, kept all items, keyboard entry OK',flush=True)
    if route=='motion':
        p.wait_for_function("anim?.kind==='pour'&&anim.p>.22")
        p.wait_for_function('!anim',timeout=17000)
        key('pick2','claim')
        p.wait_for_function("state.screen==='map'&&document.querySelector('#place').classList.contains('recharge')",timeout=9500)
        verify("Voyage.run.stash[0].n===4&&Voyage.run.gold===12")

exec(compile('with sync_playwright() as pw:'+runner,str(source),'exec'))
