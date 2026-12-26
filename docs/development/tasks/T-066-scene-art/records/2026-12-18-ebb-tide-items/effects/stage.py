"""Local mouse exercises, browser animation clock only. The page owns state and hit tests."""
from pathlib import Path
import os,sys,json,math
from playwright.sync_api import sync_playwright
out=Path(__file__).resolve().parent
src=out.parent
scratch=src/'scratch'
scratch.mkdir(exist_ok=True)
os.environ.update(TEMP=str(scratch),TMP=str(scratch),NODE_DISABLE_COMPILE_CACHE='1')
class Desk:
 def __init__(self,browser,version='new',width=1280,quiet=False):
  self.width=width
  self.z=width/1600
  self.quiet=quiet
  self.version=version
  p=self.p=browser.new_page(viewport={'width':width,'height':round(width*9/16)},offline=True,
     reduced_motion='reduce' if quiet else 'no-preference')
  p.set_default_timeout(13000)
  self.errors=[]
  p.on('pageerror',lambda e:self.errors.append(e.stack[:550]))
  p.on('request',lambda r:self.errors.append(r.url[:160]) if not r.url.startswith(('file:','data:','blob:')) else None)
  p.clock.install(time=1700000000)
  p.clock.pause_at(1700000002)
  self.ev=p.evaluate
  self.clicks=[]
 def advance(self,dt):
  self.p.clock.fast_forward(dt)
  assert not self.errors,self.errors
 def until(self,js,step=150,cycles=75):
  for i in range(cycles):
   if self.ev(js):return
   self.advance(step)
  raise AssertionError(js)
 def begin(self,build='nest',boss=False,route='1A',arrange=None):
  p=self.p
  sample='item=VSL-'+str(build).zfill(4) if type(build)==int else (build if '=' in build else 'kit='+build)
  base=scratch/'no-effects.html' if self.version=='old' else src/'demo.html'
  p.goto(base.as_uri()+'?seed=24&'+sample+('&trial=1' if boss else '&desk=1' if arrange else '')+('&fx=off' if self.version=='off' else ''))
  self.advance(120)
  if arrange:
   self.until("!Front.active&&!anim&&state.screen==='arrange'")
   arrange(self)
   if not boss:p.click('[data-key="ready"]',force=True)
  elif not boss:p.click('#enter',force=True)
  self.until("!Front.active&&!anim&&state.screen==='"+('arrange' if boss else 'map')+"'")
  p.locator('[data-key="'+('ready' if boss else route)+'"]').click(force=True)
  self.until("Voyage.run.stage==='fight'&&document.getElementById('duel')!=null",50)
  f=self.f=p.frames[-1]
  for i in range(25):
   if f.evaluate("typeof Art!=='undefined'&&(Art.arriving||document.getElementById('stage').dataset.place==='fight')"):break
   self.advance(80)
  if f.evaluate("Art.arriving"):
   p.keyboard.press('Space');self.advance(20)
  assert f.evaluate("!Art.arriving&&Game.run.game.t<.5"),self.ev("Voyage.run.game.t")
  self.zero=round(self.ev('performance.now()-Voyage.run.game.t*1000'))
  self.time=0
  self.pos=f.evaluate("""()=>{const s=Game.run.game.me,b=Art.layout(s,0);
    return Object.fromEntries(Game.run.hero.items.filter(p=>p.x).map(p=>{
       const [w,h]=BL.dimensions(p);
       return [p.uid,[b.X(p.x+(w-1)/2),b.Y(p.y+(h-1)/2)]]}))}""")
  assert self.ev("Voyage.run.game.inputs.length===0")
  self.clicks=[]
  return self
 def at(self,t):
  elapsed=round(self.ev('performance.now()'))-self.zero
  dt=round(t*1000)-elapsed
  if dt>0:self.advance(dt)
  self.time=t
 def point(self,uid):
  a,b=self.pos[str(uid)];return [a*self.z,b*self.z]
 def shot(self,name):
  assert not self.errors,self.errors
  self.p.screenshot(path=name)
 def hit(self,uid):
  assert self.ev('BL.full(Voyage.run.game.me.byId['+str(uid)+'])'),(uid,self.time)
  real=self.ev('Voyage.run.game.t')
  self.p.mouse.click(*self.point(uid))
  self.p.mouse.move(9,self.width*.53)
  self.clicks.append([uid,real])
  assert not self.errors,self.errors
  assert self.ev('Voyage.run.game.inputs.length')==len(self.clicks)
 def events(self):
  return self.ev("Voyage.run.game.events.filter(e=>['fire','bell','intercept','quake','resist','wick','sub'].includes(e.type))")
 def close(self):
  self.p.close()
  assert not self.errors,self.errors
if __name__=='__main__':
 with sync_playwright() as pw:
  b=pw.chromium.launch(channel='chrome')
  v=sys.argv[1] if len(sys.argv)>1 else 'old'
  s=Desk(b,v)
  for kit,t,i in [('nest',9.63,3),('last',13.16,1),(29,4.23,1),('hook',8.21,1),('shell',9.28,1)]:
   s.begin(kit,kit=='hook')
   s.at(t);s.hit(i)
   for k in (0.13,0.36,0.61,0.91):
    s.at(t+k)
    s.shot(scratch/(v+'-'+str(kit)+'-'+str(k)+'.png'))
   print(kit,s.clicks,[(e['type'],e.get('hit'),e.get('heal')) for e in s.events() if not e['side']],flush=True)
  s.close();b.close()
