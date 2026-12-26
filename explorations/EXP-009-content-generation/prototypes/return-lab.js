'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const each=(q,f)=>document.querySelectorAll(q).forEach(f);
  const {a,b,cards,routes,drill}=history53,H=BL.HZ;
  const seen={study:'T-053',plans:[],shop:[],practice:[],mapOpens:[]};
  let section='decision',back=section,turn='a',rest,gear,practice=null,version=0,index=32;
  const name={left:'左刃',right:'右盾',shop:'工坊',rush:'快攻',rest:'休整',temple:'圣所',blade:'血契',tide:'潮契',elite:'巨坝',boss:'关底'};
  const sec=t=>(t/H).toFixed(3);
  const state=k=>({zero:'炮前通关',win:'通关', '5B':'败在快攻','6A':'败在快攻','8A':'败在关底'})[k]||'败在 '+k;
  function go(to){
    if(to!=='answers')pause();
    section=to;each('main>section',e=>e.hidden=e.id!==to);
    $('toMap').hidden=to==='map';
    window.scrollTo(0,0);
  }
  const imgs=new Image();
  imgs.onload=()=>each('[data-img]',c=>{
    c.width=512;c.height=500;
    c.getContext('2d').drawImage(imgs,c.dataset.img==='boss'?1024:0,0,512,500,0,0,512,500);
  });
  imgs.src='../../../prototypes/first-playable/assets/portraits.png';
  function pick(id,options,callback){
    const wrap=$(id);wrap.replaceChildren();
    for(const [key,title,note] of options){
      const btn=document.createElement('button');
      btn.dataset.id=key;
      btn.innerHTML='<b>'+title+'</b><small>'+note+'</small>';
      btn.onclick=()=>{
        for(const el of wrap.children)el.setAttribute('aria-pressed',String(btn===el));
        callback(key);forecast();
      };
      wrap.append(btn);
    }
  }
  function forecast(){
    $('lock').disabled=!rest||!gear;
    const v=history53[turn].variants[rest+'-'+gear]?.boss;
    $('prediction').textContent=v?'预计入场 '+v.start+' L，合炉创击 '+v.hit+'，护盾 '+(gear==='three'?7:0)+'。':'各选一项后可看入场状态。';
  }
  function ask(k){
    turn=k;rest=gear=null;
    const data=history53[k],first=k==='a';
    $('act').textContent=first?'甲　/　第一条路　·　1 / 2':'乙　/　换一个开局　·　2 / 2';
    $('hp').textContent=data.hp+' / '+data.max+' L';
    $('past').textContent=first?'一路没有进过工坊。你在第三层精修过一次锤，刚靠骨锤和血刃打过巨坝。':
      '这局先过巨坝，再进工坊。把能买的精修都给了骨锤，刚靠锤和盾打过快攻。';
    const types=routes.find(r=>r.p.join()===data.path.join()).versions[0].types;
    $('walk').innerHTML=data.path.map((id,i)=>'<span class="'+(i===6?'on':'')+'">'+id+' '+name[types[i]]+'</span>').join('');
    $('memo').textContent=first?'快攻战里，右刃在 3.333 秒就满了。你在 5.142 秒打出 15，敌心还剩 26.66 L。其间你没有再打，右刃却在 7.925 秒动了。':
      '这回第一锤打了 25，敌心跌到 16.66 L。原本已满的右刃当即出手。你在第二锤时结束了战斗。';
    $('hint').open=false;
    pick('rests',[['heal','静养','回到 '+data.variants['heal-blade'].boss.start+' L。保留原有创击。'],
      ['forge','精修骨锤','保持 '+data.hp+' L。每击创击再加 1。']],v=>rest=v);
    pick('gears',[['blade','骨锤接血刃','共 12 L，约 5 秒蓄满。旧盾留仓。'],
      ['three','旧盾、骨锤、血刃','共 16 L，约 6.67 秒蓄满。每次释放得 7 盾，持续 3 秒。']],v=>gear=v);
    $('why').value='';$('lock').textContent=first?'记下选择，换一局　›':'揭晓两局　›';
    forecast();go('decision');
  }
  $('hint').ontoggle=()=>{if($('hint').open)(seen.lookups??=[]).push(turn)};
  $('lock').onclick=()=>{
    if(!rest||!gear)return;
    seen.plans.push({turn,rest,gear,why:$('why').value});
    if(turn==='a')ask('b');else{show('a');go('answers')}
  };
  const labels={'heal-blade':'静养 · 双件','heal-three':'静养 · 带盾','forge-blade':'精修 · 双件','forge-three':'精修 · 带盾'};
  function show(k){
    pause();turn=k;
    each('[data-case]',btn=>btn.setAttribute('aria-pressed',String(btn.dataset.case===k)));
    const data=history53[k],rec=seen.plans.find(q=>q.turn===k),key=rec.rest+'-'+rec.gear;
    $('title').textContent=(k==='a'?'甲　':'乙　')+data.hp+' L　·　种子 '+data.seed;
    $('yours').textContent='你选了'+labels[key]+'，'+state(data.variants[key].end)+'。';
    $('reason').textContent=rec.why.trim()?'当时的想法　'+rec.why.trim():'';
    $('reason').hidden=!rec.why.trim();
    $('comparison').innerHTML=Object.entries(data.variants).map(([id,v])=>{
      const f=v.boss;
      return '<tr class="'+(key===id?'chosen':'')+'"><td>'+labels[id]+'</td><td>'+f.start+'</td><td>'+f.hit+'</td><td class="'+(f.left?'win':'loss')+'">'+state(v.end)+'</td><td>'+f.left+'</td></tr>';
    }).join('');
    $('diff').textContent=k==='a'?'先静养，再带盾。两次释放的护盾一共拦了 14 点。只静养、不带盾，挨完双爪还剩 6.54 L，自己流到 5 L 就被上杯追击。':
      '双件能在 8.408 秒结束，主炮来不及开。若精修后带盾，第一发盾虽然挡住 7 点，主炮仍把你打到 4.02 L。下一刻上杯追击。先静养再带盾也能过，但会吃炮。';
    $('replay').replaceChildren();
    for(const [id,v] of Object.entries(labels))$('replay').add(new Option(v,id));
    $('replay').value=key;log();
    $('fixed').open=false;$('drill').hidden=k!=='a';
  }
  each('[data-case]',btn=>btn.onclick=()=>show(btn.dataset.case));
  function log(){
    const b=history53[turn].variants[$('replay').value].boss;
    const rows=b.full.map((t,i)=>[t,'第 '+(i+1)+' 次合炉蓄满']);
    for(const [t,side,id,hit,,hp] of b.shots){
      rows.push([t,(side?(id===1?'上杯追击':id===2?'主炮发动':'双爪出手'):'我方释放')+'　创击 '+hit+'，'+(side?'我方':'敌方')+'余 '+hp+' L']);
    }
    $('timeline').innerHTML='<table><tbody>'+rows.sort((x,y)=>x[0]-y[0]).map(([t,label])=>'<tr><td>'+sec(t)+' 秒</td><td>'+label+'</td></tr>').join('')+'</tbody></table>';
    $('last').textContent='第 '+sec(b.t)+' 秒结束。我方释放 '+b.shots.filter(e=>!e[1]).length+' 次，合计挡下 '+b.absorbed+' 点创击。';
  }
  $('replay').onchange=log;
  function scene(){
    const f=BL.fight(structuredClone(drill.spec),BL.enemy('boss'));
    for(const step of drill.inputs){f.advance(step.t);f.click(step.uid)}
    f.advance(9.5);return f;
  }
  function render(f){
    const g=f.me.byId[1],ready=BL.full(g)&&!f.done;
    $('fill').style.width=100*g.v/g.cap+'%';
    for(const k of ['fill','pad'])$(k).classList.toggle('lit',ready);
    $('clock').textContent=f.t.toFixed(3)+' 秒';
    $('trialInfo').textContent='我方 '+f.me.hp.toFixed(1)+' L　/　敌方 '+f.foe.hp.toFixed(1)+' L';
    $('pad').textContent=ready?'已满　·　出手':'释放第三锤';
  }
  function pause(){
    if(!practice)return;
    cancelAnimationFrame(practice.frame);
    if(!practice.f.done){practice.rec.cancelled=true;$('result').textContent='本次已中止，可以重新尝试。'}
    practice=null;$('start').disabled=false;$('pad').disabled=true;
  }
  function update(press=false){
    if(!practice)return;
    const {f,rec,time}=practice;
    f.advance(9.5+(performance.now()-time)/1000);
    if(press&&!f.done)rec.inputs.push([Math.round(f.t*H),f.click(1)]);
    render(f);
    if(f.done){
      rec.win=f.win;rec.stop=Math.round(f.t*H);
      $('result').textContent=f.win?'第三锤赶上了，余 '+f.me.hp.toFixed(2)+' L。':'这次没赶上。上杯在 '+sec(rec.stop)+' 秒追击。';
      pause();
    }
  }
  function draw(){update();if(practice)practice.frame=requestAnimationFrame(draw)}
  $('start').onclick=()=>{
    const rec={inputs:[]};
    seen.practice.push(rec);$('start').disabled=true;$('pad').disabled=false;
    $('result').textContent='合炉蓄满时会亮起。';$('pad').focus({preventScroll:true});
    practice={rec,f:scene(),time:performance.now()};draw();
  };
  $('pad').onpointerdown=e=>{if(e.button===0)update(true)};
  $('pad').onclick=e=>{if(e.detail===0)update(true)};
  document.addEventListener('keydown',e=>{if(practice&&e.code==='Space'){e.preventDefault();if(!e.repeat)update(true)}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  render(scene());
  $('toShop').onclick=()=>{preview();go('shop')};
  $('returnAnswers').onclick=()=>go('answers');
  const vals=()=>['step','item','gear'].map(k=>$(k).value);
  function preview(){
    const [path,,partner]=vals(),v=cards[vals().join('-')];
    $('numbers').textContent=(path==='early'?'进店可精修 5 次。':'先过快攻才有第二次精修机会。')+
      '快攻合炉 '+(partner==='three'?16:12)+' L，创击 '+v.rush.hit+'。';
    $('shopResult').hidden=true;
  }
  for(const k of ['step','item','gear'])$(k).onchange=preview;
  $('tryShop').onclick=()=>{
    const [step,item,gear]=vals(),v=cards[vals().join('-')];seen.shop.push({step,item,gear});
    $('shopTitle').textContent=state(v.end);
    $('shopDetail').textContent='快攻在 '+sec(v.rush.t)+' 秒结束。'+(v.paid==='2A'?'没能走到后面的工坊。':v.paid==='6C'?'打赢后带 52 凝血进店，能精修 8 次。':'快攻前已在工坊精修 5 次。')+
      (v.boss?'关底每击 '+v.boss.hit+'，余 '+v.boss.left+' L。':'');
    const alternatives=[['你的方案',step,item,gear],['改行程',step==='early'?'late':'early',item,gear],
      ['改精修',step,item==='hammer'?'blade':'hammer',gear],['换搭档',step,item,gear==='blade'?'field':'blade']];
    $('alternatives').innerHTML=alternatives.map(([tag,...keys],i)=>{
      const other=cards[keys.join('-')];
      return '<tr class="'+(i===0?'chosen':'')+'"><td>'+tag+'</td><td>'+other.rush.hit+'</td><td>'+other.rush.left+' L</td><td>'+state(other.end)+'</td></tr>';
    }).join('');$('shopResult').hidden=false;
  };
  const pickPath=$('pathPick');
  routes.forEach((r,i)=>pickPath.add(new Option(r.p.join(' · '),String(i))));
  function select(id){
    const old=routes[index].p;
    const score=p=>p.reduce((s,k,i)=>s+(old[i]===k?1:0),0);
    let best=-1;
    routes.forEach((r,i)=>{if(r.p.includes(id)&&score(r.p)>best){best=score(r.p);index=i}});
    map();
  }
  function map(){
    pickPath.value=String(index);
    each('[data-map]',b=>b.setAttribute('aria-pressed',String(+b.dataset.map===version)));
    const v=routes.map(r=>r.versions[version]);
    const seen=v.map(q=>q.types.filter(x=>x==='rush').length);
    $('mapNote').textContent=(version?'试排只对调 3A 右盾与 5B 快攻。':'原图的快攻在 5B、6A，两条路互斥。')+
      '35 条完整路线中，'+seen.filter(n=>n>0).length+' 条经过快攻，'+seen.filter(n=>n===2).length+' 条经过两次。';
    const {p}=routes[index],route=v[index],grid=$('mapGrid'),horizontal=innerWidth>720;
    grid.replaceChildren();
    const place=(el,i,y)=>{el.style.gridColumn=horizontal?i:y;el.style.gridRow=horizontal?y:i;grid.append(el)};
    for(let i=0;i<8;i++){
      const head=document.createElement('span');head.className='head';head.textContent='层 '+(i+1);place(head,i+1,1);
      const nodes=[...new Set(routes.map(r=>r.p[i]))].sort();
      for(const [j,id] of nodes.entries()){
        const k=v[routes.findIndex(r=>r.p[i]===id)].types[i],btn=document.createElement('button');
        btn.className=k==='rush'?'enemy':k==='shop'?'shop':'';
        btn.innerHTML='<em>'+id+'</em>'+name[k];
        btn.setAttribute('aria-pressed',String(p[i]===id));btn.onclick=()=>select(id);place(btn,i+1,j+2);
      }
    }
    const types=route.types,first=types.indexOf('rush'),store=types.indexOf('shop');
    $('mapHeader').textContent='计划经过 '+types.filter(k=>BL.enemyInfo[k]).length+' 战　·　实际经过 '+route.battles.length+' 战';
    $('chance').textContent=(first===-1?'没有快攻。':('到第一场快攻前，计划先打 '+types.slice(0,first).filter(k=>BL.enemyInfo[k]).length+' 战。'+
      (store===-1?'全程没有工坊。':store<first?'可以先花钱。':'第一间工坊在快攻之后。')))+
      (types.filter(k=>k==='shop').length===2?'行程有两次工坊投资机会。':'')+' 实测'+state(route.end)+'。';
    const names={flow:'自流触发',direct:'出手后立即触发',held:'蓄满后未出手',notFull:'未蓄满',afterHit:'受击后追击',other:'等待后追击'};
    $('battles').innerHTML='<table><thead><tr><th>战斗</th><th>秒</th><th>等待中的杯子</th><th>结果</th></tr></thead><tbody>'+
      route.battles.map(([id,k,w,t,h])=>'<tr><td>'+id+' '+name[k]+'</td><td>'+t+'</td><td>'+(names[h]||'—')+'</td><td>'+(w?'胜':'败')+'</td></tr>').join('')+'</tbody></table>';
  }
  pickPath.onchange=()=>{index=+pickPath.value;map()};
  each('[data-map]',el=>el.onclick=()=>{version=+el.dataset.map;map()});
  $('toMap').onclick=()=>{back=section;seen.mapOpens.push([section,turn]);go('map');map()};
  $('back').onclick=()=>go(back);
  window.addEventListener('resize',()=>{if(section==='map')map()});
  each('[data-save]',el=>el.onclick=()=>{
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([JSON.stringify(seen,null,2)],{type:'application/json'}));
    link.download='bloodletting-053.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);
  });
  ask('a');
})();
