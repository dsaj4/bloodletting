  // The host already reserves 1080 ms before pouring. Keep the *renderer*
  // running inside that existing interval. No simulation ticks, RNG, audio
  // callbacks or player inputs enter a settled battle.
  function followImpact(f){
    if(new URLSearchParams(parent.location.search).get('fx')==='off'||host.quiet||!f.me.ebb||!fx.some(e=>clock-e.start<1.12&&['fire','bell','spillEnd'].includes(e.type)))return;
    const start=performance.now();
    const render=ms=>{
      if(!window.frameElement||run.game!==f||run.stage!=='report')return;
      const age=Math.min(1.045,Math.max(0,(ms-start)/1000));
      clock=f.t+age;
      hover=null;
      Art.render(clock);
      drawInk(layer);
      Art.duel([f.me,f.foe],false,{fx,hover:null,ended:true});
      if(age<1.045)requestAnimationFrame(render)
    };
    requestAnimationFrame(render)
  }
