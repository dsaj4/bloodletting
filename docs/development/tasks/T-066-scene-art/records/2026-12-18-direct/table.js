  // 预载页没有计时器。无论先点击还是先就绪，都只在两者齐备时接管输入一次。
  let reserve=null,present=null;
  function prime(){
    if(reserve)return;
    reserve=document.createElement('iframe');
    reserve.id='reserve';reserve.title='双瓶实战';
    reserve.srcdoc=DuelSheet;
    document.body.append(reserve)
  }
  function prepared(frame,show){
    if(frame!==reserve?.contentWindow)return;
    present=show;
    if(arena)reveal()
  }
  function reveal(){
    present();present=null;
    arena.id='duel';stage.hidden=true;arena.focus()
  }
  function battle(){
    if(!run.start())throw Error('未能进入战斗');
    settling=false;prime();arena=reserve;
    if(present)reveal()
  }
