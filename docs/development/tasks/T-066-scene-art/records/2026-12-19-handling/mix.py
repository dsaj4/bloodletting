"""Record only the actual game-generated one-shots under the browser's virtual
clock. Rebuild their Web Audio gain/pan/rate graph offline for frame-accurate
previews, no OS capture, source video sounds, or soundtrack over the demo."""
from pathlib import Path
import wave,base64

def wire(page):
    page.evaluate("""()=>{
      const source=AudioBufferSourceNode.prototype,play=Foley.play;
      const connects=new WeakMap(),connect=AudioNode.prototype.connect;
      const tape=window.tape={events:[],sources:[],label:'',cut:0,at:performance.now()};
      AudioNode.prototype.connect=function(node,...rest){
        connects.set(this,node);return connect.call(this,node,...rest)
      };
      Foley.play=function(name,...args){
        tape.label=name;
        try{return play(name,...args)}finally{tape.label=''}
      };
      const original=source.start;
      source.start=function(...args){
        const v=original.apply(this,args);
        if(tape.label&&this.buffer){
          const vol=connects.get(this),lr=connects.get(vol),gain=vol?.gain?.value??1;
          const buffer=this.buffer,channel=buffer.getChannelData(0);
          const {length}=channel;
          let peak=0,total=0;
          for(const a of channel){peak=Math.max(peak,Math.abs(a));total+=a*a}
          const rate=this.playbackRate.value,pan=lr?.pan?.value??0;
          const t=tape.cut+(performance.now()-tape.at)/1000;
          const evt={name:tape.label,t,gain,rate,pan,length,peak,rms:Math.sqrt(total/length),hz:buffer.sampleRate};
          tape.events.push(evt);
          tape.sources.push({buffer,...evt})
        }
        return v
      }
    }""")

def mark(page,seconds):
    page.evaluate("t=>{tape.cut=t;tape.at=performance.now()}",seconds)
def log(page):
    return page.evaluate('tape.events')
def reset(page):
    page.evaluate("()=>{tape.events=[];tape.sources=[];tape.at=performance.now();tape.cut=0}")
def render(page,seconds,file):
    data=page.evaluate("""async t=>{
      const hz=48000,ctx=new OfflineAudioContext(2,Math.ceil(t*hz),hz);
      for(const e of tape.sources){
         const src=ctx.createBufferSource(),vol=ctx.createGain(),lr=ctx.createStereoPanner();
         src.buffer=e.buffer;src.playbackRate.value=e.rate;vol.gain.value=e.gain;lr.pan.value=e.pan;
         src.connect(vol).connect(lr).connect(ctx.destination);src.start(Math.max(0,e.t))
      }
      const b=await ctx.startRendering(),l=b.getChannelData(0),r=b.getChannelData(1);
      const out=new Int16Array(b.length*2);
      const i16=x=>Math.round(Math.max(-1,Math.min(1,x))*32767);
      for(let i=0;i<l.length;i++){out[i*2]=i16(l[i]);out[i*2+1]=i16(r[i])}
      const bytes=new Uint8Array(out.buffer);
      let raw='';
      for(let j=0;j<bytes.length;j+=16384)raw+=String.fromCharCode(...bytes.subarray(j,j+16384));
      return btoa(raw)
    }""",seconds)
    with wave.open(str(Path(file)),'wb') as track:
        track.setparams((2,2,48000,0,'NONE','NONE'))
        track.writeframes(base64.b64decode(data))
