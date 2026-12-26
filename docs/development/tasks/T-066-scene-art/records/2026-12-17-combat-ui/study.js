  // 开闸后的真实战斗。回放读已留存的输入，试打从同一摆放独立开局。
  const host=parent.Voyage;
  let recording,position=0,manualPlay=false,playing=false,baseMs=0,point=null;
  const layer=document.createElement('div');
  layer.id='ink';
  stage.append(layer);
  function reset(){
    readHead=0;position=0;fx=[];right=false;hover=null;hideTip();
    const hero=structuredClone(recording.spec),foe=BL.enemy(nodes[recording.node].type);
    run={stage:'fight',game:BL.fight(hero,foe),hero,opponent:foe,editable:false};
    page.innerHTML=battlePage();page.classList.add('still');stage.dataset.place='fight';
    Sound.cancel();
  }
  function draw(){
    const f=run.game;
    clock=f.t;
    readEvents();
    fx=fx.filter(e=>clock-e.start<1.65);
    hover=point&&hit(point);
    const live=manualPlay&&playing&&!f.done;
    stage.style.cursor=hover&&!hover.side&&live&&hover.obj.parts&&full(hover.obj)?'pointer':'';
    if(!right||!hover||window.spare)hideTip();
    Art.render(clock);
    Art.duel(matrices(),false,{fx,hover,ended:false});
    if(window.spare)drawInk(layer);
    else battleHud();
    host.update(f,playing,manualPlay);
  }
  function advance(t){
    const f=run.game;
    if(!manualPlay){
      const steps=recording.inputs;
      while(position<steps.length&&steps[position].t<=t+1e-8){
        const e=steps[position++];
        f.advance(e.t);f.click(e.uid);
      }
    }
    f.advance(t);
    if(f.done){playing=false;right=false;Sound.cancel()}
    draw();
  }
  function seek(t){
    if(manualPlay)return;
    playing=false;
    if(t<run.game.t)reset();
    advance(t);
  }
  function select(record,play=false){
    recording=record;manualPlay=play;playing=play;point=null;reset();
    advance(play?0:record.at);
    baseMs=performance.now()-run.game.t*1000;
  }
  function toggle(){
    if(manualPlay)return;
    if(run.game.done)reset();
    playing=!playing;
    if(playing)baseMs=performance.now()-run.game.t*1000;
    draw()
  }
  function version(simple){
    window.spare=simple;
    stage.classList.toggle('spare',simple);
    if(run)draw()
  }
  function tick(ms){
    if(playing&&ms-lastDraw>=1000/62){
      lastDraw=ms;
      advance(Math.max(run.game.t,(ms-baseMs)/1000));
      if(manualPlay&&playing)Sound.pulse(ms/1000,run.game.me.hp<run.hero.max*.23)
    }
    requestAnimationFrame(tick)
  }
  function controls(){
    toolbar();
    tools.firstElementChild.setAttribute('aria-label',muted?'开启声音':'静音');
  }
  tools.addEventListener('click',e=>{
    const id=e.target.closest('button')?.dataset.do;
    if(id==='sound'){muted=Sound.toggle();controls()}
    if(id==='screen')host.fullscreen();
  });
  stage.addEventListener('pointermove',e=>{
    point=coord(e);
    if(!playing)draw()
  });
  stage.addEventListener('pointerdown',e=>{
    if(e.target.closest('button'))return;
    Sound.start();
    point=coord(e);
    if(e.button===2){right=true;draw();return}
    if(e.button!==0||!manualPlay||!playing)return;
    const v=hit(point);
    advance((performance.now()-baseMs)/1000);
    if(v?.side===0&&!run.game.done){
      run.game.click(v.uid);
      if(run.game.done){playing=false;Sound.cancel()}
      draw()
    }
  });
  function release(){if(right){right=false;draw()}}
  window.addEventListener('mouseup',e=>{if(e.button===2)release()});
  window.addEventListener('pointerup',e=>{if(e.button===2)release()});
  window.addEventListener('blur',release);
  stage.addEventListener('pointercancel',release);
  stage.addEventListener('pointerleave',()=>{point=null;right=false;draw()});
  document.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('keydown',host.keydown);
  document.addEventListener('keyup',host.keyup);
  window.addEventListener('resize',fit);
  Art.ready.then(()=>{
    fit();Art.skip();muted=Sound.toggle();version(true);
    host.connect({select,seek,toggle,version});
    controls();requestAnimationFrame(tick)
  });
