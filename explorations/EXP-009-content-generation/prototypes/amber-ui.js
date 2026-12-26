'use strict';
(()=>{
  const $=s=>document.getElementById(s), old=[8,11];
  const fmt=n=>n.toFixed(3), name=n=>n?BL.cards[n].name:'放弃';
  const icon=n=>'<canvas width="156" height="156" aria-hidden="true" data-art="'+n+'"></canvas>';
  const label=n=>({8:'獠牙',11:'琥珀',5:'骨锤',2:'原盾',1:'血刃'})[n]||name(n);
  const routes={
    fixed:['工坊 · 精修六次','锤和两件奖励合炉，熔解原盾。放弃则留盾与獠牙或留刃与琥珀。'],
    free:['工坊 · 不花凝血','不买也不卖，保留原盾待用。首领阵容与精修六次时相同。'],
    one:['工坊 · 精修一次','只花 6 凝血精修锤一次。展开出手记录，和不花凝血时的每次回心对照。'],
    three:['工坊 · 精修三次','只花 18 凝血精修锤三次。看看首领是否撑得到第三击。'],
    wide:['工坊 · 带盾精修三次','保留原盾，锤、原盾与所有已拿的奖励合炉。多带的器物会延后出手。'],
    buy:['工坊 · 最多刷新四次','缺哪件就尝试补购，刷新优先花心血，花完不足六成上限则改花凝血。按需熔解闲置器物，锤最多精修六次。看下方交易与实际阵容。'],
    dam:['巨坝 · 过坝再换阵','先用初始三件过坝，第二击等敌方盾炉蓄到 8 L 再放。放弃额外战利品，到首领前才换阵。'],
    gift:['巨坝 · 过坝再补货','初始三件过坝，优先补缺少的杯子，其次拿圣物，按库存重摆。'],
    first:['巨坝 · 立即换阵','领完就换阵，过坝后放弃额外战利品。若倒在 6B，显示这场败战。']
  };
  let rec,chosen;
  $('example').innerHTML=AMBER.map((z,j)=>'<option value="'+j+'">局面 '+(j+1)+'　／　'+z.i+'</option>').join('');
  $('route').innerHTML=Object.entries(routes).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('');
  function picks(){
    const values=old.map(k=>document.querySelector('input[name="p'+k+'"]:checked')?.value);
    $('show').disabled=values.includes(undefined);
    $('hint').textContent='已选 '+values.filter(v=>v!==undefined).length+' / 2';
    return values.map(Number);
  }
  function reset(){
    rec=AMBER[+$('example').value];
    $('route').value='fixed';
    $('state').textContent='心血 '+fmt(rec.hp)+' / '+rec.max+'　·　凝血 '+rec.gold+'　·　宽腹圣坛瓶，每行 '+rec.line+' L';
    $('loot').innerHTML=rec.offer.map(n=>'<article>'+icon(n)+'<div><h3>'+name(n)+'</h3><small>'+BL.cards[n].cap+' L　'+BL.cards[n].desc+'</small></div></article>').join('');
    $('picks').innerHTML=old.map(k=>'<fieldset class="block"><div class="hold">'+icon(k)+'<h3>仓里已有'+name(k)+'</h3></div><div class="choices">'+
      [...rec.offer,0].map(n=>'<label><input type="radio" name="p'+k+'" value="'+n+'">'+label(n)+'</label>').join('')+'</div></fieldset>').join('');
    $('beats').value=rec.rhythm.findIndex(r=>r.shift===0);
    $('decision').hidden=false;$('out').hidden=true;
    picks();Art.ready.then(()=>Art.icons());window.scrollTo(0,0);
  }
  function events(o){
    const msg=([t,foe,loss,shield,block,heal])=>fmt(t)+' 秒　'+(foe?'敌方':'我方')+'　'+
      ['实伤 '+loss,shield&&'开盾 '+shield,block&&'被挡 '+block,heal&&'回心 '+heal].filter(Boolean).join(' · ');
    return '<details><summary>'+o.node+' 出手记录　／　入场 '+fmt(o.start)+'</summary><div class="detail">'+o.events.map(msg).join('<br>')+'</div></details>';
  }
  function table(k,n){
    const key=$('route').value, result=m=>rec.sets[k][m][key], o=result(n);
    const nums=[...rec.offer,0], best=Math.max(...nums.map(m=>result(m).left));
    const rows=nums.map(m=>{
      const x=result(m);
      return '<tr class="'+(m===n?'selected':'')+'"><td>'+label(m)+(m===n?' <span>已选</span>':'')+'</td>'+
        (x.win?'<td>通关</td><td class="'+(x.left===best?'good':'')+'">'+fmt(x.left)+'</td><td>'+fmt(x.end)+'</td>':'<td colspan="3" class="bad">'+x.node+' 落败</td>')+
        '<td>'+x.gold+'</td></tr>';
    });
    let how='';
    if(o.trade)how=o.trade.length?o.trade.map(([slot,cost])=>typeof slot==='number'?'买'+label(o.bought)+'用 '+cost+(slot===4?' 心血':' 凝血'):'刷新用 4 '+(slot==='hp'?'心血':'凝血')).join('，'):'没有补购或刷新';
    if(o.after!==undefined)how='过坝余血 '+fmt(o.dam)+'，额外战利品选了'+name(o.after);
    return '<div class="block"><h3>已有'+label(k)+'　／　你选了'+label(n)+'</h3>'+
      '<table><thead><tr><th>领取</th><th>结局</th><th>回充前</th><th>回充后</th><th>凝血</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>'+
      '<p>'+o.items.map(label).join(' ＋ ')+'<br><small>锤精修 '+o.level+' 次 · 挡住 '+o.block+' · 回心 '+o.heal+' · 用时 '+fmt(o.time)+' 秒'+(how?'<br>'+how:'')+'</small></p>'+events(o)+'</div>';
  }
  function compare(){
    const k=$('route').value;
    $('explain').textContent=routes[k][1]+' 营地优先静养。绿色标出两表各自通关且回充前余血最高的选择。';
    $('tables').innerHTML=old.map((x,j)=>table(x,chosen[j])).join('');
  }
  function meter(){
    const z=rec.rhythm[+$('beats').value],best=Math.max(...z.results.map(x=>x[0]));
    $('beatLabel').textContent='基础间隔 '+z.gap+' 步'+(!z.shift?'　·　本局原节奏':'')+'　／　混搭第二击 '+fmt(z.results[0][1])+' 秒，'+(z.results[0][1]<11.375?'赶在双击前':'先吃双击');
    const keys=['獠牙＋琥珀，锤精修六次','双獠牙＋原盾，锤精修三次','双獠牙，锤精修六次'];
    $('meter').innerHTML=z.results.map(([hp,t,end,block,heal],j)=>'<div class="row"><strong>'+keys[j]+'</strong><small>第二击 '+fmt(t)+' 秒 · 挡住 '+block+' · 回心 '+heal+'</small><span class="'+(hp===best?'good':'')+'">余血 '+fmt(hp)+'　回充后 '+fmt(end)+'</span></div><div class="bar"><i class="'+(hp===best?'top':'')+'" style="width:'+hp/rec.max*100+'%"></i></div>').join('');
  }
  $('show').onclick=()=>{
    chosen=picks();$('decision').hidden=true;$('out').hidden=false;
    compare();meter();$('route').focus({preventScroll:true});$('out').scrollIntoView({block:'nearest'});
  };
  $('picks').onchange=picks;$('route').onchange=compare;$('beats').oninput=meter;
  $('example').onchange=$('reset').onclick=reset;reset();
})();
