'use strict';
const $=id=>document.getElementById(id);
const mark=(el,b)=>el.setAttribute('aria-pressed',String(b));
const labels=['原色','骨白木刻','铜绿珐琅','活髓骨器','乌银血晶'];
const roles=['','基准','参考','',''];
const letter=i=>i?'ABCD'[i-1]:'原';
const views=['four','pair','table'];
let mode='four',pick=1,left=1,right=2,side=0,peek=false,wide=false,record,controller,manual=false;
let lens=[-86,503],tiles=[],stamp='';
const middle=()=>side?1169:431;
const sheets=()=>mode==='four'?[1,2,3,4]:mode==='pair'?[left,right]:[pick];
const roomSize=()=>$('room').getBoundingClientRect();
function pane(cls){
  const crop=document.createElement('div');crop.className=cls;
  crop.innerHTML='<div class="inside"><canvas width="1024" height="576"></canvas><div class="stageInk"></div></div>';
  const ctx=crop.querySelector('canvas').getContext('2d');
  return {crop,layer:crop.querySelector('.stageInk'),inner:crop.firstChild,ctx}
}
function loupe(){
  for(const tile of tiles)tile.lens.inner.style.transform=
    'translate(320px,137px) scale(2.22) translate('+(-middle()-lens[0])+'px,'+(-lens[1])+'px)';
}
function label(tile,j){
  const idx=peek?0:j;
  tile.head.innerHTML='<b>'+letter(idx)+'</b>'+labels[idx];
  tile.root.setAttribute('aria-label','整桌查看'+labels[j])
}
function rebuild(){
  const wrap=$('compare');
  wrap.replaceChildren();
  tiles=(mode==='table'?[]:sheets()).map((id,j)=>{
    const root=document.createElement('button'),head=document.createElement('h2');
    root.className='slice';
    const view=pane('view'),lens=pane('lens');
    root.append(head,view.crop,lens.crop);wrap.append(root);
    const tile={root,head,view,lens};
    label(tile,id);
    root.onpointermove=e=>magnify(e,view);
    root.onclick=()=>{pick=sheets()[j];show('table')};
    return tile
  });
  stamp='';
  layout()
}
function magnify(e,view){
  if(!wide||e.pointerType==='touch')return;
  const b=view.crop.getBoundingClientRect();
  const x=(e.clientX-b.x)/b.width*640,y=(e.clientY-b.y)/b.height*808;
  if(x<0||x>640||y<0||y>808)return;
  lens=[Math.max(-175,Math.min(175,x-320)),Math.max(62,Math.min(746,y))];
  loupe()
}
function layout(){
  const {width:w,height:h}=roomSize();
  const frame=$('desk'),wrap=$('compare');
  const size=Math.min(w,h*16/9);
  frame.style.width=size+'px';frame.style.height=(size*9/16)+'px';
  wide=mode==='four'&&w/h>1.54;
  const columns=wide?4:2;
  wrap.classList.toggle('wide',wide);
  wrap.style.setProperty('--cols',columns);
  const scale=Math.min(w/(640*columns),h/((wide?1159:710)*(mode==='four'&&!wide?2:1)));
  wrap.style.transform='scale('+scale+') translate(-50%,-50%)';
  for(const tile of tiles)tile.view.inner.style.transform='translate('+(320-middle())+'px,'+(wide?0:-179)+'px)';
  loupe();
  $('help').textContent=(manual?'左键释放，右键查阅':mode==='table'?'A – D 换稿，右键查阅':wide?'移入瓶内同步放大，点瓶看整桌':'点瓶看整桌')+'　·　按住空格看原色　·　F 全屏';
}
// The iframe owns one simulation clock and all player input. Only its drawing
// pass repeats. Copy the entire painted layer plus the exact UI, never the HUD alone.
function exhibit(canvas,ink,paint){
  const ids=sheets();
  const changed=stamp!==ink.innerHTML;
  Voyage.slice=mode==='table'?null:side;
  for(let j=0;j<ids.length;j++){
    Voyage.reuse=j>0;
    Voyage.finish=peek?0:ids[j];
    paint();
    if(mode==='table')return;
    const tile=tiles[j];
    for(const p of [tile.view,tile.lens]){
      p.ctx.drawImage(canvas,0,0);
      if(changed)p.layer.innerHTML=ink.innerHTML
    }
  }
  stamp=ink.innerHTML
}
function redraw(){
  for(const [i,tile] of tiles.entries())label(tile,sheets()[i]);
  for(const [i,b] of [...$('styles').children].entries())mark(b,i===(peek?0:pick));
  controller?.version(true)
}
function show(next,repaint=true){
  if(manual&&next!=='table')return;
  mode=next;
  for(const id of views)mark($(id),id===mode);
  $('room').classList.toggle('live',mode==='table');
  $('choose').hidden=mode!=='pair';$('styles').hidden=mode!=='table';$('side').hidden=mode==='table';
  rebuild();
  if(repaint)redraw()
}
function frameSet(){
  record=Duels[+$('record').value];
  lens=[record===Duels[0]?-86:0,503];loupe();
  $('seek').max=record.t;
  $('marks').replaceChildren(...record.marks.map(([label,t])=>{
    const b=document.createElement('button');
    b.textContent=label;b.dataset.t=t;
    b.onclick=()=>controller.seek(t);
    return b
  }));
  controller.select(record);
  layout()
}
function update(f,playing,isManual){
  if(manual!==isManual){
    manual=isManual;
    for(const id of ['seek','marks','play','pair','four','table'])$(id).hidden=manual;
    $('back').hidden=$('gap').hidden=!manual;
    $('record').disabled=manual;
    $('try').textContent=manual?'重新出手':'自己出手';
    layout()
  }
  $('play').textContent=f.done?'↻ 重播':playing?'Ⅱ 暂停':'▶ 播放';
  $('seek').value=f.t;
  $('time').textContent=f.t.toFixed(2)+(manual?'':' / '+record.t.toFixed(2))+' s';
  $('result').textContent=f.done?'　'+(f.win?'胜利':f.tie?'平局':'落败')+' · '+f.reason:'';
  for(const b of $('marks').children)mark(b,Math.abs(f.t-b.dataset.t)<.012)
}
function fullscreen(){
  if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()
}
function keydown(e){
  if(e.altKey||e.ctrlKey||e.metaKey||!controller||e.repeat)return;
  if(e.code==='Space'){e.preventDefault();peek=true;redraw()}
  else if(e.code==='KeyF')fullscreen();
  else if(/^Key[A-D]$/.test(e.code)){pick=e.code.charCodeAt(3)-64;show('table')}
  else if(e.code==='Escape'&&mode!=='four'&&!manual&&!document.fullscreenElement)show('four')
}
function keyup(e){if(peek&&e.code==='Space'){peek=false;redraw()}}
function specimen(){
  // Same set of eight as the silhouette folio. Gravity and fill are real.
  const spec=BL.loadout(1,0,[[3,2,5],[8,4,5],[4,1,3],[5,2,3],[1,5,3],[2,1,1],[7,3,1],[12,5,1]]);
  const run=BL.fight(spec,BL.enemy('boss'));run.advance(55);
  Duels.unshift({name:'八件试摆',at:7.75,marks:[['空腔',0],['注血',1.72],['分流',4.28],['合炉',7.75],['浸没',9.75],['回落',10.75]],
    node:'8A',t:run.t,inputs:[],spec,win:run.win,left:run.me.hp,reason:run.reason})
}
function connect(api){
  controller=api;
  specimen();
  Duels.forEach(({name},i)=>$('record').add(new Option(name,i)));
  labels.forEach((name,i)=>{
    const text=i?letter(i)+' '+name:name;
    const b=document.createElement('button');b.textContent=text;b.id=i?'look'+i:'original';
    const caption=roles[i]?text+' · '+roles[i]:text;
    if(roles[i]){
      const role=document.createElement('span');role.className='role';role.textContent=roles[i];
      b.append(role);b.title=caption;b.setAttribute('aria-label',caption)
    }
    b.onclick=()=>{pick=i;redraw()};
    $('styles').append(b);
    for(const id of ['left','right'])$(id).add(new Option(caption,i))
  });
  $('left').value=left;$('right').value=right;
  for(const id of ['left','right'])$(id).onchange=()=>{
    const a=+$('left').value,b=+$('right').value;
    if(a===b){[left,right]=[right,left];$('left').value=left;$('right').value=right}
    else{left=a;right=b}
    redraw()
  };
  $('side').onclick=()=>{side=1-side;$('side').textContent=side?'看己瓶':'看敌瓶';layout();redraw()};
  for(const id of views)$(id).onclick=()=>show(id);
  $('record').onchange=frameSet;
  $('gray').onclick=()=>mark($('gray'),$('room').classList.toggle('mono'));
  $('try').onclick=()=>{show('table',false);controller.select(record,true);redraw();$('desk').focus()};
  $('back').onclick=frameSet;
  $('play').onclick=()=>controller.toggle();
  $('seek').oninput=()=>controller.seek(+$('seek').value);
  // Lead with the approved A at the boss's double-ready moment.
  $('record').value=Duels.findIndex(r=>r.node==='8A'&&r.inputs.length);
  show('table',false);frameSet();mark($('look'+pick),true);
  new ResizeObserver(layout).observe($('room'));
  document.body.dataset.ready='ok'
}
document.addEventListener('keydown',keydown);
document.addEventListener('keyup',keyup);
window.addEventListener('blur',()=>keyup({code:'Space'}));
window.Voyage={BL,forms:{has:Forms.has,render:(...args)=>Forms.render(...args,Voyage.finish)},
  finish:1,equipment:true,cast:(id,yaw,pitch)=>Cabinet.get(id,yaw,pitch),quiet:false,
  connect,update,exhibit,keydown,keyup,fullscreen};
$('desk').srcdoc=Sheet;
