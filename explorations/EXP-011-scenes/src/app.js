/* All navigation, hit regions and transitions live here. Each painting owns
   its own layout. The stage has one coordinate space, including on zoom. */
const $=id=>document.getElementById(id);
const frame=$('frame'),ui=$('ui'),stage=$('stage'),drawer=$('drawer');
const scene=()=>({map:Estuary,shop:Atelier,blade:Oath,rest:Court,tide:Tide,loot:Loot,bonus:Loot,temple:Temple,arrange:Refit})[state.screen];
let state=Journey.reset(),hover='',pin='',anim=null,drag=null,failed=false;
let time=0,last=performance.now(),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
const money=()=>state.heartL.toFixed(2);
function announce(msg){$('speak').textContent=msg}
function fit(){
  const narrow=Front.active&&!$('codex').hidden&&innerHeight>innerWidth*1.2;
  $('front').classList.toggle('narrow',narrow);
  const [w,h]=Ending.active?Ending.bounds():narrow?[760,1340]:[1600,900];
  const scale=Math.min(innerWidth/w,Math.max(180,innerHeight-$('tools').offsetHeight)/h);
  frame.style.width=$('tools').style.width=w*scale+'px';
  frame.style.height=h*scale+'px';stage.style.transform=$('ending').style.transform=$('front').style.transform='scale('+scale+')';
  ItemText.locate()
}
let arrival=0;
function placeName(restore=0){
  arrival=performance.now();
  const el=$('place');
  el.style.opacity=quiet?1:0;
  el.classList.toggle('recharge',restore>0);
  if(restore>0){
    el.textContent='心血回充';
    const amount=document.createElement('b');
    const unit=document.createElement('small');
    unit.textContent=' L';
    amount.append('+'+restore,unit);
    el.append(amount);return
  }
  el.textContent={map:'赤潮圣堂',shop:'调流工坊',blade:'试刃',rest:'养血庭',temple:'器脏圣所',tide:'听潮',loot:state.victory?.elite?'精英战利品':'战利品',bonus:'精英的馈赠'}[state.screen];
}
function fadeName(now){
  const el=$('place');
  if(!el.textContent)return;
  const heal=el.classList.contains('recharge');
  const p=(now-arrival)/(heal?2200:quiet?1100:1720);
  if(p>=1){el.textContent='';el.classList.remove('recharge');return}
  const tail=heal?.26:.35;
  el.style.opacity=quiet?1:ease(p*(heal?6:5))*ease((1-p)/tail)
}
const inCourt=()=>state.live||state.at==='3C'||state.at==='7A'||state.at==='4B'||state.at==='5C'||state.at==='4A'||state.at==='3B';
function meters(){
  return note(141,54,112,money(),'meter hp')+
    (inCourt()?note(140,86,101,'/ '+state.maxL,'maxL'):'')+
    note(279,54,68,state.gold,'meter')+
    button('pack',370,53,136,67,state.stash.length+'<small>/ '+specimen.limit+'</small>',state.screen==='arrange'?(state.back?'收好背包':'细看器物'):'打开背包，B','meter bag')
}
// Three drops return to the suspended heart. This only paints the receipt.
function returnPulse(){
  const label=$('place');
  if(quiet||state.screen!=='map'||!label.firstChild||!label.classList.contains('recharge'))return 0;
  const u=(last-arrival)/1000;
  if(u<=.12||u>1.35)return 0;
  for(let i=-1;i<=1;i++){
    const p=(u-.23-.116*i)/.47;
    if(p<=0||p>=1)continue;
    const x=51+i*(1-p)*23,y=143-82*p*p;
    fade(ease(4*p)*(1-ease((p-.78)/.22)),()=>{
      flash(x,y,27,'#b81221',.54);
      drop(x,y,i?4.6:6.8)
    })
  }
  return exp(-(((u-.66)*11)**2))+.65*exp(-(((u-.93)*14)**2))
}
function hud(t){
  const beat=(t*1.07)%1,phase=exp(-Math.pow((beat-.2)*16,2))+.61*exp(-Math.pow((beat-.42)*20,2));
  const throb=['oath','flood'].includes(anim?.kind)?sin(PI*anim.p):0;
  blot(209,29,465,110,.98);
  chain(31,-8,32,33,10);chain(71,-8,70,33,10);
  const pulse=returnPulse();
  light(52,52,59+39*pulse,'#d72e21',.26+.11*phase+.31*throb+.43*pulse);
  vessel(Temple.heart(state.heart),51,52,78,.07*sin(t),.16,.05*phase+.12*throb+.14*pulse);
  if(pulse>.005)flash(51,52,72,'#ff5033',pulse*.45);
  Sign.draw('coin',216,52,.94);
  Sign.draw('pack',328,52,1.08);
  if(anim?.kind==='tend'&&state.picked!=='hone')flash(53,52,119,'#e7462d',ease((anim.p-.46)*5)*.83);
  if(state.screen==='loot')Loot.income(state,t);
  if(hover==='pack')silverLine(370,82,128);
  if(['buy','forge','oath','flood'].includes(anim?.kind))flash(328,50,86,'#eb9346',ease((anim.p-.7)*4)*.65)
}
function getFocus(){return drag?.rail?'scroll':pin||(specimen.nodes[hover]?hover:'')}
function update(focusKey){
  stage.className=state.screen;
  ui.innerHTML=meters()+scene().buttons(state,failed);
  if(state.screen==='map')Estuary.mount();
  if(state.live)Market.mount(state);
  ItemText.mount(state);
  if(state.screen==='shop'){
    for(const el of ui.querySelectorAll('.stock,.upgrade,.smithPart,.repair')){
      const k=el.dataset.key;
      if(state.live&&el.classList.contains('repair'))continue;
      const selected=state.dish?k==='part'+state.dish.uid||k==='mod-'+state.dish.key:
        state.picked==='forge'?['forge','again'].includes(k):k==='pick'+state.picked;
      el.setAttribute('aria-pressed',selected)
    }
  }
  draw();
  if(focusKey)ui.querySelector('[data-key="'+focusKey+'"]')?.focus({preventScroll:true});
}
function start(kind,duration,data,done){
  if(anim)return;
  anim={kind,duration,from:time,p:0,...data,done};
  stage.dataset.motion=kind;
  if(kind==='oath')ui.querySelector('[data-key="leave"]').hidden=true;
  drag=null;hover='';
  if(quiet)finish();
}
function finish(){
  const a=anim;if(!a)return;
  anim=null;delete stage.dataset.motion;hover='';$('curtain').style.opacity=0;
  a.done()
}
function draw(){
  c.clearRect(0,0,1600,900);
  const t=quiet?0:time;
  scene().paint(state,t,state.screen==='map'?getFocus():hover,anim,drag);
  if(anim?.kind!=='pour')hud(t);
  if(anim){
    if(anim.kind==='dawn')$('curtain').style.opacity=1-ease(anim.p);
    if(['claim','bless','sail','oath','leave','tend','consecrate','flood'].includes(anim.kind))$('curtain').style.opacity=ease((anim.p-.7)/.3)
  }
}
function tick(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;
  if(window.Voyage?.fighting){requestAnimationFrame(tick);return}
  if(Ending.active){Ending.tick(dt);requestAnimationFrame(tick);return}
  if(Front.active){Front.tick(dt);requestAnimationFrame(tick);return}
  fadeName(now);
  if(!drawer.open&&!quiet){
    time+=dt;
    if(state.screen==='map')Estuary.advance(dt);
    if(anim){
      const previous=anim.p;
      anim.p=clamp((time-anim.from-(anim.lead||0))/anim.duration);
      if(anim.kind==='pour')Fracture.sound(previous*Fall.ready,anim.p*Fall.ready,Fall.hit);
      if(anim.p>=1)finish()
    }
    draw()
  }
  requestAnimationFrame(tick)
}
function cross(keyboard,victory){
  pin='';failed=false;hover='';
  if(state.screen==='map'){Estuary.home(state);Estuary.move(Estuary.scroll,true)}
  if(!quiet&&state.screen==='loot'){
    $('place').textContent='';
    start('pour',Fall.ready,{},()=>{
      Loot.arrive(time);placeName();update(keyboard?'pick0':'');
      announce(state.victory.elite?'精英战利品，三选一或改拿凝血':'战利品，三选一或改拿凝血')
    });
    update();announce('胜利。点击画面或按空格直接选取战利品');return
  }
  // Only the final exit from loot or the elite blessing carries this report.
  // The prototype has already included the actual recharge in heartL.
  const restored=state.screen==='map'?victory?.restore:0;
  placeName(restored);
  if(state.screen==='tide')Tide.arrive(time);
  if(Loot.active(state))Loot.arrive(time);
  if(!quiet)start('dawn',.29,{},()=>{});
  update(keyboard?(state.screen==='map'?state.next[0]:['blade','tide'].includes(state.screen)?'gift':state.screen==='rest'?'heal':['bonus','temple'].includes(state.screen)?'heart':'pick0'):'');
  if(restored>0){
    announce(state.receipt+'。心血回充 '+restored+' L，现有 '+money()+' L');return
  }
  announce(state.receipt||{shop:'调流工坊',blade:'试刃',rest:'养血庭',temple:'器脏圣所',tide:'听潮',loot:state.victory?.elite?'精英战利品':'战利品',bonus:'精英的馈赠'}[state.screen])
}
function enter(id,kbd){
  if(!Journey.canEnter(state,id))return;
  if($('place').classList.contains('recharge'))$('place').textContent='';
  Estuary.move(Estuary.scroll,true);
  start('sail',.96,{to:id},()=>{
    if(Journey.pass(state,id))cross(kbd)
  })
}
// Both the hanger and smith's choice finish through the same transaction.
// The real Run decides the balance and commits only once before the hand-off.
function order(kbd,key){
  const item=Journey.offer(state);
  if(!item)return;
  const slot=state.picked,refine=slot==='forge';
  const source=Atelier.ready(slot,refine&&state.counter==='forge');
  if(!Journey.charge(state)){
    failed=true;update(kbd?key:'');announce('余额不足，未扣款');
    start('deny',.32,{},draw);return
  }
  failed=false;hover='';
  state.counter=slot;
  start(refine?'forge':'buy',refine?4.18:2.54,{item,slot,origin:source},()=>{
    update(kbd?(refine?'again':'leave'):'');announce(state.receipt)
  });
  if(!quiet)update()
}
function choose(key,kbd=false,origin=null,confirm=false){
  if(!key||anim&&!['dawn','lift','ready','deny','bloom','present'].includes(anim.kind))return;
  if(state.screen==='loot'&&key==='claim'&&Number.isInteger(state.picked))origin=Loot.grip(state.picked);
  if(anim)finish();
  if(state.live&&Market.press(state,key,kbd,confirm))return;
  if(key==='pack')return Refit.open(state,kbd);
  if(state.screen==='map'){
    if(!specimen.nodes[key])return;
    if(Journey.canEnter(state,key))return enter(key,kbd);
    pin=pin===key?'':key;draw();
    announce(Journey.site(state,key).name);
    return
  }
  if(state.screen==='arrange')return Refit.press(state,key,kbd);
  if(Loot.active(state))return Loot.press(state,key,kbd,origin);
  if(key==='leave'){
    start('leave',.45,{},()=>{if(Journey.leave(state))cross(kbd)});
    return
  }
  if(state.screen==='tide')return Tide.press(state,key,kbd);
  if(state.screen==='temple')return Temple.press(state,key,kbd);
  if(state.screen==='rest'){
    if(key==='tend'){
      if(Journey.treatment(state))start('tend',2.44,{},()=>{if(Journey.tend(state))cross(kbd)});
      return
    }
    if(!Court.select(state,key))return;
    hover='';
    const plan=Journey.treatment(state);
    if(key==='hone'&&state.picked)start('bloom',.43,{},draw);
    update(kbd?(key==='hone'&&state.picked?Journey.items(state)[0].id:key):'');
    announce(plan?plan.name+' '+plan.from+' → '+plan.to:state.picked?'选择器物，免费淬炼一次':'已取消');
    return
  }
  if(state.screen==='shop'){
    if(/^pick[0-4]$/.test(key)||key==='forge'||key==='again'){
      const n=key.startsWith('pick')?Number(key.slice(4)):'forge';
      if(state.sold.includes(n)||n==='forge'&&!Journey.smith(state))return;
      if(state.picked===n){
        if(confirm)order(kbd,key);
        return
      }
      state.picked=n;
      if(!(n==='forge'&&state.counter==='forge'))delete state.counter;
      failed=false;hover='';update(kbd?key:'');
      start('lift',origin?.42:.28,{item:n,origin},draw);
      announce(ui.querySelector('[data-key="'+key+'"]').getAttribute('aria-label'))
    }
    return
  }
  if(state.screen==='blade'){
    if(!Journey.payment(state,specimen.pactCost,true)){
      failed=true;update(kbd?'leave':'');start('deny',.32,{},()=>draw());
      announce('心血不足，须保留至少 1 L。可收刀离开。');return
    }
    if(key==='gift'||(key==='seal'&&!state.armed)){
      state.armed=!state.armed;hover='';if(state.armed)start('ready',.61,{},()=>draw());update(kbd?'seal':'');announce(state.armed?'已托起骨锥皿，点印放血 6 L':'放回骨锥皿');return
    }
    if(key==='seal'&&state.armed){
      start('oath',1.95,{lead:Umbra.lead()},()=>{if(Journey.oath(state))cross(kbd)})
    }
  }
}
function reset(low=false){
  anim=drag=null;delete stage.dataset.motion;state=Journey.reset(low);pin=hover='';failed=false;
  Estuary.home(state);placeName();
  $('curtain').style.opacity=0;update();announce(state.live?'从第一层开始，选择一个亮起的地点':low?'6 L 人工边界样本':'已重置至首战分岔')
}
function point(e){
  const r=frame.getBoundingClientRect();
  return {x:(e.clientX-r.left)*1600/r.width,y:(e.clientY-r.top)*900/r.height}
}
const keyOf=e=>e.target.closest('[data-key]')?.dataset.key||'';
function over(key){
  hover=key;
  if(quiet)draw()
}
ui.addEventListener('pointerover',e=>{if(!drag&&e.pointerType!=='touch')over(keyOf(e))});
ui.addEventListener('pointerleave',()=>{if(!drag)over('')});
ui.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')){if(specimen.nodes[keyOf(e)])Estuary.focus(keyOf(e));over(keyOf(e))}});
stage.addEventListener('click',e=>{
  if(anim?.kind==='pour'){e.stopPropagation();e.preventDefault();finish()}
},true);
// update() replaces all buttons on selection, so a native dblclick can lose
// its target. Pair actual clicks by stock slot or (tool, upgrade), never DOM.
let lastTap=null;
function shopConfirm(e,key){
  const prev=lastTap;lastTap=null;
  if(state.screen!=='shop'||anim&&!['dawn','lift','deny'].includes(anim.kind))return false;
  if(!/^pick[0-4]$|^mod-/.test(key)&&(state.live||!['forge','again'].includes(key)))return false;
  // Keyboard activation still needs an already selected offer.
  if(!e.detail)return true;
  const now=performance.now(),uid=state.dish?.uid;
  if(prev&&prev.key===key&&prev.uid===uid&&prev.kind===e.pointerType&&
    now-prev.t<=440&&Math.hypot(e.clientX-prev.x,e.clientY-prev.y)<=(e.pointerType==='touch'?28:12))return true;
  lastTap={key,uid,t:now,kind:e.pointerType,x:e.clientX,y:e.clientY};
  return false
}
window.addEventListener('blur',()=>{lastTap=null});
ui.addEventListener('click',e=>{
  if(suppressClick&&e.detail){suppressClick=false;return}
  if(!keyOf(e)&&state.screen==='map'&&!anim){pin='';over('');return}
  const key=keyOf(e);
  choose(key,!e.detail,null,shopConfirm(e,key))
});
let suppressClick=false;
function panTo(v,instant=false){
  if(state.screen!=='map'||anim?.kind==='sail'||drawer.open)return;
  pin=hover='';Estuary.move(v,quiet||instant);
  if(instant||quiet){Estuary.advance(0);draw()}
}
function railTo(y){
  const {top,bottom}=Estuary.rail;
  panTo(Estuary.limit*(bottom-y)/(bottom-top),true)
}
frame.addEventListener('wheel',e=>{
  if(Ending.active||Front.active||state.screen!=='map'||e.ctrlKey)return;
  e.preventDefault();
  const factor=e.deltaMode===1?28:e.deltaMode===2?460:1;
  panTo(Estuary.dest-e.deltaY*factor)
},{passive:false});
ui.addEventListener('input',e=>{if(e.target.id==='depth')panTo(Number(e.target.value),true)});
ui.addEventListener('pointerdown',e=>{
  suppressClick=false;
  const key=keyOf(e);
  if(state.screen==='map'&&key!=='pack'&&e.button===0&&anim?.kind!=='sail'){
    const p=point(e), rail=Math.abs(p.x-Estuary.rail.x)<48&&p.y>240&&p.y<845;
    drag={map:true,start:p,value:Estuary.scroll,rail,moving:rail};
    if(rail)railTo(p.y);
    else Estuary.move(Estuary.scroll,true);
    return
  }
  if(state.screen==='loot'&&e.button===0&&/^pick[012]$/.test(key)&&(!anim||['dawn','lift'].includes(anim.kind))){
    drag={loot:true,key,grip:Loot.grip(Number(key[4])),start:point(e),moving:false};return
  }
  if(state.screen==='arrange'&&e.button===0&&!Refit.fixed(state)&&/^(VSL|RLC)-/.test(key)&&(!anim||anim.kind==='dawn')){
    drag={refit:true,key,start:point(e),moving:false};return
  }
  if(state.screen!=='shop'||!key.startsWith('pick')||(anim&&anim.kind!=='dawn')||state.sold.includes(+key.slice(4))||e.button!==0)return;
  drag={key,i:+key.slice(4),start:point(e),moving:false};
});
window.addEventListener('pointermove',e=>{
  if(!drag)return;
  const p=point(e);if(Math.hypot(p.x-drag.start.x,p.y-drag.start.y)>10){drag.moving=true;stage.classList.add('dragging')}
  if(drag.map&&drag.moving){if(drag.rail)railTo(p.y);else panTo(drag.value+p.y-drag.start.y,true)}
  if(drag.refit&&drag.moving)Handling.follow(drag,p);
  Object.assign(drag,p);if(quiet)draw()
});
window.addEventListener('pointerup',e=>{
  if(!drag||e.button!==0)return;
  const d=drag;drag=null;stage.classList.remove('dragging');
  if(d.moving){
    suppressClick=true;lastTap=null;
    if(d.map)return;
    const {x,y}=point(e);
    if(d.loot){
      if(Loot.inside(x,y))choose(d.key,false,Loot.carried(d,x,y));
      draw();return
    }
    if(d.refit)return Refit.dropAt(state,d,x,y);
    if(x>650&&x<945&&y>435&&y<795&&state.picked!==d.i)choose(d.key,false,[x,y,195]);
    draw()
  }
});
window.addEventListener('pointercancel',()=>{lastTap=null;drag=null;stage.classList.remove('dragging');ItemText.mount(state);draw()});
function modal(html,cls=''){
  $('sheets').innerHTML=html;drawer.className=cls;drawer.showModal();drawer.scrollTop=0;
}
ui.addEventListener('contextmenu',e=>{
  if(state.screen!=='arrange')return;
  e.preventDefault();if(!anim)Refit.turn(state,drag,keyOf(e))
});
$('reset').onclick=()=>reset();$('low').onclick=()=>reset(true);$('book').onclick=book;
$('gray').onclick=()=>{$('gray').setAttribute('aria-pressed',frame.classList.toggle('gray'))};
$('still').setAttribute('aria-pressed',quiet);
$('still').onclick=()=>{
  quiet=!quiet;$('still').setAttribute('aria-pressed',quiet);
  if(Front.active)return;
  if(quiet&&anim)finish();if(quiet&&state.screen==='map')panTo(Estuary.dest,true);draw()
};
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
document.addEventListener('fullscreenchange',fit);
drawer.querySelector('.close').onclick=()=>drawer.close();
drawer.onclose=()=>drawer.querySelector('video')?.pause();
drawer.onclick=e=>{
  const {left,top,right,bottom}=drawer.getBoundingClientRect();
  if(e.target===drawer&&(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom))drawer.close()
};
window.addEventListener('keydown',e=>{
  if(window.Voyage?.fighting||drawer.open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(Ending.active){Ending.key(e);return}
  if(Front.active){Front.key(e);return}
  lastTap=null;
  if(state.screen==='shop'&&e.repeat&&['Enter',' '].includes(e.key)){e.preventDefault();return}
  if(state.live&&Market.key(state,e))return;
  if(state.screen==='map'){
    if(e.key==='Escape'&&!pin&&!e.repeat&&!drag&&!anim){Front.show(true);return}
    const v=Estuary.dest;
    const moves={ArrowUp:v+160,ArrowDown:v-160,PageUp:v+440,PageDown:v-440,Home:Estuary.limit,End:0};
    if(e.key in moves){e.preventDefault();panTo(moves[e.key]);return}
  }
  if(e.repeat)return;
  const k=e.key.toLowerCase();
  if(anim?.kind==='pour'){
    if(['escape',' ','enter'].includes(k)){
      e.preventDefault();finish();ui.querySelector('[data-key="pick0"]')?.focus({preventScroll:true});return
    }
    if(/^[1-4]$/.test(k)||k==='b')finish();
  }
  if(Loot.active(state)){
    if(e.key==='Escape'&&drag){suppressClick=true;drag=null;stage.classList.remove('dragging');draw();return}
    if(!drag&&Loot.keydown(state,k)){e.preventDefault();return}
  }
  if(k==='b'&&!drag){choose('pack',true);return}
  if(state.screen==='arrange'){
    if(k==='s'&&!e.repeat){e.preventDefault();Handling.toggle();return}
    if(k==='r'||k==='q'){
      if(anim?.kind==='dawn')finish();
      if(!anim)Refit.turn(state,drag,'');
      return
    }
    if(e.key==='Escape'){
      if(drag){suppressClick=true;drag=null;stage.classList.remove('dragging');ItemText.mount(state);draw();return}
      if(state.recycle)choose('melt',true);
      else if(state.back)choose('ready',true);
      else choose('cancel',true);
      return
    }
    if(drag)return;
    const action={i:'details',u:e.shiftKey?'redo':'undo',y:'redo'}[k];
    if(action){choose(action,true);return}
  }
  const cmd={g:'gray',m:'still',r:state.live?'':'reset',f:'full'}[e.key.toLowerCase()];
  if(cmd)$(cmd).click();
  if(e.key==='Escape'&&(['ready','bloom','present'].includes(anim?.kind)||
    state.screen==='shop'&&['lift','deny'].includes(anim?.kind)))finish();
  if(e.key==='Escape'&&!anim){
    if(state.screen==='temple'&&state.picked===null&&state.axis!==null){choose('back',true);return}
    state.recycle=false;
    pin=hover='';state.picked=state.target=null;state.armed=false;failed=false;drag=null;update()
  }
});
function visitCourt(full=false,temple=false){
  anim=drag=null;delete stage.dataset.motion;$('curtain').style.opacity=0;
  state=full?Journey.full():Journey.reset();
  if(!full){
    Journey.pass(state,'2B');state.armed=true;Journey.oath(state);Journey.pass(state,'3C');
    if(temple){
      state.picked='hone';state.target='VSL-0002';Journey.tend(state);Journey.pass(state,'4B')
    }
  }
  cross()
}
function visitPack(shrine=false){
  const before=quiet;quiet=true;
  if(shrine){
    visitCourt(false,true);
    for(const key of ['bottle','offer2','accept'])choose(key)
  }else{
    reset();
    for(const key of ['2A','pick2','pick2','pick4','pick4','leave','pack'])choose(key,false,null,true)
  }
  quiet=before;draw()
}
function visitLoot(elite=false){
  anim=drag=null;delete stage.dataset.motion;$('curtain').style.opacity=0;
  state=Journey.spoils(elite);cross()
}
$('loot').onclick=()=>visitLoot();
$('elite').onclick=()=>visitLoot(true);
function visitTide(){
  const before=quiet;quiet=true;
  visitCourt(false,true);Journey.leave(state);Journey.pass(state,'5C');
  quiet=before;cross()
}
$('tide').onclick=visitTide;
$('luggage').onclick=()=>visitPack();
$('temple').onclick=()=>visitCourt(false,true);
$('garden').onclick=()=>visitCourt();
window.addEventListener('resize',fit);fit();
$('home').onclick=()=>Front.show(true);
if(location.hash==='#title')Front.show(false);
else if(['#victory','#defeat'].includes(location.hash))Ending.open(location.hash.slice(1));
else if(['#pack','#refit'].includes(location.hash))visitPack(location.hash==='#refit');
else if(['#loot','#elite'].includes(location.hash))visitLoot(location.hash==='#elite');
else if(location.hash==='#tide')visitTide();
else if(location.hash==='#temple')visitCourt(false,true);
else if(location.hash==='#court'||location.hash==='#full')visitCourt(location.hash==='#full');
else if(location.hash==='#manual'){Front.show(false);$('manual').click()}
else if(location.hash==='#ledger'){Ending.open('victory');Ending.key(new KeyboardEvent('keydown',{key:'i'}))}
else if(['#blade','#shop','#forge','#bonus','#recharge'].includes(location.hash)){
  // Traverse the sample's ordinary actions. Restore the user's motion choice immediately.
  const wasQuiet=quiet,hash=location.hash;quiet=true;
  try{
    if(hash==='#bonus'||hash==='#recharge'){
      visitLoot(hash==='#bonus');choose('pick0');choose('claim')
    }else{
      reset();choose(hash==='#blade'?'2B':'2A');
      if(hash==='#forge')choose('forge')
    }
  }finally{quiet=wasQuiet}
  if(hash==='#recharge')placeName(state.victory.restore);
  draw()
}else{
  update();placeName();
  if(location.hash==='#review')book()
}
requestAnimationFrame(tick);
