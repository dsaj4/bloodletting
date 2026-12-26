'use strict';
(()=>{
  const $=s=>document.getElementById(s),S=HitStudy,B=BL;
  const query=new URLSearchParams(location.search);
  const bit=()=>crypto.getRandomValues(new Uint8Array(1))[0]%2;
  const random=(a,b)=>bit()?a:b;
  const arm=['A','B'].includes(query.get('arm'))?query.get('arm'):random('A','B');
  const startRow=[14,15].includes(+query.get('first'))?+query.get('first'):random(14,15);
  const stampKey='bloodletting.hits.v1.entered';
  let seen=null;
  try{seen=localStorage.getItem(stampKey)==='yes'}catch{}
  const session={
    format:'T058.1',id:crypto.randomUUID(),arm,order:[startRow,29-startRow],
    origin:query.get('qa')==='1'||navigator.webdriver?'automation':'participant',seen,
    exposure:'',phase:'intro',rounds:[],choice:null,diagnosis:[],done:false
  };
  const labels={split:'分炉',join:'合炉',unsure:'还没决定'};
  const words={yes:'会',no:'不会',unsure:'不确定'};
  const sec=t=>t==null?'—':(t/S.H).toFixed(3)+' 秒';
  const key=(id,fn)=>$(id).onclick=fn;
  const option=(name,d)=>Object.entries(d).map(([k,v])=>
    `<label><input required type="radio" name="${name}" value="${k}">${v}</label>`).join('');
  const choice=(name,title,d)=>`<fieldset><legend>${title}</legend><div class="choices">${option(name,d)}</div></fieldset>`;
  const memo=(id,title)=>`<label for="${id}">${title}</label><textarea id="${id}" rows="2" maxlength="420" placeholder="可以留空。请勿填写姓名等个人信息。"></textarea>`;
  const button=text=>`<button class="primary" type="submit">${text}　→</button>`;
  const val=id=>$(id).value.trim();
  function form(fn){
    $('form').onsubmit=e=>{e.preventDefault();fn(Object.fromEntries(new FormData(e.currentTarget)))};
  }
  let mode='intro',round=null,f=null,t0=0,fx=[],cursor=0,lastDraw=0,point=null,holding=false;
  let mute=false,currentProbe=null,prepared=false;
  function save(){
    const a=document.createElement('a');
    const data=session.done?session:{...session,rounds:session.rounds.map(({result,...raw})=>raw)};
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    a.href=url;a.download='first-hit-'+session.id+(session.done?'':'-partial')+'.json';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  function page(state,progress,pre,post,board=false){
    mode=state;session.phase=state;holding=false;point=null;fx=[];lastDraw=0;
    document.body.classList.toggle('live',mode==='live');
    $('progress').textContent=progress;
    $('pre').innerHTML=pre;$('post').innerHTML=post;
    $('board').hidden=!board;$('look').hidden=true;$('scene').style.cursor='';
    $('actions').innerHTML=['intro','review'].includes(state)?'':'<button id="export" class="minor">下载未完成记录</button>';
    if($('export'))key('export',save);
    window.scrollTo(0,0);
  }
  function welcome(){
    page('intro','关底试炼',
      `<div class="intro"><div class="tag">第一幕　/　深渊巨潮兽</div>
      <h1>双爪落下之前</h1><p>两场实时战斗，一次选阵。击败巨潮兽，尽量让敌人瓶底的两只爪都来不及出手。</p></div>`,
      `<form id="form" class="pane stack">
        ${choice('experience','你以前接触过这场试炼吗？',{fresh:'第一次，没看过解法',known:'玩过或看过相关解法',unknown:'不确定'})}
        <p class="note">约 3 分钟，推荐电脑鼠标。手机请横屏。试炼会分配一种画面，整程保持相同。点击位置、操作时刻和回答只在本页记录。可自行下载，刷新会丢失本次记录。浏览器可用时只记一个来过的标记。</p>
        <div class="row"><small>不需要登录，记录不会上传。</small>${button('进入整备')}</div>
      </form>`);
    form(o=>{
      session.exposure=o.experience;
      try{localStorage.setItem(stampKey,'yes')}catch{}
      prep();
    });
  }
  function prep(){
    const i=session.rounds.length,row=session.order[i];
    round={row,forecast:'',manual:false,inspections:[],presses:[],interruptions:[],notes:'',maxFrameGap:0};
    f={me:B.preview(S.setup(row)),foe:B.preview(B.enemy('boss')),t:0};
    f.foe.side=1;prepared=true;
    page('prep',`第 ${i+1} / 2 战　·　整备`,
      `<div class="head"><div class="row"><h2>常搏凡心　·　宽腹圣坛瓶</h2>
       <span>每行 ${row} L　/　4 行　/　每秒 2 L</span></div>
       <p>左边是你的瓶。先看阵型，开战后点击亮起的金框释放。共边的器物一起行动。</p></div>`,
      `<form id="form" class="pane stack">
      <div><h3>击败巨潮兽，尽量避开双爪</h3>
        <p class="note">开战后时间不停。战前移到器物上查看，战中需按住右键。${arm==='B'?'首击前的浅蓝虚线表示现在释放后，瓶底的水面位置。':''}</p>
        <details id="guide"><summary>查看器物和战斗说明</summary>
        <p>骨锤 8 L，创击 14。血刃杯 4 L，创击 5。合炉的容量和创击相加。常搏持续消耗心血，满炉的来流从两侧分开。</p>
        <p>活水器触发会倾入瓶底。水没过整炉顶缘后，按 3 秒一满的速率抽取底水，直到跌破底缘或抽干。浸没触发消耗蓄血。</p>
        <p>敌方的巨炮会打击心脏，同时向你的瓶子灌水。敌方底部两只骨爪在浸没后获得额外效果。</p></details></div>
      <div>${memo('forecast','第一下你打算怎么做？预计接着会发生什么？')}</div>
      <div class="row"><button id="mute" type="button" class="minor">声音${mute?'已关':'已开'}</button>${button('开战')}</div></form>`,true);
    $('guide').ontoggle=e=>{if(e.target.open)round.manual=true};
    key('mute',()=>{mute=Sound.toggle();$('mute').textContent=mute?'声音已关':'声音已开'});
    form(()=>{
      round.forecast=val('forecast');round.manual=round.manual||$('guide').open;
      session.rounds.push(round);round.mute=mute;prepared=false;
      f=S.open(row);cursor=0;
      page('live','战斗中','','',true);
      Sound.start();Sound.play('open');
      round.view=[innerWidth,innerHeight,$('scene').clientWidth,devicePixelRatio];
      if(document.hidden)round.interruptions.push(['hidden',0]);
      t0=performance.now();paint(t0);
    });
    paint(performance.now());
  }
  function inspect(x,y){
    const hit=pointAt(x,y);
    if(!hit||(!prepared&&!holding)){$('look').hidden=true;return}
    const {p,g,s,side}=hit;
    if(!g.parts){
      $('look').textContent=B.cards[p.n].name+'　'+B.cards[p.n].desc;
    }else{
      const eff=B.effects(s,g),q=s.flow.incoming[g.id]||0;
      const info=prepared?(q?'上游留满时 '+q.toFixed(1)+' L/s':'无活水 · 没过顶缘后快充'):
        (B.full(g)?'已蓄满':B.wetCharge(g)?'浸没抽水':'活水蓄积')+' '+g.v.toFixed(1)+' / '+g.cap+' L';
      $('look').innerHTML=`<b>${B.cards[p.n].name}${g.parts.length>1?' · 合炉':''}</b><br>${g.cap} L　创击 ${eff.hit}${eff.flood?'　强灌 '+eff.flood+' L':''}<br>${info}`;
    }
    $('look').classList.toggle('far',side===1);$('look').hidden=false;
    if(mode==='prep'||mode==='live'){
      const a=round.inspections,prev=a.at(-1);
      if(!prev||prev[0]!==mode||prev[1]!==side||prev[2]!==p.uid)a.push([mode,side,p.uid,S.hz(f.t)]);
    }
  }
  function pointAt(x,y){
    for(const [side,s] of [f.me,f.foe].entries()){
      const l=Art.layout(s),cx=Math.floor((x-l.left)/l.tile)+1,cy=Math.floor((l.bottom-y)/l.tile)+1;
      const g=s.byCell[[cx,cy]];
      if(!g)continue;
      const p=g.p||g.parts.find(p=>B.cells(p).some(([a,b])=>a===cx&&b===cy));
      return {s,g,p,side};
    }
  }
  function coord(e){
    const r=$('scene').getBoundingClientRect();
    return [(e.clientX-r.left)*1600/r.width,(e.clientY-r.top)*900/r.height];
  }
  const canvas=$('scene');
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointermove=e=>{
    if(!['live','prep','probe'].includes(mode))return;
    point=coord(e);inspect(...point);
  };
  canvas.onpointerleave=()=>{point=null;$('look').hidden=true};
  document.addEventListener('pointerup',e=>{
    if(e.button===2||e.pointerType==='touch'){holding=false;$('look').hidden=true}
  });
  canvas.onpointerdown=e=>{
    if(!['live','prep','probe'].includes(mode))return;
    point=coord(e);
    if(e.button===2||mode==='prep'){
      holding=true;inspect(...point);return;
    }
    if(mode!=='live'||e.button!==0)return;
    e.preventDefault();
    const now=performance.now();step(now);if(mode!=='live')return;
    const h=pointAt(...point),uid=h?.side===0?h.p.uid:null;
    const tick=S.hz(f.t),ok=uid!=null&&f.click(uid);
    round.presses.push({tick,x:point[0],y:point[1],uid,ok,device:e.pointerType,
      shown:round.lastTick,ms:Math.round(now-t0)});
    effects(now);if(f.done)finish();else paint(now);
  };
  function flag(kind){
    if(mode==='live')round.interruptions.push([kind,Math.round(performance.now()-t0)]);
    holding=false;$('look').hidden=true;
  }
  document.addEventListener('visibilitychange',()=>flag(document.hidden?'hidden':'visible'));
  window.addEventListener('blur',()=>flag('blur'));
  window.addEventListener('resize',()=>flag('resize'));
  function effects(now){
    while(cursor<f.events.length){
      const e=f.events[cursor++];
      if(f.t-e.t>1.5)continue;
      const s=e.side?f.foe:f.me,l=Art.layout(s),g=s.byId[e.uid],p=g?.parts?.[0]||g?.p;
      if(['fire','ready','knock','quake','resist'].includes(e.type)){
        fx.push({...e,start:now/1000,maxV:s.maxV,x:p?l.X(p.x):l.x,y:p?l.Y(p.y):l.top});
      }
      if(e.type==='fire'){
        Sound.play('release');
        if(e.damage>=8||e.flood)Sound.play('impact');
      }else if(['warn','knock'].includes(e.type)||e.type==='ready'&&!e.side)Sound.play(e.type);
    }
  }
  function step(now){
    if(mode!=='live')return;
    f.advance(Math.max(0,now-t0)/1000);effects(now);
    if(f.done)finish();else Sound.pulse(now/1000,f.me.hp<f.me.max*.23);
  }
  function paint(now){
    if($('board').hidden)return;
    const prepMode=mode==='prep',time=now/1000;
    if(mode==='live'){
      if(lastDraw)round.maxFrameGap=Math.max(round.maxFrameGap,Math.round(now-lastDraw));
      round.lastTick=S.hz(f.t);
      const g=f.me.byId[1];
      if(g.stat.used===0&&B.full(g)&&!B.wetCharge(g)){
        const v=f.me.pool+g.cap,h=v*Art.layout(f.me).tile/f.me.row;
        if(h>=64-1e-8&&round.frameAt==null)round.frameAt=round.lastTick;
        if(+f.me.pool.toFixed(1)+g.cap>=f.me.row&&round.numberAt==null)round.numberAt=round.lastTick;
        if(v>=f.me.row-1e-8&&round.rimAt==null)round.rimAt=round.lastTick;
      }
      if(f.me.groups.every(B.full)&&round.bothAt==null)round.bothAt=round.lastTick;
      if(B.full(f.me.byId[1])&&round.firstGold==null)round.firstGold=round.lastTick;
    }
    lastDraw=now;
    fx=fx.filter(e=>time-e.start<1.65);
    const h=point&&pointAt(...point);
    canvas.style.cursor=mode==='live'&&h?.side===0&&B.full(h.g)?'pointer':'';
    if(point&&(prepared||holding))inspect(...point);
    Art.render(time);
    Art.duel([f.me,f.foe],prepMode,{fx,enemyName:'深渊巨潮兽',hover:h?{side:h.side,uid:h.p.uid}:null});
    if(!prepMode&&arm==='B')S.drawLine(Art,f);
    const ready=f.me.groups.filter(B.full).length;
    const cue=f.foe.groups.some(g=>g.at)?'敌方蓄势 · 留意倒计时':ready?ready+' 座已满 · 随时可释放':'等待器物蓄满';
    const set=(id,v)=>{if($(id).innerHTML!==v)$(id).innerHTML=v};
    set('clock',prepMode?'整 备':f.t.toFixed(1)+' s');
    set('cue',prepMode?'查看器物与水路':mode==='probe'?'静态判断':cue+'<small>点击释放 · 按住右键查阅</small>');
    for(const [side,s] of [f.me,f.foe].entries()){
      const e=fx.findLast(o=>o.side===side&&o.type==='fire'&&time-o.start<1.6);
      const info=e?[e.damage?'创击 '+e.damage.toFixed(1):'',e.flood?'强灌 '+e.flood+' L':''].filter(Boolean).join(' · '):'';
      set(side?'away':'home',prepMode?(side?'深渊巨潮兽':'己方 · 常搏凡心'):
        `<b>${side?'敌方':'己方'}底水　${s.pool.toFixed(1)} / ${s.maxV} L</b><small>${info}</small>`);
    }
  }
  function tick(now){
    if(!$('board').hidden&&now-lastDraw>=(mode==='live'?8:38)){
      step(now);paint(now);
    }
    requestAnimationFrame(tick);
  }
  function finish(){
    const result=round.result=S.outcome(f);
    Sound.cancel();Sound.play(result.win?'win':'loss');
    const n=session.rounds.length;
    const title=result.win?(result.good?'胜利 · 双爪未出手':'胜利 · 双爪已出手'):'试炼失利';
    page('after',`第 ${n} / 2 战　·　战况`,
      `<div class="intro"><span class="tag">关底试炼　/　0${n}</span><h1>${title}</h1>
        <p>${result.end.toFixed(3)} 秒　·　余血 ${result.left.toFixed(2)}　·　有效出手 ${result.shots.length} 次</p></div>`,
      `<form class="pane stack" id="form"><div>${memo('notes','实际发生了什么？和你预想的一样吗？')}</div>
      <div class="row"><small>先记下自己的观察，最后再看逐次战报。</small>${button(n===1?'进入第二战':'进入选阵')}</div></form>`);
    form(()=>{round.notes=val('notes');if(n===1)prep();else choose(false)});
  }
  function trays(){
    return `<div class="grid"><div class="block"><h3>分炉　·　两把锤带刃杯</h3>
      <div class="tray"><span></span><span class="tool long">骨锤</span><span class="tool">刃</span><span></span><span class="tool long">骨锤</span></div>
      <p class="note">锤刃炉 12 L，创击 19。独立骨锤 8 L，创击 14。</p></div>
      <div class="block"><h3>合炉　·　收起刃杯</h3>
      <div class="tray"><span class="tool long">骨锤</span><span class="tool long">骨锤</span><span></span><span></span><span></span></div>
      <p class="note">双锤炉 16 L，创击 28。</p></div></div>`;
  }
  function choose(clock){
    page(clock?'clock':'preference','阵型取舍　·　'+(clock?'2 / 2':'1 / 2'),
      `<div class="head"><h1>${clock?'换一段操作节奏':'下一场你想怎样打？'}</h1><p>沿用每行 15 L 的宽瓶，位置固定，目标仍是击败巨潮兽并尽量避开双爪。</p></div>${trays()}`,
      `<form class="pane stack" id="form">
       ${clock?'<p>这次交给一段预设操作。第一次机会在 8.217 秒，以后依次为 8.875、9.592、10.250、10.917、11.342、11.817 秒等。每次最多释放一座满炉，优先创击更高的。</p>':''}
       ${choice('plan',clock?'这段操作你会选哪一种？':'由你亲自操作，你更愿意用哪一种？',labels)}
       <div>${memo('why',clock?'为什么保留或更改刚才的选择？':'说说你最看重的地方。')}</div>
       <div class="row"><small>${clock?'只做比较，不计作你的手动出手。':'两场实战的记录已保留。'}</small>${button(clock?'进入读图':'锁定选择')}</div></form>`);
    form(o=>{
      const item={plan:o.plan,why:val('why')};
      if(!clock){session.choice={self:item};choose(true);return}
      session.choice.fixed=item;
      session.probeOrder=[0,1,2,3];
      for(let i=3;i>=1;i--){
        const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1),a=session.probeOrder;
        [a[i],a[j]]=[a[j],a[i]];
      }
      probe();
    });
  }
  function probe(){
    const n=session.diagnosis.length;currentProbe=session.probeOrder[n];
    const [row,k]=S.probes[currentProbe];
    f=S.open(row);f.advance(k/S.H);
    page('probe',`读图　·　${n+1} / 4`,
      `<div class="head"><h2>如果此刻点下左边的金框</h2><p>这一击刚结束，最右边的独立骨锤会立即开始蓄血吗？画面是单独的战斗快照。</p></div>`,
      `<form class="pane" id="form">${choice('answer','你的判断',words)}<div class="row"><small>本轮不计时，最后统一揭晓。</small>${button(n===3?'结束读图':'下一张')}</div></form>`,true);
    paint(performance.now());
    form(o=>{
      session.diagnosis.push({id:currentProbe,answer:o.answer});
      if(n===3)reflect();else probe();
    });
  }
  function reflect(){
    page('reflect','最后一问','<div class="head"><h1>你在看哪里？</h1></div>',
      `<form id="form" class="pane stack">
        <div>${memo('rule','刚才是怎么判断的？还记得第一场最关注什么吗？')}</div>
        <div>${memo('cost','有没有想做却没做到，或明确不想做的操作？')}</div>
        <div class="row"><small>不确定也可以留空。</small>${button('查看完整对照')}</div></form>`);
    form(()=>{
      session.rule=val('rule');session.cost=val('cost');session.done=true;
      review();
    });
  }
  function readback(r,n){
    const a=r.result;
    const why={none:'没有成功出手，单凭结果无法判断原因。',other:'第一击已经处在另一种充能状态，不能套用干放时的加法。',
      short:'首击后水面低于第一行。主炉重新接血，副锤要等后面的灌水。',
      late:'两炉都启动了，但三秒充满时双爪已到。',follow:'两炉在双爪前已经蓄满，这次没有在剩下的时间里打完。',clear:'两炉同启，后续出手赶在双爪之前。'}[a.reason];
    return `<div class="block"><span class="tag">第 ${n+1} 战　/　每行 ${r.row} L</span>
      <h2 class="${a.good?'good':'bad'}">${a.win?a.good?'避开双爪':'双爪已出手':'未过关'}</h2>
      <p>首击 ${sec(a.first)}　·　底水 ${a.pool==null?'—':a.pool.toFixed(3)+' L'}</p>
      <p class="note">有效出手 ${a.shots.map(([k])=>(k/S.H).toFixed(3)).join(' / ')||'无'}　·　未释放的点击 ${r.presses.filter(p=>!p.ok).length} 次</p>
      <p>${why}</p><p class="note">你的预想　<span id="own${n}"></span></p>${r.interruptions.length?'<small>这场有窗口或尺寸变化，需单独复核。</small>':''}</div>`;
  }
  function review(){
    const split=S.pilot(S.open(15),HIT_CLOCK),join=S.pilot(S.open(15,true),HIT_CLOCK);
    const rows=session.diagnosis.map(item=>{
      const a=S.test(item.id);
      return `<tr><td>${a.row} L</td><td>${sec(a.k)}</td><td>${a.level.toFixed(1)} L</td><td class="${item.answer===a.answer?'good':'bad'}">${words[item.answer]}</td><td>${words[a.answer]}</td></tr>`;
    }).join('');
    const c=session.choice;
    page('review','战后复盘　·　完成',
      `<div class="head"><h1>同一锤，水面差在哪里？</h1>
      <p>你的画面${arm==='A'?'使用原有战斗信息。':'多了一条预测首击后水面的浅蓝虚线。'}战斗是你的实际操作，定时选阵是独立试算。</p></div>
      <div class="grid">${session.rounds.map(readback).join('')}</div>`,
      `<section class="pane"><h2>看瓶壁的刻度</h2>
       <p>主炉蓄满 12 L，常搏每秒再流入 2 L。若想让两炉同时抽水，首击后要够一行。每行 14 L 时池底至少要有 2 L，每行 15 L 时则要有 3 L。金框缩在格子里面，碰到金框时还可能差一点。</p>
       <p>两炉开始抽水后约三秒同时亮起。这里的双爪在第 11.375 秒行动，留给你按完两次的时间也很重要。</p>
       <table><thead><tr><th>一行</th><th>时刻</th><th>首击后</th><th>判断</th><th>实际</th></tr></thead><tbody>${rows}</tbody></table>
       <p class="note">第 7.25 秒释放时两张图都是 14.5 L。只有每行 14 L 的瓶子够到第一行。读图发生在战斗之后。</p></section>
       <section class="pane"><h2>有时少点一次更划算</h2><p>亲自操作选了「${labels[c.self.plan]}」，固定节奏选了「${labels[c.fixed.plan]}」。</p>
       <p>两种摆法都在 8.217 和 11.342 秒出手。合炉在 ${join.end.toFixed(3)} 秒击败对手，分炉还要等到 ${split.end.toFixed(3)} 秒才能补上第三锤。这个比较只适用于这段节奏。</p></section>
       <section class="pane"><div class="row"><div><h2>已完成本地记录</h2><small>包含两场点击和你的文字。重试会单列为复盘。</small></div>
       <div class="tools"><button id="save" class="primary">下载记录</button><button id="repeat">换画面复盘</button><a href="../../explorations/EXP-009-content-generation/prototypes/first-hit-review.html" target="_blank" rel="noopener">放大看刻度</a></div></div></section>`);
    session.rounds.forEach((r,i)=>$('own'+i).textContent=r.forecast||'未填写');
    key('save',save);
    key('repeat',()=>{
      const u=new URL(location.href);u.searchParams.set('arm',arm==='A'?'B':'A');
      u.searchParams.set('first',startRow);u.searchParams.set('repeat','1');location.href=u.href;
    });
  }
  if(query.get('repeat')==='1')session.seen=true;
  Art.ready.then(()=>{welcome();requestAnimationFrame(tick)}).catch(e=>{
    $('post').textContent='画面载入失败，请在原目录保留原型资源。'+e.message;
  });
})();
