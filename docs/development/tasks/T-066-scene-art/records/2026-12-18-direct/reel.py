"""Record map click, first ready frame, two casts. Browser clock only, no game-state injection."""
from datetime import datetime,timezone,timedelta
from pathlib import Path
import json, math, os, shutil
from subprocess import Popen, PIPE, check_output
from playwright.sync_api import sync_playwright

here=Path(__file__).resolve().parent
os.environ.update(TEMP=str(here),TMP=str(here),NODE_DISABLE_COMPILE_CACHE='1')
def binary(name):
    tool=shutil.which(name)
    if tool:return tool
    pkg=Path(os.environ['LOCALAPPDATA'])/'Microsoft'/'WinGet'
    link=pkg/'Links'/(name+'.exe')
    if link.is_file():return str(link)
    return str(next(pkg.glob('Packages/Gyan.FFmpeg*/ffmpeg*/bin/'+name+'.exe')))

fps=24
out=here/'direct.mp4'
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    p=browser.new_page(offline=True,viewport={'width':1280,'height':720})
    issues=[]
    p.on('pageerror',lambda e:issues.append(e.stack))
    start=datetime(2026,12,18,1,0,tzinfo=timezone.utc)
    p.clock.install(time=start)
    p.goto((here/'demo.html').as_uri()+'?seed=24')
    p.locator('#enter').click()
    p.wait_for_function('!Front.active&&!anim')
    p.clock.pause_at(start+timedelta(seconds=30))
    box=p.locator('[data-key="1A"]').bounding_box()
    target=box['x']+box['width']/2,box['y']+box['height']/2
    # Playwright omits the cursor in screenshots. Add an unclickable pointer for the film only.
    p.evaluate("""()=>{
      const hand=document.createElement('div');
      hand.id='pointer';
      hand.style.cssText='position:fixed;left:-60px;top:-60px;pointer-events:none;z-index:111;filter:drop-shadow(0 1px 3px black)';
      hand.innerHTML='<svg viewBox="0 0 26 31" width="21" height="25"><path d="M1 1L24 17L14 18L10 29Z" fill="#f2d8aa" stroke="#1b0d0a" stroke-width="2"/><path d="M5 6L12 17L10 23Z" fill="#ac7954"/></svg>';
      document.body.append(hand)
    }""")
    moves=[(0,667,622),(16,*target),(29,*target)]
    def point(j):
        for (a,x,y),(b,u,v) in zip(moves,moves[1:]):
            if a<=j<=b:
                k=.5-.5*math.cos(math.pi*(j-a)/(b-a))
                return x+k*(u-x),y+k*(v-y)
    cmd=[binary('ffmpeg'),'-nostdin','-hide_banner','-loglevel','error','-y','-f','image2pipe',
         '-framerate',str(fps),'-vcodec','png','-i','pipe:0','-an','-c:v','libx264',
         '-preset','veryfast','-crf','14','-g',str(fps),'-pix_fmt','yuv420p','-movflags','+faststart',str(out)]
    pipe=Popen(cmd,stdin=PIPE)
    try:
        last=0
        for j in range(7*fps):
            at=round(1000*j/fps)
            if at>last:p.clock.run_for(at-last)
            last=at
            x,y=point(j)
            p.mouse.move(x,y)
            if j in (23,83,139):p.mouse.down()
            if j in (24,85,141):p.mouse.up()
            if j==24:
                assert p.evaluate("Voyage.run.stage==='fight'&&Voyage.run.game.t===0&&!Voyage.run.game.inputs.length&&document.activeElement.id==='duel'")
                u,v=p.frames[-1].evaluate("""()=>{const l=Art.layout(Game.run.game.me,0);return [l.X(3)*.8,l.Y(5)*.8]}""")
                moves.extend([(53,u+64,v+66),(72,u+64,v+66),(81,u+12,v+10),(86,u+12,v+10),
                              (99,u+77,v+59),(125,u+77,v+59),(137,u+12,v+10),(144,u+12,v+10),
                              (160,616,358),(168,616,358)])
            p.evaluate("""([x,y,down])=>{const s=document.querySelector('#pointer').style
              s.left=x+'px';s.top=y+'px';s.opacity=down?.48:1}""",[x,y,j in (23,83,84,139,140)])
            if j in (24,46,76,84,141,167):
                print('frame',j,p.evaluate('[Voyage.run.game.t,Voyage.run.game.inputs.length]'),flush=True)
            if j==76:assert p.evaluate("!Voyage.run.game.inputs.length&&BL.full(Voyage.run.game.me.byId[1])")
            if j in (84,141):assert p.evaluate("Voyage.run.game.inputs.length")==(1 if j==84 else 2)
            pipe.stdin.write(p.screenshot())
            assert not issues,issues
    finally:
        pipe.stdin.close()
        assert pipe.wait()==0
    streams=json.loads(check_output([binary('ffprobe'),'-v','error','-show_streams','-of','json',str(out)]))['streams']
    info=streams[0]
    assert len(streams)==1 and (info['codec_name'],info['pix_fmt'],info['width'],info['height'],int(info['nb_frames']),float(info['duration']))==('h264','yuv420p',1280,720,168,7.0)
    p.clock.resume()
    p.goto(out.as_uri())
    p.wait_for_function("document.querySelector('video')?.readyState>=2")
    for t in (.9,1.0,1.4,3.17,3.7,6.0):
        p.evaluate("t=>{const v=document.querySelector('video');v.pause();v.currentTime=t}",t)
        p.wait_for_function("!document.querySelector('video').seeking")
    print(browser.version,'offline playback and seek OK',out.stat().st_size,'bytes')
    browser.close()
