"""Replay the existing 1A–8A route with wording checks and separate evidence."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
evidence = here / "records" / "mechanics"
evidence.mkdir(exist_ok=True)
path = here.parent / "T-066-scene-art/records/2026-12-18-ebb-tide-items/play.py"
spec = spec_from_file_location("ebb_play", path)
run = module_from_spec(spec)
sys.argv = [str(path), "run", "1280"]
spec.loader.exec_module(run)
run.prefix = str(evidence / "journey")

# Measure copies at the actual reward and workshop text sizes. No extra items
# are issued, and the player's inventory, selection and funds are untouched.
measure = """selector=>{
  const elm=document.querySelector(selector),p=elm.cloneNode();
  p.style.visibility='hidden';elm.after(p);
  const over=[],size=[];
  for(const v of EbbItems.list){
    const title=selector==='.ebbText'?v.name+' · '+v.id:v.name+'　'+v.id+'　'+v.w+'×'+v.h+'　'+(v.relic?'圣物':v.cap+' L　'+v.port);
    p.innerHTML='<b>'+title+'</b>'+EbbWords.plaque(v);
    const sum=Array.from(p.children).reduce((sum,a)=>sum+a.offsetHeight+parseInt(getComputedStyle(a).marginTop),0);
    if(sum>p.clientHeight+1||p.scrollWidth>p.clientWidth+1)over.push([v.id,sum,p.clientHeight]);
    size.push(sum);
  }
  const box=p.clientHeight;
  p.remove();return [size.length,Math.max(...size),box,over];
}"""


def check_screen(tag):
    page = run.p
    if tag in ("fire", "lens", "shop", "error"):
        page.screenshot(path=evidence / (tag + ".png"))
    if tag not in ("lens", "shop"):
        return
    q = ".ebbText" if tag == "lens" else ".trayText"
    count, height, space, overflow = page.evaluate(measure, q)
    assert count == 56 and not overflow, (tag, overflow)
    word = page.locator(q + " button.term").first
    before = page.evaluate("[state.picked,Voyage.run.gold]")
    key = word.text_content()
    word.click()
    page.locator("#ebbHelp[open]").wait_for()
    assert page.locator("#ebbHelp dt").first.text_content() == key
    if tag == "shop":
        page.screenshot(path=evidence / "shop-term.png")
    page.keyboard.press("Escape")
    page.wait_for_selector("#ebbHelp[open]", state="hidden")
    assert before == page.evaluate("[state.picked,Voyage.run.gold]")
    run.note(tag, count, height, space, key)


run.snap = check_screen
run.main()
