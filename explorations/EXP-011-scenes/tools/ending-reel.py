"""Record two playable endings, including the optional ledger and exit."""
import json
import os
from pathlib import Path
from shutil import which
from subprocess import PIPE, Popen, check_output, run
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
MOVIE=ROOT/'victory'/'proofs'/'finale.mp4'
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
    MOVIE.parent.mkdir(exist_ok=True)
    page.goto((ROOT/'index.html').as_uri()+'#victory')
    assert page.evaluate('Ending.active')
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
            page.clock.fast_forward(round(1000*(N+1)/FPS)-round(1000*N/FPS))
            y=25
            enc.stdin.write(page.screenshot(clip=dict(x=0,y=y,width=WIDTH,height=HEIGHT)))
            N+=1
            if N%120==0: print('captured',N,flush=True)
    def click(key):
        page.locator('#'+key).click(force=True)
        page.mouse.move(16,330)
    try:
        page.mouse.move(16,330)
        watch(161)
        click('ledger');watch(61)
        click('fold');watch(18)
        page.keyboard.press('d')
        watch(165)
        click('ledger');watch(60)
        click('fold');watch(15)
        click('toTitle');watch(60)
        assert page.evaluate('Front.active && !Ending.active')
        assert not errors and N==540,(errors,N)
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
# Inspect both scenes and both directions of navigation after encoding.
frames=[8,17,28,40,53,67,78,103,140,191,247,262,269,278,292,320,356,399,426,532]
select='+'.join(f'eq(n,{n})' for n in frames)
run([binary('ffmpeg'),'-v','error','-y','-i',str(MOVIE),'-vf',
     f"select='{select}',scale=336:189:flags=lanczos,tile=4x5:padding=5:color=0x0f090d",
     '-frames:v','1',str(MOVIE.with_name('replay.png'))],check=True)
for name,at in [('victory',0),('defeat',8)]:
    preview=MOVIE.with_name(name+'.webp')
    run([binary('ffmpeg'),'-v','error','-y','-ss',str(at),'-i',str(MOVIE),'-t','5','-an','-vf',
         'fps=15,scale=768:432:flags=lanczos','-c:v','libwebp_anim','-q:v','84',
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
    assert abs(total-5000)<=2 and count==75,(total,count)
    print('loop',count,total,'ms',len(raw),'bytes')
# Compare real output at menu scale in colour and grayscale.
run([binary('ffmpeg'),'-v','error','-y','-i',str(MOVIE),'-vf',
    "select='eq(n,133)+eq(n,382)',scale=576:324:flags=lanczos,tile=2x1:padding=4:color=black,split[a][b];[b]hue=s=0[g];[a][g]vstack",
    '-frames:v','1',str(MOVIE.with_name('tones.png'))],check=True)
