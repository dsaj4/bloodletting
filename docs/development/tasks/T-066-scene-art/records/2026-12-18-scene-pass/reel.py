"""Live pointer take for review.py --film. No drawing over the game except a cursor."""
from pathlib import Path
from subprocess import PIPE, Popen
import math, os, shutil


def record_take(p, target):
    tool=shutil.which("ffmpeg") or str(Path(os.environ["LOCALAPPDATA"])/"Microsoft/WinGet/Links/ffmpeg.exe")
    fps=24
    # Frame, in-game action. Each target is read from its real, current hit box.
    cues=[(37,"2A"),(95,"forge"),(116,"part1"),(135,"mod-hit"),(163,"mod-hit"),
          (303,"pick4"),(330,"pick4")]
    frames=17*fps
    p.evaluate("""()=>{
        const c=document.createElement('div');
        c.id='take-cursor';
        c.style.cssText='position:fixed;left:0;top:0;pointer-events:none;z-index:999;filter:drop-shadow(0 1px 2px black)';
        c.innerHTML='<svg viewBox="0 0 26 31" width="21" height="25"><path d="M1 1L24 17L14 18L10 29Z" fill="#f2d8aa" stroke="#1b0d0a" stroke-width="2"/><path d="M5 6L12 17L10 23Z" fill="#ac7954"/></svg>';
        document.body.append(c);
    }""")
    pipe=Popen([tool,'-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',str(fps),
                '-vcodec','png','-i','pipe:0','-an','-c:v','libx264','-preset','veryfast',
                '-crf','15','-g',str(fps),'-pix_fmt','yuv420p','-movflags','+faststart',str(target)],stdin=PIPE)
    x,y=498,587
    last=0
    try:
        for j in range(frames):
            now=round(1000*j/fps)
            if now>last:p.clock.fast_forward(now-last)
            last=now
            down=False
            # The second click confirms directly at the same position.
            if j in (168,335):p.mouse.down()
            if j in (168,169,335,336):down=True
            if j in (170,337):p.mouse.up()
            for when,name in cues:
                if j==when-15:
                    hit=p.locator('[data-key="'+name+'"]').first.bounding_box()
                    assert hit,name
                    x0,y0=x,y
                    u,v=hit["x"]+hit["width"]*.5,hit["y"]+hit["height"]*.5
                if when-15<=j<when:
                    k=.5+.5*math.cos(math.pi*(when-j)/15)
                    x,y=x0+k*(u-x0),y0+k*(v-y0)
                if j==when:
                    x,y=u,v
                    p.mouse.move(x,y)
                    p.mouse.down()
                if when<=j<when+2:down=True
                if j==when+2:p.mouse.up()
            p.mouse.move(x,y)
            p.evaluate("a=>document.getElementById('take-cursor').style.transform='translate('+a[0]+'px,'+a[1]+'px) scale('+a[2]+')'",[x,y,.74 if down else 1])
            if j in (73,186,310,350,407):
                print(j,p.evaluate("[state.screen,anim?.kind,state.picked,state.gold,state.heartL]"),flush=True)
            if j==186:assert p.evaluate("anim?.kind==='forge'&&state.gold===11")
            if j==350:assert p.evaluate("anim?.kind==='buy'&&state.heartL===44.33")
            pipe.stdin.write(p.screenshot())
        assert p.evaluate("!anim&&Voyage.run.item(1).hit===1&&state.sold.join()==='4'&&state.stash.length===1")
    finally:
        pipe.stdin.close()
        assert pipe.wait()==0
