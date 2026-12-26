"""Render a silent inspection reel from real browser interactions at 24fps.
Run after checking the scene. Uses local Edge, Playwright, FFmpeg and FFprobe."""
import json
import os
from pathlib import Path
from shutil import which
from subprocess import PIPE, Popen, check_output, run
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
MOVIE=ROOT/'blade'/'proofs'/'ascent.mp4'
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
    def press(key,frames,confirm=False):
        target=page.locator('[data-key="'+key+'"]')
        if confirm:target.dblclick(force=True)
        else:target.click(force=True)
        page.mouse.move(5,HEIGHT-12)
        watch(frames)
    try:
        watch(54)
        press('2A',74)
        press('pick0',22);press('pick0',19,True)
        page.mouse.move(774,248);page.mouse.down()
        for i in range(1,19):
            f=i/18
            page.mouse.move(774-110*f,248+250*f)
            watch(1)
        page.mouse.up();page.mouse.move(5,705);watch(30)
        assert page.evaluate('state.picked===2')
        press('pick2',85,True);press('leave',55)
        assert page.evaluate("state.gold===4 && state.screen==='map'")
        page.locator('#reset').click(force=True)
        watch(42)
        press('2A',74)
        # One uninterrupted visit. A sale paid in blood leaves enough
        # coagulum to try the forge at the same counter.
        watch(24)
        press('pick4',34);press('pick4',91,True)
        assert page.evaluate("state.heartL===44.33 && state.counter===4 && !anim")
        press('forge',30);press('forge',133,True)
        assert page.evaluate("state.gold===6 && state.plus===1 && state.counter==='forge' && !anim")
        watch(20)
        press('leave',54)
        page.locator('#reset').click(force=True)
        watch(42)
        press('2B',74)
        oath_start=N
        # Hold on the disk long enough for the first movement to subside.
        watch(18)
        press('gift',95)
        assert page.evaluate("state.armed && state.heartL===51.33")
        press('gift',31)
        assert page.evaluate("!state.armed && state.heartL===51.33")
        press('seal',64);press('seal',86)
        oath_end=N
        assert page.evaluate("state.heartL===45.33 && state.screen==='map'")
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
# Trim by frame number so both contact and release match the full take.
short=MOVIE.with_name('oath.mp4')
run([binary('ffmpeg'),'-v','error','-y','-i',str(MOVIE),'-vf',
     f'trim=start_frame={oath_start}:end_frame={oath_end},setpts=PTS-STARTPTS',
     '-an','-c:v','libx264','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart',
     str(short)],check=True)
run([binary('ffmpeg'),'-v','error','-xerror','-i',str(short),'-f','null','-'],check=True)
print('Oath only:',oath_end-oath_start,'frames',flush=True)
# Read the encoded short back at the key contacts, not from the source canvas.
frames=[8,27,40,55,72,102,122,141,158,177,204,219,229,235,246,281]
select='+'.join(f'eq(n,{n})' for n in frames)
run([binary('ffmpeg'),'-v','error','-y','-i',str(short),'-vf',
     f"select='{select}',scale=400:225:flags=lanczos,tile=4x4:padding=6:color=0x0f090d",
     '-frames:v','1',str(short.with_name('replay.png'))],check=True)
