"""Offline runs through the same entry points a player uses, no writes to game state."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,sys,json,time
root=Path(__file__).resolve().parent
tmp=root/'scratch'
tmp.mkdir(exist_ok=True)
os.environ.update(TEMP=str(tmp),TMP=str(tmp),NODE_DISABLE_COMPILE_CACHE='1')
route=sys.argv[1] if len(sys.argv)>1 else 'run'
width=int(sys.argv[2]) if len(sys.argv)>2 else 1280
channel=sys.argv[3] if len(sys.argv)>3 else 'chrome'
scale=width/1600
errors=[]
log=[]
prefix=route+'-'+str(width)
def key(*names):
 for k in names:
  target=p.locator('[data-key="'+k+'"]').first
  if k=='pay' and not target.count():
   p.locator('#ui :is(.stock,.upgrade)[aria-pressed=true]').dblclick()
  else:target.click()
  assert not errors,errors
def snap(tag):
 p.screenshot(path=root/(prefix+'-'+tag+'.png'))
def note(*v):
 print(*v,flush=True)
 log.append(v)
def check(js):
 assert ev(js),js
 assert not errors,errors
def pt(x,y):
 return p.frames[-1].evaluate('([x,y,z])=>{const l=Art.layout(Game.run.game.me,0);return [l.X(x)*z,l.Y(y)*z]}',[x,y,scale])
def fire(x,y):p.mouse.click(*pt(x,y))
def hold(x,y,name):
 p.mouse.move(*pt(x,y));p.mouse.down(button='right')
 try:
  p.frames[-1].locator('.focusStrip').wait_for(timeout=2500)
  snap(name)
 finally:p.mouse.up(button='right')
def enter(node):
 key(node)
 p.wait_for_selector('#duel')
 p.wait_for_function("Voyage.run.game.t>.05")
 check("Voyage.run.stage==='fight'&&!Voyage.run.game.inputs.length")
def at(t):
 p.wait_for_function("Voyage.run.game.t>="+str(t),timeout=30000)
def endfight(win=True):
 p.wait_for_function("!Voyage.fighting",timeout=45000)
 check('Voyage.run.report.win==='+('true' if win else 'false'))
 events=ev("Voyage.run.report.events.filter(e=>['fire','bell','intercept','wick','quake'].includes(e.type))")
 note('battle',ev('Voyage.run.node.id'),ev('Voyage.run.report.left'),[(e['type'],e.get('hit'),round(e['t'],3)) for e in events if not e['side']])
def start(query=''):
 p.goto((root/'demo.html').as_uri()+'?seed=24'+query)
 p.click('#enter')
 p.wait_for_function('!Front.active&&!anim',timeout=17000)
 check('state.screen==="map"')
def opening():
 start()
 key('pack')
 snap('empty')
 key('flow')
 p.wait_for_function("Bench.flow.me.t>=4")
 snap('flow')
 p.keyboard.press('p')
 key('ready')
 enter('1A')
 at(2.03);hold(3,5,'duel')
 at(4.32);hold(2,3,'fire')
 at(6.01);fire(2,3)
 p.wait_for_function("BL.full(Voyage.run.game.me.byId[2])&&BL.full(Voyage.run.game.me.byId[3])")
 fire(4,3);fire(3,5);fire(2,3)
 endfight()
 check("Voyage.run.report.events.filter(e=>e.type==='fire'&&!e.side).map(e=>e.hit).join()==='7,14,0,9'")
 if route=='motion':
  p.wait_for_function("anim?.kind==='pour'&&anim.p>.04")
  snap('handoff')
  p.wait_for_function("anim?.kind==='pour'&&anim.p>.42")
  snap('pour')
 p.wait_for_function('!anim',timeout=20000)
 check('state.victory.gifts[0]==="VSL-0022"')
 snap('loot')
 key('pick0','lens')
 snap('lens')
 key('claim')
 p.wait_for_function("state.screen==='map'&&!anim",timeout=18000)
 key('pack','VSL-0022~4','cell-1-3','details')
 check("Bench.reading.hit===7&&Bench.reading.shield===2&&Bench.reading.cap===8")
 snap('join')
 key('details','ready')
 p.wait_for_function("state.screen==='map'&&!anim")
 check("Voyage.run.item(4).x===1")
def fork(node):
 enter(node)
 while ev("Voyage.run.stage==='fight'"):
  p.wait_for_function("Voyage.run.stage!=='fight'||BL.full(Voyage.run.game.me.byId[4])",timeout=18000)
  if ev("Voyage.run.stage==='fight'"):fire(3,5)
 endfight()
def improve():
 before=ev("Voyage.run.gold")
 key('again' if ev("state.counter==='forge'") else 'forge','part4')
 p.locator('[data-key="mod-hit"]').dblclick(delay=38)
 p.wait_for_function('!anim')
 check("Voyage.run.gold==="+str(before-6)+"&&!state.dish")
def journey():
 opening()
 key('2A','pick0')
 assert p.locator('.trayText').is_visible()
 snap('shop')
 p.keyboard.press('Escape')
 check("Voyage.run.gold===12&&state.picked===null")
 for _ in range(2):improve()
 check('Voyage.run.item(4).hit===2')
 key('leave','pack','VSL-0015~1','cell-1-5','VSL-0022~4','cell-3-5','ready')
 fork('3A')
 key('coins','claim','4A','leave','5A')
 while ev('Voyage.run.gold>=6'):improve()
 key('leave')
 fork('6A')
 key('coins','claim','7A')
 key('heal' if ev('Voyage.run.hero.hp<Voyage.run.hero.max') else 'grow','tend')
 fork('8A')
 check("Ending.active&&document.querySelector('#ending').classList.contains('won')")
 snap('end')
 p.click('#ledger')
 p.wait_for_selector('#battles div')
 snap('log')
 with p.expect_download() as dl:p.click('#writeLog')
 data=json.loads(dl.value.path().read_text(encoding='utf8'))
 assert data['path']==['1A','2A','3A','4A','5A','6A','7A','8A'] and len(data['battles'])==4
 (root/(prefix+'-battle.json')).write_text(json.dumps(data,ensure_ascii=False),encoding='utf8')
 note('won',data['path'])
def main():
 global p,b,ev
 with sync_playwright() as api:
  b=api.chromium.launch(channel=channel)
  p=b.new_page(offline=True,viewport=dict(width=width,height=round(900*scale)),reduced_motion='no-preference' if route=='motion' else 'reduce')
  p.on('pageerror',lambda e:errors.append(e.message+' '+e.stack[:400]))
  p.on('request',lambda r:errors.append(r.url[:120]) if not r.url.startswith(('file:','data:','blob:')) else None)
  p.set_default_timeout(10500)
  ev=p.evaluate
  try:
   if route=='run':journey()
   elif route=='motion':opening()
   else:studies()
   assert not errors,errors
   note('offline',b.version,width,channel)
   (root/(prefix+'.json')).write_text(json.dumps(log,ensure_ascii=False,indent=1),encoding='utf8')
  except Exception:
   print(errors,ev('([Voyage.run?.stage,state?.screen,state?.picked,Voyage.run?.path,anim?.kind])'),flush=True)
   snap('error')
   raise
  finally:b.close()
if __name__=='__main__':main()
