"""West route with a real burst of clicks straddling the quiet cut."""
from pathlib import Path
import sys

folder=Path(__file__).resolve().parent
pack=folder.parent/'2026-12-18-pack'
direct=folder.parent/'2026-12-18-direct/check.py'
shared=direct.read_text(encoding='utf8')
setup,call=shared.split("exec(compile('with sync_playwright() as pw:'")
sys.argv=[sys.argv[0],'west','--width','1360',*sys.argv[1:]]
__file__=str(pack/'check.py')
exec(compile(setup,str(direct),'exec'))
cache=folder/".tmp"
cache.mkdir(exist_ok=True)
os.environ.update(TEMP=str(cache),TMP=str(cache))
ordinary_hammer=hammer
ordinary_end=end
def shot(name):
    if name.endswith('-error'):
        print(name,read('[Front.active,Ending.active,quiet]'))

def hammer():
    if read("Voyage.run.node.id")!="8A":
        return ordinary_hammer()
    # The historic overlap is (220,571) at 1360 x 765. Continue to use
    # actual group hot spots for attacks. Never write a Run or set its clock.
    points=p.frames[-1].evaluate("""()=>{
      const s=Game.run.game.me,l=Art.layout(s,0);
      return Object.fromEntries(s.groups.map(g=>[g.id,[l.X(g.parts[0].x),l.Y(g.parts[0].y)]]))
    }""")
    until=monotonic()+50
    n=0
    while read("Voyage.run.stage==='fight'"):
        full=read("Voyage.run.game.me.groups.filter(g=>g.v>=g.cap).map(g=>g.id)")
        for uid in full:
            click(*points[str(uid)])
        if read("Voyage.run.game?.t>9"):
            p.mouse.click(220,571)
            n+=1
        p.wait_for_timeout(55)
        assert monotonic()<until
    assert n>1
    p.wait_for_function("Ending.active")
    verify("quiet&&Voyage.run.report.win&&document.elementFromPoint(220,571).id==='toTitle'")
    for i in range(3):
        p.mouse.click(220,571)
        p.wait_for_timeout(58)
        verify("Ending.active&&!Front.active")
    print(n,'late clicks, three repeats on exit stayed on victory',flush=True)
    result()

def end(win):
    tap('ledger')
    assert p.locator('#trail button').all_text_contents()==read('Voyage.run.path')
    for i,v in enumerate(read('Voyage.run.receipts')):
        p.locator('#trail button').nth(i).click()
        label=p.locator('#trail p').inner_text()
        assert f"{round(v['hp'],2):g} L" in label and label.endswith("凝血 "+str(v['gold'])),label
    tap('fold')
    ordinary_end(win)

exec(compile('with sync_playwright() as pw:'+runner,str(source),'exec'))
