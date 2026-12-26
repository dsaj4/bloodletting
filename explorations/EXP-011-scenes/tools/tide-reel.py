"""Render a silent inspection reel from real browser interactions at 24fps.
Run after checking the scene. Uses local Edge, Playwright, FFmpeg and FFprobe."""
import json
import os
from pathlib import Path
from shutil import which
from subprocess import PIPE, Popen, check_output, run
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
MOVIE=ROOT/'tide'/'proofs'/'tide.mp4'
WIDTH, HEIGHT, FPS = 1280, 720, 24

def binary(name):
    direct=which(name)
    if direct:
        return direct
    pkg=Path(os.environ['LOCALAPPDATA'])/'Microsoft'/'WinGet'
    link=pkg/'Links'/(name+'.exe')
    if link.is_file():
        return str(link)
    return str(next(pkg.glob('Packages/Gyan.FFmpeg*/ffmpeg*/bin/'+name+'.exe')))

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge')
    page=browser.new_page(viewport={'width':WIDTH,'height':HEIGHT+50},offline=True)
    page.clock.install(time=1700000000)
    page.clock.pause_at(1700000002)
    page.goto((ROOT/'index.html').as_uri())
    page.set_default_timeout(4000)
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    cmd=[binary('ffmpeg'),'-nostdin','-hide_banner','-loglevel','error','-y',
         '-f','image2pipe','-vcodec','png','-framerate',str(FPS),'-i','pipe:0',
         '-an','-c:v','libx264','-preset','veryfast','-crf','14','-pix_fmt','yuv420p',
         '-movflags','+faststart',str(MOVIE)]
    enc=Popen(cmd,stdin=PIPE)
    N=0
    def watch(frames):
        global N
        for _ in range(frames):
            page.clock.run_for(round(1000*(N+1)/FPS)-round(1000*N/FPS))
            enc.stdin.write(page.screenshot(clip=dict(x=0,y=0,width=WIDTH,height=HEIGHT)))
            N+=1
            if N%120==0: print('captured',N,flush=True)
    def press(key,frames):
        page.locator('[data-key="'+key+'"]').click(force=True)
        page.mouse.move(5,HEIGHT-12)
        watch(frames)
    try:
        page.locator('#temple').click(force=True)
        watch(44)
        press('leave',51)
        press('5C',124)
        assert page.evaluate("state.screen==='tide' && state.heartL===45.33")
        press('claw',41)
        page.keyboard.press('Escape');watch(21)
        press('gift',40)
        press('seal',119)
        assert page.evaluate("state.at==='5C' && state.screen==='map' && state.heartL===38.33 && state.stash.length===4")
        press('pack',24);press('VSL-0012',19);press('details',35)
        press('RLC-0003',34);press('ready',24)
        page.locator('#tide').click(force=True);watch(74)
        press('leave',24*29-N)
        assert page.evaluate("state.at==='5C' && state.screen==='map' && state.heartL===45.33 && state.stash.length===2")
        assert not errors and N==696,(errors,N)
    finally:
        enc.stdin.close()
        assert enc.wait()==0
        browser.close()

probe=json.loads(check_output([binary('ffprobe'),'-v','error','-select_streams','v:0',
  '-show_entries','stream=codec_name,width,height,nb_frames,r_frame_rate,duration','-of','json',str(MOVIE)]))
v=probe['streams'][0]
assert int(v['nb_frames'])==N and v['codec_name']=='h264' and v['r_frame_rate']==str(FPS)+'/1'
run([binary('ffmpeg'),'-v','error','-xerror','-i',str(MOVIE),'-f','null','-'],check=True)
print(v,flush=True)
# Read the encoded samples back to catch timing / contact problems.
frames=[17,77,122,136,153,183,207,243,276,317,336,352,362,376,415,453,499,539,633,679]
select='+'.join(f'eq(n,{n})' for n in frames)
run([binary('ffmpeg'),'-v','error','-y','-i',str(MOVIE),'-vf',
     f"select='{select}',scale=336:189:flags=lanczos,tile=4x5:padding=5:color=0x0f090d",
     '-frames:v','1',str(MOVIE.with_name('replay.png'))],check=True)
