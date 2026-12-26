'use strict';
const $=id=>document.getElementById(id),mark=(b,on)=>b.setAttribute('aria-pressed',String(on));
const cases=[],tiles=[],marks=[...document.querySelectorAll('[data-t]')];
const seconds=10.8;
let game,angle=0,t=4.35,manual=false,live=false,playing=false,origin=0,drag=null,raf=0,lastFrame=0;
const records=()=>[...cases,...Duels];
const selected=()=>records()[+$('choice').value];
const guide=()=>manual?'左键释放　·　按住右键查阅':live?'空格播放　·　F 全屏':'拖动上排转动　·　点瓶口看整桌';
function layout(){
  const r=$('room').getBoundingClientRect();
  $('folio').style.width=Math.min(r.width,r.height/(.121+232/882+162/648),1752)+'px';
  const w=Math.min(r.width,r.height*16/9);
  const frame=$('desk');
  frame.style.cssText='width:'+w+'px;height:'+w*9/16+'px;left:'+(r.width-w)/2+'px;top:'+(r.height-w*9/16)/2+'px';
}
function controls(){
  Voyage.inspecting=!live;
  $('room').classList.toggle('table',live);
  $('hint').textContent=guide();
  for(const b of [ ...marks, $('seek'),$('play')])b.hidden=manual;
  $('choice').disabled=manual;
  $('gallery').disabled=manual;$('glass').disabled=manual&&+ $('choice').value!==1;
  $('table').hidden=manual;$('try').textContent=manual?'重新出手':'自己出手';
  $('back').hidden=!manual;
  $('blind').hidden=$('reset').hidden=live;
  $('version').textContent=Voyage.recut?'双瓶实战　·　己方瓶口':'原版实战　·　己方瓶口';
  mark($('gallery'),!live);mark($('table'),live);
  mark($('old'),!Voyage.recut);mark($('glass'),Voyage.glass);
  tiles[1].title.lastChild.nodeValue=Voyage.glass?'双瓣裂心 · 玻璃':'双瓣裂心';
  // The encounter may end between centiseconds. Keep the final engine
  // tick reachable with a mouse drag or the End key.
  $('seek').max=live?Math.ceil(selected().t*100)/100:seconds;
  for(const b of marks)b.hidden=manual||+b.dataset.t>+$('seek').max;
  layout()
}
function clock(time){
  Voyage.active=playing;
  t=time;
  $('seek').value=live&&t>=selected().t?$('seek').max:t;
  $('instant').textContent=$('time').textContent=t.toFixed(2)+' s';
  for(const b of marks)mark(b,Math.abs(t-(+b.dataset.t))<.012);
  $('play').textContent=playing?'暂停':t>=(live?selected().t:seconds)?'重播':'播放'
}
function update(f,running,isManual){
  if(!live)return;
  playing=running;clock(f.t);
  if(isManual&&f.done)$('hint').textContent=(f.win?'胜利':f.tie?'平局':'落败')+'　·　'+f.reason
}
function compare(time,rotate=false){
  const at=Math.min(seconds,Math.max(0,time));
  game.folio(cases,at,angle,(i,piece,img,f)=>{
    const {upper,lower,label}=tiles[i];
    upper.clearRect(0,0,294,232);upper.drawImage(piece,0,0);
    if(img)lower.putImageData(img,0,0);
    const q=f.me.flow.q.toFixed(1);
    if(label.dataset.rate!==q){label.dataset.rate=q;label.innerHTML=q+' <small>L/s</small>'}
  },rotate);
  clock(Math.floor(at*120+1e-6)/120)
}
function pause(){
  if(playing&&live&&!manual)game.toggle();
  cancelAnimationFrame(raf);
  playing=false;clock(t)
}
function enter(index,tryIt=false,time=t){
  pause();
  if(index!=null)$('choice').value=index;
  live=true;manual=tryIt;controls();
  const rec=selected();
  game.select({...rec,at:Math.min(time,rec.t)},tryIt);
  if(tryIt)$('desk').focus()
}
function gallery(){
  if(manual)return;
  pause();live=false;controls();compare(Math.min(seconds,t))
}
function refresh(){
  controls();
  if(live)game.version(true);else compare(t)
}
function seek(time){
  if(manual)return;
  pause();
  if(live)game.seek(Math.min(time,selected().t));else compare(time)
}
function tick(ms){
  if(!playing||live)return;
  if(ms-lastFrame>=1000/36){lastFrame=ms;compare((ms-origin)/1000)}
  if(t>=seconds)return pause();
  raf=requestAnimationFrame(tick)
}
function toggle(){
  if(manual)return;
  if(live)return game.toggle();
  if(playing)return pause();
  if(t>=seconds-.008)compare(0);
  Voyage.active=playing=true;origin=performance.now()-1000*t;
  raf=requestAnimationFrame(tick)
}
function block(alt,w,h,style){
  const b=document.createElement('button'),c=document.createElement('canvas');
  b.className=style;b.setAttribute('aria-label',alt);b.title=alt;
  c.width=w;c.height=h;b.append(c);
  return {b,ctx:c.getContext('2d')}
}
function connect(api){
  game=api;
  for(const [i,h] of BL.hearts.entries()){
    const spec=BL.loadout(i,0,[[1,3,3],[5,2,2],[2,4,2]]);
    const game=BL.fight(spec,BL.enemy('boss'));game.advance(60);
    cases.push({spec,node:'8A',inputs:[],at:4.35,t:game.t,name:h.name});
    const a=block('拖动查看'+h.name+'侧面，轻点回正',294,232,'bust');
    const b=block('进入'+h.name+'实战',216,162,'neck');
    const title=document.createElement('h2'),label=document.createElement('output');
    title.innerHTML='<em>'+['I','II','III'][i]+'</em>'+h.name;
    tiles.push({title,label,upper:a.ctx,lower:b.ctx});
    a.b.onpointerdown=e=>{
      if(e.button!==0)return;
      a.b.setPointerCapture(e.pointerId);
      drag={x:e.clientX,start:angle,width:a.b.offsetWidth}
    };
    a.b.onpointermove=e=>{
      if(!drag||!a.b.hasPointerCapture(e.pointerId))return;
      angle=Math.max(-1.13,Math.min(1.13,drag.start+(e.clientX-drag.x)*2.6/drag.width));
      compare(t,true)
    };
    a.b.onpointerup=e=>{
      if(drag&&Math.abs(e.clientX-drag.x)<3){angle=0;compare(t,true)}
      drag=null
    };
    a.b.onlostpointercapture=()=>{drag=null};
    a.b.onkeydown=e=>{
      if(!['ArrowRight','ArrowLeft','Home','Enter'].includes(e.key))return;
      e.preventDefault();e.stopPropagation();
      angle=e.key==='Enter'||e.key==='Home'?0:Math.max(-1.13,Math.min(1.13,angle+(e.key==='ArrowLeft'?-.17:.17)));
      compare(t,true)
    };
    b.b.onclick=()=>enter(i)
  }
  for(const c of tiles)$('divide').before(c.title);
  for(const c of tiles)$('divide').before(c.upper.canvas.parentElement);
  for(const c of tiles)$('folio').append(c.lower.canvas.parentElement);
  for(const c of tiles)$('folio').append(c.label);
  records().forEach((r,j)=>$('choice').add(new Option(j<3?r.name:'实录 · '+r.name,j)));
  $('choice').value=2;
  $('choice').onchange=()=>{const i=+$('choice').value;enter(i,false,i>=3?selected().at:t)};
  $('play').onclick=toggle;
  for(const b of marks)b.onclick=()=>seek(+b.dataset.t);
  $('seek').oninput=e=>seek(+e.target.value);
  $('gallery').onclick=gallery;
  $('table').onclick=()=>enter(null);
  $('glass').onclick=()=>{
    Voyage.glass=!Voyage.glass;Voyage.recut=true;
    if(!manual&&live&&+$('choice').value!==1)enter(1);else{
      if(!live)$('choice').value=1;
      refresh()
    }
  };
  $('old').onclick=()=>{Voyage.recut=!Voyage.recut;refresh()};
  $('blind').onclick=()=>mark($('blind'),$('folio').classList.toggle('blind'));
  $('reset').onclick=()=>{angle=0;compare(t,true)};
  $('gray').onclick=()=>mark($('gray'),$('room').classList.toggle('gray'));
  $('try').onclick=()=>enter(null,true);
  $('back').onclick=()=>enter(null,false,selected().at);
  $('full').onclick=fullscreen;
  new ResizeObserver(layout).observe($('room'));
  controls();compare(t);document.body.dataset.ready='ok'
}
function fullscreen(){
  if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()
}
function keydown(e){
  if(!game||e.altKey||e.ctrlKey||e.metaKey||e.repeat||['INPUT','SELECT'].includes(e.target.tagName))return;
  if(e.code==='KeyF')fullscreen();
  else if(e.code==='Space'){e.preventDefault();toggle()}
  else if(e.code==='Escape'&&live&&!manual)gallery()
}
document.addEventListener('keydown',keydown);
window.Voyage={BL,forms:{has:Forms.has,render:(...args)=>Forms.render(...args,1)},finish:1,
  equipment:true,cast:(id,yaw,pitch)=>Cabinet.get(id,yaw,pitch),quiet:false,recut:true,glass:false,inspecting:true,active:false,
  connect,update,exhibit(canvas,ink,paint){paint()},keydown,keyup(){},fullscreen};
$('desk').srcdoc=Sheet;
