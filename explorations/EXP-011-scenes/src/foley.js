// Small, local actions use the title bell's audio context. A separately mixed
// edition already owns these events and must never get a second set of sounds.
const Foley=(()=>{
  const cache=new Map(),voices=new Set();
  function render(bus,name){
    if(cache.has(name))return cache.get(name);
    const hz=bus.sampleRate,span={take:.207,brush:.18,turn:.134,seat:.35,pad:.229,miss:.18,
      chip:.5,shatter:1.14,ring:.29,mail:.69,touch:.34,heel:.6,hook:.36}[name];
    const buffer=bus.createBuffer(1,Math.ceil(span*hz),hz),a=buffer.getChannelData(0);
    let seed=13455+name.charCodeAt(0)*59+name.length;
    const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    // A resonant mode, a short falling knock, or band-limited fibre noise.
    function strike(at,frequency,gain,decay,attack=.001,slide=0,hiss=0){
      const base=round(at*hz),n=Math.min(a.length-base,Math.ceil((attack+decay*7)*hz));
      let ph=0,fine=0,bass=0;
      const fast=1-exp(-2*PI*(frequency+hiss)/hz),slow=1-exp(-2*PI*frequency/hz);
      for(let i=0;i<n;i++){
        const t=i/hz,p=Math.min(1,t/attack);
        let sample;
        if(hiss){
          const v=2*rand()-1;
          fine+=fast*(v-fine);bass+=slow*(v-bass);
          sample=fine-bass
        }else{
          ph+=2*PI*(frequency+slide*exp(-t*110))/hz;sample=sin(ph)
        }
        a[base+i]+=gain*sample*p*(2-p)*exp(-Math.max(0,t-attack)/decay)
      }
    }
    if(name==='take'){
      strike(0,649,.165,.008,.001,0,3250);
      strike(.003,116,.054,.024,.004,29);
      strike(.004,268,.112,.023,.0015,154);
      strike(.011,369,.042,.018,.001,74);
      strike(.015,1551,.012,.021);
      strike(.02,3720,.01,.014);
      strike(.009,154,.14,.021,.006,0,987)
    }else if(name==='brush'){
      strike(0,193,.16,.026,.036,0,1040);
      strike(.02,1264,.045,.024,.029,0,2704)
    }else if(name==='turn'){
      strike(0,905,.046,.021,.002,432);
      strike(.012,1908,.016,.014);
      strike(0,530,.28,.019,.005,0,4600)
    }else if(name==='seat'||name==='pad'){
      const soft=name==='pad';
      strike(.001,soft?85:74,soft?.218:.36,.025,.002,68);
      strike(.004,soft?163:139,soft?.094:.145,.021,.002,86);
      strike(0,91,soft?.58:.77,.017,.001,0,soft?1018:1257);
      strike(.002,2170,soft?.13:.57,.009,.0005,0,6740);
      strike(.011,4960,soft?.035:.18,.018,.0065,0,4714);
      strike(.009,soft?379:417,.039,.014);
      strike(.002,1396,soft?.012:.034,.019);
      strike(.007,3025,soft?.004:.016,.031);
      strike(.042,550,soft?.095:.21,.012,.002,0,3520);
      if(!soft){
        strike(.044,3885,.031,.013,.0007,153);
        strike(.072,682,.08,.007,.001,0,4071)
      }
    }else if(name==='miss'){
      strike(0,154,.11,.019,.003,49);
      strike(.033,98,.095,.024);
      strike(0,230,.31,.033,.004,0,1320)
    }else if(name==='mail'){
      strike(0,68,.17,.135,.13,43);
      strike(.021,95,.46,.112,.108,0,674);
      strike(.055,310,.25,.083,.117,0,2971);
      for(let k=0;k<11;k++){
        const t=rand()*.47;
        strike(t,556+rand()*2100,.012+rand()*.019,.034);
        strike(t,840,.12,.009,.001,0,4387)
      }
    }else if(name==='touch'){
      for(let k=0;k<4;k++){
        const t=[0,.039,.061,.099][k];
        strike(t,190+k*34,.14-k*.022,.018,.002,206);
        strike(t,351,.36-k*.041,.011,.001,0,4785)
      }
    }else if(name==='heel'){
      strike(0,66,.38,.059,.003,81);
      strike(.002,115,.21,.03,.003,59);
      strike(.003,125,.76,.027,.001,0,2319);
      strike(.006,1168,.059,.077,.001,21);
      strike(.009,1968,.034,.052);
      strike(.04,3114,.019,.061);
      strike(.046,387,.25,.022,.002,0,3271)
    }else if(name==='hook'){
      strike(0,605,.31,.011,.001,0,5337);
      strike(.001,855,.059,.059,.002,31);
      strike(.004,2713,.037,.061);
      strike(.049,1701,.03,.05);
      strike(.054,451,.248,.014,.002,0,3416)
    }else if(name==='chip'||name==='shatter'||name==='ring'){
      const crash=name==='shatter',crack=name==='chip';
      if(crash){
        strike(0,78,.38,.048,.002,142);
        strike(0,158,.91,.041,.001,0,3810);
        strike(.012,435,.069,.047,.002,104);
        strike(.036,813,.037,.058);
        strike(.012,2050,.35,.097,.014,0,7520);
        strike(.124,510,.26,.054,.025,0,3216)
      }else if(crack){
        strike(0,142,.18,.025,.0005,280);
        strike(0,338,.66,.012,.0006,0,6301);
        strike(.022,1701,.38,.016,.0007,0,8642);
        strike(.091,412,.32,.007,.0004,0,5884)
      }
      // A short splinter transient precedes each irregular, inharmonic mode.
      const n=crash?95:crack?23:8;
      for(let k=0;k<n;k++){
        const at=k===0?0:(crash?.77:crack?.27:.123)*rand()**1.8;
        const f=1063+rand()*4368,loud=(.048+rand()*.068)*exp(-at*2.54);
        const mode=loud*(crack?.21:crash?.51:.47);
        strike(at,430+rand()*2410,loud*(crack?2.84:1.92),.002+rand()*.007,.00043,0,2720+rand()*6850);
        strike(at+.001,f,mode,.005+rand()*(crack?.012:.028),.0006,rand()*280);
        strike(at+.0017,f*1.472,mode*.55,.007+rand()*.015,.0007);
        if(crash&&k%9===0)strike(at+.016,f*.87,mode*.72,.047,.001,38)
      }
    }
    for(let i=0;i<a.length;i++)a[i]=Math.tanh(a[i]*1.3)*clamp((a.length-i)/(hz*.012));
    cache.set(name,buffer);return buffer
  }
  function play(name,x=800,level=1,pitch=1){
    if(typeof ActAudio!=='undefined'||!Front.audible)return;
    const bus=Front.bus;
    if(!bus||bus.state==='closed')return;
    if(bus.state==='suspended')bus.resume().catch(()=>{});
    const src=bus.createBufferSource(),vol=bus.createGain();
    src.buffer=render(bus,name);src.playbackRate.value=pitch;
    vol.gain.value=.48*level;
    src.connect(vol);
    if(bus.createStereoPanner){
      const lr=bus.createStereoPanner();lr.pan.value=(clamp(x/1600)-.5)*.94;
      vol.connect(lr).connect(bus.destination)
    }else vol.connect(bus.destination);
    src.onended=()=>{voices.delete(src);src.disconnect();vol.disconnect()};
    voices.add(src);src.start()
  }
  function stop(){for(const v of voices)v.stop();voices.clear()}
  function sync(muted){
    if(typeof ActAudio==='undefined'&&muted===Front.audible)Front.toggleAudio(false)
  }
  return {play,stop,sync}
})();
