"""Single pointer take. The clock steps at 24 fps, and only the cursor marker is added."""
from datetime import datetime, timezone, timedelta
from pathlib import Path
from subprocess import PIPE, Popen, check_output
import os, math, json, shutil, sys
from playwright.sync_api import sync_playwright

here=Path(__file__).resolve().parent
os.environ.update(TEMP=str(here),TMP=str(here),NODE_DISABLE_COMPILE_CACHE='1')
def binary(name):
    tool=shutil.which(name)
    if tool:return tool
    pkg=Path(os.environ['LOCALAPPDATA'])/'Microsoft'/'WinGet'
    link=pkg/'Links'/(name+'.exe')
    return str(link if link.exists() else next(pkg.glob('Packages/Gyan.FFmpeg*/ffmpeg*/bin/'+name+'.exe')))

fps=24
flow='--flow' in sys.argv
sample='initial' if flow else 'solo'
length=15 if flow else 13
out=here/('flow.mp4' if flow else 'join.mp4')
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(viewport={'width':1280,'height':772},offline=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack))
    start=datetime(2026,12,18,3,0,tzinfo=timezone.utc)
    p.clock.install(time=start)
    p.goto((here/'index.html').as_uri())
    p.select_option('#fixture',sample)
    p.wait_for_function('v=>desk.contentWindow.packLoaded&&desk.contentWindow.sampleId===v',arg=sample)
    f=p.frames[1]
    ev=f.evaluate
    p.clock.pause_at(start+timedelta(seconds=25))
    clip=p.locator('#desk').bounding_box()
    assert clip['width']==1280 and clip['height']==720,clip
    p.evaluate("""()=>{
      const hand=document.createElement('div');hand.id='pointer';
      hand.style.cssText='position:fixed;pointer-events:none;z-index:910;filter:drop-shadow(0 1px 3px black)';
      hand.innerHTML='<svg viewBox="0 0 26 31" width="21" height="25"><path d="M1 1L24 17L14 18L10 29Z" fill="#f2d8aa" stroke="#1b0d0a" stroke-width="2"/><path d="M5 6L12 17L10 23Z" fill="#ac7954"/></svg>';
      document.body.append(hand)
    }""")
    def cell(i,j):return ev('([i,j])=>Refit.frame(state).cell(i,j).map(v=>v*.8)',[i,j])
    moves=[(0,689,526),(20,*cell(4,2)),(25,*cell(4,2)),(43,*cell(4,3)),(57,*cell(4,3)),
           (72,690,473),(90,690,473),(110,650,585)]
    if flow:
        pristine=ev('JSON.stringify([Voyage.run,state])')
        moves=[(0,235,529),(18,74,518),(29,74,518),(49,122,550),(231,122,550),
               (275,608,674),(280,608,674),(308,385,674),(314,385,674),
               (335,74,518),(341,74,518),(360,183,582)]
    def point(j):
        for (a,x,y),(b,u,v) in zip(moves,moves[1:]):
            if a<=j<=b:
                k=.5-.5*math.cos(math.pi*(j-a)/(b-a))
                return x+k*(u-x),y+k*(v-y)
    cmd=[binary('ffmpeg'),'-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','24',
         '-vcodec','png','-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-crf','15',
         '-g','24','-pix_fmt','yuv420p','-movflags','+faststart',str(out)]
    pipe=Popen(cmd,stdin=PIPE)
    last=0
    try:
        for j in range(length*fps):
            now=round(1000*j/fps)
            if now>last:p.clock.run_for(now-last)
            last=now
            if flow:
                x,y=point(j)
                p.mouse.move(x,y)
                if j in (22,279,337):p.mouse.down()
                if j in (24,310,339):p.mouse.up()
                if j==48:assert ev('Bench.flow.running&&Bench.flow.me.t>0&&!BL.full(Bench.flow.me.byId[1])')
                if j==82:assert ev('BL.full(Bench.flow.me.byId[1])&&Bench.flow.me.flow.visible.length===3')
                if j==182:assert ev('BL.full(Bench.flow.me.byId[3])&&Bench.flow.me.pool>0')
                if j==276:assert ev('Bench.flow.me.groups.every(BL.full)')
                if j==315:assert ev('!Bench.flow.running&&Bench.flow.me.t<4&&Bench.flow.me.pool===0')
                if j==359:assert ev('!Bench.flow.active') and ev('JSON.stringify([Voyage.run,state])')==pristine
                down=22<=j<24 or 279<=j<310 or 337<=j<339
            else:
                if j==110:
                    box=f.locator('[data-key="1A"]').bounding_box()
                    target=box['x']+box['width']/2,box['y']+box['height']/2
                    moves.extend([(123,*target),(133,*target)])
                if j==130:
                    x,y=p.frames[-1].evaluate("""()=>{const a=Art.layout(Game.run.game.me,0);return [a.X(2)*.8,a.Y(3)*.8]}""")
                    moves.extend([(171,x+106,y+89),(254,x+106,y+89),(276,x+9,y+7),(283,x+9,y+7),
                                  (301,594,475),(312,594,475)])
                x,y=point(j)
                p.mouse.move(x,y)
                if j in (23,126,279):p.mouse.down()
                if j in (56,127,281):p.mouse.up()
                if j==90:p.keyboard.press('b')
                if j==10:assert ev('Bench.local&&Bench.reading.seconds===4&&Bench.reading.hit===14')
                if j==48:assert ev('Bench.local&&Bench.reading.seconds===6&&Bench.reading.shield===7&&state.units[2].y===2')
                if j==73:assert ev('state.units[2].y===3&&Voyage.run.item(3).y===2')
                if j==110:assert ev('state.screen==="map"&&Voyage.run.item(3).y===3')
                if j==127:
                    assert ev('Voyage.run.stage==="fight"&&Voyage.run.game.t===0&&Voyage.run.game.inputs.length===0')
                    # Keep this short take focused on the 6 s merge. The full entrance has its own reel.
                    if p.frames[-1].evaluate('Art.arriving'):p.keyboard.press('Space')
                if j==274:assert ev("Voyage.run.game.events.some(e=>!e.side&&e.type==='ready'&&e.t===6)")
                if j==285:assert ev("Voyage.run.game.events.some(e=>!e.side&&e.type==='fire'&&e.hit===14&&e.shield===7)")
                down=23<=j<56 or j in (126,279,280)
            p.evaluate("""([x,y,down])=>{const s=document.querySelector('#pointer').style;
              s.left=x+'px';s.top=y+'px';s.opacity=down?.52:1}""",[x,y,down])
            pipe.stdin.write(p.screenshot(clip=clip))
            if j in (48,110,127,214,274,285,311):print(j,'OK',flush=True)
            assert not errors,errors
    finally:
        pipe.stdin.close()
        assert pipe.wait()==0
    data=json.loads(check_output([binary('ffprobe'),'-v','error','-show_streams','-of','json',str(out)]))['streams'][0]
    assert (data['codec_name'],data['width'],data['height'],int(data['nb_frames']),float(data['duration']))==('h264',1280,720,length*fps,float(length))
    p.clock.resume()
    p.goto(out.as_uri())
    p.wait_for_function("document.querySelector('video')?.readyState>=2")
    for t in (.4,2.03,3.1,5.4,11.45,12.0):
        p.evaluate("t=>{const v=document.querySelector('video');v.pause();v.currentTime=t}",t)
        p.wait_for_function("!document.querySelector('video').seeking")
    print('Offline video',out.stat().st_size,'bytes')
    b.close()
