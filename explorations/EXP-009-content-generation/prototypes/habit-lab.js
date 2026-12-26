'use strict';
(()=>{
const $=id=>document.getElementById(id);
const walk=(q,f)=>document.querySelectorAll(q).forEach(f);
const press=(key,val)=>walk('[data-'+key+']',el=>el.setAttribute('aria-pressed',String(el.dataset[key]===String(val))));
const Hz=BL.HZ,assets='../../../prototypes/first-playable/assets/';
const narrow=new Image(),wide=new Image();
let kit='blade',cursor=900,section='lab',playing=0,frames=[];
let arm='blade',index=20,turn=0;
const log={study:'T-054',choices:[],checks:[]};
function goto(id){
  stop();
  section=id;
  walk('main>section',el=>el.hidden=el.id!==id);
  press('tab',id);
  if(id==='lab')draw(cursor);
  if(id==='routes')renderRoutes();
  window.scrollTo(0,0);
}
walk('[data-tab]',e=>e.onclick=()=>goto(e.dataset.tab));
walk('[data-go]',e=>e.onclick=()=>goto(e.dataset.go));
function scene(source){
  const f=BL.fight(structuredClone(source.spec),BL.enemy('left'));
  let step=0;
  return {f,to(t){
    while(step<source.steps.length&&source.steps[step][0]<=t){
      const [at,uid]=source.steps[step++];
      f.advance(at/Hz);f.click(uid);
    }
    f.advance(t/Hz);
    return f;
  }};
}
function paint(i,f){
  const c=$('glass'+i).getContext('2d');
  const r=f.me,g=r.groups[0],row=i+1;
  const width=360,h=228,left=78,cell=40,floor=211,top=floor-row*cell;
  const small=innerWidth<=480;
  if(c.canvas.width!==(small?470:720))c.canvas.width=small?470:720;
  c.setTransform(2,0,0,2,small?-121:0,0);c.clearRect(0,0,width,h);
  c.fillStyle='#100e12';c.fillRect(left,11,200,200);
  c.lineWidth=1;
  for(let k=0;k<=5;k++){
    c.strokeStyle='#393035';c.beginPath();
    c.moveTo(left+k*cell,11);c.lineTo(left+k*cell,floor);
    c.moveTo(left,11+k*cell);c.lineTo(left+200,11+k*cell);c.stroke();
  }
  const pool=floor-4*r.pool;
  const wet=BL.wetCharge(g);
  const water=c.createLinearGradient(0,pool,0,floor);
  water.addColorStop(0,'#932b30d9');water.addColorStop(1,'#4a151ff0');
  c.fillStyle=water;c.fillRect(left,pool,200,floor-pool);
  if(r.pool>0){c.fillStyle='#fa8277';c.fillRect(left,pool,200,1.6)}
  c.strokeStyle='#ad8b65';c.lineWidth=2;
  c.beginPath();c.moveTo(left,11);c.lineTo(left,floor);c.lineTo(left+200,floor);c.lineTo(left+200,11);c.stroke();
  c.fillStyle='#f4c695';c.font='15px Microsoft YaHei';c.textAlign='right';
  if(!small){
    c.fillText('第 2 排',left-9,floor-55);c.fillText('瓶底',left-9,floor-14);
    c.textAlign='left';c.fillStyle='#c4b19c';c.fillText('20 L',288,floor-75);c.fillText('10 L',288,floor-35);
  }
  c.fillStyle='#f49478';c.fillRect(left+98,5,4,Math.max(0,(g.sub?pool:top)-5));
  c.fillStyle='#eac996';c.beginPath();c.arc(left+100,7,6,0,Math.PI*2);c.fill();
  const x=left+cell;
  c.fillStyle='#2e2223';c.fillRect(x+1,top+1,118,38);
  c.fillStyle=wet?'#265751':'#7e3231';c.fillRect(x+1,top+39-38*g.v/g.cap,118,38*g.v/g.cap);
  c.strokeStyle=wet?'#a0e5d6':'#f3c583';c.strokeRect(x+1,top+1,118,38);
  c.globalCompositeOperation='screen';
  if(wide.naturalWidth)c.drawImage(wide,8,36,351,215,x+10,top+2,60,36);
  if(narrow.naturalWidth)c.drawImage(narrow,...(kit==='blade'?[56,13,196,239]:[330,10,189,240]),x+85,top+2,29,36);
  c.globalCompositeOperation='source-over';
  if(f.done){
    c.fillStyle='#142a28';c.fillRect(left+17,35,166,44);
    c.fillStyle='#a2ecce';c.textAlign='center';c.font='18px Microsoft YaHei';c.fillText('取胜　'+f.t.toFixed(2)+' 秒',left+100,64);
  }
  $('mode'+i).textContent=f.done?'战斗结束':wet?'浸没快充':'心流直供';
  $('fill'+i).textContent='合炉 '+g.v.toFixed(1)+' / 12 L';
  $('bar'+i).style.width=(100*g.v/g.cap)+'%';
  $('flow'+i).textContent='底水 '+r.pool.toFixed(1)+' L';
  $('desc'+i).textContent='释放 '+f.inputs.length+' 次'+(small?' · ':'　余血 ')+r.hp.toFixed(1)+' L';
}
function draw(t){
  if(!frames.length||t<cursor)frames=H54.compare[kit].map(scene);
  cursor=t;$('scrub').value=t;$('clock').textContent=(t/Hz).toFixed(2)+' 秒';
  frames.forEach((s,i)=>paint(i,s.to(t)));
  $('explain').textContent=t<720?'两只合炉都接住每秒 2 L 的心流。容量相同，第一锤会同时蓄满。':
    t<1080?'第一锤放下 12 L 底水。第一排的顶沿在 10 L，已经浸没，可以抽底水快充。第二排的顶沿在 20 L，还要靠心流慢慢蓄。':
    t<1440?'瓶底那一炉第 9 秒就放出第二锤。上移以后，同一时刻刚好蓄了一半。':
    '相同的器物、心脏和操作节奏，第二锤分别在第 9 秒和第 12 秒出手。下一步可以试试连续走完一幕。';
}
function stop(){
  cancelAnimationFrame(playing);playing=0;$('play').textContent=cursor===1440?'从头重放':'播放战斗';
}
$('play').onclick=()=>{
  if(playing){stop();return}
  if(cursor>=1440)draw(0);
  const at=performance.now(),from=cursor;
  $('play').textContent='暂停';
  const step=()=>{
    draw(Math.min(1440,from+Math.floor((performance.now()-at)*Hz/1000)));
    if(cursor===1440)stop();else playing=requestAnimationFrame(step);
  };
  playing=requestAnimationFrame(step);
};
function jump(t){stop();draw(t);stop()}
$('scrub').oninput=e=>jump(+e.target.value);
walk('[data-jump]',e=>e.onclick=()=>jump(+e.dataset.jump*Hz));
walk('[data-kit]',e=>e.onclick=()=>{kit=e.dataset.kit;press('kit',kit);frames=[];jump(cursor)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('resize',()=>{if(section==='lab')draw(cursor)});
document.querySelector('[data-go="routes"]').onclick=()=>{arm=kit;goto('routes')};
narrow.onload=wide.onload=()=>draw(cursor);
narrow.src=assets+'vessels.png';wide.src=assets+'relics.png';
press('kit',kit);goto('lab');
const labels={blade:'始终带刃',shield:'始终带盾',once:'首战后换盾',right:'只对右盾带刃'};
const rule={
  blade:'骨锤和血刃合炉，全程不换。',
  shield:'骨锤和旧盾合炉，全程不换。',
  once:'第一战只用锤和刃。第二战起，把刃换成盾，此后不再看敌人换阵。',
  right:'遇右盾用锤和刃，其他敌人用锤和盾。只需要看眼前对手。'
};
const names={left:'左刃',right:'右盾',elite:'巨坝',boss:'关底',rush:'快攻'};
H54.paths.forEach((p,i)=>$('routePick').add(new Option((i+1)+'　'+p.join(' · '),i)));
for(const [key,label] of Object.entries(labels)){
  const e=document.createElement('button');e.dataset.arm=key;
  e.onclick=()=>{arm=key;renderRoutes()};$('arms').append(e);
}
function renderRoutes(){
  const wait=$('lag').value,rows=H54.plans[wait];
  const won=a=>a.at(-1)[2];
  walk('[data-arm]',el=>{
    const key=el.dataset.arm;
    el.innerHTML=labels[key]+'<span>'+rows[key].filter(won).length+' / 35 条通关</span>';
  });
  press('arm',arm);$('rule').textContent=rule[arm];
  $('routeList').replaceChildren();
  rows[arm].forEach((a,j)=>{
    const e=document.createElement('button');e.textContent=(j+1)+(won(a)?' ✓':' ×');
    e.className=won(a)?'good':'bad';
    e.title=H54.paths[j].join(' · ');
    e.setAttribute('aria-pressed',String(j===index));
    e.onclick=()=>{index=j;renderRoutes();$('routeList').children[j].focus({preventScroll:true})};
    $('routeList').append(e);
  });
  $('routePick').value=index;
  const bs=rows[arm][index];
  $('pathTitle').textContent='第 '+(index+1)+' 条　·　'+(won(bs)?'通关':'止于 '+bs.at(-1)[0]);
  $('battles').innerHTML=bs.map(([id,k,win,hp,left,time])=>'<tr><td>'+id+' '+names[BL.nodes[id].type]+'</td><td>'+(k==='blade'?'血刃':'旧盾')+'</td><td>'+hp.toFixed(1)+'</td><td class="'+(win?'good':'bad')+'">'+left.toFixed(1)+'</td><td>'+time+'</td></tr>').join('');
  $('routeSummary').textContent='实战共 '+bs.reduce((s,v)=>s+v[5],0).toFixed(2)+' 秒，释放 '+bs.reduce((s,v)=>s+v[6],0)+' 次。各战固定等同样帧数，不含读图和整备时间。';
  log.checks.push([index+1,arm,+wait]);
}
$('routePick').onchange=e=>{index=+e.target.value;renderRoutes()};
$('lag').onchange=renderRoutes;
$('easy').onclick=()=>{index=16;renderRoutes()};
const title=i=>i?'乙局':'甲局';
const actions={both:'留钱精修',once:'付钱静养',shield:'快攻带盾',fang:'保留獠牙',sell:'用完熔解',safe:'原先计划',stop:'两锤停手'};
function ask(i){
  turn=i;$('turn').textContent=title(i)+'　·　6C 工坊';
  $('hp').textContent=H54.price[i].a.both.hp.toFixed(1)+' / 66 L';
  $('question').hidden=false;$('reveal').hidden=true;$('why').value='';
}
walk('[data-order]',e=>e.onclick=()=>{
  log.choices.push({id:H54.price[turn].i,order:e.dataset.order,why:$('why').value});
  if(turn===0)ask(1);else show(0);
});
function show(i){
  $('question').hidden=true;$('reveal').hidden=false;
  press('case',i);
  const data=H54.price[i],entry=log.choices[i],a=data.a,r=a[entry.order];
  $('recap').textContent=title(i)+'　'+r.hp.toFixed(1)+' L　·　'+(r.win?'通关':'败在关底');
  $('reason').textContent='你选了'+actions[entry.order]+'。'+entry.why;
  $('cashTable').innerHTML=Object.keys(actions).map(k=>{
    const v=a[k];
    return '<tr class="'+(k===entry.order?'chosen':'')+'"><td>'+actions[k]+'</td><td>'+v.start.toFixed(1)+'</td><td class="'+(v.win?'good':'bad')+'">'+v.left.toFixed(1)+'</td><td>'+v.gold+'</td><td>'+v.taps+'</td></tr>';
  }).join('');
  $('shopNote').textContent=(i?'乙局两次都免费精修，双爪后上杯在 '+a.both.stop+' 秒追击。改在工坊付钱，留出最后一次静养，能撑到第 12 秒。':'甲局两次都免费精修也能过关，带走 34 凝血。现在付钱能多留一点心血。')+
     '若提前在快攻时带盾，不花钱也能过。该局带盾用时 '+a.shield.time+' 秒，带獠牙用时 '+a.fang.time+' 秒。';
}
walk('[data-case]',e=>e.onclick=()=>show(+e.dataset.case));
$('reset').onclick=()=>{log.choices.length=0;ask(0)};
$('save').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(log,null,2)],{type:'application/json'}));
  a.download='bloodletting-054.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
};
ask(0);
})();
