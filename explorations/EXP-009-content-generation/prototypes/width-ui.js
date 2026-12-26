'use strict';
(()=>{
  const $=id=>document.getElementById(id);
  const names={now:'宽瓶 · 满就打',wait:'宽瓶 · 等到底排',turn:'标准 · 竖副锤等到 7 秒',
    double:'标准 · 双锤合炉',roll:'宽瓶 · 双锤合炉',skill:'标准 · 工坊精修三次',camp:'标准 · 两次休整和一次工坊精修',guard:'标准 · 锤盾等到 6.6 秒',trade:'标准 · 熔副锤精修五次',
    pass:'标准 · 弃首奖精修五次',balanced:'宽瓶 · 两侧各三格',joined:'宽瓶 · 六格合炉',
    fastPre:'宽瓶 · 前战双锤带刃，关底等水'};
  const fmt=x=>x.toFixed(3),secs=x=>fmt(x)+' 秒',line=c=>(14+c.runs.wait.spec.extra)*60;
  let current=WIDTH[0],alt='now';
  function replay(r,ops){
    const f=BL.fight(r.spec,BL.enemy('boss'));
    for(const t of ops){
      f.advance(t);
      if(f.done)break;
      const g=f.me.groups.filter(BL.full).sort((a,b)=>b.hit-a.hit||a.id-b.id)[0];
      if(g)f.click(g.id);
      if(f.done)break;
    }
    if(!f.done)f.advance(35);
    const shots=f.events.filter(e=>!e.side&&e.type==='fire');
    const first=shots[0],claws=f.events.filter(e=>e.side&&e.type==='fire'&&[4,6].includes(e.uid));
    const ready=f.events.find(e=>!e.side&&e.type==='ready'&&e.uid!==first?.uid);
    return {f,first,claws,shots,ready};
  }
  function fixed(start,gap){
    const times=[];
    for(let k=start;k<=4200;k+=gap)times.push(k/120);
    return times;
  }
  function switched(c){
    const {spec}=c.runs.wait,extra=1-spec.extra;
    return replay({spec:{...spec,extra}},c.clock.filter(t=>t>=7+extra/2));
  }
  const historic=r=>replay(r,r.seq.map(t=>Math.round(t*120)/120));
  const trial=(c,k,mode)=>replay(c.runs.wait,mode==='replay'?
    c.clock.filter(t=>t>=k/120):fixed(k,Number(mode)));
  // Replaying the saved click times must give the same ending as the complete act.
  function verify(){
    let n=0;
    function check({f},time,left,win){
      if(!f.done||fmt(f.t)!==fmt(time)||fmt(f.me.hp)!==fmt(left)||f.win!==win)
        throw Error('战斗与记录不符 '+[f.t,time,f.me.hp,left]);
      n++;
    }
    for(const c of WIDTH){
      const twin=switched(c),match=c.pair[1-c.runs.wait.spec.extra];
      if(!twin.f.win||match.beat!==(twin.claws.length===0)||
        match.ts.join()!==twin.shots.map(e=>+fmt(e.t)).join())throw Error('行容量对照不符');
      for(const r of Object.values(c.runs))check(historic(r),r.time,r.left,r.win);
      for(const [k,gap,...val] of c.checks)check(trial(c,k,gap),...val);
    }
    document.documentElement.dataset.verified=String(n);
  }
  function bottle({f,first}){
    const {w,h,row,groups}=f.me,u=31,y=176,start=190-w*u/2,top=y-h*u,mid=190;
    const height=(first?.pool||0)/row*u;
    const svg=[`<svg viewBox="0 0 380 196" role="img" aria-label="首击后瓶底有 ${fmt(first?.pool||0)} 升，满一行 ${row} 升">
      <rect x="${start}" y="${top}" width="${w*u}" height="${h*u}" fill="#100d12"/>
      <rect x="${start}" y="${y-height}" width="${w*u}" height="${height}" fill="#8d3545"/>
      <path d="M${mid} 5V${top-7}m-4 -4l4 4 4 -4" stroke="#ff947c" stroke-width="2" fill="none"/>
      <text x="${mid+10}" y="${top-7}" font-size="12" fill="#ffb4a4">常搏</text>`];
    for(let i=0;i<=w;i++)svg.push(`<path d="M${start+i*u} ${top}V${y}" stroke="#66514e"/>`);
    for(let i=0;i<=h;i++)svg.push(`<path d="M${start} ${y-i*u}h${u*w}" stroke="#66514e"/>`);
    for(const g of groups)for(const p of g.parts){
      const cells=BL.cells(p),x=start+(p.x-1)*u;
      const a=1+Math.max(...cells.map(c=>c[0]))-p.x,b=1+Math.max(...cells.map(c=>c[1]))-p.y;
      const z=y-(p.y-1+b)*u;
      const color=g.id===first?.uid?'#f4c887':'#9cddd0';
      svg.push(`<rect x="${x+2}" y="${z+2}" width="${u*a-4}" height="${u*b-4}" rx="4" fill="#21161a" fill-opacity=".72" stroke="${color}" stroke-width="1.4"/>
        <text text-anchor="middle" x="${x+a*u/2}" y="${z+b*u/2+5}" fill="${color}" font-size="14">${({1:'刃',2:'盾',5:'锤'})[p.n]}</text>`);
    }
    svg.push(`<path d="M${start-9} ${y-u}h${w*u+18}" stroke="#f8d190" stroke-dasharray="4 4"/>
      <text x="${start+w*u+12}" y="${y-u+4}" fill="#f8d190" font-size="13">${row} L</text>
      <path d="M${start-3} ${y-height}h${w*u+6}" stroke="#ff9887" stroke-width="2"/>
      <text x="${start-7}" y="${y-height+4}" text-anchor="end" fill="#ffb6a7" font-size="13">${fmt(first?.pool||0)}</text></svg>`);
    return svg.join('');
  }
  function panel(target,title,x){
    const {first,f,claws,ready,shots}=x;
    const good=f.win&&!claws.length;
    const stats=[['首击后底池',fmt(first?.pool||0)+' / '+f.me.row+' L'],
      ['出手秒数',shots.map(s=>fmt(s.t)).join(' · ')||'无'],
      [f.me.groups.length===1?'炉数':'副炉首次蓄满',f.me.groups.length===1?'一炉':ready?secs(ready.t):'未满'],
      ['结算余血',f.me.hp.toFixed(2)+' / '+f.me.max]];
    $(target).innerHTML=`<div class="bar"><h3>${title}</h3><span class="label">${f.me.w} × ${f.me.h}　首击后</span></div>
      ${bottle(x)}<div class="bar result ${good?'good':'bad'}"><span class="big">${secs(f.t)}${f.win?'胜':'败'}</span><span>${claws.length?'双爪已出手':good?'避开双爪':'未过关'}</span></div>
      <div class="summary">${stats.map(([a,b])=>`<span>${a}</span><span>${b}</span>`).join('')}</div>`;
  }
  function table(){
    const heads=['上一战','关底','整幕','余血','凝血','出手'];
    $('paths').innerHTML=Object.entries(current.runs).map(([k,r])=>{
      const cells=[fmt(r.pre),fmt(r.time)+(r.win?'':' 败'),fmt(r.all),r.left.toFixed(2),r.gold,r.taps];
      return `<tr><td><button data-k="${k}">${names[k]}</button></td>${cells.map((v,j)=>`<td data-label="${heads[j]}">${v}</td>`).join('')}</tr>`;
    }).join('');
  }
  function draw(){
    const step=+$('delay').value,mode=$('mode').value,rim=line(current);
    $('mark').style.left=((rim-720)/3)+'%';
    $('mark').textContent='底排 '+rim/120+' 秒';
    $('sec').textContent=secs(step/120);
    $('delay').setAttribute('aria-valuetext',secs(step/120));
    const x=trial(current,step,mode),other=alt==='switch'?switched(current):historic(current.runs[alt]);
    const title=alt==='switch'?'试算 · 每行改为 '+other.f.me.row+' L':names[alt];
    $('help').textContent=(mode==='replay'?'滑杆指定从何时开始检查。原记录的下一次机会在 '+secs(x.first.t)+'。':
      '从指定时刻开始，每 '+Number(mode)/120+' 秒检查一次。')+' 每次最多出一锤。水位差一步会切到 0.2 秒间隔。';
    panel('mine','试摆 · 宽瓶分炉',x);
    panel('other',title,other);
    const water=x.first.pool,row=x.f.me.row,early=water<row-1e-7;
    const why=early?'首击后差 '+fmt(row-water)+' L。副炉要等巨炮灌水才开始抽水。':
      '溢出的 '+fmt(water-12)+' L 加上释放的 12 L，够到 '+row+' L。两炉同时开始抽水。';
    const third=x.shots[2]?.t;
    const margin=third==null?'未能出完三锤。':third>=11.375?
      '第三锤落在双爪之后，晚了 '+secs(third-11.375)+'。同一刻也由敌方先动。':
      '第三锤比双爪早 '+secs(11.375-third)+'。';
    const delta=x.f.t-other.f.t;
    $('conclusion').innerHTML=`<h2>${early?'第一锤打早了':x.claws.length?'水够了，出手来不及':'两个炉子都赶上了'}</h2>
      <p>${why}${margin}</p><p class="note">对照「${title}」用原记录的节奏。${alt==='switch'?'另一行容量也等到淹过底排，仅供试算。':''}${x.f.win&&other.f.win?
        Math.abs(delta)<1e-6?'两边同时过关。':'试摆'+(delta<0?'快 ':'慢 ')+secs(Math.abs(delta))+'。':'有一边未过关。'}</p>`;
    for(const b of $('buttons').querySelectorAll('button'))b.setAttribute('aria-pressed',b.id==='swap'?alt==='switch':step===positions()[b.dataset.t]);
    for(const b of $('paths').querySelectorAll('button')){
      b.setAttribute('aria-pressed',alt===b.dataset.k);
      b.closest('tr').classList.toggle('sel',alt===b.dataset.k);
    }
  }
  const positions=()=>({now:720,before:line(current)-1,rim:line(current),late:960});
  function reset(){
    current=WIDTH[$('seed').selectedIndex];alt='now';
    $('delay').value=line(current);$('mode').value='replay';
    table();draw();
  }
  $('seed').innerHTML=WIDTH.map(c=>`<option value="${c.i}">${c.i} · ${c.runs.wait.spec.extra?'有印记 15 L':'无印记 14 L'}</option>`).join('');
  $('seed').onchange=reset;$('mode').onchange=draw;
  $('delay').oninput=draw;$('reset').onclick=reset;
  $('swap').onclick=()=>{
    $('delay').value=line(current);$('mode').value='replay';
    alt=alt==='switch'?'now':'switch';draw();
  };
  $('buttons').onclick=e=>{
    if(!e.target.dataset.t)return;
    if(e.target.dataset.t==='before')$('mode').value='24';
    $('delay').value=positions()[e.target.dataset.t];draw();
  };
  $('paths').onclick=e=>{
    if(!e.target.dataset.k)return;
    alt=e.target.dataset.k;draw();
    if(innerWidth<721)$('other').scrollIntoView({block:'start'});
  };
  reset();verify();
})();
