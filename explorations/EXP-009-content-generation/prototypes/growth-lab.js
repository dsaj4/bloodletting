'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const each=(s,f)=>document.querySelectorAll(s).forEach(f);
  const {data,spec,bounds}=history51;
  const fmt=t=>(t/BL.HZ).toFixed(3);
  const victory=f=>f==='zero'||f==='win';
  const records=[];
  let hint=new URLSearchParams(location.search).get('hint')==='1';
  let h=0,b=0,partner,view,now,benchH=6,live=null;
  function art(id,file,x,y,w,height){
    const cv=$(id),i=new Image();
    cv.width=w;cv.height=height;
    i.onload=()=>cv.getContext('2d').drawImage(i,x,y,w,height,0,0,w,height);
    i.src='../../../prototypes/first-playable/assets/'+file+'.png';
  }
  art('emblem','heart',808,0,556,724);
  art('hammerIcon','relics',8,36,351,215);
  art('bladeIcon','vessels',56,13,196,239);
  function page(id){
    each('main > section',el=>el.hidden=el.id!==id);
    window.scrollTo(0,0);
  }
  function reset(){
    cancel();
    $('cue').hidden=!hint;
    for(const k of ['reason','trust','retry','prediction'])$(k).value='';
    $('nextGuess').value='';
    $('nextGuess').readOnly=false;
    $('nextAnswer').hidden=true;
    $('checkNext').hidden=false;
    h=b=0;$('sell').checked=false;
    $('practice').open=false;
    page('plan');
  }
  function paint(){
    const sold=$('sell').checked;
    $('gold').textContent=(sold?38:30)-6*(h+b);
    $('sell').disabled=h+b===6;
    $('saleNote').textContent=h+b===6?'先减一次精修，就能取消熔解。':
      sold?'本次可以精修六次。':'保留的两件会放在仓里，本次可以精修五次。';
    $('hc').textContent=h+' 次';
    $('bc').textContent=b+' 次';
    $('hStat').textContent='创击　14 → '+(14+h);
    $('bStat').textContent='创击　5 → '+(5+b);
    $('bladeUse').textContent='4 L　·　'+(partner==='blade'?'关底登场':'两战均暂存');
    $('numbers').textContent='快攻　'+(16+h)+'　／　关底含免费精修　'+(partner==='blade'?20+h+b:17+h);
    each('[data-part]',el=>el.disabled=el.dataset.diff==='1'?h+b>=(sold?6:5):!(el.dataset.part==='h'?h:b));
  }
  $('sell').onchange=paint;
  $('enter').onclick=()=>{
    partner=$('partner').value;
    paint();page('shop');
  };
  $('change').onclick=()=>page('plan');
  $('clear').onclick=()=>{h=b=0;paint()};
  each('[data-part]',el=>el.onclick=()=>{
    if(el.dataset.part==='h')h+=+el.dataset.diff;else b+=+el.dataset.diff;
    paint();
  });
  function showChoice(){
    const row=data[h+'-'+b];
    const c=(partner==='blade'?row:row.keep).play;
    const goal=$('goal').value,met=goal==='zero'?c.finish==='zero':victory(c.finish);
    now={round:records.length+1,hint,goal,partner,hammer:h,blade:b,prediction:$('prediction').value,
      sold:$('sell').checked,finish:c.finish,met,practice:[],compared:[]};
    records.push(now);
    $('outcome').textContent={zero:'主炮还没响，巨潮兽倒下了',win:'扛过了主炮，打赢巨潮兽','6A':'倒在了快攻战','8A':'打过了快攻，倒在关底'}[c.finish];
    $('firstNote').textContent=(met?'达成了你的目标。':'这次没有达成目标。')+
      '骨锤精修 '+h+' 次，穿盾血刃精修 '+b+' 次。快攻战在 '+fmt(c.stop)+' 秒结束，我方剩 '+c.left+' L。';
    const lines=(title,shots)=>'<h3>'+title+'</h3><table><thead><tr><th>时间（秒）</th><th>出手</th><th>创击</th><th>回心</th></tr></thead><tbody>'+
      shots.map(([t,side,uid,hit,heal])=>'<tr><td>'+fmt(t)+'</td><td>'+(side?(title==='快攻战'?(uid===2?'敌右刃':'敌左刃'):(uid===2?'敌主炮':'敌副炉')):'我方合炉')+
        '</td><td>'+hit+'</td><td>'+heal+'</td></tr>').join('')+'</tbody></table>';
    $('firstLog').innerHTML=lines('快攻战',c.actions)+(c.boss.length?lines('关底战',c.boss):'');
    page('first');
  }
  $('run').onclick=showChoice;
  function table(){
    each('[data-boss]',el=>el.setAttribute('aria-pressed',String(el.dataset.boss===view)));
    $('choice').textContent=(partner===view?'按原计划':'假如临场改主意')+'。你'+(now.sold?'熔掉了':'保留了')+'旧盾和备用刃，绿色一行是你的分配。';
    const picked=h+'-'+b;
    const keys=[...new Set([picked,'4-0','4-1','4-2','5-0','5-1','6-0'])].sort((x,y)=>x.localeCompare(y));
    $('compare').innerHTML=keys.map(key=>{
      const r=data[key],[win,zero]=view==='blade'?r.s:r.keep.s;
      return '<tr'+(picked===key?' class="sel"':'')+'><td>'+key.replace('-',' / ')+'</td><td>'+r.a+'</td><td>'+win+'</td><td>'+zero+'</td></tr>';
    }).join('');
    $('insight').textContent=view==='blade'?
      '同花 36 凝血，四次给锤、两次给刃，关底仍打 26。锤只买四次、刃不买，也能在主炮前通关，只是结束得晚一点。':
      '不换血刃，放在它身上的精修就用不到了。锤从四次加到五次，关底每发从 21 提到 22，能熬过主炮的局数从 0 变为 63。';
    $('value').textContent=view==='blade'?
      '不熔也够。锤四次、刃一次，关底每击 25。多买一次给刃，数字变成 26，64 组结束时间和余血却一模一样。':
      '锤买五次可以留住两件旧物。多买第六次，快攻战少过四组。都能过的 59 组里，关底却都快了整整一秒。';
  }
  each('[data-boss]',el=>el.onclick=()=>{view=el.dataset.boss;now.compared.push(view);table()});
  $('reveal').onclick=()=>{
    for(const k of ['reason','trust','retry'])now[k]=$(k).value;
    view=partner;table();
    $('delay').value=46;
    setHammer(h>=4?h:6);
    page('report');
  };
  $('again').onclick=reset;
  $('other').onclick=()=>{hint=!hint;reset()};
  $('nextGuess').oninput=()=>{now.transfer=$('nextGuess').value};
  $('checkNext').onclick=()=>{
    now.transfer=$('nextGuess').value;
    now.sawTransfer=true;
    $('nextGuess').readOnly=true;
    $('nextAnswer').hidden=false;
    $('checkNext').hidden=true;
  };
  $('export').onclick=()=>{
    const file=new Blob([JSON.stringify({study:'T-051',seed:345,schedule:42,records},null,2)],{type:'application/json'});
    const url=URL.createObjectURL(file),link=document.createElement('a');
    link.href=url;link.download='bloodletting-051.json';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),6000);
  };
  function battle(){
    const input=structuredClone(spec);
    input.items.find(p=>p.uid===2).hit=benchH;
    const f=BL.fight(input,BL.enemy('rush'));
    f.advance(612/BL.HZ);f.click(2);
    return f;
  }
  const width=()=>bounds[benchH][12];
  function adjust(n=+$('delay').value){
    $('delay').value=n;
    const f=battle(),edge=width(),when=972+n;
    f.advance(when/BL.HZ);
    if(!f.done)f.click(2);
    const a=f.events.filter(e=>e.type==='fire');
    const enemy=a.find(e=>e.side&&e.uid===2),mine=a.find(e=>!e.side);
    $('when').textContent=fmt(when)+' 秒';
    $('delay').setAttribute('aria-valuetext',$('when').textContent);
    $('zone').style.width=100*edge/144+'%';
    $('mark').style.left='calc('+100*n/144+'% - 1.5px)';
    $('sim').className=f.win?'good':'warn';
    $('sim').textContent=f.win?'打赢快攻。还剩 '+f.me.hp.toFixed(2)+' L。':
      (f.t.toFixed(3)+' 秒我方已倒下，'+(f.reason==='自流耗尽'?'心血流尽。':'被右刃击倒。'));
    $('explain').textContent='第一锤打出 '+mine.hit+'，回心 '+mine.healed+' L，敌心剩 '+mine.enemy.toFixed(2)+
      ' L。右刃在 '+enemy.t.toFixed(3)+' 秒第一次出手。第二锤有 '+fmt(edge)+' 秒可按，最晚 '+fmt(971+edge)+
      ' 秒。到 '+fmt(972+edge)+' 秒会先结算我方倒下。';
  }
  function setHammer(n){
    cancel();
    benchH=n;
    each('[data-h]',el=>el.setAttribute('aria-pressed',String(+el.dataset.h===n)));
    adjust();
  }
  each('[data-h]',el=>el.onclick=()=>setHammer(+el.dataset.h));
  each('[data-d]',el=>el.onclick=()=>adjust(+el.dataset.d));
  $('delay').oninput=()=>adjust();
  $('lastSafe').onclick=()=>adjust(width()-1);
  $('firstLate').onclick=()=>adjust(width());
  function cancel(){
    if(live)cancelAnimationFrame(live.frame);
    live=null;
    $('start').disabled=false;
    $('fire').disabled=true;
    $('liveFill').style.width='0%';
    $('liveMsg').textContent='准备好了再开始。';
  }
  function step(press=false){
    if(!live)return;
    const {f,start,trial}=live;
    f.advance(5.1+(performance.now()-start)/1000);
    if(press&&!f.done){
      const accepted=f.click(2);
      trial.inputs.push([Math.round(f.t*BL.HZ),accepted]);
    }
    const ready=BL.full(f.me.byId[2])||f.win;
    $('liveFill').style.width=(ready?100:Math.max(0,(f.t-5.1)/3*100))+'%';
    $('liveFill').style.background=ready?'var(--mint)':'#ae473e';
    $('liveMsg').textContent=f.t.toFixed(3)+' 秒　'+(ready?'蓄满，出手！':'蓄血中…');
    if(!f.done)return;
    trial.win=f.win;trial.stop=Math.round(f.t*BL.HZ);
    $('liveMsg').textContent=f.win?'打赢了！蓄满后 '+(f.t-8.1).toFixed(3)+' 秒释放。':
      '在 '+f.t.toFixed(3)+' 秒倒下了。再试一次，或回到上面放慢复盘。';
    $('start').disabled=false;$('fire').disabled=true;
    cancelAnimationFrame(live.frame);live=null;
  }
  function draw(){
    step();if(live)live.frame=requestAnimationFrame(draw);
  }
  $('start').onclick=()=>{
    cancel();
    const trial={hammer:benchH,inputs:[]};
    now.practice.push(trial);
    live={f:battle(),start:performance.now(),trial};
    $('start').disabled=true;$('fire').disabled=false;
    $('fire').focus({preventScroll:true});draw();
  };
  $('fire').onpointerdown=e=>{if(e.button===0)step(true)};
  $('fire').onclick=e=>{if(e.detail===0)step(true)};
  document.addEventListener('keydown',e=>{
    if(live&&e.code==='Space'){e.preventDefault();if(!e.repeat)step(true)}
  });
  $('practice').ontoggle=()=>{if(!$('practice').open&&live)cancel()};
  reset();
})();
