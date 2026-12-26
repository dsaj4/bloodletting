"""From map selection to the first cast. Only the arrow cursor is added for capture."""
from pathlib import Path
from subprocess import PIPE, Popen, check_output
import json, math, os, shutil
from playwright.sync_api import sync_playwright

here=Path(__file__).resolve().parent
out=here/'arrival.mp4'
tmp=here/'.tmp'
tmp.mkdir(exist_ok=True)
os.environ.update(TEMP=str(tmp),TMP=str(tmp),NODE_DISABLE_COMPILE_CACHE='1')
def binary(name):
    return shutil.which(name) or str(Path(os.environ['LOCALAPPDATA'])/'Microsoft/WinGet/Links'/(name+'.exe'))

def between(a,b,t):
    k=.5-.5*math.cos(math.pi*max(0,min(1,t)))
    return tuple(l*(1-k)+r*k for l,r in zip(a,b))

fps=60
frames=11*fps
errors=[]
demo=here.parent/'2026-12-18-pack/demo.html'
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(viewport={'width':1280,'height':720},offline=True,reduced_motion='no-preference')
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.on('request',lambda r:errors.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
    p.clock.install(time=1700000000)
    p.clock.pause_at(1700000002)
    p.goto(demo.as_uri()+'?seed=24')
    p.locator('#enter').click(force=True)
    p.clock.run_for(3200)
    box=p.locator('[data-key="1A"]').bounding_box()
    node=box['x']+box['width']/2,box['y']+box['height']/2
    p.evaluate("""()=>{
        const c=document.createElement('div');
        c.id='take';
        c.style.cssText='position:fixed;top:0;left:0;pointer-events:none;z-index:999;filter:drop-shadow(0 1px 2px black)';
        c.innerHTML='<svg viewBox="0 0 26 31" width="21" height="25"><path d="M1 1L24 17L14 18L10 29Z" fill="#f2d8aa" stroke="#1b0d0a" stroke-width="2"/><path d="M5 6L12 17L10 23Z" fill="#ac7954"/></svg>';
        document.body.append(c)
    }""")
    cmd=[binary('ffmpeg'),'-hide_banner','-loglevel','error','-y','-f','image2pipe',
         '-framerate',str(fps),'-vcodec','png','-i','pipe:0','-an','-c:v','libx264',
         '-preset','veryfast','-crf','15','-g',str(fps),'-pix_fmt','yuv420p',
         '-movflags','+faststart',str(out)]
    encoder=Popen(cmd,stdin=PIPE)
    prev=0
    try:
        for j in range(frames):
            ms=round(j*1000/fps)
            if ms>prev:p.clock.fast_forward(ms-prev)
            prev=ms
            if j<=60:
                x,y=between((666,626),node,(j-6)/39)
            elif j<592:
                x,y=between((540,478),point,(j-502)/82)
            else:
                x,y=between(point,(555,434),(j-602)/40)
            alpha=max(0,min(1,(75-j)/15)) if j<200 else max(0,min(1,(j-482)/19))
            p.mouse.move(x,y)
            if j in (56,590):p.mouse.down()
            if j in (60,594):p.mouse.up()
            if j==60:
                f=p.frames[-1]
                assert f.evaluate("Art.arriving&&Game.run.game.t===0")
                point=f.evaluate("()=>{const l=Art.layout(Game.run.game.me,0);return [l.X(3)*.8+9,l.Y(5)*.8+8]}")
            if j==443:assert f.evaluate("Art.arriving&&!Game.run.game.t")
            if j==444:assert f.evaluate("!Art.arriving&&Game.run.game.t===0")
            if j==573:assert p.evaluate("BL.full(Voyage.run.game.me.byId[1])&&!Voyage.run.game.inputs.length")
            if j==595:assert p.evaluate("Voyage.run.game.inputs.length===1&&Voyage.run.game.events.some(e=>!e.side&&e.type==='fire')")
            p.evaluate("""([x,y,k,alpha])=>{
                const c=document.getElementById('take');
                c.style.transform='translate('+x+'px,'+y+'px) scale('+k+')';
                c.style.opacity=alpha
            }""",[x,y,.74 if 56<=j<60 or 590<=j<594 else 1,alpha])
            encoder.stdin.write(p.screenshot())
            if j>=60 and j%60==0:
                print(j,p.evaluate("[Voyage.run.game.t,Voyage.run.game.inputs.length]"),flush=True)
            assert not errors,errors
    finally:
        encoder.stdin.close()
        assert encoder.wait()==0
    info=json.loads(check_output([binary('ffprobe'),'-v','error','-show_streams','-of','json',str(out)]))['streams'][0]
    assert (info['codec_name'],info['width'],info['height'],int(info['nb_frames']),float(info['duration']))==('h264',1280,720,frames,11.0)
    p.clock.resume()
    p.goto(out.as_uri())
    p.wait_for_function("document.querySelector('video')?.readyState>=2")
    for t in [.81,2.11,5.08,7.39,7.41,9.6,10.3]:
        p.evaluate("t=>{const v=document.querySelector('video');v.pause();v.currentTime=t}",t)
        p.wait_for_function("!document.querySelector('video').seeking")
        if t in [5.08,9.6,10.3]:p.screenshot(path=tmp/('seek-'+str(t)+'.png'))
    print('offline video OK',b.version,out.stat().st_size,flush=True)
    b.close()
