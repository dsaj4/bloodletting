'use strict';
(()=>{
  const $=id=>document.getElementById(id),fmt=x=>x.toFixed(3),levels=[3,4,5,6,7,8];
  let level=5,frame=0,live=false,began=0;
  const time=()=>+$('when').value,pressed=(el,v)=>el.setAttribute('aria-pressed',String(v));
  const caption='拖动刻度直接复算。点击按钮后从第 8 秒计时，再点出手，超时按第 10 秒结算。';
  const button=(k,label)=>'<button class="minor" data-k="'+k+'">'+label+'</button>';
  $('levels').innerHTML=levels.map(k=>button(k,k+' 次')).join('');
  $('bars').innerHTML=levels.map(k=>{
    const {lo,hi}=EARLY.rooms[k],n=lo===null?0:hi-lo+1;
    return button(k,'<span>锤 ＋'+k+'</span><span class="rail"><i style="width:'+n/2.4+'%"></i><span></span></span><span>'+fmt(n/120)+' 秒</span>');
  }).join('');
  const table=events=>'<table><thead><tr><th>时刻</th><th>出手</th><th>实伤</th><th>被挡</th><th>开盾</th></tr></thead><tbody>'+
    events.map(([t,side,d,b,s])=>'<tr><td>'+fmt(t)+'</td><td class="'+(side?'bad':'good')+'">'+(side?'敌方':'我方')+'</td><td>'+d+'</td><td>'+b+'</td><td>'+s+'</td></tr>').join('')+'</tbody></table>';
  function clock(){
    $('time').textContent=fmt(time()/120);
    $('foe').textContent='敌心 '+(54-2.4*time()/120).toFixed(1)+' / 54';
    for(const el of document.querySelectorAll('.rail>span'))el.style.left=(time()-960)/2.4+'%';
  }
  function cover(v){$('answer').hidden=$('story').hidden=v;$('covered').hidden=!v}
  function show(){
    cover($('blind').checked);
    clock();
    const guard=$('split').checked,tick=time(),forge=$('forge').checked,room=EARLY.rooms[level];
    const z=EarlyPlay.play(EARLY,level,guard,tick,forge),b=z.battle;
    const good=room.lo!==null&&tick>=room.lo&&tick<=room.hi;
    for(const e of document.querySelectorAll('[data-k]'))pressed(e,+e.dataset.k===level);
    $('equipmentInfo').innerHTML='<b>骨锤 ＋'+level+'　原盾 ＋'+z.shield+'</b><small>与刃同炉 · 创击 '+(19+level)+' · 护盾 '+(7+z.shield)+'</small>';
    $('bill').textContent=level===8?'共花 48 凝血。2A 用 7 心血换来额外 6 凝血。':'两站合计 42 凝血，花掉 '+(42-z.purse)+'，余 '+z.purse+'。';
    $('split').disabled=live||level>=7;
    const reason=good?'赶上了。对方在下一次追击前流尽心血。':tick===1200?'晚了一步。第 10 秒的攻击先于你的盾结算。':
      room.lo===null?'这一档在第 10 秒前出手，仍会再挨一下。':'出手太早。敌人来得及再追击一次。';
    $('event').innerHTML='<strong class="'+(good?'good':'bad')+'">'+reason+'</strong><small>'+
      (room.lo===null?'目标时段为空':'本档可在 '+fmt(room.lo/120)+' 至 '+fmt(room.hi/120)+' 秒出手')+'　／　结束于 '+fmt(b.t)+' 秒</small>';
    $('outcome').innerHTML=[['所受实伤',b.injury],['挡住',b.blocked],['回充后',fmt(b.end)]].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('');
    $('boss').textContent=z.boss?(forge?'淬炼':'静养')+'后以 '+fmt(z.start)+' 点心血迎战。'+(z.boss.pass?'通关余血 '+fmt(z.boss.hp)+'，回充至 '+fmt(z.boss.end)+'。':'首领战落败。'):'未能通过 6A。';
    $('trace').innerHTML=table(b.events);
  }
  function busy(active){
    live=active;
    for(const el of document.querySelectorAll('#trial input,[data-k]'))el.disabled=active;
    $('point').classList.toggle('live',active);
    $('point').textContent=active?'现在出手':'试试实时出手';
  }
  function stop(){
    cancelAnimationFrame(frame);busy(false);
    $('feedback').textContent=caption;
  }
  function release(t){
    stop();$('when').value=Math.min(1200,t);
    $('feedback').textContent=t>=1200?'已到第 10 秒，按最晚时刻结算。':'已在 '+fmt(t/120)+' 秒出手。拖动可以改选。';
    show();cover(false);
  }
  function now(){return 960+Math.floor((performance.now()-began)*.12)}
  function update(){
    if(!live)return;
    const t=now();if(t>=1200)return release(t);
    $('when').value=t;clock();frame=requestAnimationFrame(update);
  }
  $('point').onclick=()=>{
    if(live)return release(now());
    began=performance.now();busy(true);cover($('blind').checked);
    $('feedback').textContent='再点一次出手。';
    $('event').textContent='计时中…';$('outcome').innerHTML=$('boss').textContent=$('trace').innerHTML='';
    update();
  };
  for(const e of document.querySelectorAll('[data-k]'))e.onclick=()=>{level=+e.dataset.k;show()};
  $('blind').onchange=show;
  $('when').oninput=$('forge').onchange=$('split').onchange=()=>{$('feedback').textContent=caption;show()};
  const modes={early:'先熔先修',late:'先熔晚修',plain:'不交易先修',hold:'先修后熔',blade:'改带刃锤',full:'不交易，修满七次'};
  const tips={early:'2A 买入后立即熔解，直接精修。',late:'2A 熔解后带着钱走，5A 才给锤加 1。',plain:'用现有凝血精修一次，不交易第五格。',hold:'2A 买下第五格存入仓中，精修先自付。到 5A 才熔掉它。',blade:'与先熔先修付同样的钱。3A 用血刃替下原盾。',full:'2A 不花心血，花 6 凝血精修一次。到 5A 再精修六次。'};
  $('branch').innerHTML=EARLY.cases.map((v,j)=>'<option value="'+j+'">局面 '+v.early.id+'</option>').join('');
  const money=n=>n===null?'—':n;
  const ending=x=>!x?'—':x.pass?fmt(x.hp):x.node+' 败';
  function ledger(k='early'){
    const cases=EARLY.cases[+$('branch').value],v=cases[k];
    $('preface').textContent='带着 '+fmt(v.start)+' / 60 心血和 17 凝血进店。今天的放血位是'+BL.cards[v.offer[4]].name+'。';
    const body=Object.entries(cases).map(([id,x])=>'<tr class="'+(k===id?'chosen':'')+'"><td><button data-id="'+id+'" class="minor" aria-pressed="'+(id===k)+'">'+modes[id]+'</button></td><td>'+x.paid+'</td><td>'+(x.b.w?fmt(x.b.end):'3A 败')+'</td><td>'+money(x.cash)+'</td><td>'+(x.f?.camp?fmt(x.f.camp):'—')+'</td><td>'+ending(x.f)+'</td><td>'+ending(x.h)+'</td></tr>').join('');
    $('accounts').innerHTML='<table><thead><tr><th>2A 做法</th><th>离店凝血</th><th>3A 心血</th><th>5A 余钱</th><th>7A 心血</th><th>淬炼</th><th>静养</th></tr></thead><tbody>'+body+'</tbody></table>';
    for(const btn of document.querySelectorAll('[data-id]'))btn.onclick=()=>{
      const pos=$('accounts').scrollLeft;ledger(btn.dataset.id);$('accounts').scrollLeft=pos;
    };
    $('receipt').innerHTML='<h2>3A　'+modes[k]+'</h2><p>'+tips[k]+'</p><p class="note"><span>入场 '+fmt(v.b.start)+'</span><span>余血 '+fmt(v.b.hp)+'</span><span>回充后 '+fmt(v.b.end)+'</span></p>'+table(v.events);
  }
  $('branch').onchange=()=>ledger();
  function tab(money){
    stop();$('trial').hidden=money;$('origins').hidden=!money;
    pressed($('timing'),!money);pressed($('source'),money);
    if(money)ledger();else show();window.scrollTo(0,0);
  }
  $('source').onclick=()=>tab(true);$('timing').onclick=$('back').onclick=()=>tab(false);
  $('reset').onclick=()=>{level=5;$('blind').checked=false;$('when').value=982;$('split').checked=true;$('forge').checked=false;$('branch').value=0;tab(false)};
  if(location.hash==='#blind')$('blind').checked=true;
  Art.ready.then(()=>Art.icons());show();
})();
