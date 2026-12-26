'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const each=(q,fn)=>document.querySelectorAll(q).forEach(fn);
  const {live,cards,early}=study52,H=BL.HZ;
  const s=t=>t===undefined?'—':(t/H).toFixed(3);
  const arms=Object.keys(live.arms),given=new URLSearchParams(location.search).get('arm');
  const arm=arms.includes(given)?given:arms[crypto.getRandomValues(new Uint8Array(1))[0]%arms.length];
  const record={study:'T-052',arm,assigned:arms.includes(given)?'link':'random',prior:'unknown',
    session:Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),intuition:'',intent:null,
    decisions:[],attempts:[],stops:[],reviewed:false,reflection:''};
  let page='start',resume='start',pos=0,choice='',practice=null,show=0;
  function go(id){
    page=id;each('main>section',el=>el.hidden=el.id!==id);window.scrollTo(0,0);
  }
  const images={};
  function art(c,key){
    const [file,x,y,w,h]=key==='hammer'?['relics',8,36,351,215]:['portraits',key==='boss'?1024:0,0,512,500];
    let im=images[file];
    if(!im){im=images[file]=new Image();im.src='../../../prototypes/first-playable/assets/'+file+'.png'}
    c.width=w;c.height=h;
    const draw=()=>c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);
    if(im.complete)draw();else im.addEventListener('load',draw,{once:true});
  }
  each('canvas',c=>art(c,c.dataset.art));
  $('duration').textContent=live.time;
  $('stats').innerHTML=['入场','自流','受击','漫顶','回心','余血'].map((v,i)=>'<div><b>'+live.stats[i]+'</b><small>'+v+'</small></div>').join('');
  $('statLine').textContent='实伤 '+live.summary.hit+'　回心 '+live.summary.heal+' L';
  $('fact').textContent=live.arms[arm];
  const top=live.spec.max,len=live.trace.at(-1)[0],x=t=>(4+480*t/len).toFixed(1);
  const trace=n=>live.trace.map(a=>x(a[0])+','+(65-a[n]*60/top).toFixed(1)).join(' ');
  $('trace').innerHTML='<path d="M4 5h480M4 35h480M4 65h480"/>'+
    '<line id="release" y1="3" y2="65" x1="'+x(live.fires[0]/H)+'" x2="'+x(live.fires[0]/H)+'" stroke="#ffe1ab" opacity=".38"/>'+
    '<polyline points="'+trace(2)+'" stroke="#ef705d"/><polyline points="'+trace(1)+'" stroke="#f6d194"/>'+
    '<g font-size="14" fill="#cebfb1"><text x="3" y="84">0</text><text x="483" y="84" text-anchor="end">'+live.time+' 秒</text></g>';
  for(const [event,value] of [['mouseenter',1],['focus',1],['mouseleave',.38],['blur',.38]]){
    $('contrib').addEventListener(event,()=>$('release').setAttribute('opacity',value));
  }
  const flavors={original:'原型建议',blank:'留空对照',ready:'蓄满时间',trigger:'追击起点'};
  $('variants').innerHTML=arms.map(k=>'<p><b>'+flavors[k]+(k===arm?'　·　首次所见':'')+'</b><br>'+(live.arms[k]||'无补充行')+'</p>').join('');
  const descriptions=[
    ['刚才这一局','给这局一次重试','双瓣裂心，27 L 入场，骨锤与獠牙合炉。'],
    ['边界读数','这一次，你怎么判断？','保留旧物，30 凝血全给骨锤。合炉仍是骨锤与獠牙。'],
    ['同一笔钱','这次该把注意力留在哪？','仍有 30 凝血。锤精修一次，另外四次给暂存的穿盾血刃，打算在关底换上。快攻仍用獠牙。'],
    ['多看了一次','已经多看过一次，还要保留吗？','回到六次精修的骨锤与獠牙。这次在第一锤蓄满后 0.25 秒额外查了一次，放了就继续原来的节奏。'],
    ['关底','已经打出两锤，还能改什么？','30 凝血买了四次锤、一次刃。打完快攻，又免费给锤加了一次。关底仍然用獠牙，穿盾血刃在仓里。']
  ];
  const choices={
    same:['照平常节奏','不额外查看'],first:['多看第一锤','第一锤满后 0.25 秒查一次'],second:['多看第二锤','第二锤满后 0.25 秒查一次'],
    fast:['提前两锤','沿用獠牙，两次都满了就放'],change:['关底换搭档','穿盾血刃替下獠牙，保留原节奏'],
    invest:['改变精修分配','回到上一家工坊，五次给锤，保留獠牙'],unsure:['还没把握','保留判断']
  };
  function label(i,key){return i===4&&key==='same'?'保留原打法':choices[key][0]}
  const explanation=[
    '第一锤在 5.100 秒已经打出，额外多看第一锤时它已空了。第二锤 8.100 秒满，8.433 秒败。把额外的一次留给第二锤，8.350 秒就能结束战斗。',
    '两种改法都能过。第 650 刻敌心恰好 20 L，右刃还在等。第 651 刻流到 19.98 L，它已经出手。这两个读数都显示 20.0 L，单凭显示值不能断言它没动。',
    '第一锤只回了 8 L。沿用原节奏，要到 8.417 秒才会再次蓄满，我方 8.333 秒就流干了。多看第一锤，改在 5.250 秒释放，8.258 秒的常规查看就能赶上第二锤。',
    '撤去额外查看，第一锤从 5.250 秒改到 5.550 秒，敌人也晚动了 0.300 秒。原本赶不上的 8.850 秒就够了。把额外查看改到第二锤也能过。',
    '两锤提前的 '+early.tried+' 种合规时刻都输了。换刃能赶在主炮之前结束。若想继续用獠牙，把同样的 30 凝血全投给锤，也能顶过主炮。'
  ];
  function status(b){return b.win?'胜':'败'}
  function answer(key){
    choice=key;each('#answers button',btn=>btn.setAttribute('aria-pressed',String(btn.dataset.key===key)));
    $('next').disabled=false;
  }
  function present(){
    const c=cards[pos],b=c.choices[c.from],boss=pos===4;
    choice='';$('why').value='';$('next').disabled=true;$('equipment').open=false;
    $('hud').value='';$('threshold').hidden=pos!==1;
    $('steps').innerHTML=cards.map((_,i)=>'<i class="'+(i<=pos?'on':'')+'"></i>').join('');
    $('caseId').textContent='判断　'+(pos+1)+' / 5　·　'+descriptions[pos][0];
    $('question').textContent=descriptions[pos][1];
    $('sceneTitle').textContent=(boss?'深渊巨潮兽':'割喉狂血客')+'　·　'+(boss?'8A':'6A');
    art($('scene'),boss?'boss':'foe');$('facts').textContent=descriptions[pos][2];
    $('history').textContent='上次战败　'+b.seconds+' 秒，'+b.reason+'。'+
      '我方在 '+b.timeline.filter(v=>v[1]==='self').map(v=>(v[0]/H).toFixed(2)).join('、')+' 秒出手，每锤创击 '+b.timeline.find(v=>v[1]==='self')[2]+'，共回心 '+b.stats[4]+' L。';
    $('rules').textContent=boss?'目标是打过关底。下面每次只改一项，可能有多种办法。':
      '目标是打过快攻。原有查看节奏固定，每次见满就放。你最多额外看一次。若那一锤已放或来不及蓄满，这次查看就不起作用。';
    $('answers').replaceChildren();
    for(const key of [...Object.keys(c.choices),'unsure']){
      const btn=document.createElement('button');btn.dataset.key=key;
      btn.innerHTML='<b>'+label(pos,key)+'</b><small>'+(key===c.from?'上次做法　·　':'')+choices[key][1]+'</small>';
      btn.onclick=()=>answer(key);$('answers').append(btn);
    }
    $('next').textContent=pos===4?'完成判断　›':'记下判断　›';go('guess');
  }
  function decide(v){
    record.intuition=$('intuition').value;record.intent=v;
    pos=0;if(v==='retry')enterPlay();else present();
  }
  $('equipment').ontoggle=()=>{if($('equipment').open)(record.lookups??=[]).push(pos)};
  $('willing').onclick=()=>decide('retry');
  $('skip').onclick=()=>decide('other');
  $('next').onclick=()=>{
    if(!choice)return;
    record.decisions.push({case:pos,choice,why:$('why').value,readout:pos===1?$('hud').value:null});
    if(++pos<cards.length)present();
    else review(0);
  };
  function stop(){
    if(page==='start')record.intuition=$('intuition').value;
    const here={page,answered:record.decisions.length};
    if(page==='guess')here.pending={case:pos,choice,why:$('why').value,readout:$('hud').value};
    if(practice?.running)abort('stop');
    record.stops.push(here);resume=page;go('stop');
  }
  $('quit').onclick=stop;each('[data-stop]',el=>el.onclick=stop);
  $('resume').onclick=()=>go(resume);
  each('[data-prior]',el=>el.onchange=()=>{
    record.prior=el.value;each('[data-prior]',other=>other.value=el.value);
  });
  function save(){
    record.reflection=$('reflect').value;
    const file=new Blob([JSON.stringify(record,null,2)],{type:'application/json'});
    const link=document.createElement('a');link.download='bloodletting-052.json';link.href=URL.createObjectURL(file);link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),5000);
    $('saveState').textContent='已请求下载，内容只保存在本机。';
  }
  each('[data-save]',el=>el.onclick=save);
  function render(f){
    const g=f.me.byId[2],full=BL.full(g)&&!f.done;
    $('liveTime').textContent=f.t.toFixed(1)+' 秒';
    $('foeHp').textContent=f.foe.hp.toFixed(1)+' / 54 L';
    $('heroHp').textContent=f.me.hp.toFixed(1)+' / 54 L';
    $('enemyBar').style.width=f.foe.hp/54*100+'%';
    $('rightState').textContent=BL.full(f.foe.byId[2])?'右刃已满':'右刃蓄血中';
    $('bar').style.width=Math.min(100,g.v/12*100)+'%';
    $('bar').classList.toggle('ready',full);
    $('charge').textContent=g.v.toFixed(1)+' / 12 L';
    $('fire').classList.toggle('ready',full);
    $('fire').textContent=f.done?'本次结束':full?'已满　·　释放合炉':'蓄血中';
  }
  function newFight(){
    const f=BL.fight(structuredClone(live.spec),BL.enemy('rush'));
    f.advance(400/H);return f;
  }
  function enterPlay(){
    practice={running:false};
    render(newFight());$('liveText').textContent='准备好再开始。';
    $('fire').disabled=true;$('begin').disabled=false;$('begin').textContent='开始重试';$('look').disabled=false;
    $('look').textContent=record.reviewed?'返回对照':'去判断其他局面';go('play');
  }
  $('practice').onclick=enterPlay;
  function finish(text){
    cancelAnimationFrame(practice.frame);practice.running=false;
    $('liveText').textContent=text;
    $('begin').disabled=false;$('begin').textContent='再试一次';$('look').disabled=false;$('fire').disabled=true;
  }
  function abort(reason){
    if(!practice?.running)return;
    practice.trial.interrupted=reason;
    finish('练习中断，本次不计胜负。');
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)abort('hidden')});
  function update(press=false){
    if(!practice?.running)return;
    const {f,start,trial}=practice;
    f.advance(400/H+(performance.now()-start)/1000);
    if(press&&!f.done){
      const accepted=f.click(2);
      trial.presses.push([Math.round(f.t*H),accepted]);
    }
    render(f);
    if(!f.done)return;
    trial.win=f.win;trial.stop=Math.round(f.t*H);
    trial.ready=f.events.filter(e=>!e.side&&e.type==='ready').map(e=>Math.round(e.t*H));
    finish((f.win?'击败了狂血客。':'我方倒下了。')+f.t.toFixed(3)+' 秒结束，合炉释放了 '+f.me.byId[2].stat.used+' 次。');
  }
  function draw(){
    update();if(practice.running)practice.frame=requestAnimationFrame(draw);
  }
  $('begin').onclick=()=>{
    const trial={afterReview:record.reviewed,presses:[]};record.attempts.push(trial);
    $('liveText').textContent='战斗中';$('look').disabled=$('begin').disabled=true;$('fire').disabled=false;
    $('liveBox').scrollIntoView({block:'center'});$('fire').focus({preventScroll:true});
    practice={trial,f:newFight(),running:true,start:performance.now()};draw();
  };
  $('fire').onpointerdown=e=>{if(e.button===0)update(true)};
  $('fire').onclick=e=>{if(e.detail===0)update(true)};
  document.addEventListener('keydown',e=>{
    if(practice?.running&&e.code==='Space'){
      e.preventDefault();if(!e.repeat)update(true);
    }
  });
  $('look').onclick=()=>record.reviewed?review(show):present();
  cards.forEach((c,i)=>{
    const btn=document.createElement('button');btn.textContent=descriptions[i][0];btn.onclick=()=>review(i);
    $('cardsNav').append(btn);
  });
  function detail(key){
    const b=cards[show].choices[key];
    $('detail').value=key;
    const what={full:'我方合炉蓄满',self:'我方出手',warning:'主炮预警',cannon:'主炮开火',follow:'敌方追击',left:'左刃出手',right:'右刃出手'};
    $('log').innerHTML=b.timeline.map(([t,k,hit,hp])=>'<li><time>'+s(t)+'</time>'+what[k]+(k==='self'?'，敌心 '+hp+' L':hit?'，创击 '+hit:'')+'</li>').join('');
    $('finish').textContent=s(b.stop)+' 秒　'+(b.win?'此战获胜':'此战败北')+'，我方 '+b.left+' L，敌方 '+b.foe+' L。'+
      ({zero:'这条路线在主炮前通关。',win:'这条路线顶过主炮后通关。','6A':'止步快攻战。','8A':'止步关底。'})[b.finish];
  }
  $('detail').onchange=()=>detail($('detail').value);
  function review(i){
    record.reviewed=true;show=i;
    const c=cards[i],selection=record.decisions[i],key=selection.choice;
    $('caseTitle').textContent=descriptions[i][0]+'　·　第 '+c.i+' 组';
    each('#cardsNav button',(el,n)=>el.setAttribute('aria-pressed',String(n===i)));
    $('mine').textContent='你的判断　'+label(i,key)+'。'+(key==='unsure'?'':c.choices[key].win?'这个改法能过。':'这一局仍然会输。')+
      ' 上次采用“'+label(i,c.from)+'”。';
    $('compare').innerHTML=Object.entries(c.choices).map(([k,b])=>'<tr'+(key===k?' class="selected"':'')+'><td>'+label(i,k)+'</td><td>'+s(b.ready)+'</td><td>'+s(b.second)+'</td><td class="'+(b.win?'good':'bad')+'">'+status(b)+'</td></tr>').join('');
    $('answer').textContent=explanation[i];
    $('detail').replaceChildren();
    for(const k of Object.keys(c.choices))$('detail').add(new Option(label(i,k),k));
    detail(key==='unsure'?c.from:key);
    if(page!=='review')go('review');
  }
})();
