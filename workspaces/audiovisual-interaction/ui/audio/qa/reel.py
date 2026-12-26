"""Record real play and the exact post-compressor stereo mix from the same tab.

No scene clock manipulation, offline rendering, overlaid UI, or system audio.
Select the frame shown at each audio time, even when the capture rate varies.
"""
import base64
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

import numpy as np
from playwright.sync_api import sync_playwright

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
TMP = ROOT.parents[3] / '.tmp' / 'T-074-audio'
TMP.mkdir(parents=True,exist_ok=True)
os.environ.update(TEMP=str(TMP),TMP=str(TMP))
BIN=Path(os.environ.get('LOCALAPPDATA',''))/'Microsoft/WinGet/Links'
FFMPEG=os.getenv('FFMPEG') or shutil.which('ffmpeg') or str(BIN/'ffmpeg.exe')
RECORD=ROOT.parents[3]/'docs/development/tasks/T-074-first-act-audio/records'
SOURCE=ROOT/'demo.html'
FPS=30
errors=[]

INSTALL="""async () => {
  const ctx=probe.contexts[0];
  const code=`
    registerProcessor("act-print",class extends AudioWorkletProcessor {
      constructor(){
        super();
        this.data=new Int16Array(8192);
        this.at=0;
      }
      process(inputs,outputs){
        // A disconnected bus has zero channels. Preserve that silence and flag
        // any actual render-thread discontinuity independently of signal level.
        const [left=outputs[0][0],right=left]=inputs[0];
        if(this.next!=null && currentFrame!==this.next)
          this.port.postMessage([this.next,null,currentFrame]);
        this.next=currentFrame+left.length;
        if(!this.at) this.start=currentFrame;
        for(let n=0;n<left.length;n++){
          this.data[this.at++]=Math.round(Math.max(-1,Math.min(1,left[n]))*32767);
          this.data[this.at++]=Math.round(Math.max(-1,Math.min(1,right[n]))*32767);
        }
        if(this.at===this.data.length){
          this.port.postMessage([this.start,this.data],[this.data.buffer]);
          this.data=new Int16Array(8192);
          this.at=0;
        }
        return true;
      }
    });
    // Independent path, raw planar float samples in 6144-frame blocks. This
    // avoids main-thread ScriptProcessor callbacks dropping a render quantum.
    registerProcessor("channel-print", class extends AudioWorkletProcessor {
      constructor() {
        super();
        this.at=0;
        this.data=new Float32Array(12288);
      }
      process(inputs,outputs) {
        const l=inputs[0][0] || outputs[0][0];
        const r=inputs[1][0] || outputs[0][0];
        this.data.set(l,this.at);
        this.data.set(r,this.at+6144);
        this.at+=l.length;
        if (this.at===6144) {
          this.port.postMessage(this.data,[this.data.buffer]);
          this.at=0;
          this.data=new Float32Array(12288);
        }
        return true;
      }
    });
  `;
  await ctx.audioWorklet.addModule('data:text/javascript;base64,'+btoa(code));
  const tap=probe.worklet=new AudioWorkletNode(ctx,'act-print',{channelCount:2,channelCountMode:'explicit'});
  probe.bus.connect(tap).connect(ctx.destination);
  probe.blocks=[]; probe.gaps=[];
  tap.port.onmessage=e=>{
    if(!e.data[1]) {probe.gaps.push([e.data[0],e.data[2]]);return}
    probe.blocks.push(e.data[0]);
    probe.data.push(e.data[1]);
  };
  const split=probe.split=ctx.createChannelSplitter(2);
  const check=probe.checkNode=new AudioWorkletNode(ctx,'channel-print',
    {numberOfInputs:2,channelCount:1,channelCountMode:'explicit'});
  probe.verification=[];
  check.port.onmessage=e=>probe.verification.push(e.data);
  probe.bus.connect(split);
  split.connect(check,0,0);
  split.connect(check,1,1);
  check.connect(ctx.destination);
  probe.sync=[];
  setInterval(()=>probe.sync.push([(performance.timeOrigin+performance.now())/1000,ctx.currentTime]),100);
}"""


def go(selector,delay=200):
    p.wait_for_function('!anim')
    loc=p.locator(selector).first
    loc.hover()
    p.wait_for_timeout(delay)
    loc.click()
    assert not errors,errors


def key(k,delay=210):
    go('[data-key="'+k+'"]',delay)


def strike(t):
    p.wait_for_function("Voyage.run.game.t>="+str(t)+"&&BL.full(Voyage.run.game.me.byId[2])")
    xy=p.frames[-1].evaluate("""()=>{
      const s=Game.run.game.me,p=s.byId[2].parts[0],l=Art.layout(s,0);
      return [l.X(p.x)*.8,l.Y(p.y)*.8]
    }""")
    p.mouse.click(*xy)
    p.wait_for_timeout(380)
    p.mouse.move(640,539)


def play():
    go('#bell')
    p.wait_for_timeout(2920)
    go('#enter',380)
    p.wait_for_function("!Front.active&&!anim")
    p.wait_for_timeout(1630)
    key('pack',360)
    p.wait_for_function('!anim')
    p.wait_for_timeout(910)
    for k in ['VSL-0001~1','cell-1-1','VSL-0002~3','cell-5-1']:
        key(k,290)
        p.wait_for_timeout(405)
    key('ready',400)
    p.wait_for_timeout(940)
    key('1A',530)
    p.mouse.move(640,539)
    p.wait_for_function('Voyage.run.game.t>0')
    strike(4.04)
    strike(8.19)
    p.wait_for_function('!Voyage.fighting&&!anim',timeout=28500)
    assert p.evaluate("Voyage.run.report.win&&state.screen==='loot'")
    p.wait_for_timeout(1530)
    key('pick2',360)
    p.wait_for_timeout(1030)
    key('claim',360)
    p.wait_for_function("state.screen==='map'&&!anim")
    p.mouse.move(1100,598)
    p.wait_for_timeout(2640)


def record(api,images):
    global p
    browser=api.chromium.launch(channel='chrome')
    p=browser.new_page(viewport={'width':1280,'height':720},offline=True,reduced_motion='no-preference')
    p.set_default_timeout(20000)
    p.on('pageerror',lambda err: errors.append(err.stack[:450]))
    p.on('request',lambda req: errors.append(req.url[:160]) if not req.url.startswith(('file:','blob:','data:')) else None)
    p.add_init_script(path=HERE/'probe.js')
    p.goto(SOURCE.as_uri()+'?seed=24')
    p.wait_for_function("typeof ActMixer==='object'&&Front.active")
    # Unlock in a muted preroll. Attach an independent, silent worklet before the take.
    p.click('#bell')
    p.wait_for_function('probe.starts.some(s=>s.name==="vespers")')
    p.click('#bell')
    p.wait_for_timeout(820)
    p.evaluate(INSTALL)
    p.wait_for_timeout(1640)
    assert p.evaluate('probe.blocks.length>5&&!ActAudio.enabled')
    cdp=p.context.new_cdp_session(p)
    frames=[]

    def frame(e):
        cdp.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})
        raw=base64.b64decode(e['data'])
        frames.append((e['metadata']['timestamp'],images.tell(),len(raw)))
        images.write(raw)
    cdp.on('Page.screencastFrame',frame)
    cdp.send('Page.startScreencast',dict(format='jpeg',quality=94,maxWidth=1280,maxHeight=720,everyNthFrame=2))
    p.wait_for_timeout(360)
    play()
    cdp.send('Page.stopScreencast')
    p.wait_for_timeout(1050)
    info=p.evaluate("""()=>({rate:probe.contexts[0].sampleRate,blocks:probe.blocks,
            stamps:probe.sync,gaps:probe.gaps,peak:probe.peak,starts:probe.starts,levels:ActAudio.levels,
            inputs:Voyage.run.report.inputs,win:Voyage.run.report.win})""")
    raw=b''.join(base64.b64decode(part) for part in p.evaluate('probe.take()'))
    channels=b''.join(base64.b64decode(part) for part in p.evaluate('probe.take(probe.verification)'))
    samples=np.frombuffer(channels,'<f4').reshape(-1,2,6144)
    stereo=samples.transpose(0,2,1).reshape(-1,2)
    assert np.isfinite(stereo).all() and np.max(np.abs(stereo))<1
    verify=np.floor(stereo.astype(np.float64)*32767+.5).astype('<i2').tobytes()
    browser.close()
    assert not errors, errors
    frames.sort()
    blocks=np.array(info.pop('blocks'))
    assert len(raw)>=len(blocks)*4096*4
    times,clock=np.array(info.pop('stamps')).T
    ts=np.array([row[0] for row in frames])
    assert ts[0]>times[0] and ts[-1]<times[-1]
    presentation=np.interp(ts,times,clock)
    rate=info['rate']
    t0=presentation[0]
    # Ignore clock changes before the first video frame and after the last.
    # A reported frame can repeat and catch up one quantum later. Require
    # zero net drift and independent byte identity of the entire on-screen mix.
    origin=round(t0*rate)
    first=int(np.searchsorted(blocks,origin,side='right'))-1
    last=int(np.searchsorted(blocks,round(presentation[-1]*rate)))
    assert 0<=first<last<len(blocks)
    clock_events=[(a,b) for a,b in info.pop('gaps') if blocks[first]<=a<=blocks[last]]
    net=int(blocks[last]-blocks[first])-(last-first)*4096
    assert net==0,(net,clock_events[:8])
    start=first*4096+origin-int(blocks[first])
    n=int((presentation[-1]-t0)*FPS)
    end=start+round(n/FPS*rate)
    assert 0<=start<end<=len(raw)//4
    raw=raw[start*4:end*4]
    match=verify.find(raw)
    if match<0 or match%4!=0:
        (TMP/'take-worklet.pcm').write_bytes(raw)
        (TMP/'take-main.pcm').write_bytes(verify)
        offsets=[]
        for pos in range(rate,len(raw)//4-rate,rate):
            spot=verify.find(raw[pos*4:pos*4+512])
            offsets.append((spot//4-pos) if spot>=0 else None)
        raise AssertionError(('stereo captures differ',clock_events[:8],offsets))
    info.update(renderClockChanges=clock_events,netFrameDrift=net,stereoFramesCompared=len(raw)//4,pcmMatch=True)
    cues=[[round(s['at']-t0,3),s['name']] for s in info.pop('starts') if s['at']>=t0]
    assert all(name in [s[1] for s in cues] for name in ['bell','bottle','hook','pulse','hammer','ready','win','spill','return']),cues
    assert .05<info['peak']<1 and n>32*FPS
    indices=np.searchsorted(presentation,t0+np.arange(n)/FPS,side='right')-1
    selection=[frames[max(0,i)] for i in indices]
    info.update(cues=cues,frameCount=n,fps=FPS,seconds=round(n/FPS,3),sourceFrames=len(ts),
        sampleBlocks=len(blocks),maxGap=round(float(np.diff(ts).max()),3),
        clockDriftMs=round(float(1000*np.std(times-clock)),2),sha256=hashlib.sha256(SOURCE.read_bytes()).hexdigest())
    print('recorded',n/FPS,'s,',len(ts),'source frames, sample rate',rate,'peak',info['peak'],
          'clock jitter',info['clockDriftMs'],'ms, max gap',info['maxGap'],flush=True)
    return raw,selection,info


def mux(raw,selection,info,images):
    duration=len(selection)/FPS
    pcm=TMP/'first-battle.pcm'
    pcm.write_bytes(raw)
    target=TMP/'first-battle.mp4'
    ff=[FFMPEG,'-loglevel','error','-y','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','pipe:0',
        '-f','s16le','-ar',str(info['rate']),'-ac','2','-i',str(pcm),'-c:v','libx264','-preset','fast',
        '-threads','2','-crf','17','-vf',f'scale=in_range=full:out_range=limited:out_color_matrix=bt709,format=yuv420p,fade=t=out:st={duration-.58}:d=0.58',
        '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
        '-c:a','aac','-b:a','192k','-ar','48000','-af',f'afade=t=out:st={duration-1.16}:d=1.1',
        '-movflags','+faststart',str(target)]
    with subprocess.Popen(ff,stdin=subprocess.PIPE) as pr:
        for _,where,length in selection:
            images.seek(where)
            pr.stdin.write(images.read(length))
        pr.stdin.close()
        if pr.wait():
            raise RuntimeError('ffmpeg failed')
    subprocess.run([FFMPEG,'-v','error','-xerror','-i',str(target),'-map','0:a:0','-map','0:v:0','-f','null','-'],check=True)
    RECORD.mkdir(exist_ok=True)
    info['videoSha256']=hashlib.sha256(target.read_bytes()).hexdigest()
    shutil.copyfile(target,RECORD/target.name)
    (TMP/'reel.json').write_text(json.dumps(info,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
    print('verified',target.name,target.stat().st_size,'bytes')


if __name__=='__main__':
    with tempfile.TemporaryFile(dir=TMP) as images:
        with sync_playwright() as api:
            raw,selection,info=record(api,images)
        mux(raw,selection,info,images)
