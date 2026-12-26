"""Render a silent inspection reel from real browser interactions at 30fps.
Run after checking the scene. Uses local Edge, Playwright, FFmpeg and FFprobe."""
import json
import os
from pathlib import Path
from shutil import which
from subprocess import PIPE, Popen, check_output, run
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
MOVIE=ROOT/'loot'/'proofs'/'loot.mp4'
WIDTH, HEIGHT, FPS = 1280, 720, 30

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
         '-an','-c:v','libx264','-preset','veryfast','-crf','14','-bf','0','-g','30','-pix_fmt','yuv420p',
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
        page.locator('#loot').click(force=True)
        assert page.evaluate("anim.kind==='pour' && !state.victory.elite")
        watch(270)
        assert page.evaluate("!anim && state.screen==='loot' && state.stash.length===0 && !state.picked")
        press('pick0',20);press('lens',40);press('pick2',24)
        press('claim',96)
        assert page.evaluate("state.screen==='map' && state.stash[0]==='VSL-0006'")
        page.locator('#loot').click(force=True)
        page.keyboard.press('Space')
        watch(8);press('coins',26);press('claim',92)
        assert page.evaluate("state.screen==='map' && state.gold===17 && !state.stash.length")
        page.locator('#elite').click(force=True)
        watch(239)
        press('pick1',29);press('claim',114)
        assert page.evaluate("state.screen==='bonus' && state.stash[2]==='VSL-0014'")
        press('heart',22);press('bottle',22);press('claim',37*FPS-N)
        assert page.evaluate("state.screen==='map' && state.extra===1 && state.at==='3B'")
        assert not errors and N==1110,(errors,N)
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
# The first nine seconds are also a separate standalone shot.
intro=MOVIE.with_name('victory.mp4')
run([binary('ffmpeg'),'-v','error','-y','-i',str(MOVIE),'-frames:v','270','-c:v','copy','-movflags','+faststart',str(intro)],check=True)
clip=json.loads(check_output([binary('ffprobe'),'-v','error','-select_streams','v:0','-show_entries',
  'stream=nb_frames,duration,r_frame_rate','-of','json',str(intro)]))['streams'][0]
assert int(clip['nb_frames'])==270 and float(clip['duration'])==9 and clip['r_frame_rate']=='30/1'
print('single shot',clip)
frames=[0,16,32,46,58,65,71,75,79,84,94,104,117,128,137,146,151,159,169,180,188,196,217,254]
select='+'.join(f'eq(n,{n})' for n in frames)
run([binary('ffmpeg'),'-v','error','-y','-i',str(MOVIE),'-vf',
     f"select='{select}',scale=336:189:flags=lanczos,tile=4x6:padding=5:color=0x0f090d",
     '-frames:v','1',str(MOVIE.with_name('replay.png'))],check=True)
# Lightweight looping preview of the actual capture.
preview=MOVIE.with_name('victory.webp')
run([binary('ffmpeg'),'-v','error','-y','-i',str(intro),'-an','-vf',
     'fps=15,scale=768:432:flags=lanczos','-c:v','libwebp_anim','-q:v','85',
     '-compression_level','3','-loop','0',str(preview)],check=True)
raw=preview.read_bytes()
assert raw[:4]==b'RIFF' and raw[8:12]==b'WEBP'
offset,total,count=12,0,0
while offset+8<=len(raw):
    n=int.from_bytes(raw[offset+4:offset+8],'little')
    if raw[offset:offset+4]==b'ANMF':
        count+=1
        total+=int.from_bytes(raw[offset+20:offset+23],'little')
    offset+=n+8+(n%2)
assert abs(total-9000)<=2 and count==135,(total,count)
print('loop',count,total,'ms',len(raw),'bytes')
