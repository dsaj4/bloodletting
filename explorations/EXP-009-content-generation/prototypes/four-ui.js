'use strict';
(()=>{
  const $=id=>document.getElementById(id),H=BL.HZ,fmt=x=>Number(x.toFixed(3));
  const round=x=>Number(x.toFixed(2)),current=()=>FOUR.cases[+$('which').value];
  const rest=()=>+document.querySelector('[name=rest]:checked').value;
  const pick=()=>+document.querySelector('[name=item]:checked').value;
  const status=v=>v.win?round(v.left):v.at+' 败';
  const forge=()=>(rest()?'强化锤':'静养');
  const names={8:'獠牙',9:'骨锥',11:'琥珀'};
  let stage=0,open=false,running=false,game,stamp,shots=[],raf=0,locked=false;
  function scene(f){
    Art.render(f.t);Art.duel([f.me,f.foe],false,{fx:[],enemyName:stage?'深渊巨潮兽':'圣坛巨坝',ended:f.done});
    $('state').textContent='我方 '+f.me.hp.toFixed(1)+' L　·　敌方 '+f.foe.hp.toFixed(1)+' L';
    $('clock').textContent=f.t.toFixed(3)+' 秒';
  }
  function barrier(){
    const row=current(),k=+$('when').value,item=row.choice[k];
    $('first').textContent='首击已在 '+fmt(row.first/H)+' 秒释放。拖动时间，观察敌方白盾和中间大炉。';
    $('t').textContent=fmt(item.at/H)+' 秒';
    $('less').disabled=k===0;$('more').disabled=k===row.choice.length-1;
    const f=BL.fight(row.spec,BL.enemy('elite'));
    f.advance(row.first/H);f.click(1);f.advance(item.at/H);scene(f);
    $('pulse').innerHTML='<span>敌方护盾　<b>'+(item.shield?item.shield+'　剩 '+(f.foe.until-f.t).toFixed(1)+' 秒':'无')+'</b></span>'+
      '<span>敌方大炉　<b>'+item.fill.toFixed(1)+' / 12 L</b></span>';
    if(open)reportDam();
  }
  function table(headers,rows){
    return '<table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map(([mark,...cols])=>'<tr class="'+(mark?'goodrow':'')+'">'+cols.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  }
  function reportDam(){
    const c=current(),k=+$('when').value,d=c.choice[k],alt=c.alt,s=rest();
    const row=(v,label,mark=false)=>[mark,label,v.dam===undefined?'—':round(v.dam),v.start===undefined?'—':round(v.start),status(v),v.taps];
    const x=d.result[s];
    const summary=x.dam===0?'倒在巨坝':('巨坝战余血 '+round(x.dam)+'，'+(x.win?'首领战余血 '+round(x.left):'倒在首领战'));
    const gain=round(alt.late[s].dam-alt.skip[s].dam);
    const lines=[row(x,'你的时点',true),row(alt.skip[s],'盾退就打'),row(alt.late[s],'大炉到 8 L'),row(alt.spread[s],'首领拆三炉'),
      row(alt.shop[s],'经工坊不花钱'),row(alt.paid[s],'工坊精修七次')];
    $('report').hidden=false;
    $('report').innerHTML='<div class="row"><h2>'+summary+'</h2><span class="tag">'+forge()+'</span></div>'+
      '<p>第二击被挡 '+d.hit+'，整场我方挡下 '+d.block+'。'+(x.seconds?'巨坝战在 '+x.seconds+' 秒结束。':'')+'</p>'+
      '<div id="samples"></div><p class="note">每一格都是一次实际机会，点击可回看。红色打在盾上，金色在无盾时命中，绿色还挡下第二次创击。</p>'+
      table(['整段打法','巨坝余血','首领入场','结局余血','点击'],lines)+
      '<p>这局白盾在 13.375 秒消失。到 17.214 秒，敌人再次创击 7。等到大炉蓄到 8 L，第二面盾正好还在，多保住 '+gain+' 点。两条记录都在 '+alt.late[s].seconds+' 秒结束。</p>'+
      '<p class="note">“首领拆三炉”沿用大炉到 8 L，只在首领前把盾放中间、刃放左边、锤放右边。工坊路线跳过巨坝，可花 42 凝血强化锤七次。点击数含快攻。切换静养或强化可直接重算本表。</p>';
    c.choice.forEach((v,j)=>{
      const el=document.createElement('button');el.title=fmt(v.at/H)+' 秒';el.setAttribute('aria-label','回看 '+el.title);
      el.className=(v.hit?'':v.block>=14?'high':'mid')+(j===k?' selected':'');
      el.onclick=()=>{$('when').value=j;barrier();$('samples').children[j].focus({preventScroll:true})};$('samples').append(el);
    });
  }
  function loadBoss(){
    const a=FOUR.cards[pick()][rest()];
    game=BL.fight(a.spec,BL.enemy('boss'));game.advance(6.5);scene(game);
    $('tip').textContent='过坝回充后 '+round(a.camp)+' L，首领入场 '+round(a.start)+' L。按开始后从第 6.5 秒计时。亮起后点左瓶、按释放或空格，共打两次。';
  }
  function compare(ticks){
    const outcomes=[];
    for(const n of [8,9,11]){
      const vals=FOUR.cards[n].map(({spec})=>{
        const f=BL.fight(spec,BL.enemy('boss'));
        for(const t of ticks){
          f.advance(t/H);if(f.done)break;
          if(!f.click(1))throw Error('比较时该炉未满');
        }
        f.advance(60);
        return f.win?round(f.me.hp):'败';
      });
      outcomes.push([pick()===n,names[n],...vals]);
    }
    $('counter').innerHTML=table(['同一对时点','静养余血','强化余血'],outcomes);
  }
  function done(){
    stop();locked=true;
    $('live').hidden=true;$('go').textContent='再打一次';$('go').disabled=false;
    const taps=shots.length;
    const diff=Math.round((shots[1]/H-11.375)*1000);
    const wait=taps===2?' 首击比蓄满晚 '+Math.round((shots[0]/H-8)*1000)+' 毫秒，第二击'+(diff===0?'恰逢双爪结算，敌方先行动。':'比双爪'+(diff>0?'晚 ':'早 ')+Math.abs(diff)+' 毫秒。'):'';
    const phrase=taps===2?'两次出手在 '+shots.map(v=>fmt(v/H)).join('、')+' 秒。':'本次成功释放 '+taps+' 次。';
    $('report').hidden=false;
    $('report').innerHTML='<h2>'+names[pick()]+' · '+forge()+'　'+(game.win?'获胜，余血 '+round(game.me.hp):'倒下了')+'</h2><p>'+phrase+wait+'</p>'+
      '<div id="counter"></div><p class="note">表中沿用你的有效点击时间，替换战利品和营地动作。每套组合都带入各自在巨坝战后真实得到的心血。未打够两次也照实回放。</p>'+
      '<h3 style="margin:14px 0 4px">固定第一次在第 8 秒，只移动第二次</h3>'+
      '<div class="row"><output id="aim"></output><button id="back" class="minor">回到我的记录</button></div>'+
      '<input type="range" id="replay" min="1320" max="1440" step="1" value="1365" aria-label="复盘第二击时点">'+
      '<p class="note">双爪在 11.375 秒结算。比较前一格与这一格，特别留意獠牙。预设回放用于解释先后顺序，不计入亲手尝试。</p>';
    const back=()=>{compare(shots);$('aim').textContent='表中正在回放你的记录'};
    $('back').onclick=back;back();
    const adjust=()=>{
      const t=+$('replay').value;compare([8*H,t]);$('aim').textContent='第二击在 '+(t/H).toFixed(3)+' 秒';
    };
    $('replay').oninput=adjust;$('replay').onclick=adjust;
  }
  function sync(){
    if(!running)return;
    game.advance(6.5+(performance.now()-stamp)/1000);
    if(game.done){scene(game);done()}
  }
  function frame(){
    sync();if(!running)return;
    scene(game);
    const bright=BL.full(game.me.byId[1]);
    $('fire').classList.toggle('lit',bright);
    $('msg').textContent='第 '+(shots.length+1)+' 击　'+(bright?'已蓄满':'蓄水中');
    raf=requestAnimationFrame(frame);
  }
  function fire(){
    if(!running)return;
    sync();if(!running||!BL.full(game.me.byId[1]))return;
    if(game.click(1))shots.push(Math.round(game.t*H));
    if(game.done||shots.length===2){game.advance(60);scene(game);done()}
  }
  function stop(){
    cancelAnimationFrame(raf);running=false;
    $('duelview').classList.remove('big');
    document.querySelectorAll('input[type=radio]').forEach(x=>x.disabled=false);
  }
  function start(){
    if(!stage){
      open=true;reportDam();$('go').textContent='查看当前战报';$('report').scrollIntoView({block:'nearest'});return;
    }
    stop();shots=[];locked=false;loadBoss();
    document.querySelectorAll('input[type=radio]').forEach(x=>x.disabled=true);
    $('live').hidden=false;$('report').hidden=true;$('go').disabled=true;$('duelview').classList.add('big');
    $('stage').scrollIntoView({block:'center'});$('fire').focus({preventScroll:true});
    stamp=performance.now();running=true;frame();
  }
  function page(n){
    stage=n;stop();open=false;locked=false;$('go').disabled=false;
    $('damtab').setAttribute('aria-pressed',!n);$('bosstab').setAttribute('aria-pressed',!!n);
    $('live').hidden=true;$('report').hidden=true;$('boss').hidden=!n;$('dam').hidden=!!n;
    $('title').textContent=n?'拿完奖励，营地选什么？':'白盾亮了，先等多久？';
    $('where').textContent=n?'3369　/　深渊巨潮兽':'6B　/　圣坛巨坝';
    $('lead').textContent=n?'目标是打赢后尽量多留心血。先选一件战利品和营地动作，再亲手打首领。':'快攻战后放弃奖励，三件合炉。每次创击 19，护盾 7，持续 3 秒。选第二击，看看能否带着强化打赢首领。';
    $('go').textContent=n?'开始两次出手':'按选定时点释放';
    if(n)loadBoss();
    else{
      $('tip').textContent='巨坝胜后取钱和 6 点上限。后续由脚本见盾停手，首领战满就打。';
      $('when').max=current().choice.length-1;$('when').value=0;barrier();
    }
  }
  Art.ready.then(()=>{
    [8,9,11].forEach(n=>{
      const title={8:'实际创击的一半回心',9:'整炉创击穿盾',11:'为整炉提供 18 盾'}[n];
      $('market').insertAdjacentHTML('beforeend','<label><input type="radio" name="item" value="'+n+'" '+(n===8?'checked':'')+'> '+BL.cards[n].name+'<small>'+title+'</small></label>');
    });
    $('damtab').onclick=()=>page(0);$('bosstab').onclick=()=>page(1);$('reset').onclick=()=>page(stage);
    $('which').onchange=()=>page(0);$('when').oninput=barrier;
    $('less').onclick=()=>{$('when').stepDown();barrier()};$('more').onclick=()=>{$('when').stepUp();barrier()};
    document.querySelectorAll('input[type=radio]').forEach(x=>x.onchange=()=>{
      if(stage){if(locked)page(1);else loadBoss()}else if(open)reportDam();
    });
    $('go').onclick=start;$('fire').onclick=fire;
    $('scene').onpointerdown=e=>{if(e.offsetX<$('scene').clientWidth/2)fire()};
    document.addEventListener('keydown',e=>{
      if(e.code==='Space'&&running){e.preventDefault();if(!e.repeat)fire()}
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)page(1)});
    page(0);
  }).catch(e=>{$('state').textContent='请从工作区原路径打开';console.error(e)});
})();
