"""Replay a constant clock and real clicks. Only the annotations are hidden for the UI control."""
from pathlib import Path
from datetime import datetime,timezone,timedelta
from playwright.sync_api import sync_playwright
import json,os,sys,subprocess

here=Path(__file__).resolve().parent
tmp=here/'scratch'
tmp.mkdir(exist_ok=True)
os.environ.update(TEMP=str(tmp),TMP=str(tmp),NODE_DISABLE_COMPILE_CACHE='1')
if not (tmp/'before.html').exists():subprocess.run([sys.executable,'-B','snapshot.py','--page'],cwd=here,check=True)
results={}
with sync_playwright() as api:
 b=api.chromium.launch(channel='chrome')
 for which in ['before','after','mirror']:
  errors=[]
  p=b.new_page(offline=True,viewport=dict(width=1280,height=720),reduced_motion='reduce')
  p.set_default_timeout(6000)
  p.on('pageerror',lambda e:errors.append(e.message))
  ev=p.evaluate
  def shot(tag):
   p.screenshot(path=here/(which+'-'+tag+'.png'),timeout=7000)
  def key(k):
   p.locator('[data-key="'+k+'"]').first.click(force=True)
   p.clock.fast_forward(67)
   assert not errors,errors
  tick=datetime(2026,12,18,9,0,tzinfo=timezone.utc)
  p.clock.install(time=tick)
  p.clock.pause_at(tick+timedelta(seconds=2))
  base=tmp/'before.html' if which=='before' else here/'demo.html'
  p.goto(base.as_uri()+'?seed=24'+{'before':'','after':'&classic=1','mirror':'&kit=nest'}[which])
  p.clock.fast_forward(200)
  p.click('#enter',force=True);p.clock.fast_forward(350)
  key('pack');shot('pack')
  key('ready');key('1A')
  p.clock.fast_forward(50)
  f=p.frames[-1]
  def point(x,y):
   return f.evaluate('([x,y])=>{const a=Art.layout(Game.run.game.me,0);return [a.X(x)*.8,a.Y(y)*.8]}',[x,y])
  def advance(t):
   elapsed=ev('Voyage.run.game.t')
   if elapsed<t:p.clock.fast_forward(round(1000*(t-elapsed)))
   assert not errors,errors
  if which=='mirror':
   advance(9.6)
   p.mouse.move(*point(5,3));p.clock.fast_forward(50)
   result=ev("()=>{const g=Voyage.run.game;return [g.t,g.me.byId[1].beak,BL.effects(g.me,g.me.byId[3],g.foe).hit,g.me.byId[4].active]}")
   assert result[1:]==[1,13,True],result
   shot('on')
   style=f.add_style_tag(content='#ink .mouth,#ink .tideTag,#ink .sealLight{display:none!important}')
   shot('off')
   assert result[0]==ev('Voyage.run.game.t')
   results[which]=result
   print(which,result,flush=True)
   p.close()
   break
  for i in range(1,6):
   advance(2.08*i)
   if i==1:shot('duel')
   assert ev('BL.full(Voyage.run.game.me.byId[1])')
   p.mouse.click(*point(3,5))
   p.clock.fast_forward(33)
  for _ in range(20):
   p.clock.fast_forward(166)
   if ev("state.screen==='loot'&&!anim"):break
  assert not errors,errors
  result=ev('([Voyage.run.report?.win,Voyage.run.game.inputs,state.victory?.gifts])')
  assert result[0],result
  print(which,result,flush=True)
  shot('loot')
  key('pick2');key('lens');shot('lens')
  results[which]=result
  p.close()
 assert results['before']==results['after']
 (here/'compare.json').write_text(json.dumps(results,ensure_ascii=False,indent=1),encoding='utf8')
 b.close()
