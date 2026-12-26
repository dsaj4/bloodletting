'use strict';
const $=id=>document.getElementById(id);
let api,choice=2,phase='prep';
const presets=[...document.querySelectorAll('[data-test]')],styles=[...document.querySelectorAll('[data-style]')];
const press=(el,flag)=>el.setAttribute('aria-pressed',String(flag));
function fit(){
  const r=$('room').getBoundingClientRect(),w=Math.min(r.width,r.height*16/9);
  $('desk').style.width=w+'px';$('desk').style.height=w*9/16+'px';api?.fit()
}
function full(){
  if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()
}
function controls(){
  const closed=phase==='prep';
  presets.forEach((b,i)=>press(b,i===choice));
  styles.forEach((b,i)=>{press(b,!!i===Voyage.emphasis);b.disabled=!closed});
  $('restore').textContent=closed?'重置':'回到整备';
  $('state').textContent=closed?'左键拖放　右键旋转　Z 撤回':'左键释放　按住右键查阅'
}
function load(i){
  choice=i;
  const run=new BL.Run(24);
  const sample=[null,null,null,Duels[2],Duels[0]][i];
  if(sample){
    run.open=[sample.node];run.enter(sample.node);run.hero=structuredClone(sample.spec)
  }else{
    run.enter('1A');
    if(i>=1)run.move({...run.item(1),x:1,y:1});
    if(i===2)run.move({...run.item(3),y:3})
  }
  Voyage.run=run;
  api.load(run);
  controls()
}
function style(i){
  if(phase!=='prep')return;
  Voyage.emphasis=!!i;controls();api.change()
}
function update(f){
  const next=!f?'prep':f.done?'done':'fight';
  if(phase!==next){phase=next;controls()}
  if(phase==='done')$('state').textContent=(f.win?'胜利':f.tie?'平局':'落败')+'　'+f.reason
}
function keydown(e){
  if(!api||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.code==='KeyF')full();
  if(e.code==='KeyA'||e.code==='KeyB')style(Number(e.code==='KeyB'));
  if(e.code==='KeyG')$('gray').click();
  if(phase==='prep')api.focusOn(e)
}
function connect(f){
  api=f;
  presets.forEach((b,i)=>b.onclick=()=>load(i));
  styles.forEach((b,i)=>b.onclick=()=>style(i));
  $('restore').onclick=()=>phase==='prep'?load(choice):api.returnToBoard();
  $('gray').onclick=()=>press($('gray'),$('room').classList.toggle('gray'));
  $('full').onclick=full;
  fit();load(choice);new ResizeObserver(fit).observe($('room'));document.body.dataset.ready='ok'
}
document.addEventListener('keydown',keydown);
window.Voyage={BL,forms:{has:Forms.has,render:(...args)=>Forms.render(...args,1)},finish:1,
  equipment:true,cast:(id,yaw,pitch)=>Cabinet.get(id,yaw,pitch),quiet:false,recut:true,glass:false,
  view:frameFor(140),closed:true,emphasis:true,update,connect,fullscreen:full,keydown,keyup(){},
  exhibit:(scene,ink,paint)=>paint()};
$('desk').srcdoc=Sheet;
