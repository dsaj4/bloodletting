"""12 s silent film. Seek the recorded bell-heart run and take an offline browser frame at 24 Hz."""
import json
import os
import shutil
from pathlib import Path
from subprocess import PIPE, Popen, check_output
from playwright.sync_api import sync_playwright

here=Path(__file__).resolve().parent
os.environ.update(TEMP=str(here),TMP=str(here),NODE_DISABLE_COMPILE_CACHE='1')
fps=24
out=here/'scale.mp4'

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
    p.goto((here/'index.html').as_uri())
    p.wait_for_function("document.body.dataset.ready==='ok'")
    p.add_style_tag(content='nav,footer{display:none} #desk{pointer-events:none}')
    p.mouse.move(0,0)
    p.wait_for_function("$('desk').offsetWidth===1440 && $('desk').contentDocument.querySelector('#scene').getBoundingClientRect().width===1440")
    p.evaluate('game.seek(2)')
    cmd=[binary('ffmpeg'),'-nostdin','-hide_banner','-loglevel','error','-y','-f','image2pipe',
         '-framerate',str(fps),'-vcodec','png','-i','pipe:0','-an','-c:v','libx264',
         '-preset','veryfast','-crf','14','-g',str(fps),'-pix_fmt','yuv420p','-movflags','+faststart',str(out)]
    pipe=Popen(cmd,stdin=PIPE)
    try:
        for j in range(12*fps):
            p.evaluate("t=>game.seek(t)",2+j/fps)
            pipe.stdin.write(p.screenshot())
            assert not issues,issues
            if (j+1)%72==0:print(j+1,'frames',flush=True)
    finally:
        pipe.stdin.close()
        assert pipe.wait()==0
    data=json.loads(check_output([binary('ffprobe'),'-v','error','-show_streams','-of','json',str(out)]))['streams']
    assert len(data)==1
    info=data[0]
    assert (info['codec_name'],info['pix_fmt'],info['width'],info['height'],int(info['nb_frames']),float(info['duration']))==('h264','yuv420p',1440,810,288,12.0)
    p.goto(out.as_uri())
    p.wait_for_function("document.querySelector('video')?.readyState>=2")
    for t in (2.45,2.7,6.1,9.64,9.85,11.48):
        p.evaluate("t=>{const v=document.querySelector('video');v.pause();v.currentTime=t}",t)
        p.wait_for_function("!document.querySelector('video').seeking")
    print(browser.version,'offline playback and seek OK',out.stat().st_size,'bytes')
    browser.close()
