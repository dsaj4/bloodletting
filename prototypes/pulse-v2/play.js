'use strict';
const $=id=>document.getElementById(id),canvas=$('art'),art=atelier(canvas);
let board=Flow.layout(),s=Flow.create(board),mode='prep',current=-1,drag=null,hold=-1,bursts=[],t=0,stamp=performance.now(),beat=-1;
const rows=Flow.items.map((item,id)=>{
 const el=document.createElement('button');
 el.className='item';el.setAttribute('aria-label',item.name);
 el.innerHTML='<canvas width="44" height="40"></canvas><div><div class="title">'+item.name+'<span></span></div><div class="meta">'+item.desc+'<span></span></div><div class="meter"><i></i></div></div>';
 $('list').append(el);
 el.onclick=()=>activate(id);
 el.oncontextmenu=e=>e.preventDefault();
 el.onpointerdown=e=>{if(e.button===2)inspect(id)};
 return el;
});
const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
let sound=true,audio;
function audioIcon(){
 $('sound').innerHTML=svg('M3 9H7L12 4V20L7 15H3Z '+(sound?'M15 8Q20 12 15 16 M18 4Q26 12 18 20':'M16 9L22 15M22 9L16 15'));
 $('sound').setAttribute('aria-pressed',sound)
}
audioIcon();$('expand').innerHTML=svg('M3 10V3H10M14 3H21V10M21 14V21H14M10 21H3V14');
$('expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('请按 F11 切换全屏')}};
function tone(freq,dur=.18,gain=.04,end=freq,delay=0,type='sine'){
 if(!sound||!window.AudioContext)return;
 audio??=new AudioContext();
 if(audio.state==='suspended')audio.resume().catch(()=>{});
 const osc=audio.createOscillator(),env=audio.createGain(),at=audio.currentTime+delay;
 osc.type=type;osc.frequency.setValueAtTime(freq,at);osc.frequency.exponentialRampToValueAtTime(end,at+dur);
 env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(gain,at+.008);env.gain.exponentialRampToValueAtTime(.0001,at+dur);
 osc.connect(env).connect(audio.destination);osc.start(at);osc.stop(at+dur+.02)
}
function bell(f){tone(f,.58,.07);tone(f*2.02,.39,.018);tone(f*3.01,.28,.011)}
$('sound').onclick=()=>{sound=!sound;audioIcon();bell(440)};
const set=(id,v)=>{const el=$(id);if(el.textContent!==String(v))el.textContent=v};
const value=x=>x.toFixed(1).replace(/\.0$/,'');
const desc=g=>g.cells.map(p=>Flow.items[p.id].desc).join(' + ');
let timer,last='',until=0;
function notify(msg,seconds=1.25){last=msg;until=t+seconds}
function reset(pre=true){
 mode=pre?'prep':'run';s=Flow.create(board);current=hold=-1;drag=null;bursts=[];until=0;stamp=performance.now();beat=-1;
 $('stage').classList.toggle('prep',pre);
 set('cta',pre?'开始放血':'重新整备');set('tips',pre?'拖动器物调整位置　·　右键或 R 翻转斜嘴':'点击发光器物触发　·　按住右键查看详情');
 rows.forEach((r,i)=>art.icon(r.firstChild,i,board[i].dir));ui()
}
function command(){
 if(mode==='prep'){reset(false);tone(330,.7,.07,83);bell(220)}
 else{reset();tone(220,.3,.05,440)}
}
$('main').onclick=command;
$('reset').onclick=()=>{board=Flow.layout();reset();tone(247);notify('已恢复初始布局')};
function flip(){
 if(mode!=='prep')return;
 board[2].dir*=-1;s=Flow.create(board);art.icon(rows[2].firstChild,2,board[2].dir);
 current=2;drag=null;bell(370);ui()
}
$('flip').onclick=flip;
function getGroup(i){return s.groups.find(g=>g.cells.some(c=>c.id===i))}
function activate(i){
 if(mode==='prep'){current=current===i?-1:i;hold=-1;tone(330+i*42);ui();return}
 if(mode!=='run')return;
 const res=Flow.fire(s,i);
 if(!res){tone(120,.1);notify('尚未蓄满',.7);return}
 const parts=[];
 if(res.d)parts.push('创击 +'+res.d);
 if(res.ids.includes(1))parts.push('护盾 +7');
 if(res.ids.includes(2))parts.push('凝血 4 秒');
 for(const id of res.ids){
  const p=board[id];bursts.push({x:art.X(p.x),y:art.Y(p.y),t,sub:res.sub,color:['#ff5453','#90ecff','#83eadf'][id]});
 }
 tone(160,.47,.1,42);bell([392,587,494][i]);
 notify(parts.join('　')+'\n'+(res.sub?'消耗 ':'入底 ')+res.amount+' L');ui()
}
function inspect(i){if(mode==='prep'){if(i===2)flip();return}if(mode==='run')hold=i}
function spot(e){
 const r=canvas.getBoundingClientRect(),x=Math.floor(((e.clientX-r.left)*640/r.width-art.gx)/art.cw),y=Math.floor(((e.clientY-r.top)*360/r.height-art.gy)/art.ch);
 if(x<0||x>4||y<0||y>4)return null;
 return {x,y,id:board.findIndex(p=>p.x===x&&p.y===y)}
}
function relocate(i,pos){
 const a=board.map(p=>({...p})),p=a[i];
 if(pos.id>=0)Object.assign(a[pos.id],{x:p.x,y:p.y});
 p.x=pos.x;p.y=pos.y;return a
}
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 const v=spot(e);
 if(!v){current=-1;return}
 if(e.button===2){inspect(v.id);return}
 if(e.button!==0)return;
 if(mode!=='prep'){if(v.id>=0)activate(v.id);return}
 if(v.id<0&&current>=0){board=relocate(current,v);reset();tone(390);return}
 if(v.id<0)return;
 drag={...v,prior:current,pid:e.pointerId};current=v.id;canvas.setPointerCapture(e.pointerId)
};
canvas.onpointermove=e=>{
 const v=spot(e);canvas.style.cursor=v&&v.id>=0?(mode==='prep'?'grab':'pointer'):current>=0?'crosshair':'default';
 if(!drag||e.pointerId!==drag.pid)return;
 drag.x=v?.x;drag.y=v?.y;
 s=Flow.create(v?relocate(current,v):board);ui()
};
function drop(e){
 if(hold>=0){hold=-1;ui()}
 if(!drag||e.pointerId!==drag.pid)return;
 const v=spot(e),i=drag.id;
 if(e.type==='pointerup'&&v){
  if(v.id===i){
   if(drag.prior>=0&&drag.prior!==i){board=relocate(drag.prior,v);current=-1}
   else current=drag.prior===i?-1:i
  }else{board=relocate(i,v);current=-1}
  tone(210,.25,.05,420)
 }else current=-1;
 s=Flow.create(board);drag=null;ui()
}
window.addEventListener('pointerup',drop);window.addEventListener('pointercancel',drop);
window.addEventListener('blur',()=>{hold=-1;if(drag)drop({pid:drag.pid,pointerId:drag.pid})});
window.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.code==='KeyR')flip();
 if(e.code==='Space'){e.preventDefault();command()}
 if(['1','2','3'].includes(e.key))activate(+e.key-1);
 if(e.code==='Escape'&&mode==='prep'){current=-1;drag=null;s=Flow.create(board)}
 if(mode==='prep'&&current>=0&&e.key.startsWith('Arrow')){
  e.preventDefault();const p=board[current],x=p.x+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),y=p.y+(e.key==='ArrowDown')-(e.key==='ArrowUp');
  if(x>=0&&x<5&&y>=0&&y<5){
   board=relocate(current,{x,y,id:board.findIndex(a=>a.x===x&&a.y===y)});s=Flow.create(board);ui()
  }
 }
});
function ui(){
 let pre=mode==='prep';
 set('phase',pre?'战前整备':s.ended?'心血耗尽':s.pool>=50?'漫顶过载':'放血中');
 set('timer','00:'+String(Math.floor(s.time+.00001)).padStart(2,'0'));
 set('hp',value(s.hp));set('pool',value(s.pool));set('rate',s.ended?'0.0':s.pool>=50?'4.0':'2.0');
 set('damage',s.damage);set('shield',s.shieldUntil>s.time?'7 · '+(s.shieldUntil-s.time).toFixed(1)+'s':'0');
 $('life').firstChild.style.width=s.hp/60*100+'%';$('water').firstChild.style.width=s.pool*2+'%';
 const path=Flow.route(s,pre);
 rows.forEach((r,i)=>{
  const g=getGroup(i),ready=Flow.full(g),shared=g.cells.length>1;
  r.classList.toggle('hot',ready||current===i);
  r.querySelector('.title span').textContent=value(g.vol)+' / '+g.cap+' L';
  r.querySelector('.meta span').textContent=(shared?'合炉 ':'')+(ready?(g.sub?'浸没':'可触发'):g.sub?'抽水':pre?(i===2?(board[i].dir>0?'右倾 →':'← 左倾'):'双劈'):path.input.has(g)?value(path.input.get(g))+' L/s':'待流');
  r.querySelector('i').style.width=(100*g.vol/g.cap)+'%'
 });
 const id=pre?current:hold;
 let msg='';
 if(s.ended)msg='本轮结束　·　创击 '+s.damage+'\n消耗底血 '+value(s.burned)+' L';
 else if(id>=0){
  const g=getGroup(id);
  msg=(g.cells.length>1?'合炉 '+g.cap+' L　':'')+(g.dir?(g.dir===1?'向右导流':'向左导流'):'左右等分')+'\n'+(pre?'预计入流 '+value(path.input.get(g)||0)+' L/s':desc(g))
 }else if(pre){
  const wet=s.groups.filter(g=>path.input.has(g)).length;
  msg=wet<s.groups.length?'有器物接不到活水\n水位淹过杯口后可抽水':'满溢时沿虚线分流\n相邻共边的器物自动合炉'
 }else msg=s.pool>=50?'漫顶 · 流速加倍':(s.clotUntil>s.time?'凝血输出　'+(s.clotUntil-s.time).toFixed(1)+' 秒':'流入瓶底　'+value(path.floor)+' L/s')+'\n'+(s.groups.some(g=>g.sub)?'浸没触发直接消耗蓄血':'留满分流，触发排入瓶底');
 if(until>t&&hold<0)msg=last;
 set('info',msg)
}
let prevDraw=-1,prevUI=-1;
function frame(now){
 let dt=Math.max(0,(now-stamp)/1000);stamp=now;t+=dt;
 if(mode==='run'){
  const before=s.groups.map(Flow.full);Flow.step(s,dt);
  if(s.groups.some((g,j)=>!before[j]&&Flow.full(g)))bell(523);
  if(beat!==Math.floor(s.time/1.2)){
   beat=Math.floor(s.time/1.2);tone(86,.22,.10,38);tone(72,.22,.075,42,.17)
  }
  if(s.ended){mode='end';hold=-1;until=0;tone(147,1.6,.12,33);set('tips','心血耗尽　·　重新整备后可再次放血');ui()}
 }
 if(now-prevDraw>30){bursts=bursts.filter(b=>t-b.t<=.7);art.render(s,t,mode==='prep',current,drag,bursts);prevDraw=now}
 if(now-prevUI>70){ui();prevUI=now}
 requestAnimationFrame(frame)
}
reset();canvas.dataset.renderer=art.webgl?'webgl2':'cpu';requestAnimationFrame(frame);
