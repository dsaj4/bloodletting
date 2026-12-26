/* The title is a curtain over the current local review. It never serializes
   or changes the run. Returning to the title freezes the route underneath. */
const Front=(()=>{
  const by=id=>document.getElementById(id);
  const root=by('front'),cover=by('cover'),codex=by('codex'),curtain=by('blackout');
  const paint=by('chapel').getContext('2d');
  paint.scale(.6,.6);paint.imageSmoothingEnabled=false;paint.lineJoin='round';
  let resume=false,focus='',clock=0,progress=0,rung=-9,ring=false,chapter=-1;
  let context,press=null,pull=0,turn=1,changing=false;
  // A short synthesized bell, paper and latch. Sound is opt-in.
  function sound(which){
    if(!ring||!context)return;
    const notes={
      bell:[[492,.048,1.8],[1001,.025,1.2],[1481,.014,.92],[2261,.005,.46]],
      paper:[[276,.022,.11],[412,.012,.2,.04],[179,.029,.12,.15]],
      bolt:[[69,.09,.58],[412,.03,.21],[97,.07,.26,.14],[46,.12,.88,.43],[492,.019,1.76,.47]]
    };
    for(const [hz,gain,life,offset=0] of notes[which]){
      const start=context.currentTime+offset,osc=context.createOscillator(),vol=context.createGain();
      osc.type=which==='paper'?'triangle':'sine';
      osc.frequency.setValueAtTime(hz,start);
      osc.frequency.exponentialRampToValueAtTime(hz*(which==='bell'?.996:.59),start+life);
      vol.gain.setValueAtTime(.0001,start);
      vol.gain.exponentialRampToValueAtTime(gain,start+.012);
      vol.gain.exponentialRampToValueAtTime(.0001,start+life);
      osc.connect(vol).connect(context.destination);osc.start(start);osc.stop(start+life+.01)
    }
  }
  function bell(feedback=true){
    if(!ring){
      try{context??=new AudioContext();context.resume()}catch{announce('当前浏览器无法启用音效');return}
    }
    ring=!ring;rung=clock;by('bell').setAttribute('aria-pressed',ring);
    by('bell').querySelector('span').textContent=ring?'声音开':'声音关';
    if(!ring)Foley.stop();
    if(feedback){sound('bell');announce(ring?'声音已开启':'声音已关闭')}
    drawTitle()
  }
  function drawTitle(){
    if(root.hidden)return;
    const lastBrush=c;
    try{
      c=paint;c.save();
      const age=clock-rung,sw=quiet?0:sin(18*age)*exp(-3*age);
      const t=quiet?0:clock;
      if(chapter<0){
        Chapel.paint(t,focus,progress,ring,sw,pull);
        const dy=43*Math.max(ease(progress*5),pull);
        by('enter').style.transform='translateY('+dy+'px)';
        curtain.style.opacity=String(ease((progress-.64)/.36))
      }else{
        Folio.paint(chapter,t,turn);
        by('leaf').style.opacity=String(ease(turn*1.75))
      }
    }finally{paint.restore();c=lastBrush}
  }
  function show(back=false){
    if(back&&(state.screen!=='map'||drag||drawer.open||anim&&anim.kind!=='dawn'))return;
    if(back&&anim)finish();
    resume=back;
    if(back){Estuary.move(Estuary.scroll,true);pin=hover=''}
    root.hidden=false;cover.hidden=false;codex.hidden=true;cover.inert=false;
    by('place').textContent='';stage.hidden=true;by('tools').hidden=true;
    by('enter').textContent=back?'继续旅程':'开始游戏';
    by('motion').setAttribute('aria-pressed',quiet);
    by('expand').setAttribute('aria-pressed',!!document.fullscreenElement);
    chapter=-1;progress=0;pull=0;changing=false;focus='';clock=0;rung=-9;
    document.title='Bloodletting · 放血仪式';
    fit();drawTitle();announce('放血仪式。'+by('enter').textContent+'，或翻开仪式手册。')
  }
  function enterMap(){
    if(root.hidden)return;
    root.hidden=true;curtain.style.opacity='0';stage.hidden=false;by('tools').hidden=false;
    document.title='赤潮圣堂 · Bloodletting';
    changing=false;progress=pull=0;press=null;fit();
    if(!resume)reset();
    else{placeName();update();announce('继续旅程，'+state.at)}
    if(!quiet){start('dawn',.51,{},()=>{});draw()}
  }
  function startGate(){
    if(changing||chapter>=0)return;
    press=null;
    changing=true;cover.inert=true;focus='enter';progress=.0001;
    sound('bolt');
    if(quiet)enterMap();else drawTitle()
  }
  function page(n,keyboard=false){
    if(changing||n>=Folio.count||n===chapter)return;
    sound('paper');pull=0;press=null;focus='';
    const opening=chapter<0;
    chapter=n;cover.hidden=n>=0;codex.hidden=n<0;fit();
    turn=quiet?1:0;
    if(n>=0){
      by('leaf').innerHTML=Folio.content(n);
      by('prev').disabled=n===0;by('next').disabled=n===Folio.count-1;
      if(keyboard||!opening&&document.activeElement===document.body)
        by(n===Folio.count-1?'prev':'next').focus({preventScroll:true})
    }else{
      if(keyboard)by('manual').focus({preventScroll:true});
      by('leaf').textContent='';announce('已合上仪式手册')
    }
    drawTitle()
  }
  function motion(){
    by('still').click();by('motion').setAttribute('aria-pressed',quiet);
    if(quiet){turn=1;if(changing){enterMap();return}}
    drawTitle();announce(quiet?'已减弱动效':'已恢复动效')
  }
  async function expand(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen()
    }catch{announce('当前窗口未能进入全屏')}
  }
  document.addEventListener('fullscreenchange',()=>by('expand').setAttribute('aria-pressed',!!document.fullscreenElement));
  const actions={enter:startGate,seal:startGate,bell,manual:k=>page(0,k),shut:k=>page(-1,k),
    prev:k=>page(chapter-1,k),next:k=>page(chapter+1,k),motion,expand};
  for(const [key,act] of Object.entries(actions)){
    const el=by(key);
    el.onclick=e=>{if(!changing)act(!e.detail)};
    el.onpointerenter=e=>{if(!changing&&e.pointerType!=='touch'){focus=key;drawTitle()}};
    el.onpointerleave=()=>{if(!press&&!changing&&focus===key){focus='';drawTitle()}};
    el.onfocus=()=>{if(el.matches(':focus-visible')){focus=key;drawTitle()}};
    el.onblur=()=>{if(focus===key&&!changing){focus='';drawTitle()}}
  }
  // The central crossbar also travels with the player's finger.
  const bar=by('enter');
  bar.onpointerdown=e=>{
    if(changing||e.button!==0||press||quiet)return;
    press={id:e.pointerId,y:e.clientY};
    bar.setPointerCapture(e.pointerId);focus='enter'
  };
  bar.onpointermove=e=>{
    if(press?.id!==e.pointerId)return;
    pull=clamp((e.clientY-press.y)*900/root.getBoundingClientRect().height/52)
  };
  bar.onpointerup=e=>{
    if(press?.id!==e.pointerId)return;
    press=null;
    if(pull>.6)startGate();else pull=0
  };
  bar.onpointercancel=()=>{press=null;pull=0;focus=''};
  codex.onclick=e=>{if(e.target===codex&&!root.classList.contains('narrow')&&(e.offsetY<70||e.offsetY>810))page(-1)};
  function tick(dt){
    if(quiet)return;
    clock+=dt;
    if(changing){
      progress=clamp(progress+dt/1.24);
      if(progress>=1){enterMap();return}
    }
    turn=clamp(turn+dt/.32);drawTitle()
  }
  function key(e){
    const k=e.key.toLowerCase();
    if(e.repeat)return;
    if(changing){
      e.preventDefault();
      if(['escape','enter',' '].includes(k))enterMap();
      return
    }
    if(k==='g')by('gray').click();
    else if(k==='f')expand();
    else if(k==='s')bell();
    else if(k==='m')motion();
    else if(chapter>=0){
      if(k==='arrowright'&&chapter+1<Folio.count)page(chapter+1,true);
      else if(k==='arrowleft'&&chapter)page(chapter-1,true);
      else if(['escape','i','h'].includes(k))page(-1,true);
      else return
    }else if(['i','h'].includes(k))page(0,true);
    else if(k==='escape'&&resume)enterMap();
    else if([' ','enter'].includes(k)&&!root.contains(document.activeElement))startGate();
    else return;
    e.preventDefault()
  }
  return {show,key,tick,toggleAudio:bell,get audible(){return ring},get bus(){return context},get active(){return !root.hidden}}
})();
