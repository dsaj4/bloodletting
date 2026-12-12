'use strict';
const Sound=(()=>{
  let ctx,master,noise,warn,muted=false,beat=0;
  function start(){
    if(!window.AudioContext)return;
    if(!ctx){
      ctx=new AudioContext();
      master=ctx.createGain();master.gain.value=.23;
      const compressor=ctx.createDynamicsCompressor();master.connect(compressor);compressor.connect(ctx.destination);
      noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      const d=noise.getChannelData(0);
      for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      for(const [hz,vol] of [[55,.082],[82.48,.043],[110.17,.016],[164.93,.015]]){
        const osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.frequency.value=hz;gain.gain.value=vol;
        osc.connect(gain);gain.connect(master);osc.start();
      }
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function note(hz,end,len,vol=.3,at=0,type='sine',attack=.008){
    if(!ctx||muted)return;
    const t=ctx.currentTime+at,g=ctx.createGain(),o=type==='water'?ctx.createBufferSource():ctx.createOscillator();
    if(type==='water'){
      o.buffer=noise;const low=ctx.createBiquadFilter();low.type='bandpass';low.Q.value=.85;
      low.frequency.setValueAtTime(hz,t);low.frequency.exponentialRampToValueAtTime(end,t+len);
      o.connect(low);low.connect(g);
    }else{
      o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+len);o.connect(g);
    }
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack);
    g.gain.exponentialRampToValueAtTime(.0001,t+len);
    g.connect(master);o.start(t);o.stop(t+len+.03);return g;
  }
  function cancel(){
    if(warn){warn.gain.cancelScheduledValues(ctx.currentTime);warn.gain.setTargetAtTime(.0001,ctx.currentTime,.02);warn=null}
  }
  function chime(root,amp=.13){
    [1,2.017,3.86].forEach((k,i)=>note(root*k,root*k*.997,1.05-i*.2,amp/(i+1)));
  }
  function play(kind){
    if(!ctx||muted)return;
    switch(kind){
      case 'pick':note(320,710,.15,.17);note(830,940,.16,.06,.035);break;
      case 'drop':note(180,50,.21,.52);chime(545,.105);break;
      case 'merge':note(115,46,.38,.68);chime(330);note(660,660,.83,.14,.07);break;
      case 'coin':chime(880);note(1318,1318,.52,.17,.064);break;
      case 'hover':note(715,590,.065,.043);break;
      case 'knock':note(143,112,.14,.3);break;
      case 'ready':chime(659,.092);break;
      case 'shield':chime(493,.2);note(124,370,.7,.32);break;
      case 'warn':cancel();warn=note(71,190,1.55,.53,0,'triangle',1.26);note(233,196,.55,.34);break;
      case 'quake':cancel();chime(987,.23);note(2100,120,.53,.54,0,'water');break;
      case 'release':note(570,111,.46,.45,0,'water');note(130,45,.31,.46);break;
      case 'impact':note(70,31,.65,.83);note(1750,90,.35,.48,0,'water');break;
      case 'open':note(320,68,1.6,.47,0,'water');note(98,49,1.4,.57);break;
      case 'win':case 'loss':
        cancel();(kind==='win'?[220,330,440,554]:[220,164,110,82]).forEach((q,i)=>note(q,q*.998,2.3,.3,i*.16,'sine',.05));break;
      default:note(290,201,.16,.23);note(430,350,.18,.1,.025);
    }
  }
  function pulse(t,low){
    if(t>beat){beat=t+(low?.66:1);note(82,38,.29,.31);note(65,35,.23,.2,.16)}
  }
  return {play,start,pulse,cancel,toggle(){start();muted=!muted;if(ctx)master.gain.setTargetAtTime(muted?0:.23,ctx.currentTime,.02);return muted}};
})();
