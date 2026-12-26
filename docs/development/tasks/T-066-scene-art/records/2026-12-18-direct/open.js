  // 器物模型可提前缓存。用独立的初始瓶，不推进旅程、消耗心血或读取未来敌人。
  function warm(){
    fit();Art.skip();
    window.spare=true;stage.classList.add('spare');
    if(!host.fighting){
      Art.render(0);
      Art.duel([BL.build(BL.initial()),BL.build(BL.enemy('left'),1)],false,{fx:[],hover:null,ended:false});
    }
    host.prepared(window,openTable)
  }

  function openTable(){
    run=host.run;
    if(run.stage!=='fight'||playing)throw Error('直战入口状态错误');
    if(!host.audible)muted=Sound.toggle();
    host.closed=false;stage.dataset.place='fight';
    fit();controls();Sound.start();Sound.play('open');
    playing=true;
    // 先把本次双方的 t=0 绘入画布。加载和构图所耗的时间不算在玩家头上。
    advance(0);
    baseMs=performance.now();
    requestAnimationFrame(tick)
  }
