"""Actual offline mouse play. Cut from choosing 1A to the loot rising; no changes to the Run."""
from pathlib import Path
from subprocess import PIPE, Popen, check_output
import json, math, os, shutil
from playwright.sync_api import sync_playwright

here=Path(__file__).resolve().parent
out=here/'scenes.mp4'
tmp=here/'.tmp'
tmp.mkdir(exist_ok=True)
os.environ.update(TEMP=str(tmp),TMP=str(tmp),NODE_DISABLE_COMPILE_CACHE='1')
def binary(name):
    return shutil.which(name) or str(Path(os.environ['LOCALAPPDATA'])/'Microsoft/WinGet/Links'/(name+'.exe'))

def between(a,b,t):
    k=.5-.5*math.cos(math.pi*max(0,min(1,t)))
    return tuple(l*(1-k)+r*k for l,r in zip(a,b))

fps=30
frames=34*fps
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
         '-movflags','+faststart',str(tmp/'take.mp4')]
    encoder=Popen(cmd,stdin=PIPE)
    def check(js):
        assert not errors,errors
        assert p.evaluate(js),(js,p.evaluate("[state.screen,anim?.kind,state.at,state.picked,state.dish,state.gold,state.heartL]"))

    def battle():
        p.wait_for_selector('#duel')
        f=p.frames[-1]
        assert f.evaluate("Art.arriving&&Game.run.stage==='fight'&&!Game.run.editable")
        p.clock.fast_forward(6400)
        assert f.evaluate("!Art.arriving&&Game.run.game.t===0")
        pos=f.evaluate("()=>{const l=Art.layout(Game.run.game.me,0);return [l.X(3)*.8,l.Y(5)*.8]}")
        for i in range(195):
            p.clock.fast_forward(180)
            if p.evaluate("Voyage.run.stage!=='fight'"):break
            if p.evaluate("BL.full(Voyage.run.game.me.byId[1])"):p.mouse.click(*pos)
        check("Voyage.run.report.win")
        p.clock.fast_forward(1200)
        check("state.screen==='loot'&&anim.kind==='pour'")
        while p.evaluate("anim.p*Fall.ready<4.55"):p.clock.fast_forward(90)
        print('Won 1A. Resuming on the same enemy table.',p.evaluate('[state.victory.gifts,state.gold,state.heartL]'),flush=True)

    def center(k):
        selector=k if k[0]=='#' else '[data-key="'+k+'"]'
        box=p.locator(selector).first.bounding_box()
        assert box,k
        return box['x']+box['width']/2,box['y']+box['height']/2

    # Each cue marks mouse-down. The cursor follows the buttons' real bounds.
    cues=[(.92,'#bell'),(2.12,'#manual'),(3.12,'#next'),(3.78,'#next'),
          (5.73,'#shut'),(6.40,'#enter'),(9.15,'1A'),(11.65,'pick0'),(12.74,'claim'),
          (16.86,'2A'),(19.05,'pick4'),(20.14,'pick4'),(20.34,'pick4'),
          (23.77,'forge'),(24.57,'part2'),(25.39,'mod-hit'),(26.55,'mod-hit'),
          (26.75,'mod-hit'),(32.10,'leave')]
    cues=[(round(sec*fps),k) for sec,k in cues]
    frame=0
    x,y=432,601
    prev=0
    try:
        for j in range(frames):
            ms=round(j*1000/fps)
            if ms>prev:p.clock.fast_forward(ms-prev)
            prev=ms
            down=False
            for i,(when,key) in enumerate(cues):
                span=0 if i and key==cues[i-1][1] else 15
                if j==when-span:
                    a=(x,y)
                    dest=center(key)
                if when-span<=j<when:x,y=between(a,dest,(j-when+span)/span)
                if j==when:
                    x,y=dest
                    p.mouse.move(x,y);p.mouse.down()
                if when<=j<when+2:down=True
                if j==when+2:
                    p.mouse.up()
                    if key=='1A':
                        battle()
                        x,y=524,470
            if j==round(4.75*fps):check("!$('codex').hidden&&$('leaf').textContent.includes('红色法阵')")
            if j==round(12.25*fps):check("state.picked===0&&state.stash.length===0")
            if j==round(13.6*fps):check("anim.kind==='claim'&&anim.origin.w>200")
            if j==round(16.2*fps):check("state.at==='1A'&&state.stash.length===1")
            if j==round(18.5*fps):
                check("state.screen==='shop'&&state.gold===12")
                hp=p.evaluate('state.heartL')
            if j==round(19.9*fps):check("state.picked===4&&!state.sold.length")
            if j==round(21.4*fps):
                check("anim.kind==='buy'&&state.sold.join()==='4'")
                assert abs(p.evaluate('state.heartL')-hp+7)<.01
            if j==round(26.20*fps):check("state.dish.uid===2&&state.dish.key==='hit'&&state.gold===12")
            if j==round(28.9*fps):check("anim.kind==='forge'&&state.gold===6")
            if j==round(33.4*fps):check("state.at==='2A'&&state.screen==='map'&&state.stash.length===2&&Voyage.run.item(2).hit===1")
            p.mouse.move(x,y)
            p.evaluate("""([x,y,k])=>document.getElementById('take').style.transform=
                'translate('+x+'px,'+y+'px) scale('+k+')'""",[x,y,.68 if down else 1])
            assert not errors,errors
            encoder.stdin.write(p.screenshot())
            if j%120==0:print(j,p.evaluate('[state.screen,anim?.kind,state.gold]'),flush=True)
    finally:
        encoder.stdin.close()
        assert encoder.wait()==0
    (tmp/'take.mp4').replace(out)
    info=json.loads(check_output([binary('ffprobe'),'-v','error','-show_streams','-of','json',str(out)]))['streams'][0]
    assert (info['codec_name'],info['width'],info['height'],int(info['nb_frames']),float(info['duration']))==('h264',1280,720,frames,34.0)
    p.clock.resume()
    p.goto(out.as_uri())
    p.wait_for_function("document.querySelector('video')?.readyState>=2")
    for t in [.95,2.7,4.55,8.5,11.9,13.76,15.9,19.7,21.62,25.84,28.9,33.5]:
        p.evaluate("t=>{const v=document.querySelector('video');v.pause();v.currentTime=t}",t)
        p.wait_for_function("!document.querySelector('video').seeking")
        if t in [4.55,13.76,15.9,21.62,25.84,33.5]:p.screenshot(path=tmp/('seek-'+str(t)+'.png'))
    print('offline video OK',b.version,out.stat().st_size,flush=True)
    b.close()
