"""14 s silent film. Seek the running simulations and take an offline browser frame at 24 Hz."""
import json
import math
import os
import shutil
from pathlib import Path
from subprocess import PIPE, Popen, check_output
from playwright.sync_api import sync_playwright

here=Path(__file__).resolve().parent
os.environ.update(TEMP=str(here),TMP=str(here),NODE_DISABLE_COMPILE_CACHE='1')
fps=24
out=here/'hearts.mp4'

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
    p=browser.new_page(offline=True,viewport={'width':1440,'height':916})
    issues=[]
    p.on('pageerror',lambda e: issues.append(e.stack))
    p.goto((here/'index.html').as_uri())
    p.wait_for_function("document.body.dataset.ready==='ok'")
    p.add_style_tag(content='nav,footer{display:none} #desk{pointer-events:none}')
    p.mouse.move(0,0)
    p.wait_for_function("document.getElementById('folio').offsetWidth===1440")
    cmd=[binary('ffmpeg'),'-nostdin','-hide_banner','-loglevel','error','-y','-f','image2pipe',
         '-framerate',str(fps),'-vcodec','png','-i','pipe:0','-an','-c:v','libx264',
         '-preset','veryfast','-crf','14','-g',str(fps),'-pix_fmt','yuv420p','-movflags','+faststart',str(out)]
    pipe=Popen(cmd,stdin=PIPE)
    try:
        for j in range(14*fps):
            if j==156:
                p.evaluate("$('glass').click()")
            if j<258:
                # Turn the new specimen at centre. Keep the three battle views stationary.
                yaw=.49*math.sin(math.pi*max(0,min(1,(j-156)/62)))**2
                p.evaluate("([a,time])=>{angle=a;compare(time)}",[yaw,j/fps])
            else:
                # Second heavy beat, the real boss replay and the recorded block.
                tm=9.5+(j-258)/fps
                if j==258:
                    p.evaluate("enter(3,false,9.5)")
                    p.wait_for_function("document.getElementById('desk').offsetHeight===810")
                else:
                    p.evaluate("at=>game.seek(at)",tm)
            pipe.stdin.write(p.screenshot())
            assert not issues,issues
            if j in [155,257,335]:print(j+1,'frames',flush=True)
    finally:
        pipe.stdin.close()
        assert pipe.wait()==0
    data=json.loads(check_output([binary('ffprobe'),'-v','error','-show_streams','-of','json',str(out)]))['streams']
    assert len(data)==1
    info=data[0]
    assert (info['codec_name'],info['pix_fmt'],info['width'],info['height'],int(info['nb_frames']),float(info['duration']))==('h264','yuv420p',1440,916,336,14.0)
    p.goto(out.as_uri())
    p.wait_for_function("document.querySelector('video')?.readyState>=2")
    for t in (4.35,4.7,7.75,9.75,12.8):
        p.evaluate("t=>{const v=document.querySelector('video');v.pause();v.currentTime=t}",t)
        p.wait_for_function("!document.querySelector('video').seeking")
    print(browser.version,'offline playback and seek OK',out.stat().st_size,'bytes')
    browser.close()
