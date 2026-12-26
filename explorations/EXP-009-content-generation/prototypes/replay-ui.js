'use strict';
(()=>{
const D=JSON.parse(document.getElementById('snapshots').textContent);
Object.assign(D,JSON.parse(document.getElementById('offers').textContent));
const deals=['第一局','第二局','第三局'],backs=['单锤，盾留底角','把初始盾杯接到锤边'];
const el=id=>document.getElementById(id), inputs=[2,1,3],history=[];
const {tap,result}=BL.practice;
const pictures={}, rects={1:[56,13,196,239],2:[330,10,189,240],4:[896,2,160,259],5:[8,36,351,215],8:[606,273,186,243]};
const firsts=['不拿，换 5 凝血','震响碎铃杯','凝血护盾杯','嗜血獠牙杯'];
const routes=['初始阵 · 听潮后走巨坝','双瓣 · 养血亭后走工坊','常搏 · 先过右盾再去工坊','常搏 · 先过巨坝再去工坊'];
const layouts=['原阵 · 12 L 大炉','试排 · 22 L 大炉','试排 · 原阵多 6 L 心血'];
const actions=['初始三件，满即点','加一只盾杯','加獠牙杯','加碎铃杯','初始三件，等敌盾消退','初始三件，锤先精修一次'];
let tab='boss',pair=[0,0],snap,game,playing=false,mode='auto',started=0,frameId,recorded=0,next=1;
let hinted=false,observedDam=false;
const small=()=>matchMedia('(max-width:790px)').matches;
const jump=id=>{if(small())el(id).scrollIntoView({block:'start'})};
const fix=x=>String(Number(x.toFixed(2)));
const boss=()=>tab!=='dam',offer=()=>tab==='offer';
const key=()=>offer()?'o'+pair.join(''):boss()?'b'+pair[0]+[0,4,2,8][pair[1]]:'d'+['now','641','+6'][pair[0]]+pair[1];
const names=()=>offer()?[deals[pair[0]],backs[pair[1]]]:boss()?[routes[pair[0]],firsts[pair[1]]]:[layouts[pair[0]],actions[pair[1]]];
function makeBallot(){
  el('choices').replaceChildren();
  const fields=offer()?[['双瓣的同一条路',deals],['过渡摆法',backs]]:boss()?[['首战奖励',[...firsts]],['之后的路线',routes]]:[['巨坝布阵',layouts],['我方准备',actions]];
  fields.forEach(([label,list],a)=>{
    const i=tab==='boss'?1-a:a;
    const l=document.createElement('label'),select=document.createElement('select');
    l.textContent=label;select.id='pick'+i;list.forEach((t,j)=>select.add(new Option(t,j)));
    select.selectedIndex=pair[i];select.onchange=()=>{pair[i]=select.selectedIndex;prepare()};
    l.append(select);el('choices').append(l);
  });
}
function switchTab(name){
  if(playing)return;
  tab=name;pair=[0,0];if(!boss())observedDam=true;if(offer())hinted=true;
  for(const id of ['boss','dam','offer'])el(id).setAttribute('aria-pressed',String(id===tab));
  el('title').textContent=offer()?'首战没有碎铃':boss()?'从熟悉的路线开始':'同一场巨坝，换个布置';
  el('description').textContent=offer()?'想让巨炮来不及开火。还没拿到碎铃时，先怎么打过狂血客？':boss()?'挑选一件奖励和一条路线。前面的战斗已按计划推演，最后一场由你决定怎么打。':
    '这是 6B 的独立对照，入场心血固定为 37.3 L。对比改变敌方布置和增加敌方心血的影响。';
  makeBallot();prepare();
}
function explain(){
  const [i,j]=pair,advance=snap.hero.items.find(p=>p.uid===2).hit||0;
  const previous=snap.previous.map(([id,left])=>id+' 余 '+fix(left)+' L').join('　');
  const prep=offer()?({next:'狂血客掉落碎铃，换上它。',shop:'战后没掉碎铃。花 8 凝血在工坊买到它。',miss:'两处都没有碎铃，沿用你原来的办法。'})[snap.source]:boss()?
    (i===0?'拒绝两次血契，不去工坊。':i===1?'拒绝试刃，换双瓣，狂血客后强化骨锤。':'保留常搏，两间工坊尽量强化骨锤。')+
    (j===0?'没有额外接杯。':i===1?'从狂血客开始接上首件。':'首件只在关底接锤。'):
    (i===1?'回心血泵从左下移到主炉下方，连入血刃。':i===2?'原有站位不动，敌心从 72 L 增至 78 L。':'血泵位于左下。壁垒缸和琥珀相连。')+
    (j===4?'自动时，有敌盾就暂留创击。':'');
  el('trail').innerHTML='<p>'+prep+'</p><p>'+previous+'</p><p><b>骨锤创击 +'+advance+'</b>　剩 '+snap.cash+' 凝血</p>';
  el('route').textContent=snap.route.join(' › ');
}
function icon(canvas,parts){
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  parts.forEach((p,i)=>{
    const img=pictures[p.n===5?'relics':'vessels'],r=rects[p.n];
    if(!img?.naturalWidth||!r)return;
    const width=parts.length===1?w:i===0?w*.62:w*.38;
    const scale=Math.min((width-5)/r[2],h/r[3]);
    ctx.drawImage(img,...r,(i===0?0:w*.62)+(width-r[2]*scale)/2,(h-r[3]*scale)/2,r[2]*scale,r[3]*scale);
  });
}
function drawIcons(){
  for(const id of inputs){
    const c=el('art'+id);if(c&&game)icon(c,game.me.byId[id].parts);
  }
}
function makeActions(){
  el('vessels').replaceChildren();
  for(const [i,id] of inputs.entries()){
    if(game.me.byId[id].id!==id)continue;
    const b=document.createElement('button'),g=game.me.byId[id];b.id='cup'+id;b.className='action';
    const kind=id===2?'骨锤':id===1?'血刃':'护盾';
    const name=g.parts.length===2?({2:'锤 + 盾',4:'锤 + 铃',8:'锤 + 牙'})[g.parts[1].n]:kind;
    b.innerHTML='<i>'+(i+1)+'</i><canvas id="art'+id+'" width="230" height="144"></canvas><b>'+name+'</b>'+
      '<small>'+(g.hit?'创击 '+g.hit:'护盾 '+g.shield)+'</small>'+
      '<div class="gauge"><span id="g'+id+'"></span></div><small id="vol'+id+'"></small>';
    b.onclick=()=>clickCup(id);el('vessels').append(b);
  }
  drawIcons();
}
function setDisabled(v){
  for(const e of document.querySelectorAll('nav button,select,#clear'))e.disabled=v;
  el('buttons').hidden=v;el('cancel').hidden=!v;
  el('hints').hidden=v||tab!=='boss'||!history.some(x=>x.boss&&x.win);
}
function prepare(show=false){
  cancelAnimationFrame(frameId);playing=false;
  const sealed=offer()&&!show;
  el('arena').hidden=el('trail').hidden=sealed;
  el('seal').hidden=el('reveal').hidden=!sealed;
  snap=D[key()];game=BL.fight(snap.hero,snap.q);recorded=0;next=1;setDisabled(false);el('buttons').hidden=sealed;
  el('summary').hidden=true;el('endActions').hidden=false;
  el('log').replaceChildren();el('log').textContent='开闸后，这里会记录每一次关键出手。';
  el('mode').textContent='等待开闸';
  el('message').textContent='手动时，器物蓄满后按数字键 1、2、3 或点击对应器物。也可以等一等。';
  el('playerName').textContent=BL.hearts[snap.hero.heart].name;
  el('foeName').textContent=snap.q.name;
  el('portrait').style.backgroundPosition=boss()?'100% 0':'50% 0';
  explain();makeActions();render();
}
function eventText(e){
  if(e.type==='warn')return boss()?'巨炮开始蓄势':'大炉开始蓄势';
  if(e.type==='resist')return '稳固生效，震荡没有打断';
  if(e.type==='quake')return e.cancel?'碎铃打断了本次蓄势':'碎铃震洒 '+fix(e.lost)+' L';
  if(e.type!=='fire')return '';
  const who=e.side?(boss()?(e.uid===2?'巨炮':e.uid===1?'追击':'骨爪'):(e.uid===4?'大炉':'敌方')):e.uid===2?'骨锤':e.uid===1?'血刃':'盾杯';
  return who+'　'+[e.hit?'创击 '+e.hit:'',e.shield?'护盾 +'+e.shield:'',e.healed?'回心 +'+fix(e.healed):'',e.blocked?'被挡 '+fix(e.blocked):'',e.flood?'强灌 '+e.flood:''].filter(Boolean).join('　');
}
function render(){
  const f=game,me=f.me,enemy=f.foe;
  for(const [s,n,b,d] of [[me,'mine','myBar','shield'],[enemy,'theirs','foeBar','guard']]){
    el(n).textContent=fix(s.hp)+' / '+s.max+' L';
    el(b).style.width=(s.hp*100/s.max)+'%';el(d).textContent='盾 '+fix(s.shield);
  }
  const alert=enemy.groups.find(g=>g.at);
  el('timer').textContent=f.t.toFixed(2)+' s';
  el('warning').classList.toggle('live',!!alert&&playing);
  el('signal').textContent=f.done?'战斗结束':!playing?'准备开闸':alert?
    (boss()?'巨炮':'大炉')+'将在 '+Math.max(0,alert.at-f.t).toFixed(2)+' 秒后出手':'底水 '+fix(me.pool)+' L';
  for(const id of inputs){
    if(!el('cup'+id))continue;
    const g=me.byId[id],ready=BL.full(g);
    el('cup'+id).classList.toggle('ready',ready);
    el('cup'+id).disabled=!(playing&&mode==='manual'&&ready);
    el('vol'+id).textContent=ready?'已满 · '+g.cap+' L':Math.floor(g.v*10)/10+' / '+g.cap+' L';
    el('g'+id).style.width=Math.min(g.v/g.cap*100,100)+'%';
  }
  const log=el('log');
  while(recorded<f.events.length){
    const e=f.events[recorded++],txt=eventText(e);
    if(!txt)continue;
    const line=document.createElement('div');line.className=e.type==='quake'?'event':e.side?'enemy':'';
    line.innerHTML='<time>'+e.t.toFixed(2)+' s</time>'+txt;log.append(line);log.scrollTop=log.scrollHeight;
  }
}
function fillHistory(){
  const list=document.createElement('ol');
  for(const x of history){
    const item=document.createElement('li');
    item.textContent=x.note;list.append(item);
  }
  el('last').replaceChildren(list);
  if(!history.length)el('last').textContent='完成一场后，可回看自己的选择。';
}
function finish(){
  playing=false;cancelAnimationFrame(frameId);
  const r=result(game),b=boss(),report=(r.win?'胜利':'落败')+' · '+fix(r.time)+' 秒 · 余 '+fix(r.left)+' L';
  const extra=b?'巨炮发射 '+r.shots+' 次，打断 '+r.breaks+' 次。':'敌方出手 '+r.attacks+' 次，我方护盾吸收 '+fix(r.blocked)+' 点创击。';
  history.push({boss:b,win:r.win,note:names().join('，')+' ｜ '+(mode==='auto'?'自动':'手动')+' · '+report+'　'+extra+
    (b&&hinted?' 已看选做题。':'')+(b&&observedDam?' 已看变阵。':'')});
  fillHistory();setDisabled(false);render();
  el('outcome').textContent=report;el('detail').textContent=extra;
  el('summary').hidden=false;el('message').textContent='可回看下方出手记录，或更改计划后重试。';
}
function advance(now){
  const target=Math.max(0,now-started)/1000*(mode==='auto'?3:1);
  if(mode==='auto')while(next/5<=target&&!game.done){
    game.advance(next++/5);if(!game.done)tap(game,snap.policy);
  }
  if(!game.done)game.advance(target);
}
function frame(now){
  if(!playing)return;
  advance(now);
  if(game.done){finish();return}
  render();frameId=requestAnimationFrame(frame);
}
function start(how){
  if(playing)return;
  prepare(true);mode=how;playing=true;setDisabled(true);
  el('log').replaceChildren();el('mode').textContent=mode==='auto'?'自动 · 三倍速':'手动 · 原速';
  el('message').textContent=mode==='auto'?'自动操作，每 0.2 秒检查一次。':
    '点击满器或按 1、2、3 释放。留满可让血液分流。';
  jump('arena');started=performance.now();frameId=requestAnimationFrame(frame);
}
function clickCup(id){
  if(!playing||mode!=='manual'||!el('cup'+id))return;
  advance(performance.now());
  if(!game.done&&BL.full(game.me.byId[id]))game.click(id);
  if(game.done)finish();else render();
}
for(const name of ['vessels','relics']){
  const img=pictures[name]=new Image();img.onload=drawIcons;
  img.src='../../../prototypes/first-playable/assets/'+name+'.png';
}
for(const name of ['boss','dam','offer'])el(name).onclick=()=>switchTab(name);
el('reveal').onclick=()=>prepare(true);
el('auto').onclick=()=>start('auto');el('manual').onclick=()=>start('manual');
el('cancel').onclick=()=>{prepare();jump('controls')};
el('again').onclick=()=>start(mode);el('change').onclick=()=>{prepare();jump('controls');el(boss()?'pick1':'pick0').focus()};
el('stop').onclick=()=>{
  el('endActions').hidden=true;el('hints').hidden=true;
  el('message').textContent='本次已结束。下方保留本页记录，关页后清除。';
  el('outcome').textContent='本次尝试已结束';el('detail').textContent='共 '+history.length+' 场。';
  jump('last');
};
el('clear').onclick=()=>{
  history.length=0;el('hints').open=false;fillHistory();switchTab('boss');
};
el('hints').ontoggle=()=>{if(el('hints').open)hinted=true};
document.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
  const id=inputs[Number(e.key)-1];if(id)clickCup(id);
});
switchTab('boss');
})();
