"""Render a silent inspection reel from real browser interactions at 24fps.
Run after checking the scene. Uses local Edge, Playwright, FFmpeg and FFprobe."""
import json
import os
from pathlib import Path
from shutil import which
from subprocess import PIPE, Popen, check_output, run
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
MOVIE=ROOT/'temple'/'proofs'/'temple.mp4'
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
        # The first visit follows the boat from the garden. Forge a shield,
        # then retrieve that same shield from the rack in the narrower glass.
        page.locator('#garden').click(force=True)
        watch(58);press('hone',22);press('VSL-0002',21);press('tend',78)
        press('4B',92)
        assert page.evaluate("state.screen==='temple' && state.temper==='VSL-0002'")
        press('bottle',46);press('offer2',41);press('accept',94)
        assert page.evaluate("state.screen==='arrange' && state.bottle===2 && state.stash.length===3")
        origin=page.locator('[data-key="VSL-0002"]').bounding_box()
        x=origin['x']+origin['width']/2;y=origin['y']+origin['height']/2
        page.mouse.move(x,y);page.mouse.down()
        for k in range(1,25):
            page.mouse.move(x+(640-x)*k/24,y+(276-y)*k/24)
            watch(1)
        page.mouse.up();page.mouse.move(4,705);watch(39)
        assert page.evaluate("state.units[2].x===2 && state.units[2].y===5 && state.stash.length===2")
        press('undo',38);press('VSL-0002',14);press('cell-2-5',37);press('ready',56)
        assert page.evaluate("state.at==='4B' && state.screen==='map' && state.gold===20")
        # Second, independent visit: transfer the free imprint and take the
        # long bell heart. Stamp payment is one action, choice is another.
        page.locator('#temple').click(force=True);watch(45)
        press('heart',33);press('transfer',24);press('accept',42)
        assert page.evaluate("state.heartL===45.33 && anim.kind==='mark'")
        watch(10);press('offer2',33);press('accept',91)
        assert page.evaluate("state.screen==='arrange' && state.heart===2 && state.gold===20 && state.heartL===52")
        watch(46);press('ready',48)
        assert page.evaluate("state.screen==='map' && state.maxL===78")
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
frames=[93,162,226,259,318,349,378,424,471,503,553,601,678,718,757,797,820,842,904,971]
select='+'.join(f'eq(n,{n})' for n in frames)
run([binary('ffmpeg'),'-v','error','-y','-i',str(MOVIE),'-vf',
     f"select='{select}',scale=336:189:flags=lanczos,tile=4x5:padding=5:color=0x0f090d",
     '-frames:v','1',str(MOVIE.with_name('replay.png'))],check=True)
