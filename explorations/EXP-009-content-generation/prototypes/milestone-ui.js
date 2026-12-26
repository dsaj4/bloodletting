'use strict';
(()=>{
const el=id=>document.getElementById(id),html=(id,x)=>el(id).innerHTML=x;
const {cards,pairs,trace,pivot}=TRIALS;
const label={bank:'保留凝血',fang:'把獠牙留在仓里',cover:'关底换回旧盾',early:'已精修五次',detour:'绕路打过精英'};
const kit={shield:'锤盾 · 等盾退',blade:'锤刃 · 满就出',fang:'锤牙 · 等盾退'};
const foes={left:'左刃',right:'右盾',rush:'快攻',elite:'巨坝'};
const bases=['宽瓶','双瓣'],lines=pairs.map(p=>p.map(k=>foes[k]).join(' → '));
const risk=['暂不填写','怕被拖到心血流尽','怕普通战打得太慢','怕余血不够下次开销','怕出手晚了','只想试试这个组合'];

let card,index,goal,phase,hands,first,final,line,focus;
const press=v=>v?'true':'false';
const objective=()=>goal?'结余心血更多':'战斗用时更短';
const hint=()=>pairs[card.j].includes('elite')?'两战内会遇到巨坝。':'两战内不会遇到巨坝。';
const options=(labels,val)=>Object.entries(labels).map(([key,text])=>`<option value="${key}" ${key==val?'selected':''}>${text}</option>`).join('');
function reset(j){
  index=j;card=cards[j];goal=0;phase=0;first=null;final=null;focus=0;line=card.j;
  hands=card.names.map(n=>({n,pick:null,kit:'shield',why:0,note:''}));
  html('nav',cards.map((c,k)=>`<button aria-pressed="${press(j===k)}" data-case="${k}">第 ${k+1} 组</button>`).join(''));
  render();
}
function scrollToPhase(){el('phase').scrollIntoView({block:'start'})}
function question(h,j){
  const v=card.states[h.n].v;
  const choices=[['宽瓶',v.blood,v.capacity,'常搏 · 2 L/s'],['双瓣',v.dual,v.limit,'裂心 · 2.4 L/s']];
  const k={...kit};if(!v.cup)delete k.fang;
  return `<section class="case"><h2><span class="idx">${j?'B':'A'}</span>${label[h.n]}</h2>
    <div class="meta">心血 ${v.blood} / ${v.capacity}　·　凝血 ${v.coins}</div>
    <small>骨锤创击 ${14+v.hit}　·　血刃、旧盾${v.cup?'、獠牙杯（选锤牙才回心）':''}</small>
    <div class="tw">${choices.map(([name,hp,max,flow],b)=>`<button data-j="${j}" data-pick="${b}" class="pick" aria-pressed="${press(h.pick===b)}"><strong>换${name}</strong><span>${hp} / ${max}</span><small>${flow}</small></button>`).join('')}</div>
    <div class="selects"><label>两战怎么打<select data-prop="kit" data-j="${j}">${options(k,h.kit)}</select></label>
    <label>现在最在意什么<select data-prop="why" data-j="${j}">${options(risk,h.why)}</select></label></div>
    <label><input data-prop="note" data-j="${j}" maxlength="140" placeholder="可选，记下选择的理由" aria-label="记录 ${j?'B':'A'} 的理由"></label>
    ${phase===1?`<small>最初选了${bases[first[j].pick]}，${kit[first[j].kit]}。可以保留或更改。</small>`:''}</section>`;
}
function render(){
  if(phase===2){report();return}
  const prompt=phase===0?`<div class="line"><h2>01　先定一个共同目标</h2><div class="goal buttons"><button data-goal="0" aria-pressed="${press(!goal)}">用时更短</button><button data-goal="1" aria-pressed="${press(goal)}">余血更多</button></div></div><p>先争取两战都赢，再比你选的目标。卡上显示换装后的心血。备件要选入打法才会上场。</p>`:
    `<h2>02　路况揭晓　·　${hint()}</h2><p>仍以两战都赢、${objective()}为目标。这条消息只供演练。可以改底座和打法，确认后再看实际战果。</p>`;
  html('phase',prompt);html('hands',hands.map(question).join(''));
  el('hands').querySelectorAll('input').forEach(x=>x.value=hands[+x.dataset.j].note);
  html('actions',`<small id="progress" aria-live="polite"></small><button class="main" id="next">${phase?'确认两份决定，看战果':'锁定两份决定，看一条路况'}</button>`);
  html('more','');progress();
}
function progress(){
  const n=hands.filter(h=>h.pick!==null).length;
  el('progress').textContent=n<2?'已选择 '+n+' / 2　·　请为两份记录各选一件底座。':'两份都已选择。'+(phase?'接下来揭晓两战。':'将保留这次判断。');
  el('next').disabled=n<2;
}
function grade(a,b){
  if(a.stop&&b.stop)return '都没过';
  if(a.stop)return '双瓣';
  if(b.stop)return '宽瓶';
  const d=goal?b.hp-a.hp:a.t-b.t;
  return d===0?'持平':bases[+(d>0)];
}
const pair=(h,p=line)=>card.states[h.n].modes[h.kit][p];
const brief=r=>r.stop?(r.stop===1?'首战败':'次战败'):(goal?r.hp+' 血':r.t+' 秒');
function box(r,h,b,best){
  return `<div class="result ${bases[b]===best?'best':''}"><h3>${bases[b]}${h.pick===b?' · 你选的':''}</h3>
  <div class="value ${r.stop?'bad':'good'}">${brief(r)}</div>
  <small>首战余血 ${r.first}</small>
  <small>次战入场 ${r.last===null?'—':r.after}</small>
  <small>次战余血 ${r.last??'—'}</small>
  <small>战后结余 ${r.stop?'—':r.hp+' / '+r.max}</small><small>用时 ${r.t} 秒</small></div>`;
}
function decisions(h,j){
  const a=pair(h),best=grade(...a),f=first[j];
  const original=pair(f)[f.pick],change=f.pick!==h.pick||f.kit!==h.kit;
  return `<section class="report"><div class="line"><h2>${j?'B':'A'} · ${label[h.n]}</h2><b class="good">${['持平','都没过'].includes(best)?best:best+'占优'}</b></div>
  <p>${kit[h.kit]}　·　${risk[h.why]}</p>
  <small>看路况前选了${bases[f.pick]}，${kit[f.kit]}。${change?'原计划在这一路会得到 '+brief(original)+'。':'保留了原计划。'}</small>
  <div class="tw">${a.map((r,k)=>box(r,h,k,best)).join('')}</div><small>同一种打法比较底座。当前目标为${objective()}。</small></section>`;
}
function timing(i){
  const [tick,sec,hit,next,last,win]=pivot[i];
  return `第 ${tick} 步出手 · 8.875 秒时${hit?'受击 7':'护盾挡下 7'}，带 ${next} 心血进下一战，${win?'赢下时还剩 '+last:'最后落败'}。每秒 120 个计算步。`;
}
function tempo(){
  return `<details id="tempo"><summary>为什么有 48 心血也会输？看同一局的四种出手节奏</summary>
  <p>编号 1424，保钱换双瓣，锤盾等盾退，巨坝接快攻。只调换编号 961 与 1424 的操作时点。密、疏指脚本检查能否出手的频率。</p>
  <table><thead><tr><th>首战 / 次战</th><th>8.875 秒受击</th><th>次战入场</th><th>次战余血</th></tr></thead><tbody>
  ${trace.map(r=>`<tr><td>${r[0]===961?'密':'疏'} / ${r[1]===961?'密':'疏'}</td><td>${r[4]}</td><td>${r[6]}</td><td class="${r[9]?'good':'bad'}">${r[9]?r[7]:'落败'}</td></tr>`).join('')}</tbody></table>
  <p>首战检查较疏时，第二次出手晚了，没挡住 7 点攻击。若第二战也查得疏，就在对手倒下前流尽。换宽瓶四种节奏均通过。这里不据此判断真人的操作能力。</p><p><b>只挪动第一锤</b>　保留最后一行的两张操作表，第二锤和第三锤仍在第 9 秒和 14.483 秒。请选择第一锤的时点。</p><div class="buttons" id="ticks">${pivot.map(([t,sec],i)=>`<button data-tick="${i}" aria-pressed="${press(!i)}">${sec} 秒</button>`).join('')}</div><p id="timed" aria-live="polite">${timing(0)}</p></details>`;
}
function table(){
  const h=final[focus];
  const rows=pairs.map((p,k)=>{
    const a=pair(h,k);
    return `<tr class="${line===k?'active':''}"><td>${lines[k]}</td><td>${brief(a[0])}</td><td>${brief(a[1])}</td><td>${grade(...a)}</td></tr>`;
  }).join('');
  const n=card.states[h.n].modes[h.kit].filter(a=>!a[h.pick].stop).length;
  return `<section class="audit"><div class="line"><h2>同一决定能走过哪些顺序？</h2><div class="buttons">
  ${final.map((x,k)=>`<button data-focus="${k}" aria-pressed="${press(focus===k)}">${k?'B':'A'} · ${label[x.n]}</button>`).join('')}</div></div>
  <p>锁定${bases[h.pick]}，${kit[h.kit]}。12 个顺序中走完 ${n} 个。各顺序出现概率未知。</p>
  <table><thead><tr><th>两战顺序</th><th>宽瓶</th><th>双瓣</th><th>本次占优</th></tr></thead><tbody>${rows}</tbody></table></section>`;
}
function report(){
  const check=line!==card.j;
  html('phase',`<div class="line"><h2>03　${check?'另试顺序':'原定顺序'}　·　${lines[line]}</h2><span>记录 ${card.i}　/　${objective()}</span></div>
   <div class="audit"><label>固定两份决定，换一组对手　<select id="line">${options(lines,line)}</select></label>
   ${check?'<button id="original">回到原定顺序</button>':''}</div>
   <small>${check?'此处只做事后复查，最初提示只对应原定顺序。':hint()+' 两次选择均已保留。'}</small>`);
  html('hands',final.map(decisions).join(''));
  html('actions',`<div class="buttons"><button id="save">导出我的决定</button><button id="retry">重试这组</button></div><button class="main" id="another">下一组</button>`);
  const other=card.states;
  html('more',`<div id="compare">${table()}</div><details><summary>如果我在第一幕换过一次盾，或者花过钱呢？</summary>
  <p>同一开局，固定锤盾等盾退，按上方选定的顺序结算。留杯另用锤牙。原型心血取第一幕结算后。</p>
  <table><thead><tr><th>第一幕</th><th>原型心血</th><th>宽瓶</th><th>双瓣</th></tr></thead><tbody>${Object.entries(other).map(([n,s])=>{
    const [w,d]=s.modes[s.v.cup?'fang':'shield'][line];
    return `<tr><td>${label[n]}</td><td>${s.v.blood}</td><td>${brief(w)}</td><td>${brief(d)}</td></tr>`;
  }).join('')}</tbody></table>
  <p>“关底换回旧盾”只改第一幕最后一战。“已精修五次”花 30 凝血。“绕路打过精英”多得 10 凝血、6 上限，还少去一次工坊。</p></details>${tempo()}`);
}
function save(){
  const pack=a=>a.map(h=>({history:label[h.n],before:card.states[h.n].v,base:bases[h.pick],kit:kit[h.kit],concern:risk[h.why],note:h.note,
    outcome:pair(h,card.j)[h.pick]}));
  const data={example:card.i,goal:objective(),beforeHint:pack(first),hint:hint(),afterHint:pack(final),route:lines[card.j],
    scope:'第一幕后为代用试算。重试可能已知结果。'};
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='milestone-'+card.i+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
document.addEventListener('input',e=>{
  const {prop,j}=e.target.dataset;if(prop)hands[+j][prop]=e.target.value;
});
document.addEventListener('change',e=>{
  if(e.target.id==='line'){line=+e.target.value;report();el('line').focus({preventScroll:true})}
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.tick!==undefined){
    document.querySelectorAll('[data-tick]').forEach(z=>z.setAttribute('aria-pressed',press(z===b)));
    el('timed').textContent=timing(+d.tick);
  }
  if(d.case!==undefined)reset(+d.case);
  if(d.goal!==undefined){
    goal=+d.goal;
    document.querySelectorAll('[data-goal]').forEach(x=>x.setAttribute('aria-pressed',press(+x.dataset.goal===goal)));
  }
  if(d.pick!==undefined){
    hands[+d.j].pick=+d.pick;
    b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',press(x===b)));progress();
  }
  if(d.focus!==undefined){focus=+d.focus;html('compare',table());document.querySelector('[data-focus="'+focus+'"]').focus({preventScroll:true})}
  if(b.id==='next'&&hands.every(h=>h.pick!==null)){
    if(phase===0)first=structuredClone(hands);else final=structuredClone(hands);
    phase++;render();scrollToPhase();
  }
  if(b.id==='original'){line=card.j;report()}
  if(b.id==='retry'||b.id==='another'){reset(b.id==='retry'?index:(index+1)%cards.length);scrollToPhase()}
  if(b.id==='save')save();
});
reset(0);
})();
