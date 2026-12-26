'use strict';
(()=>{
const el=id=>document.getElementById(id);
const names=['保钱','留獠牙','精修一次','精修五次','绕去精英','关底换盾'];
const which=['宽腹圣坛瓶','双瓣裂心'];
const notes=['首奖折现，库存只留初始盾','少拿 5 凝血，第一幕全程留仓','第一幕花 6，骨锤创击加 1','第一幕花 30，骨锤创击加 5','改走 6B，另得 10 凝血与 6 上限','只在关底用初始盾替下血刃'];
const ids=['seed','rate','line','shop','plan'];
const presets=[
  [0,0,0,2,0,1,false],[1,0,0,2,1,2,false],[0,2,0,0,1,3,false],
  [2,0,0,2,0,1,true],[3,0,0,2,0,1,false]
];
const num=n=>Number(n.toFixed(2)).toString();
const amount=n=>Number(n.toFixed(3)).toString();
const stop=v=>v[6]==='1'?'首战败':'次战败';
const won=v=>v[6]==='W';
let goal=false,right=1;
function choose([a,b]){
  if(!won(a))return won(b)?1:-1;
  if(!won(b))return 0;
  const delta=goal?b[10]-a[10]:a[7]-b[7];
  return delta===0?-2:delta>0?1:0;
}
const show=p=>p===-1?'都没过':p===-2?'两边相同':p?'双瓣':'宽瓶';
function card(v,b,best){
  const [heal,hp,max,mark,gold,cost,status,sec,coins,endMax,endHp,taps,x,y]=v;
  const val=won(v)?(goal?amount(endHp)+' 心血':amount(sec)+' 秒'):stop(v);
  const second=won(v)?(goal?'用时 '+amount(sec)+' 秒':'结余 '+amount(endHp)+' / '+endMax):'停在 '+amount(sec)+' 秒';
  const report=(n,z)=>!z?'未开战':['锤盾','锤刃','锤牙'][z[0]]+' · '+(status===n?'落败':amount(z[4]));
  const stage=!b?(mark?' · 有印':' · 无印'):(max===60?' · 有印':' · 无印');
  return `<div class="box ${b===best?'best':''}"><h3>${which[b]}</h3>
  <small>入场 ${amount(hp)} / ${max}<span class="mark">${stage}</span></small>
  <div class="value ${won(v)?'':'lost'}">${val}</div>
  <small>${second}</small><meter aria-label="结算后心血" max="${endMax}" value="${endHp}"></meter>
  <dl><dt>首战余血</dt><dd>${report('1',x)}</dd>
  <dt>次战余血</dt><dd>${report('2',y)}</dd>
  <dt>补精修</dt><dd>${cost?'−'+cost:status==='1'&&el('shop').selectedIndex===1?'未到店':'0'}</dd>
  <dt>凝血结余</dt><dd>${won(v)?coins:'—'}</dd></dl></div>`;
}
function render(){
  const [seed,t,l,a,m]=ids.map(k=>el(k).selectedIndex),i=el('seed').value;
  const live=el('use').checked;
  const raw=CARRY.idx[[i,l,t,a,m].join('/')].map(p=>p.map(k=>CARRY.data[k]));
  const rows=raw.slice(0,6),states=CARRY.states[i];
  if(live)rows[1]=raw[6];
  el('time').setAttribute('aria-pressed',String(!goal));el('hp').setAttribute('aria-pressed',String(goal));
  document.querySelectorAll('[data-case]').forEach((b,j)=>b.setAttribute('aria-pressed',String(
    live&&presets[j].join() ===[seed,t,l,a,m,right,goal].join())));
  const x=choose(rows[0]),y=choose(rows[right]),r=rows[right];
  const subject=names[right];
  const changed=x>=0&&y>=0&&x!==y;
  const heading=`保钱 → ${show(x)}　 /　${subject} → ${show(y)}`;
  let note=changed?'同一个目标，第一幕带来的不同条件改变了选择。':'在这组条件下，先看两条路是否都能活着走完。';
  if(y>=0&&r.every(won)){
    const dt=num(Math.abs(r[0][7]-r[1][7])),dh=num(Math.abs(r[0][10]-r[1][10]));
    const comparison=(a,b)=>a===b?'两者结余相同':show(+(b>a))+'多留 '+dh+' 心血';
    note='选“'+subject+'”时两边都能过。'+(r[0][7]===r[1][7]?'两者用时相同':show(+(r[1][7]<r[0][7]))+'快 '+dt+' 秒')+'，'+comparison(r[0][10],r[1][10])+'。';
  }
  if(right===1&&!live)note='同一套旧器物得到了同样的战果，留仓额外占一格，首奖少收 5 凝血。勾选上场再看。';
  if(right===3&&t===2&&a===0)note='两边都回满。保钱组进店付 30 后，装备、心血、库存和余钱完全相同。把工坊移到两战之间再看。';
  if(right===2&&i==='525'&&t===0&&l===0&&m===1&&a===2)note='看宽瓶。精修一次让巨坝少打一次。把打法改成先锤刃再锤盾，试试能否把钱省下。';
  if(right===1&&live&&i==='735'&&t===0&&l===0&&m===0&&a===2&&!goal)note+=' 在下表选“关底换盾”，这次多带 7 心血也没能用双瓣打完。';
  el('insight').innerHTML=`<b>${heading}</b><p>${note}</p>`;
  el('cards').innerHTML=[0,right].map(n=>{
    const p=rows[n],best=choose(p);
    return `<section><div class="spread"><h2>${names[n]}</h2><span class="win">${show(best)}</span></div>
    <small>${notes[n]} · 试算回充至 ${amount(p[0][0])}</small>
    <div class="pair">${p.map((v,b)=>card(v,b,best)).join('')}</div></section>`;
  }).join('');
  const view=v=>won(v)?`<span class="win">${amount(v[7])} 秒 · <span class="measure">${amount(v[10])} 血</span></span>`:`<span class="lost">${stop(v)}</span>`;
  const columns=['行程','关底余血','原型回充后','凝血','换宽瓶','换双瓣'];
  el('ledger').innerHTML=rows.map(([w,d],n)=>{
    const [hp,back,cap,gold]=states[n];
    return '<tr class="'+(n===right?'bk':'')+'">'+[
      n?`<button data-origin="${n}" aria-pressed="${n===right}">${names[n]}</button>`:'保钱 · 固定',
      amount(hp),amount(back)+' / '+cap,gold,view(w),view(d)
    ].map((v,j)=>`<td data-h="${columns[j]}">${v}</td>`).join('')+'</tr>';
  }).join('');
  el('extra').textContent='编号 '+i+' 的首奖含獠牙。换底座回收 8 凝血。表中血量取第二战回充后绝对值，心血上限不同。';
}
function preset(j){
  const state=presets[j];
  ids.forEach((k,z)=>el(k).selectedIndex=state[z]);
  el('use').checked=true;right=state[5];goal=state[6];render();
}
document.querySelectorAll('[data-case]').forEach((b,j)=>b.onclick=()=>preset(j));
[...ids,'use'].forEach(id=>el(id).onchange=render);
el('ledger').onclick=e=>{
  const k=e.target.closest('button')?.dataset.origin;
  if(k){right=+k;render();el('ledger').querySelector('[data-origin="'+k+'"]').focus({preventScroll:true})}
};
el('reset').onclick=()=>{right=1;el('use').checked=true;render()};
el('time').onclick=()=>{goal=false;render()};
el('hp').onclick=()=>{goal=true;render()};
preset(0);
})();
