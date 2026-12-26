"""Record a single offline pointer-driven take with a fixed browser clock."""
import json
import math
from datetime import datetime,timezone,timedelta
import os
import shutil
from pathlib import Path
from subprocess import PIPE, Popen, check_output
from playwright.sync_api import sync_playwright

here=Path(__file__).resolve().parent
os.environ.update(TEMP=str(here),TMP=str(here),NODE_DISABLE_COMPILE_CACHE='1')
fps=24
out=here/'prepare.mp4'

def binary(name):
    tool=shutil.which(name)
    if tool:
        return tool
    pkg=Path(os.environ['LOCALAPPDATA'])/'Microsoft'/'WinGet'
    link=pkg/'Links'/(name+'.exe')
    if link.is_file():
        return str(link)
    return str(next(pkg.glob('Packages/Gyan.FFmpeg*/ffmpeg*/bin/'+name+'.exe')))

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    p=browser.new_page(offline=True,viewport={'width':1440,'height':810})
    issues=[]
    p.on('pageerror',lambda e: issues.append(e.stack))
    start=datetime(2026,12,17,1,0,tzinfo=timezone.utc)
    p.clock.install(time=start)
    p.goto((here/'index.html').as_uri())
    p.wait_for_function("document.body.dataset.ready==='ok'")
    p.add_style_tag(content='nav{display:none}')
    p.wait_for_function("$('desk').offsetWidth===1440")
    p.clock.pause_at(start+timedelta(seconds=20))
    p.evaluate("""()=>{
      load(0);
      const hand=document.createElement('div');
      hand.id='pointer';
      hand.style.cssText='position:fixed;pointer-events:none;z-index:111;filter:drop-shadow(0 1px 3px black)';
      hand.innerHTML='<svg viewBox="0 0 26 31" width="23" height="28"><path d="M1 1L24 17L14 18L10 29Z" fill="#f2d8aa" stroke="#1b0d0a" stroke-width="2"/><path d="M5 6L12 17L10 23Z" fill="#ac7954"/></svg>';
      document.body.append(hand)
    }""")
    # Move the real pointer. Only its visual marker is added for the film.
    moves=[(0,740,348),(10,453,383),(20,453,383),(38,292,700),(46,292,700),
           (57,412,543),(72,412,543),(81,534,620),(89,534,620),(100,534,542),
           (113,534,542),(123,634,611),(136,800,860),(144,800,860),(155,811,601),
           (271,811,601),(284,532,540),(295,532,540),(309,694,470),(336,694,470)]
    def pointer(j):
        for (a,x,y),(b,u,v) in zip(moves,moves[1:]):
            if a<=j<=b:
                k=.5-.5*math.cos(math.pi*(j-a)/(b-a))
                return .9*(x+k*(u-x)),.9*(y+k*(v-y))
    cmd=[binary('ffmpeg'),'-nostdin','-hide_banner','-loglevel','error','-y','-f','image2pipe',
         '-framerate',str(fps),'-vcodec','png','-i','pipe:0','-an','-c:v','libx264',
         '-preset','veryfast','-crf','14','-g',str(fps),'-pix_fmt','yuv420p','-movflags','+faststart',str(out)]
    pipe=Popen(cmd,stdin=PIPE)
    try:
        last=0
        for j in range(14*fps):
            at=round(1000*j/fps)
            if at!=last:p.clock.run_for(at-last)
            last=at
            x,y=pointer(j)
            p.mouse.move(x,y)
            if j in (18,88):p.mouse.down()
            if j in (41,110):p.mouse.up()
            if j in (141,290):p.mouse.click(x,y)
            p.evaluate("""([x,y,down])=>{
              const s=$('pointer').style;s.left=x+'px';s.top=y+'px';s.opacity=down?.56:1
            }""",[x,y,18<=j<41 or 88<=j<110])
            if j==111:assert p.evaluate("Voyage.run.item(3).y===3&&Voyage.run.item(1).x===1")
            if j==145:assert p.evaluate("phase==='fight'")
            if j==292:assert p.evaluate("Voyage.run.game.events.some(e=>!e.side&&e.hit===14&&e.shield===7)")
            pipe.stdin.write(p.screenshot())
            assert not issues,issues
            if j in (49,111,159,289,335):print(j+1,'frames',flush=True)
    finally:
        pipe.stdin.close()
        assert pipe.wait()==0
    data=json.loads(check_output([binary('ffprobe'),'-v','error','-show_streams','-of','json',str(out)]))['streams']
    assert len(data)==1
    info=data[0]
    assert (info['codec_name'],info['pix_fmt'],info['width'],info['height'],int(info['nb_frames']),float(info['duration']))==('h264','yuv420p',1440,810,336,14.0)
    p.clock.resume()
    p.goto(out.as_uri())
    p.wait_for_function("document.querySelector('video')?.readyState>=2")
    for t in (2.55,4.4,6.5,11.95,12.5):
        p.evaluate("t=>{const v=document.querySelector('video');v.pause();v.currentTime=t}",t)
        p.wait_for_function("!document.querySelector('video').seeking")
    print(browser.version,'offline playback and seek OK',out.stat().st_size,'bytes')
    browser.close()
