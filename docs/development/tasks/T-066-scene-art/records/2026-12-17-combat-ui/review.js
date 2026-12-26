'use strict';
const $=id=>document.getElementById(id);
let controller,record=Duels[0],simple=true,peeking=false;
const set=(node,on)=>node.setAttribute('aria-pressed',String(on));
function view(b){
  controller.version(b);
  set($('old'),!b);set($('new'),b)
}
function keydown(e){
  if(e.code==='Space'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&controller){
    e.preventDefault();
    if(!e.repeat){peeking=true;view(false)}
  }
}
function keyup(e){
  if(e.code==='Space'&&peeking){peeking=false;view(simple)}
}
function showRecord(){
  record=Duels[+$('record').value];
  $('seek').max=record.t;
  $('marks').replaceChildren(...record.marks.map(([name,t])=>{
    const button=document.createElement('button');
    button.textContent=name;button.dataset.t=t;
    button.onclick=()=>controller.seek(t);
    return button
  }));
  controller.select(record)
}
function update(f,playing,manual){
  for(const id of ['marks','seek','play'])$(id).hidden=manual;
  $('back').hidden=$('gap').hidden=!manual;
  $('try').textContent=manual?'重开试打':'自己出手';
  $('play').textContent=f.done?'↻ 重播':playing?'Ⅱ 暂停':'▶ 播放';
  $('time').textContent=f.t.toFixed(2)+(manual?'':' / '+record.t.toFixed(2))+' s';
  $('result').textContent=f.done?(f.win?'胜利':f.tie?'平局':'落败')+' · '+f.reason:'';
  $('seek').value=f.t;
  for(const b of $('marks').children)set(b,Math.abs(f.t-b.dataset.t)<.012);
  $('help').textContent=(manual?'左键释放金框　·　':'')+'按住右键查器物，空白处看总量　·　按住空格看现行　·　F 全屏';
}
function fullscreen(){
  if(document.fullscreenElement)document.exitFullscreen();
  else document.documentElement.requestFullscreen();
}
function keys(e){
  if(e.code==='KeyF'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey)fullscreen();
  else keydown(e);
}
function connect(api){
  controller=api;
  Duels.forEach(({name},i)=>$('record').add(new Option(name,i)));
  $('record').onchange=showRecord;
  $('old').onclick=()=>view(simple=false);
  $('new').onclick=()=>view(simple=true);
  $('gray').onclick=()=>set($('gray'),$('desk').classList.toggle('mono'));
  $('try').onclick=()=>controller.select(record,true);
  $('back').onclick=showRecord;
  $('play').onclick=()=>controller.toggle();
  $('seek').oninput=()=>controller.seek(+$('seek').value);
  showRecord();view(simple)
}
document.addEventListener('keydown',keys);
document.addEventListener('keyup',keyup);
window.addEventListener('blur',()=>{if(peeking)keyup({code:'Space'})});
window.Voyage={BL,cast:(id,yaw,pitch)=>Cabinet.get(id,yaw,pitch),quiet:false,connect,update,keydown:keys,keyup,fullscreen};
$('desk').srcdoc=Sheet;
