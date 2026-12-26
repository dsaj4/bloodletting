"""Observe wall-clock animation opportunities in normal motion, before and after.
A headless CPU sample, not a guarantee for another desktop or graphics driver."""
from stage import *
import statistics,hashlib
def sample(browser,width,off):
 p=browser.new_page(viewport={'width':width,'height':width*9//16},offline=True,reduced_motion='no-preference')
 errors=[]
 p.on('pageerror',lambda e:errors.append(e.message))
 p.goto((src/'demo.html').as_uri()+'?seed=24&kit=nest'+('&fx=off' if off else ''))
 p.click('#enter')
 p.wait_for_function("!Front.active&&!anim&&state.screen==='map'")
 p.click('[data-key="1A"]')
 p.wait_for_selector('#duel')
 f=p.frames[-1]
 f.wait_for_function("typeof Art!=='undefined'&&Art.arriving")
 p.keyboard.press('Space')
 p.wait_for_function('Voyage.run.game.t>=6.15')
 # Observer counts distinct game render times and gaps without replacing the
 # clock, the frame callback, the event stream or any action.
 f.evaluate("""()=>{const data=window.cadenceSample=[];
  let last=-1;
  const tick=()=>{
    let game=Game.run.game;
    if(game.t!==last){data.push([game.t,performance.now()]);last=game.t}
    if(game.t<11.65)requestAnimationFrame(tick)
  };requestAnimationFrame(tick)
 }""")
 p.wait_for_function("Voyage.run.game.t>=9.45")
 x,y=f.evaluate("()=>{const l=Art.layout(Game.run.game.me,0);return [l.X(2),l.Y(3)]}")
 p.mouse.click(x*width/1600,y*width/1600)
 p.wait_for_function("Voyage.run.game.t>=11.7")
 t0=p.evaluate("Voyage.run.game.inputs[0].t")
 assert p.evaluate("Voyage.run.game.events.some(e=>e.type==='fire'&&!e.side&&e.hit===13)")
 ticks=f.evaluate("window.cadenceSample")
 def window(a,b):
  k=[t for t in ticks if a<=t[0]-t0<b]
  diffs=[round(m[1]-n[1],1) for n,m in zip(k,k[1:])]
  return {'count':len(k),'medianMs':round(statistics.median(diffs),1) if diffs else None,
   'maxMs':max(diffs) if diffs else None,'times':[round(t-t0,3) for t,_ in k]}
 assert not errors,errors
 data={'effects':not off,'width':width,'press':t0,'before':window(-1.3,-.3),'firing':window(0,1.0)}
 data['build']=hashlib.sha256((src/'demo.html').read_bytes()).hexdigest()
 data['version']=browser.version
 data['flightSamples']=sum(.045<t<.36 for t in data['firing']['times'])
 data['impactSamples']=sum(.36<=t<.83 for t in data['firing']['times'])
 print(width,not off,[(d,data[d]['count'],data[d]['medianMs']) for d in ('before','firing')],flush=True)
 p.close();return data
if __name__=='__main__':
 with sync_playwright() as pw:
  b=pw.chromium.launch(channel='chrome')
  samples=[sample(b,w,off) for w in (960,1440) for off in (True,False)]
  (out/'cadence.json').write_text(json.dumps(samples,indent=1)+'\n',encoding='utf8')
  b.close()
