"""Render a silent inspection reel from real browser interactions at 24fps.
Run after checking the scene. Uses local Edge, Playwright, FFmpeg and FFprobe."""
import json
import os
from pathlib import Path
from shutil import which
from subprocess import PIPE, Popen, check_output, run
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
MOVIE=ROOT/'pack'/'proofs'/'pack.mp4'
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
    def cell(i,j):
        return page.evaluate('([i,j])=>Refit.frame(state).cell(i,j)',[i,j])
    def pocket(i):
        return page.evaluate('i=>Refit.frame(state).slots[i].slice(0,2)',i)
    def carry(key,to,rotate=False):
        origin=page.locator('[data-key="'+key+'"]').bounding_box()
        x=origin['x']+origin['width']/2;y=origin['y']+origin['height']/2
        u,v=(n*.8 for n in to)
        page.mouse.move(x,y);page.mouse.down()
        for k in range(1,25):
            a=k/24
            page.mouse.move(x+(u-x)*a,y+(v-y)*a-130*a*(1-a))
            watch(1)
        watch(10)
        if rotate:
            page.keyboard.press('q')
            watch(16)
        page.mouse.up();page.mouse.move(4,705)
    try:
        page.locator('#luggage').click(force=True)
        watch(44)
        press('VSL-0003',20);press('details',48);press('details',10)
        carry('VSL-0003',cell(3,4),True);watch(35)
        assert page.evaluate("state.units[3].r===1 && state.units[3].y===4")
        press('rotate',22);press('undo',21);press('redo',22)
        carry('VSL-0004',pocket(3));watch(24)
        assert page.evaluate('state.units[4].slot===3')
        press('VSL-0008',19);press('cell-3-2',39)
        assert page.evaluate("Bloodlines.preview(state).byId['VSL-0005'].members.size===4")
        press('dock',27);press('ready',39)
        assert page.evaluate("state.screen==='map' && state.gold===4 && state.heartL===44.33")
        page.locator('#temple').click(force=True);watch(47)
        press('bottle',25);press('offer2',20);press('accept',84)
        assert page.evaluate("state.screen==='arrange' && state.bottle===2 && state.stash.length===3")
        carry('VSL-0002',cell(2,5));watch(27)
        assert page.evaluate("state.units[2].x===2 && state.units[2].y===5 && state.stash.length===2")
        press('VSL-0005',13);press('rotate',25)
        assert page.evaluate("state.units[1].r===1")
        press('ready',24*32-N)
        assert page.evaluate("state.at==='4B' && state.screen==='map' && state.gold===20")
        assert not errors and N==768,(errors,N)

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
frames=[14,51,96,138,155,188,220,251,298,337,366,399,458,493,531,572,621,666,701,749]
select='+'.join(f'eq(n,{n})' for n in frames)
run([binary('ffmpeg'),'-v','error','-y','-i',str(MOVIE),'-vf',
     f"select='{select}',scale=336:189:flags=lanczos,tile=4x5:padding=5:color=0x0f090d",
     '-frames:v','1',str(MOVIE.with_name('replay.png'))],check=True)
