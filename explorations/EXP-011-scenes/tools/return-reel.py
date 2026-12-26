"""Record final claim to the brief map notice for regular and elite victories."""
import json
import os
from pathlib import Path
from shutil import which
from subprocess import PIPE, Popen, check_output, run
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
MOVIE=ROOT/'recharge'/'proofs'/'recap.mp4'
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
            page.clock.fast_forward(round(1000*(N+1)/FPS)-round(1000*N/FPS))
            frame=page.screenshot(clip=dict(x=0,y=0,width=WIDTH,height=HEIGHT))
            enc.stdin.write(frame)
            local=N%180
            names={12:'select',63:'take',101:'drop',107:'beat',122:'hold',174:'clear'}
            if local in names:
                (MOVIE.parent/(('elite-' if N>=180 else '')+names[local]+'.png')).write_bytes(frame)
            N+=1
            if N%120==0: print('captured',N,flush=True)
    def click(name):
        page.locator('[data-key="'+name+'"]').click(force=True)
        page.mouse.move(8,HEIGHT-12)
    try:
        for key in ('loot','elite'):
            page.locator('#'+key).click(force=True)
            page.keyboard.press('Space')
            if key=='elite':
                click('coins')
                click('claim')
                page.clock.run_for(4640)
                assert page.evaluate("state.screen==='bonus' && !anim && !$('place').textContent")
            else:
                page.clock.run_for(2470)
            click('heart' if key=='elite' else 'pick2')
            watch(18)
            click('claim')
            watch(90)
            assert page.evaluate("state.screen==='map' && $('place').textContent==='心血回充+33 L' && !anim")
            assert page.evaluate('state.heartL')==(45.33 if key=='elite' else 51.33)
            watch(72)
            assert page.evaluate("!$('place').textContent && state.screen==='map'")
        assert not errors and N==360,(errors,N)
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
# Inspect both transitions after encoding.
frames=[offset+n for offset in [0,180] for n in [12,58,73,93,101,107,116,127,142,149,153,172]]
select='+'.join(f'eq(n,{n})' for n in frames)
run([binary('ffmpeg'),'-v','error','-y','-i',str(MOVIE),'-vf',
     f"select='{select}',scale=336:189:flags=lanczos,tile=4x6:padding=5:color=0x0f090d",
     '-frames:v','1',str(MOVIE.with_name('replay.png'))],check=True)
# Lightweight looping preview of the actual capture.
preview=MOVIE.with_name('recap.webp')
run([binary('ffmpeg'),'-v','error','-y','-i',str(MOVIE),'-t','6','-an','-vf',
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
assert abs(total-6000)<=2 and count==90,(total,count)
print('loop',count,total,'ms',len(raw),'bytes')
