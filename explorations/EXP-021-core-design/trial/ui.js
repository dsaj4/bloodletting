const TrialUI=(()=>{
  'use strict';
  const by=id=>document.getElementById(id);
  const text=(id,s)=>{const n=by(id);if(n&&n.textContent!==String(s))n.textContent=s};
  const ids=LabData.hero.items.filter(p=>p.x).sort((a,b)=>b.y-a.y||a.x-b.x).map(p=>p.uid);
  const heroes=Object.fromEntries(LabData.hero.items.map(p=>[p.uid,p]));
  const index=id=>heroes[id].n;
  const title=id=>BL.cards[index(id)].name;
  const trim=n=>String(Math.round(n*100)/100);
  const sec=t=>t==null?'未发生':t.toFixed(2)+' 秒';
  const enemyTitle=k=>LabData.enemies[k].name;
  const about={
    rush:'频繁攻击，浊罐会强灌和割裂心脏。',
    elite:'能筑起重盾，血泵还能给心脏回血。'
  };
  const gear={
    77:['2 伤害 · 2 护盾','每次造成 2 点伤害，获得 2 点护盾。'],
    37:['3 伤害 · 2 钟','造成 3 点伤害，在敌瓶悬挂 2 口钟。敌瓶最多挂 5 口钟，每次发动器物时按现有钟数受到伤害，再摘去一口。'],
    49:['2 伤害 · 破壳','造成 2 点伤害。发动前已有至少 6 点护盾时，消耗 6 盾，额外造成 8 点伤害。本次获得的盾不能用于本次破壳。'],
    39:['12 护盾 · 4 钟','获得 12 点护盾，在敌瓶悬挂 4 口钟。敌瓶最多挂 5 口钟，每次发动器物时按现有钟数受到伤害，再摘去一口。']
  };
  const blank=()=>({version:LabData.tag,fights:[],layouts:[],notes:''});
  let log=blank(),phase='offer',foe='rush',fight,step=0,upper=2,stored=0;
  let frozen=false,reason='',auto=false,speed=1,pair=null,firstPause=false;
  let last=0,debt=0,latest=0,modalPause=false,toastTimer,shown=0,input=null;
  const other=k=>k==='rush'?'elite':'rush';
  const button=(act,label,cls='',key='',rest='')=>'<button class="'+cls+'" data-act="'+act+'" data-key="'+key+'" '+rest+'>'+label+'</button>';
  const heading=(line,head,p='')=>'<div class="heading"><div class="eyebrow">'+line+'</div><h1>'+head+'</h1>'+(p?'<p>'+p+'</p>':'')+'</div>';
  const rule=t=>'<div class="rule">'+t+'</div>';
  const row=(label,v)=>'<div class="row"><span>'+label+'</span><b>'+v+'</b></div>';
  const setPanel=body=>{by('panel').innerHTML=body;Art.icons()};
  const icon=(n,size=88)=>'<canvas width="'+size+'" height="'+size+'" data-art="'+n+'" aria-hidden="true"></canvas>';
  function toast(s){
    clearTimeout(toastTimer);text('toast',s);by('toast').hidden=false;
    toastTimer=setTimeout(()=>by('toast').hidden=true,2500);
  }
  function trail(){
    by('trail').innerHTML=['初战','换敌','重排'].map((s,i)=>
      '<span class="'+(i===step?'here':i<step?'done':'')+'"><b>0'+(i+1)+'</b>'+s+'</span>').join('<i></i>');
  }
  function selectFoe(k){
    foe=k;
    fight=round(BL,formation(BL,LabData.hero,upper,stored),LabData.enemies[k],!auto);
    Voyage.run={game:fight.game,node:{type:k}};
    text('foeName',enemyTitle(k));
    const order=ids.slice().sort((a,b)=>(a===upper?-3:a===stored?3:0)-(b===upper?-3:b===stored?3:0));
    by('inventory').innerHTML=order.map(id=>button('gear',icon(index(id))+
      '<span><small>'+(id===upper?'上炉':id===stored?'留仓':'底炉')+' · '+BL.cards[index(id)].cap+' L</small>'+
      '<strong>'+title(id)+'</strong><small>'+gear[index(id)][0]+'</small></span>','gear',id,'title="查看'+title(id)+'"')).join('');
    Art.icons();
    paint();
  }
  function readout(){
    const {game:g,lower}=fight;
    const readings=[
      ['己方护盾',trim(g.me.shield),'shield'],['己方底水',g.me.pool.toFixed(1)+' L',''],
      ['敌方护盾',trim(g.foe.shield),'shield'],['敌方悬钟',g.foe.bells+' / 5','']
    ];
    if (!by('live0')) by('readouts').innerHTML=readings.map(([k,,c],i)=>
      '<div class="reading '+c+'"><span>'+k+'</span><b id="live'+i+'"></b></div>').join('');
    readings.forEach(([,v],i)=>text('live'+i,v));
    text('hpMe',g.me.hp.toFixed(1)+' L');
    text('hpFoe',g.foe.hp.toFixed(1)+' L');
    text('clock',g.t?g.t.toFixed(2)+' s':'战前');
    const warning=g.foe.groups.some(h=>h.at>g.t);
    const float=by('floating');
    const banner=phase==='playing'?(frozen?reason:warning?'敌方预警':''):phase==='result'?(g.win?'胜利':'倒下'):'';
    float.hidden=!banner;
    float.className=frozen?'':warning?'red':g.win?'green':'';
    text('floating',banner);
    by('glass').classList.toggle('armed',phase==='playing'&&fight.available());
    if(phase!=='playing')return;
    shown=fight.tick;
    const ratio=lower.v/lower.cap;
    text('filled',lower.v.toFixed(1)+' / '+lower.cap+' L');
    by('fill').style.width=Math.min(100,ratio*100)+'%';
    by('meter').classList.toggle('live',fight.available());
    const e=BL.effects(g.me,lower,g.foe),timing=fight.releaseIn(lower);
    text('forecast','基础 '+trim(lower.hit)+' 伤害 · '+trim(lower.shield)+' 盾'+(e.bells?' · 至多 '+Math.min(e.bells,5)+' 钟':''));
    text('shell',lower.parts.some(p=>p.n===49)?(timing===0&&e.shell?'此刻可破壳 · 消耗 6 盾多打 8 点':'破壳 · 发动时消耗已有 6 盾多打 8 点'):'');
    if(auto)return;
    const trigger=by('trigger');
    trigger.disabled=!fight.available();
    text('trigger',fight.first?'首击已发动':fight.press?'已预约':fight.available()?
      (timing===0?'现在发动':'预约首击'):'等待蓄到 75%');
    text('status',fight.first?'已在 '+sec(fight.first.t)+' 发动。后续出手自动进行。':
      fight.press?'已收到预约，蓄满并准备完毕后自动发动。':
      fight.available()?(frozen?'时间已暂停。可以下指令，也可以先观察。':'可以出手，随时暂停判断。'):
      '第一次可以预约时会自动暂停。');
  }
  function paint(){
    if (!fight) return;
    const g=fight.game;
    Art.render(g.t);
    Art.duel([g.me,g.foe],false,{fx:[],hover:null,ended:g.done});
    readout();
  }
  function intro(){
    phase='offer';frozen=false;reason='';auto=false;
    trail();
    selectFoe(foe);
    text('keys','点器物查看效果');
    if(step===0) {
      const choice=k=>button('select',icon(k==='rush'?'p0':'p1',82)+
         '<span><strong>'+enemyTitle(k)+'</strong><small>'+about[k]+'</small></span>','choice',k,'aria-pressed="'+(foe===k)+'"');
      setPanel(heading('第一幕  /  第六站','先走哪条路？','用同一套器物分别迎战两个对手。你只管底炉的第一次出手，其余自动。')+
        rule('选择对手')+'<div class="choices">'+choice('rush')+choice('elite')+'</div>'+
        '<div class="note tip">底炉蓄到 <em>75%</em> 时会自动暂停。你可以预约出手，也可以继续观察。</div>'+
        '<div class="end">'+button('start','进入战斗','gold')+'<p class="note">约 3–5 分钟 · 两场战斗后可以重排器物</p></div>');
    } else {
      setPanel(heading('第二场  /  原样再战','换一个对手','回到分岔前。血量和摆法都与上一场相同。')+
        rule('另一条路')+'<div class="choice fixed">'+icon(foe==='rush'?'p0':'p1',82)+
        '<span><strong>'+enemyTitle(foe)+'</strong><small>'+about[foe]+'</small></span></div>'+
        '<p class="note tip">你仍然只管底炉第一击。按下后无需连点。</p>'+
        '<div class="end">'+button('start','进入战斗','gold')+'</div>');
    }
  }
  function controls(){
    text('pause',frozen?(fight.available()?'继续观察':'继续'):'暂停');
    document.querySelectorAll('[data-act="speed"]').forEach(btn=>btn.classList.toggle('here',Number(btn.dataset.key)===speed));
  }
  function play(){
    phase='ready';frozen=false;reason='';firstPause=false;input=null;
    selectFoe(foe);
    phase='playing';
    const speedBtn=v=>button('speed',v+'×','',v);
    const pauseBtn=button('pause','暂停',auto?'':'decision','','id="pause"');
    setPanel(heading(auto?'重排试战  /  '+(pair.matches.length+1)+' · 2':'手动首击  /  '+(step+1)+' · 2',
        enemyTitle(foe),auto?'按当前摆法自动出手，依次试两条路线。':about[foe])+
        rule('底炉')+'<div class="stats">'+row('蓄量','<span id="filled"></span>')+
        '<div class="bar" id="meter"><div id="fill"></div><i></i></div>'+
        '<p id="forecast"></p><div class="note" id="shell"></div></div>'+
        (auto?'<p class="note tip">两场的起始血量相同。跳过演出也会完整结算。</p>':
          '<div class="stack"><p id="status" role="status"></p><div class="pairBtns">'+
          button('commit','等待蓄到 75%','decision','','id="trigger"')+pauseBtn+'</div></div>')+
        '<div class="end">'+(auto?button('skip','跳至两场战果','gold'):'<p class="note">蓄满后准备 0.3 秒。按发动时的状态结算。</p>')+
        '<div class="ctrl">'+(auto?pauseBtn+speedBtn(1)+speedBtn(2):'<small>战斗速度</small>'+speedBtn(.5)+speedBtn(1))+'</div></div>');
    text('keys',auto?'空格键暂停':'F 发动 · 空格键暂停');
    if (!auto&&by('desk').getBoundingClientRect().top<0) by('desk').scrollIntoView({block:'start'});
    controls();readout();last=performance.now();latest=0;debt=0;
  }
  function pause(on,why='已暂停'){
    if (phase!=='playing')return;
    frozen=on;reason=on?why:'';
    controls();readout();last=performance.now();debt=0;
  }
  function commit(via='button'){
    if (phase!=='playing'||auto) return;
    if (!fight.available()) {toast(fight.press?'已经收到首击指令':'尚未蓄到 75%');return;}
    if (!fight.commit()) return;
    input={via,shown,speed,paused:frozen};
    pause(false);paint();
    if (fight.game.done) conclude();
  }
  function frame(t){
    requestAnimationFrame(frame);
    if (phase!=='playing'||frozen||by('modal').open) return;
    // Drop surplus time after a slow frame. Never skip an opportunity to commit.
    debt+=Math.max(0,Math.min(.08,(t-last)/1000))*BL.HZ*speed;last=t;
    while(debt>=1&&!fight.game.done) {
      fight.step();debt--;
      if (!auto&&!firstPause&&fight.offer) {
        firstPause=true;pause(true,'可预约');paint();return;
      }
    }
    if (fight.game.done) {paint();conclude();return;}
    if (t-latest>=1000/40) {paint();latest=t;}
  }
  function snapshot(){
    const g=fight.game;
    const dry=g.events.filter(e=>e.side===0&&e.type==='sub'&&!e.on&&e.uid===fight.lower.id).map(e=>e.t);
    return {foe,win:g.win,ending:trim(g.t),self:trim(g.me.hp),enemy:trim(g.foe.hp),
      press:fight.press,input,first:fight.first,dry,shots:fight.stamps.filter(s=>s.low),
      water:trim(g.me.ledger.heart),absorbed:trim(g.me.ledger.absorbed),expect:''};
  }
  function resultText(r){
    return r.win?'余 '+r.self+' L':r.enemy==='0'?'同时归零':'敌余 '+r.enemy+' L';
  }
  function conclude(){
    if (phase!=='playing') return;
    const report=snapshot();
    if (auto) {
      pair.matches.push(report);
      if (pair.matches.length===1) {foe=other(foe);play();}
      else {log.layouts.push(pair);paired();}
      return;
    }
    log.fights.push(report);
    result();
  }
  function result(){
    phase='result';frozen=false;readout();
    const r=log.fights.at(-1);
    const expect=['符合预期','出乎意料','没想好'].map(n=>
      button('expect',n,'toggle',n,'aria-pressed="'+(r.expect===n)+'"')).join('');
    const next=step===0?'去另一条路':'看看背包';
    setPanel(heading('本场战果  /  '+enemyTitle(foe),
        '<span class="'+(r.win?'win':'loss')+'">'+(r.win?'守住了':'心血耗尽')+'</span>',
        resultText(r)+'　·　历时 '+r.ending+' 秒')+
      '<div class="ledger">'+row('按下指令',sec(r.press?.t))+row('首击发动',sec(r.first?.t))+
        (r.first?row('己盾 · 按下到发动',trim(r.press.shield)+' → '+trim(r.first.shield))+
        row('首击直接伤害',trim(r.first.damage)+(r.first.shell?' · 已破壳':'')):'')+
        row('底炉共发动',r.shots.length+' 次')+'</div>'+
      '<div class="stack"><p class="note">这次和你预想的一样吗？　选填</p><div class="pairBtns expect">'+expect+'</div></div>'+
      '<div class="end">'+button('detail','查看这一场的过程','outline')+
      button('next',next,'gold')+button('retry','原局再试','plain')+'</div>');
    text('keys','可重试，不需要打赢才能继续');
  }
  function gearList(){
    return ids.map(id=>'<div class="swap"><strong>'+title(id)+'</strong>'+
      button('upper','上炉','toggle',id,'aria-pressed="'+(upper===id)+'"')+
      button('store',stored===id?'放回':'留仓','toggle',id,'aria-pressed="'+(stored===id)+'" '+(upper===id?'disabled':''))+'</div>').join('');
  }
  function pack(){
    phase='pack';auto=true;frozen=false;
    trail();selectFoe(foe);
    setPanel(heading('第三段  /  全自动','要换个摆法吗？','一件直供上炉，其余合成底炉。可留仓一件，也可以原样试战或直接结束。')+
      '<div id="swapList">'+gearList()+'</div>'+
      '<div class="note tip">上炉 '+title(upper)+'接水 · '+fight.upper.cap+' L<br>底炉 '+fight.lower.cap+' L · '+fight.lower.hit+' 伤害 · '+fight.lower.shield+' 护盾</div>'+
      '<div class="end">'+button('pair','自动挑战两敌','outline')+button('done','结束试航','outline')+
      (upper!==2||stored?button('resetPack','恢复原摆法','plain'):'')+'</div>');
    text('keys','每次重排都从同一份入场重来');
  }
  function paired(){
    phase='paired';frozen=false;readout();
    const current=log.layouts.at(-1);
    const count=current.matches.filter(v=>v.win).length;
    const details=current.matches.map((r,i)=>'<div class="score">'+
      '<div class="row"><strong>'+enemyTitle(r.foe)+'</strong><span class="'+(r.win?'win':'loss')+'">'+resultText(r)+'</span></div>'+
      '<div class="row"><small>'+r.ending+' 秒 · 底炉 '+r.shots.length+' 次</small>'+button('match','看过程','plain',i)+'</div></div>').join('');
    setPanel(heading('重排战果  /  第 '+log.layouts.length+' 次',count===2?'两路都通了':count?'通过一条路':'两战受阻',
      title(upper)+'在上炉，'+(stored?title(stored)+'留仓':'其余都在底炉')+'。')+
      '<div class="ledger">'+details+'</div>'+
      '<div class="end">'+button('repack','再摆一次',count===2?'outline':'gold')+button('done','结束试航',count===2?'gold':'outline')+'</div>');
    text('keys','想试几次都可以');
  }
  function reveal(body){
    if (by('modal').open) return;
    modalPause=phase==='playing'&&!frozen;
    if (modalPause) pause(true);
    by('dialogBody').innerHTML=body;
    by('modal').showModal();
  }
  function inspect(r) {
    const lines=[];
    if (r.press) lines.push(sec(r.press.t)+' 收到指令，已有 '+trim(r.press.shield)+' 盾。');
    for (const s of r.shots) {
      lines.push(sec(s.t)+' 发动时己方 '+trim(s.shield)+' 盾，敌方 '+trim(s.wall)+' 盾。'+
        (s.shell?'消耗 6 盾触发破壳。':'')+'实际直接伤害 '+trim(s.damage)+'，获得 '+trim(s.added)+' 盾。'+
        (s.blocked?'敌盾挡下 '+trim(s.blocked)+' 点。':'')+(s.bells?'挂上 '+s.bells+' 口钟，结算后剩 '+s.leftBells+' 口。':''));
    }
    for(const t of r.dry) lines.push(sec(t)+' 底水见底，底炉脱离浸没。水位要重新涨满一排才能继续从底部充能。');
    lines.sort((a,b)=>parseFloat(a)-parseFloat(b));
    if(!r.first) lines.push(r.press?'战斗在预约生效前结束。':'这次没有按下底炉首击。');
    reveal('<h2 id="modalTitle">'+enemyTitle(r.foe)+'</h2><p>'+resultText(r)+' · '+r.ending+' 秒</p>'+
      rule('底炉记录')+'<ul>'+lines.map(l=>'<li>'+l+'</li>').join('')+'</ul>'+
      '<p>整场心脏流出 '+r.water+' L，己方护盾共抵消 '+r.absorbed+' 点伤害。</p>');
  }
  function brief(){
    const rows=['血潮岔口 · '+log.version];
    for(const [i,r] of log.fights.entries()){
      rows.push((i+1)+' '+enemyTitle(r.foe)+'　'+(r.press?sec(r.press.t)+' 按下'+
        (r.input.paused?'（暂停中）':r.input.speed===.5?'（半速）':''):'未按')+
        '，'+(r.first?sec(r.first.t)+' 发动':'未发动')+'，'+resultText(r)+(r.expect?'，'+r.expect:''));
    }
    if (!log.layouts.length) rows.push('未自动试战');
    for (const [i,e] of log.layouts.entries()) rows.push('试战 '+(i+1)+'　'+title(e.upper)+'在上，'+
        (e.stored?title(e.stored)+'留仓':'全放')+'　'+e.matches.map(r=>enemyTitle(r.foe)+' '+resultText(r)).join(' / '));
    if (log.notes.trim()) rows.push('试玩感受　'+log.notes.trim());
    return rows.join('\n');
  }
  function finish(){
    phase='finish';step=3;trail();readout();
    setPanel(heading('本次试航结束','带回一条观察','记录了 '+log.fights.length+' 场手动战斗和 '+log.layouts.length+' 次自动试战。')+
        '<div class="stack"><label for="memo">哪一次你看懂了，哪一次靠猜？</label>'+
        '<textarea id="memo" maxlength="240" placeholder="选填，写一句就好"></textarea></div>'+
        '<p class="note">结果只在本页。可以直接说感受，或复制小结贴回对话。保存记录会包含出手方式和时刻。</p>'+
        '<div class="end">'+button('copy','复制小结','gold')+
        '<div class="pairBtns">'+button('brief','查看小结','outline')+button('save','保存记录','outline')+'</div>'+
        button('repack','回到背包','plain')+'</div>');
    by('memo').value=log.notes;
    by('memo').oninput=e=>{log.notes=e.target.value};
    text('keys','关闭页面后不再保留本次记录');
  }
  function showBrief(select=false) {
    reveal('<h2 id="modalTitle">试航小结</h2><textarea id="record" readonly rows="9" aria-label="可复制的小结"></textarea>'+
      (select?'<p>浏览器不允许自动复制，请手动复制上方文字。</p>':''));
    by('record').value=brief();
    if(select){by('record').focus();by('record').select();}
  }
  function save(){
    const url=URL.createObjectURL(new Blob([JSON.stringify(log,null,2)],{type:'application/json;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=log.version+'.json';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function start(){
    auto=false;speed=1;play();
  }
  function next(){
    if(step===0){foe=other(foe);step=1;intro();}
    else{step=2;pack();}
  }
  function launchPair(){
    pair={upper,stored,matches:[]};foe='rush';auto=true;speed=2;play();
  }
  function skip(){
    for(let i=0;i<2&&phase==='playing'&&auto;i++){
      while(!fight.game.done)fight.step();
      paint();conclude();
    }
  }
  const actions={
    select:k=>{foe=k;intro()},start,retry:start,next,commit:()=>commit(),
    pause:()=>pause(!frozen),speed:k=>{speed=Number(k);controls()},
    expect:k=>{log.fights.at(-1).expect=k;result()},
    detail:()=>inspect(log.fights.at(-1)),match:k=>inspect(log.layouts.at(-1).matches[Number(k)]),
    gear:k=>{const i=Number(k);reveal('<h2 id="modalTitle">'+title(i)+'</h2><p>'+gear[index(i)][1]+'</p>'+
      '<p>需水 '+BL.cards[index(i)].cap+' L。和其他器物共边时合炉，合计需水量，一起发动。</p>')},
    upper:k=>{upper=Number(k);if (stored===upper)stored=0;pack()},
    store:k=>{if(Number(k)!==upper)stored=stored===Number(k)?0:Number(k);pack()},
    resetPack:()=>{upper=2;stored=0;pack()},pair:launchPair,repack:()=>{step=2;pack()},skip,
    done:finish,save,brief:()=>showBrief(),
    copy:async()=>{try{await navigator.clipboard.writeText(brief());toast('已复制，可以贴回对话')}catch{showBrief(true)}},
    reset:()=>{
      modalPause=false;by('modal').close();
      log=blank();step=0;upper=2;stored=0;foe='rush';intro();
    }
  };
  by('modal').addEventListener('close',()=>{if(modalPause)pause(false);modalPause=false;});
  by('dismiss').onclick=()=>by('modal').close();
  by('help').onclick=()=>reveal('<h2 id="modalTitle">怎样试航</h2>'+
    '<ul><li>心脏持续放血，己方在左，敌方在右。先耗尽心血的一方落败。</li>'+
    '<li>上炉直接接水，发动后把水排到底部。底水浸没一排后，底炉会吸水。共边器物合成一炉。</li>'+
    '<li>你只管底炉第一击。蓄到四分之三可以预先按一次，满后准备 0.3 秒再发动。准备好了再按，立即出手。</li>'+
    '<li>点下方器物看效果。护盾抵挡伤害，3 秒后消退，获得新盾时刷新。心脏本身的流失无法抵挡。</li>'+
    '<li>F 下指令，空格暂停或继续。调整背包后两场全自动。你可以随时退出。</li></ul>'+
    '<p>这里是独立玩法样品。器物与敌人参数只用于本次试航，木盾暂用护盾杯外形。</p>');
  by('restart').onclick=()=>reveal('<h2 id="modalTitle">重新开始？</h2><p>这会清除本页刚才的试航记录。</p>'+button('reset','清除并重来','outline'));
  document.addEventListener('click',ev=>{
    const btn=ev.target.closest('button[data-act]');
    if (btn&&!btn.disabled)actions[btn.dataset.act]?.(btn.dataset.key);
  });
  by('scene').addEventListener('click',ev=>{
    if (phase!=='playing'||auto) return;
    const rect=ev.currentTarget.getBoundingClientRect();
    const x=(ev.clientX-rect.left)/rect.width*1600,y=(ev.clientY-rect.top)/rect.height*900;
    const grid=Art.layout(fight.game.me);
    if(fight.lower.grid.some(([a,b])=>Math.abs(grid.X(a)-x)<=grid.tile*.55&&Math.abs(grid.Y(b)-y)<=grid.tileY*.63))commit('scene');
  });
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.metaKey||e.ctrlKey||by('modal').open||phase!=='playing')return;
    if(e.code==='Space'){e.preventDefault();pause(!frozen);}
    if(e.code==='KeyF'&&!auto){e.preventDefault();commit('key');}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase==='playing'&&!frozen)pause(true);});
  window.addEventListener('blur',()=>{if(phase==='playing'&&!frozen&&!by('modal').open)pause(true);});
  const mark=by('mark').getContext('2d');mark.imageSmoothingEnabled=false;
  mark.drawImage(Marks.sigil,0,0,58,58);
  intro();
  requestAnimationFrame(frame);
  return {status:()=>({phase,step,foe,upper,stored,auto,frozen,frame:fight.tick,
    now:fight.game.t,ready:fight.available(),press:fight.press?.frame??null,first:fight.first?.frame??null})};
})();
