"""14 s, silent. Direct browser capture, one 120 Hz simulation per plate."""
import json
import os
import shutil
from pathlib import Path
from subprocess import PIPE, Popen, check_output
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
os.environ.update(TEMP=str(here), TMP=str(here), NODE_DISABLE_COMPILE_CACHE='1')
fps=24
output=here/'flow.mp4'

def binary(name):
    direct=shutil.which(name)
    if direct:
        return direct
    pkg=Path(os.environ['LOCALAPPDATA'])/'Microsoft'/'WinGet'
    link=pkg/'Links'/(name+'.exe')
    if link.is_file():
        return str(link)
    return str(next(pkg.glob('Packages/Gyan.FFmpeg*/ffmpeg*/bin/'+name+'.exe')))

with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    page=b.new_page(offline=True,viewport={'width':1280,'height':1515})
    errors=[]
    page.on('pageerror',lambda exc:errors.append(exc.stack))
    page.goto((here/'index.html').as_uri())
    page.wait_for_function("document.body.dataset.ready==='ok'")
    page.click('#four')
    rect=page.locator('#compare').bounding_box()
    assert rect['width']==1280 and rect['height']==1420,rect
    page.mouse.move(10,1505)
    command=[binary('ffmpeg'),'-nostdin','-hide_banner','-loglevel','error','-y',
             '-f','image2pipe','-vcodec','png','-framerate',str(fps),'-i','pipe:0',
             '-an','-c:v','libx264','-preset','veryfast','-crf','14','-g',str(fps),
             '-pix_fmt','yuv420p','-movflags','+faststart',str(output)]
    proc=Popen(command,stdin=PIPE)
    try:
        # The two cuts follow the same four columns, at original speed.
        for rec,first,count in [(0,0,140),(1,176,196)]:
            page.select_option('#record',str(rec))
            for n in range(first,first+count):
                page.evaluate('t=>controller.seek(t)',n/fps)
                proc.stdin.write(page.screenshot(clip=rect))
                assert not errors,errors
            print('record',rec,'captured',count,flush=True)
    finally:
        proc.stdin.close()
        assert proc.wait()==0
        b.close()
    stats=json.loads(check_output([binary('ffprobe'),'-v','error','-show_streams','-of','json',str(output)]))['streams']
    video=stats[0]
    assert len(stats)==1 and video['codec_name']=='h264' and video['pix_fmt']=='yuv420p'
    assert (video['width'],video['height'],int(video['nb_frames']),float(video['duration']))==(1280,1420,336,14)
    print('1280 x 1420, 24 fps, H.264, 14 seconds,',output.stat().st_size,'bytes')
