// Browser-test instrumentation only. Read actual decoded buffers and record the
// final bus after dynamics, before any OS volume or mute setting.
(() => {
  if (self!==top) return;
  const Native = window.AudioContext, names = new WeakMap(), voices = new WeakMap();
  const taps = window.probe = {starts:[], stops:[], data:[], timings:[], contexts:[], changed:[],
    peak:0, prePeak:0, frames:0, decoded:[], sources:[], loops:[], retained:new Map()};
  window.AudioContext = class extends Native {
    constructor(options) {
      super(options);
      taps.contexts.push(this);
      this.addEventListener('statechange',()=>taps.changed.push(this.state));
      const tick = this.createScriptProcessor(2048,2,2);
      tick.onaudioprocess = e => {
        const left=e.inputBuffer.getChannelData(0), right=e.inputBuffer.getChannelData(1);
        // The optional reel recorder taps the bus on the audio rendering thread.
        let peak=0, energy=0;
        for (let i=0;i<left.length;i++) {
          peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
          energy+=left[i]*left[i]+right[i]*right[i];
        }
        taps.timings.push([this.currentTime,peak,Math.sqrt(energy/left.length)]);
        taps.peak=Math.max(taps.peak,peak);
        taps.frames+=left.length;
      };
      tick.connect(this.destination);
      taps.node=tick;
    }
    createDynamicsCompressor() {
      const out=super.createDynamicsCompressor();
      const meter=this.createScriptProcessor(2048,2,2);
      meter.onaudioprocess=e=>{
        for (const k of [0,1]) {
          const samples=e.inputBuffer.getChannelData(k);
          for (let i=0;i<samples.length;i++)
            taps.prePeak=Math.max(taps.prePeak,Math.abs(samples[i]));
        }
      };
      taps.preMeter=meter;
      out.connect(meter).connect(this.destination);
      return out;
    }
    createWaveShaper() {
      const out=super.createWaveShaper();
      taps.bus=out;
      out.connect(taps.node);
      return out;
    }
    async decodeAudioData(bytes) {
      const tag=btoa(String.fromCharCode(...new Uint8Array(bytes,0,Math.min(576,bytes.byteLength))));
      const name=Object.entries(ActBank).find(([,v])=>v[1].startsWith(tag))?.[0];
      const buf=await super.decodeAudioData(bytes);
      names.set(buf,name);
      taps.decoded.push([name,buf.duration,buf.sampleRate]);
      return buf;
    }
    createBufferSource() {
      const src=super.createBufferSource();
      const start=src.start.bind(src), stop=src.stop.bind(src);
      src.start=(when=0,offset=0,...rest)=>{
        const name=names.get(src.buffer);
        const id=taps.starts.length;
        voices.set(src,id);
        const row={id,name,at:when,offset,rate:src.playbackRate.value,
          combatTime:document.getElementById('duel')?Voyage.run?.game?.t:null,
          pan:src.testPan,
          loop:src.loop,span:src.loopEnd-src.loopStart,clock:performance.now()/1000,
          screen:document.getElementById('duel')?'duel':state.screen};
        taps.starts.push(row);
        if (src.loop) taps.loops.push(row);
        taps.retained.set(id,name);
        // Retain the DOM node until 'ended'. A native voice can stop even if
        // its unreferenced JavaScript wrapper has already been collected.
        taps.sources[id]=src;
        src.addEventListener('ended',()=>{
          taps.retained.delete(id);
          taps.sources[id]=null;
        });
        return start(when,offset,...rest);
      };
      const connect=src.connect.bind(src);
      src.connect=(target,...rest)=>{
        if(target.pan)src.testPan=target.pan.value;
        return connect(target,...rest);
      };
      src.stop=t=>{taps.stops.push([voices.get(src),t]);return stop(t)};
      return src;
    }
  };
  taps.take=(list=taps.data)=>{
    const chunks=list.splice(0);
    return chunks.map(chunk=>{
      const bytes=new Uint8Array(chunk.buffer);
      return btoa(String.fromCharCode(...bytes));
    });
  };
})();
