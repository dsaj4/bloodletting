"""Continuous 1A, from 4.5 to 14.5 s. Fixed clock, offline mouse events. Only the cursor overlay is for capture."""
from pathlib import Path
from subprocess import PIPE,Popen,check_output
from playwright.sync_api import sync_playwright
import json,shutil,os,math

here=Path(__file__).resolve().parent
tmp=here/'scratch'
tmp.mkdir(exist_ok=True)
os.environ.update(TEMP=str(tmp),TMP=str(tmp),NODE_DISABLE_COMPILE_CACHE='1')
def binary(name):
 return shutil.which(name) or str(Path(os.environ['LOCALAPPDATA'])/'Microsoft/WinGet/Links'/(name+'.exe'))
out=here/'mirror.mp4'
fps=24
frames=10*fps
errors=[]
with sync_playwright() as a:
 b=a.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':1280,'height':720},offline=True,reduced_motion='reduce')
 p.on('pageerror',lambda e:errors.append(e.message))
 p.on('request',lambda r:errors.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
 p.clock.install(time=1700000000)
 p.clock.pause_at(1700000002)
 p.goto((here/'demo.html').as_uri()+'?seed=24&kit=nest')
 p.clock.fast_forward(200)
 p.click('#enter',force=True);p.clock.fast_forward(350)
 p.locator('[data-key="1A"]').click(force=True)
 p.clock.fast_forward(60)
 f=p.frames[-1]
 def point(i,j):
  return f.evaluate('([i,j])=>{const l=Art.layout(Game.run.game.me,0);return [l.X(i)*.8+6,l.Y(j)*.8+7]}',[i,j])
 p.evaluate("""()=>{
   const c=document.createElement('div');c.id='take';
   c.style.cssText='position:fixed;left:0;top:0;pointer-events:none;z-index:999;filter:drop-shadow(0 1px 2px black)';
   c.innerHTML='<svg viewBox="0 0 26 31" width="21" height="25"><path d="M1 1L24 17L14 18L10 29Z" fill="#f2d8aa" stroke="#1b0d0a" stroke-width="2"/><path d="M5 6L12 17L10 23Z" fill="#ac7954"/></svg>';
   document.body.append(c)
 }""")
 time=lambda:p.evaluate("Voyage.run.game.t")
 mirror,tooth,mother=point(5,3),point(2,3),point(3,4)
 keys=[(0,(575,535)),(31,mirror),(92,mirror),(116,tooth),(147,tooth),(174,mother),(208,mother),(239,(537,304))]
 trace=[]
 clock=p.clock
 clock.fast_forward(round(4500-time()*1000))
 proc=Popen([binary('ffmpeg'),'-y','-loglevel','error','-f','image2pipe','-framerate',str(fps),'-vcodec','png','-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-crf','15','-g',str(fps),'-pix_fmt','yuv420p','-movflags','+faststart',str(out)],stdin=PIPE)
 prev=0
 try:
  for i in range(frames):
   ms=round(i*1000/fps)
   if ms>prev:clock.fast_forward(ms-prev)
   prev=ms
   (n,u),(m,v)=next((a,b) for a,b in zip(keys,keys[1:]) if a[0]<=i<=b[0])
   q=.5-.5*math.cos(math.pi*(i-n)/(m-n))
   x,y=[a+(b-a)*q for a,b in zip(u,v)]
   p.mouse.move(x,y)
   if i in [37,118]:p.mouse.down(button='right')
   if i in [84,131]:p.mouse.up(button='right')
   if i in [135,189]:p.mouse.down()
   if i in [139,193]:p.mouse.up()
   p.evaluate("([x,y,k])=>document.getElementById('take').style.transform='translate('+x+'px,'+y+'px) scale('+k+')'",[x,y,.72 if 135<=i<139 or 189<=i<193 else 1])
   proc.stdin.write(p.screenshot())
   if i%fps==0:
    trace.append([i,time()]);print(trace[-1],flush=True)
   assert not errors,errors
 finally:
  proc.stdin.close();assert proc.wait()==0
 events=p.evaluate("Voyage.run.game.events.filter(e=>e.type==='fire'&&!e.side)")
 assert len(events)==2 and events[0]['hit']==13 and events[1]['heal']==4,events
 info=json.loads(check_output([binary('ffprobe'),'-v','error','-show_streams','-of','json',str(out)]))['streams'][0]
 assert (info['codec_name'],info['width'],info['height'],int(info['nb_frames']),float(info['duration']))==('h264',1280,720,frames,10.0)
 (here/'mirror.json').write_text(json.dumps(dict(trace=trace,events=events),ensure_ascii=False,indent=1),encoding='utf8')
 p.clock.resume();p.goto(out.as_uri())
 p.wait_for_function("document.querySelector('video')?.readyState>=2")
 for t in [1.75,5.14,6.2,8.5]:
  p.evaluate("t=>{const v=document.querySelector('video');v.pause();v.currentTime=t}",t)
  p.wait_for_function("!document.querySelector('video').seeking")
  p.screenshot(path=tmp/('seek-'+str(t)+'.png'))
 print('verified',b.version,out.stat().st_size)
 b.close()
