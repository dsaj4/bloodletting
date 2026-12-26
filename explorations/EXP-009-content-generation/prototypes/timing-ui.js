'use strict';
(()=>{
  const $=id=>document.getElementById(id),P=TimingPlay;
  const names={pre:'5B　割喉狂血客',boss:'8A　深渊巨潮兽'};
  const labels={now:'立即释放',line:'等够一行',custom:'试一试'};
  const keys=Object.keys(names),precision=v=>Number(v.toFixed(3)),num=v=>Number(v.toFixed(2));
  let record=TIMING[0],answers={};
  const choose=k=>{
    const card=$(k);
    for(const el of card.querySelectorAll('button'))el.setAttribute('aria-pressed',answers[k]===el.value);
    const n=Object.keys(answers).length;
    $('count').textContent=n===2?'两场已选好，可以再改。':'已选择 '+n+' / 2 场';
    $('check').disabled=n!==2;
  };
  function opening(){
    answers={};
    $('prompt').hidden=false;$('results').hidden=true;
    $('step').textContent='第一幕　/　两次选择';
    $('picks').replaceChildren();
    $('info').textContent='同一只宽瓶，每行 '+(14+record.pre.spec.extra)+' L。等够一行指底水加上要倒出的 8 L 足够淹到瓶底第一排。先求胜，再尽量多留战斗结束瞬间的心血。两战之间在营地静养。';
    for(const k of keys){
      const b=record[k],f=BL.fight(b.spec,BL.enemy(b.type));
      f.advance(4);
      Art.render(4);Art.duel([f.me,f.foe],false,{fx:[],enemyName:names[k].slice(3)});
      const node=document.createElement('section');node.className='block';node.id=k;
      const dmg=f.events.filter(e=>e.side&&e.type==='fire'&&e.damage>0).reduce((s,e)=>s+e.damage,0);
      const caption='我方心血 '+num(f.me.hp)+' / '+f.me.max+'　·　'+(dmg?'已受敌方创击 '+num(dmg):'尚未受到敌方创击');
      node.innerHTML='<div class="row"><h2>'+names[k]+'</h2><small>4.00 秒</small></div>'+
        '<canvas class="shot" width="1280" height="720" aria-label="'+names[k]+'，左侧我方刃盾已满，'+caption+'"></canvas>'+
        '<p>'+caption+'</p><div class="choices"><button value="now">立即释放</button><button value="line">等够一行</button></div>';
      node.querySelector('canvas').getContext('2d').drawImage($('scene'),0,0,1280,720);
      for(const el of node.querySelectorAll('button'))el.onclick=()=>{answers[k]=el.value;choose(k)};
      $('picks').append(node);choose(k);
    }
  }
  const end=v=>v.win?num(v.left):'败';
  function trace(f){
    return f.events.filter(e=>e.type==='fire'||(!e.side&&e.type==='unshield')).map(e=>{
      const when=precision(e.t)+' 秒　';
      const what=e.type==='unshield'?'剩余护盾消失':e.side?'敌方创击 '+e.hit+'，挡下 '+num(e.blocked):
        (e.uid===1?'刃盾':'骨锤')+'创击 '+e.hit+(e.shield?'，开盾 '+e.shield:'');
      return '<span class="'+(e.side?'enemy':'')+'">'+when+what+'</span>';
    }).join('')+'<span>'+precision(f.t)+' 秒　'+(f.win?'胜利':'落败')+'，余血 '+num(f.me.hp)+'</span>';
  }
  function review(){
    const target=+$('slider').value,z=$('priority').checked?'shield':'hit';
    $('sec').value=target.toFixed(2)+' 秒';
    const verdict=[];
    $('duels').innerHTML=keys.map(k=>{
      const start=record[k],cols={},logs=[];
      const rows=Object.entries(labels).map(([p,label])=>{
        const f=P.replay(start,'pair',p==='custom'?target:p,z),v=cols[p]=P.digest(f);
        const fired=v.taps[0]?.[0];
        logs.push('<details><summary>'+label+'的逐击记录</summary><div class="trace">'+trace(f)+'</div></details>');
        return '<tr class="'+(p===answers[k]?'yours':'')+'"><td>'+label+'</td><td>'+fired+'</td><td>'+v.blocked+'</td><td>'+v.taps.length+'</td><td>'+end(v)+'</td></tr>';
      }).join('');
      const a=cols[answers[k]],b=cols[answers[k]==='now'?'line':'now'];
      const diff=precision(a.left-b.left);
      const result=a.win!==b.win?(a.win?'获胜，另一种落败':'落败，另一种获胜'):!a.win?'都落败':!diff?'同样多':(diff>0?'多留 ':'少留 ')+num(Math.abs(diff));
      verdict.push(names[k].slice(0,2)+' 选了'+labels[answers[k]]+'，'+result);
      const attack=f=>{
        const blocks=new Map();
        for(const e of f.events)if(e.side&&e.type==='fire'&&e.blocked>0)blocks.set(e.t,(blocks.get(e.t)||0)+e.blocked);
        return [...blocks].map(([t,v])=>precision(t)+' 秒挡 '+num(v)).join('，')||'无';
      };
      const note=['now','line'].map(p=>'<p class="note">'+labels[p]+'　'+attack(P.replay(start,'pair',p,z))+'</p>').join('');
      const [fast,late]=start.strict[+(z==='shield')];
      const suffix=fast.inputs.slice(1).map(([t,id])=>t+' 秒点'+(id===1?'刃盾':'骨锤')).join('，');
      const same='<h3>只挪第一下，后面照着按</h3><p class="note">'+suffix+'。只在两条记录都能点时才按，放弃了各自可以抢到的机会。</p>'+
        '<p>立即开余血 <b>'+end(fast)+'</b>，等一行余血 <b>'+end(late)+'</b>。</p>';
      return '<section class="block"><div class="row"><h2>'+names[k]+'</h2><small>入场 '+num(start.spec.hp)+'</small></div>'+
        '<table><thead><tr><th>起手</th><th>首击（秒）</th><th>挡下</th><th>点击</th><th>余血</th></tr></thead><tbody>'+rows+'</tbody></table>'+
        note+'<hr style="border:0;border-top:1px solid var(--edge);margin:14px 0">'+logs.join('')+same+'</section>';
    }).join('');
    $('answer').textContent='与另一个起手相比，'+verdict.join('。')+'。';
  }
  const mode={
    seen:['看敌人','刃盾同炉，已挨打就开，否则等一行'],
    line:['一直等','刃盾同炉，等一行'],
    now:['立即开','刃盾同炉，满就开'],
    shield:['后续先盾','刃盾同炉，等一行，同时亮先盾'],
    fixed:['锤盾合放','刃单放，两战等一行'],
    spare:['只上锤盾','刃收起，两战等一行'],
    all:['三件合放','满就开'],
    guard:['盾单放','三炉分开，满就开']
  };
  function road(){
    const plan=document.querySelector('input[name=plan]:checked').value,tab=record.road[plan];
    const body=Object.entries(mode).map(([n,[name,desc]])=>{
      const x=tab[n];
      return '<tr><td class="entry">'+name+'<small>'+desc+'</small></td><td>'+num(x.pre)+'</td><td class="wide">'+num(x.shop)+'</td><td>'+num(x.start)+'</td><td class="'+(x.win?'good':'bad')+'">'+end(x)+'</td><td>'+x.n+'</td></tr>';
    }).join('');
    $('road').innerHTML='<table><thead><tr><th>固定打法</th><th>5B 余血</th><th class="wide">回充后</th><th>8A 入场</th><th>8A 余血</th><th>总点击</th></tr></thead><tbody>'+body+'</tbody></table>'+
      '<p class="note">每条路都剩 '+tab.seen.gold+' 金。'+(plan==='heal'?'原锤创击 14。':'强化锤创击 15。')+
      '若已满血，静养改为加 6 上限。余血取回充前，总点击只计两战实际释放。除标明先盾外，同时亮优先高创击。</p>';
  }
  function reveal(){
    $('prompt').hidden=true;$('results').hidden=false;$('step').textContent='第一幕　/　逐击复盘';
    review();road();
  }
  Art.ready.then(()=>{
    for(const [i,r] of TIMING.entries())$('case').add(new Option(r.i+'　·　'+(14+r.pre.spec.extra)+' L',i));
    $('case').onchange=()=>{record=TIMING[+$('case').value];if($('results').hidden)opening();else reveal()};
    $('again').onclick=()=>{opening();$('priority').checked=false;$('slider').value=6.5;document.querySelector('[name=plan]').checked=true;window.scrollTo(0,0)};
    $('check').onclick=()=>{reveal();window.scrollTo(0,0)};
    $('slider').oninput=review;$('priority').onchange=review;
    document.querySelectorAll('[name=plan]').forEach(el=>el.onchange=road);
    opening();
  }).catch(e=>{$('info').textContent='加载失败，请在仓库原位置打开本页。';console.error(e)});
})();
