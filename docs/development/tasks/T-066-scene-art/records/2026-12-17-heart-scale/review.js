'use strict';
const $=id=>document.getElementById(id),mark=(b,on)=>b.setAttribute('aria-pressed',String(on));
const buttons=[...document.querySelectorAll('[data-p]')],panels=[];
let game,rec,frame,percent=140,four=false,playing=false,manual=false,peek=false;
const sizes=[100,120,140,160];
const variants=sizes.map(frameFor);
function layout(){
  const r=$('room').getBoundingClientRect();
  const w=Math.min(r.width,r.height*16/9);
  $('desk').style.width=w+'px';$('desk').style.height=w*9/16+'px';
  game?.fit();
  const width=Math.min(r.width,r.height*1600/980);
  $('plate').style.width=width+'px';
  for(const tile of panels)tile.inner.style.transform='scale('+width/3200+')'
}
function controls(){
  $('room').classList.toggle('four',four);
  mark($('all'),four);
  for(const b of buttons)mark(b,!four&&+b.dataset.p===(peek?100:percent));
  $('size').value=peek?100:percent;
  $('value').textContent=peek?'100%':percent+'%';
  $('value').hidden=$('size').hidden=four;
  $('record').disabled=$('all').disabled=manual;
  $('play').hidden=$('seek').hidden=$('marks').hidden=manual;
  $('guide').textContent=manual?'左键释放　·　右键查阅':four?'点击一幅看整桌':'按住空格看原尺寸　·　A / B / C 切换';
  $('try').textContent=manual?'退出试打':'自己出手';
  $('seek').max=Math.ceil(rec.t*100)/100;
  layout()
}
function redraw(){
  Voyage.view=frameFor(peek?100:percent);
  controls();game.version(true)
}
function show(p){
  if(p===0&&manual)return;
  peek=false;four=p===0;
  if(!four)percent=p;
  redraw()
}
function select(){
  rec=Duels[+$('record').value];
  $('marks').replaceChildren();
  for(const [name,t] of rec.marks){
    const b=document.createElement('button');
    b.textContent=name;b.dataset.t=t;b.onclick=()=>game.seek(t);
    $('marks').append(b)
  }
  controls();
  game.select(rec)
}
function update(f,running,isManual){
  frame=f;playing=running;
  if(isManual!==manual){manual=isManual;controls()}
  $('seek').value=f.done?$('seek').max:f.t;
  $('time').textContent=f.t.toFixed(2)+' s';
  $('play').textContent=f.done?'重播':running?'暂停':'播放';
  if(manual&&f.done)$('guide').textContent=(f.win?'胜利':f.tie?'平局':'落败')+'　·　'+f.reason;
  for(const b of $('marks').children)mark(b,Math.abs(+b.dataset.t-f.t)<.011)
}
function exhibit(scene,ink,paint){
  if(!four){paint();return}
  const current=Voyage.view;
  try{
    for(const panel of panels){
      Voyage.view=panel.view;
      paint();
      panel.ctx.drawImage(scene,0,0);
      if(panel.last!==ink.innerHTML){
        panel.last=ink.innerHTML;panel.overlay.innerHTML=panel.last
      }
      panel.overlay.style.setProperty('--strip',panel.view.strip+'px');
    }
  }finally{Voyage.view=current}
}
function tile(view,index){
  const b=document.createElement('button'),v=view.percent;
  const label=index?('ABC'[index-1]+'　+'+(v-100)+'%'):'原尺寸';
  b.setAttribute('aria-label','看整桌　'+label);
  b.innerHTML='<div class="title">'+(index?'<span>'+'ABC'[index-1]+'</span>放大 <em>'+(v-100)+'%</em>':'原尺寸')+'</div>'+
    '<div class="inside"><canvas width="1024" height="576"></canvas><div class="ink"></div></div>';
  b.onclick=()=>show(v);
  $('plate').append(b);
  const inner=b.querySelector('.inside'),overlay=inner.querySelector('.ink');
  panels.push({view,inner,ctx:inner.querySelector('canvas').getContext('2d'),overlay})
}
function fullscreen(){
  if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()
}
function keydown(e){
  if(!game||e.ctrlKey||e.metaKey||e.altKey||e.repeat||['SELECT','INPUT'].includes(e.target.tagName))return;
  if(e.code==='KeyF')fullscreen();
  if(e.code==='Space'&&!four&&!manual){e.preventDefault();peek=true;redraw()}
  if(e.code==='Digit0')show(100);
  if(/^Key[A-C]$/.test(e.code))show(120+20*('ABC'.indexOf(e.code[3])));
  if(e.code==='KeyQ'&&!manual)show(four?percent:0)
}
function release(e){if(peek&&(!e||e.code==='Space')){peek=false;redraw()}}
function connect(api){
  game=api;
  // Same standard loadout as the heart proof. A wide jar and the glass
  // variation exercise the edges of the second stream with the same rules.
  for(const [heart,bottle,glass,name] of [[1,0,false,'双瓣裂心'],[1,0,true,'玻璃裂心'],[2,1,false,'宽瓶慢心']]){
    const spec=BL.loadout(heart,bottle,bottle?[[1,4,3],[5,3,2],[2,5,2]]:[[1,3,3],[5,2,2],[2,4,2]]);
    const f=BL.fight(spec,BL.enemy('boss'));f.advance(60);
    Duels.push({name,glass,spec,inputs:[],node:'8A',t:f.t,at:4.35,marks:[['平时',2.5],['蓄力',4.35],['洪峰',4.7],['回落',6.1],['受击',9.75]]})
  }
  Duels[0].marks=[['平时',2.5],['蓄力',4.45],['重搏',4.7],['双满',11.1],['格挡',11.64],['刺入',11.85],['连击',13.48]];
  variants.forEach(tile);
  for(const [i,r] of Duels.entries())$('record').add(new Option(r.name,i));
  $('record').onchange=()=>{Voyage.glass=!!Duels[+$('record').value].glass;select()};
  for(const b of buttons)b.onclick=()=>show(+b.dataset.p);
  $('size').oninput=e=>show(+e.target.value);
  $('all').onclick=()=>show(four?percent:0);
  $('play').onclick=()=>game.toggle();
  $('seek').oninput=e=>game.seek(Math.min(rec.t,+e.target.value));
  $('gray').onclick=()=>mark($('gray'),$('room').classList.toggle('gray'));
  $('try').onclick=()=>{
    if(manual){game.select(rec);return}
    show(percent);game.select(rec,true);$('desk').focus()
  };
  $('full').onclick=fullscreen;
  select();new ResizeObserver(layout).observe($('room'));document.body.dataset.ready='ok'
}
document.addEventListener('keydown',keydown);
document.addEventListener('keyup',release);
window.addEventListener('blur',()=>release());
window.Voyage={BL,forms:{has:Forms.has,render:(...args)=>Forms.render(...args,1)},finish:1,
  equipment:true,cast:(id,yaw,pitch)=>Cabinet.get(id,yaw,pitch),quiet:false,recut:true,glass:false,
  view:frameFor(percent),connect,update,exhibit,keydown,keyup:release,fullscreen};
$('desk').srcdoc=Sheet;
