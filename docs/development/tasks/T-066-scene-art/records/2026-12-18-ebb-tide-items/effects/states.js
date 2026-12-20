// Both tracks stay paused. A single relative frame index serves the two
// independently encoded takes. On a slow decoder wait for both before the
// next step, never let one side of a comparison run ahead of the other.
const twins=(()=>{
  const pool=album.contrasts,slider=$('duoSlider'),root=$('states');
  const players=Array.from(root.querySelectorAll('video'));
  let n=0,tracks=[],rel=0,raf=0,deadline=0,ready=false,loaded=false;
  const present=()=>players.every(v=>v.readyState>=2&&!v.seeking&&!v.error);
  function render(){
    if(!ready)return;
    players.forEach((v,j)=>{
      const t=tracks[j];
      const offset=t.start+t.action+rel;
      if(Math.floor(v.currentTime*fps+.001)!==offset)v.currentTime=(offset+.21)/fps
    })
  }
  function load(){
    if(loaded)return;
    loaded=true;
    for(const v of players){
      v.addEventListener('loadedmetadata',()=>{
        if(players.every(p=>p.readyState>=1)){
          ready=true;render()
        }
      },{once:true});
      v.addEventListener('error',()=>{stop();$('duoTime').textContent='请确认录像在同一目录'});
      v.src=video.getAttribute('src')
    }
  }
  function locate(k){
    rel=Math.min(+slider.max,Math.max(+slider.min,k));
    slider.value=rel;
    $('duoTime').textContent=rel===0?'发动':(rel>0?'后 ':'前 ')+secs(Math.abs(rel)/fps)+' s';
    slider.setAttribute('aria-valuetext',rel?'发动'+$('duoTime').textContent:'发动');
    render()
  }
  function stop(){
    cancelAnimationFrame(raf);raf=0;
    status($('duoPlay'),false);
    $('duoPlay').textContent='同步慢放'
  }
  function still(k){stop();load();locate(k)}
  const column=matchMedia('(max-width:650px)');
  function noteOrder(){
    const note=pool[n][6];
    $('duoNote').textContent=column.matches?note.replaceAll('右边','下方').replaceAll('左边','上方'):note
  }
  column.addEventListener('change',noteOrder);
  const target={
    choice:[11,0],breath:[12,0],shed:[15,2],ice:[54,36],twice:[78,0],
    mirror:[88,0],dry:[29,45],block:[88,0],spike:[90,0],keep:[87,13],
    pluck:[71,24],flower:[50,2],knot:[50,0],cord:[12,0],
    sub:[54,32],hunt:[70,0],hook:[71,42]
  };
  for(const [id,cls] of [['duoMono','mono'],['duoLens','closeup']]){
    $(id).onclick=()=>status($(id),root.classList.toggle(cls))
  }
  function show(i,manual=false){
    if(i<0||i>=pool.length)return;
    stop();n=i;
    const [name,a,b,at,first,second]=pool[i];
    tracks=[chapters[idOf(a)],chapters[idOf(b)]];
    const [ox,oy]=target[b]||[49,1];
    root.style.setProperty('--fxPoint',ox+'% '+oy+'%');
    slider.min=-Math.min(...tracks.map(x=>x.action));
    slider.max=Math.min(...tracks.map(x=>x.frames-x.action-1));
    const ratio=(-slider.min)/(slider.max-slider.min);
    slider.parentElement.style.setProperty('--release','calc('+100*ratio+'% + '+(7.5-15*ratio)+'px)');
    root.querySelectorAll('[data-duo]').forEach((btn,j)=>status(btn,i===j));
    $('duoName').textContent=name;
    $('duoNumber').textContent=two(i+1)+' / '+pool.length;
    $('aState').textContent=first;$('bState').textContent=second;
    noteOrder();
    tracks.forEach((c,j)=>{
      const link=$(j?'bTry':'aTry');
      link.href=c.url;
      link.innerHTML='<small>'+secs(c.moves.at(-1)[1])+' s</small>'+c.node+' 试摆 ↗';
      $(j?'bState':'aState').onclick=()=>{
        stop();
        $('search').value='';selection='all';filter();
        choose(idOf(c.key),!preferStill,true);
        document.querySelector('main .linehead').scrollIntoView({block:'start'})
      };
      link.title=c.moves.map(([m,t])=>secs(t)+' 秒点'+m).join(' → ');
      players[j].setAttribute('aria-label',c.title)
    });
    if(manual){
      freeze();load();
      history.replaceState(null,'',location.href.split('#')[0]+'#states-'+b)
    }
    locate(at)
  }
  function tick(now){
    if(ready&&present()&&now>=deadline){
      if(rel>=+slider.max){stop();return}
      locate(rel+1);deadline=now+2000/fps-1
    }
    raf=requestAnimationFrame(tick)
  }
  function playTogether(){
    if(raf){stop();return}
    freeze();load();
    if(rel===pool[n][3]||rel>=+slider.max)locate(+slider.min);
    status($('duoPlay'),true);
    $('duoPlay').textContent='暂停';
    deadline=performance.now()+2000/fps;
    raf=requestAnimationFrame(tick)
  }
  pool.forEach((r,i)=>{
    const btn=document.createElement('button');
    btn.textContent=r[0];btn.dataset.duo=r[2];
    btn.onclick=()=>show(i,true);
    $('duoPicks').append(btn)
  });
  $('duoKey').onclick=()=>still(pool[n][3]);
  $('duoCast').onclick=()=>still(0);
  $('duoPrev').onclick=()=>still(rel-1);
  $('duoNext').onclick=()=>still(rel+1);
  $('duoPlay').onclick=playTogether;
  slider.oninput=()=>still(+slider.value);
  root.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,a'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();still(rel+(e.key==='ArrowLeft'?-1:1))
    }
  });
  function match(c){
    return pool.findIndex(v=>v[1]===c.key||v[2]===c.key)
  }
  function open(i){
    freeze();show(i,true);
    root.scrollIntoView({block:'start'});
    const btn=$('duoPicks').children[i];
    if(btn)$('duoPicks').scrollLeft=btn.offsetLeft-$('duoPicks').offsetLeft-12
  }
  function route(){
    const hash=location.hash.slice(1);
    if(hash==='states'){open(n);return}
    if(hash.startsWith('states-')){
      const k=pool.findIndex(c=>c[2]===hash.slice(7));
      open(Math.max(0,k));return
    }
    stop()
  }
  $('duoLink').onclick=e=>{
    e.preventDefault();open(Math.max(0,match(current())))
  };
  $('toStates').onclick=e=>{
    e.preventDefault();open(Math.max(0,match(current())))
  };
  new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting)load();else stop()
  },{rootMargin:'110px 0px'}).observe(root);
  show(0);
  window.addEventListener('hashchange',route);
  if(location.hash.startsWith('#states'))requestAnimationFrame(route);
  return {match,stop}
})();
