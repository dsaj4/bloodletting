"""Render a silent inspection reel from real browser interactions at 24fps.
Run after checking the scene. Uses local Edge, Playwright, FFmpeg and FFprobe."""
import json
import os
from pathlib import Path
from shutil import which
from subprocess import PIPE, Popen, check_output, run
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
MOVIE=ROOT/'court'/'proofs'/'court.mp4'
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
        # Natural 1A -> 2B -> 3C, then reset just this encounter for the
        # two alternate outcomes. Each visit consumes at most one blessing.
        watch(24)
        press('2B',74)
        press('gift',46);press('seal',99)
        assert page.evaluate("state.screen==='map' && state.at==='2B' && state.heartL===45.33")
        press('3C',96)
        assert page.evaluate("state.screen==='rest' && state.stash.length===2")
        press('heal',38);press('tend',92)
        assert page.evaluate("state.at==='3C' && state.heartL===60 && state.maxL===60 && !anim")
        page.locator('#garden').click(force=True);watch(54)
        press('grow',42);press('tend',91)
        assert page.evaluate("state.heartL===45.33 && state.maxL===66 && !anim")
        page.locator('#garden').click(force=True);watch(51)
        press('hone',46);press('VSL-0009',37);press('VSL-0002',47)
        press('tend',93)
        assert page.evaluate("state.temper==='VSL-0002' && state.gold===12 && !anim")
        press('pack',51)
        assert not errors,errors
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
frames=[88,182,271,321,359,400,424,451,554,590,605,635,748,787,835,863,880,892,919,958]
select='+'.join(f'eq(n,{n})' for n in frames)
run([binary('ffmpeg'),'-v','error','-y','-i',str(MOVIE),'-vf',
     f"select='{select}',scale=336:189:flags=lanczos,tile=4x5:padding=5:color=0x0f090d",
     '-frames:v','1',str(MOVIE.with_name('replay.png'))],check=True)
