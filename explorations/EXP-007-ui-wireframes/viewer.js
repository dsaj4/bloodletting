'use strict';
const $=s=>document.querySelector(s),main=$('main');
const assets='../../workspaces/audiovisual-interaction/art/reference-cards/';
const pad=n=>String(n).padStart(2,'0');
const clock=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))+(Number.isInteger(t)?'':(t%1).toFixed(2).slice(1));
const labelTime=(k,t)=>'P'+sources[k].p+' '+clock(t);
const video=(k,t)=>'https://www.bilibili.com/video/'+sources[k].bv+'/?p='+sources[k].p+'&t='+Math.floor(t);
const link=(url,text)=>`<a href="${url}" target="_blank" rel="noopener">${text} ↗</a>`;
const dl=file=>`<a download href="${file}">SVG ↓</a>`;
const info=(h,p)=>`<div><h3>${h}</h3><p>${p}</p></div>`;
const legacy=[
 ['preview','战前 · 试摆','整备时，左边能看试摆提示，中间的合炉说明可以和己方格子对读。','敌方头像、情报、合炉说明挤在两瓶间，抬起物件时阅读距离较长。','把本次试摆的短说明放在己瓶外侧。合并与泄水的预览仍留在格子和路径上。'],
 ['warn','战斗 · 蓄势','第 8 层样本，两类效果都写在中央，1.3 秒很醒目。敌方有攻心和强灌，不能把两者压成一个伤害数。','视线要从中间回到左瓶判断哪些器物来得及。底部又重复「留意倒计时」，没有说明时差。','敌方容器附近给意图，己方底栏对齐重击与碎铃。B05 仅有单锤，双意图仍要另测。'],
 ['contribution','战后 · 归因','第 1 层战报替换右半，己瓶不动。悬停骨锤一行，左侧对应格子回亮。','能找到关键器物，下一步还想知道那次出手让对面的哪一项发生了变化。','保留原地回亮。可以给事件行补上受体结果，例如敌锤 −3 L、敌池 +3 L。回看只读历史，不回写战局。']
];
const slices=[
 ['整备','战前','先认落点，再看水会去哪里','上杯放在第 2 行第 3 列，满后左右各给 1 L/s。说明移到左外侧。虚线沿两路走到底池，开战后只有已接通处变实线。','按 B05 阵型示意，并非已确认母版中的 2×1 悬停案例。换位、合并和圣物风险仍需另画。'],
 ['留满','4.8 s','碎铃赶不上这一锤','重击剩 0.7 秒。两只下杯各有 2.8 / 4 L，照当前流量还需 1.2 秒。下方只比较下一击与碎铃，差 0.5 秒。','盾杯亮四角，表示已经能点。晚 0.5 秒只描述当前分流持续下去的结果，不替玩家决定是否开盾。'],
 ['已开盾','4.8 s','心脏仍在注水，断的是两条支路','这条分支在 4.5 秒已开盾，获得 7 点护盾，4 L 入底池。上杯回到 0.6 L，下杯各停在 2.5 L。','上杯还需 1.7 秒才能再分流，下杯再需 1.5 秒。碎铃预计 3.2 秒后满，比这次重击晚 2.5 秒。'],
 ['硬接','5.5 s','保住分流，心血剩 35 L','未点盾。自身流失后还有 49 L，再受 14 点重击。下杯各为 3.5 L，预计 6 秒时蓄满。','高处弧线落到心脏。旧倒计时撤掉，避免把刚结算的伤害当成下一击。'],
 ['挡下','5.5 s','保住 7 L 心血，两杯晚 2 秒','护盾抵掉 7 点，心血剩 42 L。上杯已有 2 L，两只下杯仍各 2.5 L，要等到 8 秒才满。','和硬接分支比较时，先看心旁的 35 与 42，再看下杯什么时候能用。'],
 ['震前','10.0 s','这次碎铃先满了','接续硬接分支。敌锤还有 1.0 秒，己方三杯全满。底栏把碎铃从估算改成已满。','“已满”是此刻事实。角标只落到能用的杯上，时差不能承担按钮功能。'],
 ['震断','10.0 s','旧预警撤下，敌锤和敌池分别改数','点碎铃后，敌锤 8 → 5 L，敌池 12 → 15 L，敌心 40 → 38 L。己池接回 4 L，下轨波形说明这是攻瓶。','空铃只留虚线余圈。下一击还未起手，底栏改报实际变化。'],
 ['补刀后','11.0 s','重新蓄水不等于已经起手','10.2 秒再用血刃。11 秒时敌心 31 L、锤内 7 L，旧重击没有发生。仍有 2 秒震洒保护。','照当前条件，11.5 秒才重新预警。此处刻意不提前亮起新的警报。']
];
const view={section:'V01',index:0,style:'pair',test:'time',split:50};
const rawIndex=(v,k)=>casesUI[v][4][k][0]-1;
function item(v,k){
  const card=studies[v],n=rawIndex(v,k),[key,t]=card.shots[n];
  return {key,t,card,original:assets+'evidence/'+card.slug+'/'+pad(n+1)+'.jpg',svg:'svg/'+card.id+'-'+(k+1)+'.svg',name:casesUI[v][4][k][1],note:casesUI[v][4][k][2]};
}
const switches=(items,act,cur)=>`<div class="seg">${items.map(([key,label])=>`<button data-action="${act}" data-v="${key}" aria-pressed="${cur===key}">${label}</button>`).join('')}</div>`;
function picture(src,title,detail=''){
  return `<figure><figcaption class="caption"><strong>${title}</strong>${detail}</figcaption><button data-action="zoom" class="art"><img src="${src}" alt="${title}"></button></figure>`
}
function pair(original,svg,src,real,wire){
  if(view.style==='single')return `<div class="solo">${picture(svg,wire,src)}</div>`;
  if(view.style==='wipe')return `<div class="solo"><div class="caption"><strong>原帧　/　拖动核对</strong>${src}<strong>灰度稿</strong></div><div class="wipe" style="--at:${view.split}%"><img src="${original}" alt="${real}"><img class="cover" src="${svg}" alt="${wire}"><div class="rail"></div><input type="range" min="0" max="100" value="${view.split}" aria-label="原帧和灰稿分界"></div></div>`;
  return `<div class="double">${picture(original,real,src)}${picture(svg,wire,'<span>结构估绘 · 可编辑</span>')}</div>`
}
function refs(old){
  const k=view.index, v=old?0:parseInt(view.section.slice(1),10)-1;
  const [theme,fixed,borrow,record,arr]=casesUI[v], it=item(v,k),o=legacy[old?k:0];
  const name=old?'赤潮圣堂':it.card.name;
  const svg=old?'svg/current-'+k+'.svg':it.svg;
  const orig=old?'../../prototypes/first-playable/evidence/'+o[0]+'.png':it.original;
  const src=old?link(orig,'查看实机图'):link(video(it.key,it.t),labelTime(it.key,it.t));
  const title=old?o[1]:it.name;
  const buttons=old?legacy.map(x=>[x[1],'原型实机']):arr.map((a,i)=>{let z=item(v,i);return [a[1],labelTime(z.key,z.t)]});
  return (old?'':`<div class="switch">${studies.map((c,n)=>`<a href="#${c.id}" aria-current="${v===n}"><span class="num">${c.id}</span>${c.name}</a>`).join('')}</div>`)+
    `<section class="top"><div class="topic"><h2>${name}</h2><span class="lead">${old?'第一幕可玩原型 · 三处现有界面':theme}</span></div>
    <div class="tools">${switches([['pair','并排核对'],['wipe','滑动叠合'],['single','只看灰稿']],'style',view.style)}${dl(svg)}</div></section>
    ${pair(orig,svg,src,'实机　/　'+title,'灰度结构　/　'+title)}
    <div class="order" style="--n:${buttons.length}">${buttons.map(([txt,at],j)=>`<button class="step" data-action="step" data-v="${j}" aria-pressed="${k===j}"><strong><span class="num">${pad(j+1)}</span>${txt}</strong><time>${at}</time></button>`).join('')}</div>
    <div class="reading">${info(old?'现有做法':'看这一刻',old?o[2]:it.note)}${info(old?'要核对的问题':'跨时刻观察',old?o[3]:record)}${info(old?'试改建议':'带回 Bloodletting',old?o[4]:borrow)}</div>
    <div class="row footline"><span>${old?'三个独立样本，层数与阵型不同。图中缩写和简化图表用于定位。':fixed}</span><div class="actions">${old?link('../../prototypes/first-playable/README.md','原型说明'):link(assets+'index.html#'+it.card.id+'/'+(rawIndex(v,k)+1),'原设计卡')}<a href="${old&&k===2?'#review/1':'#trial/'+(old&&k===0?0:1)}">看本作试排 →</a></div></div>
    <div class="legend"><span><i style="background:#343434"></i>底面与框架</span><span><i style="background:#898989"></i>常驻内容</span><span><i style="background:#ddd"></i>重点与可读面</span><span>·　细线代替段落，菱形代替图案。亮度、简写与占位图标为分析标记。</span></div>`
}
function trial(){
  const i=view.index,s=slices[i],mode=view.test;
  const normal='svg/trial-'+i+'.svg',plain=i?'svg/plain-'+i+'.svg':normal;
  const pick=mode==='plain'?plain:normal;
  const region=`<div class="top"><div class="topic"><h2>双瓶试排</h2><span class="lead">同一组点击位置　/　B05 固定战局</span></div>
  <div class="tools">${switches([['time','显示时差'],['plain','基础底栏'],['ab','只改底栏'],['diff','同刻两分支']],'test',mode)}<a href="#review/1">事件回看</a>${dl(pick)}</div></div>
  <div class="chips">${slices.map(([name,t],j)=>`<button data-action="step" data-v="${j}" aria-pressed="${i===j}"><time>${t}</time>${name}</button>`).join('')}</div>`;
  let content='';
  const show=(j,name)=>picture('svg/trial-'+j+'.svg',name,dl('svg/trial-'+j+'.svg'));
  if(mode==='ab'&&i){
    content=`<div class="double">${picture(plain,'A　/　基础底栏',dl(plain))}${show(i,'B　/　底栏增加事件与结果')}</div>
    <div class="reading">${info('控制变量','两图上方使用完全相同的图层、战局和读数。仅更换底部 106 像素，比较能否在两秒内说清先后。')}${info(s[2],s[3])}${info('需要反证',s[4])}</div>`
  }else if(mode==='diff'&&i>0&&i<7){
    const first=i%2?i:i-1,one=slices[first],two=slices[first+1];
    content=`<div class="double">${show(first,one[1]+'　/　'+one[0])}${show(first+1,two[1]+'　/　'+two[0])}</div>
    <div class="reading">${info(one[2],one[3])}${info(two[2],two[3])}${info('同刻核对',first===1?'4.5 秒提前开盾，4.8 秒看到的预计蓄满时间就从 1.2 秒推迟到 3.2 秒。':first===3?'5.5 秒时心血相差 7 L。下游首次可用时刻由 6 秒推迟到 8 秒。':'两边属于同一次点按的前后。检查旧预警有没有消失，能否看出 3 L 流向哪里。')}</div>`;
  }else{
    const next=[1,2,4,5,3,6,7,1][i],go=['看开战后','看提前开盾分支','看挡下结果','看第二次预警','对照硬接结果','查看点铃后','看补刀后','回到第一次预警'][i];
    content=`<div class="board">${picture(pick,s[1]+'　/　'+s[0],'<span>1600 × 900　·　灰度试排</span>')}
    <aside class="side"><div><div class="over">B05　/　${pad(i+1)} OF 08</div><h2>${s[2]}</h2><p>${s[3]}</p>
    <button class="btn hot" data-action="step" data-v="${next}">${go} →</button></div>
    <section>${info(i?'读图检查':'适用范围',s[4])}${i?'<button class="btn" data-action="test" data-v="ab">对照两版底栏</button>':'<a class="btn" href="#current/0">看现版整备</a>'}</section></aside></div>`
  }
  return region+content+`<div class="footline row"><span>战局切片仅供审图。前两组分支从 4.5 秒分开，10 秒起接续硬接分支。整备与补刀后各只有一个样本。</span>
    <div class="actions"><a href="#current/1">现版预警</a><a href="#V04/1">触发来源</a><a href="#V06/3">目标回执</a></div></div>
    <div class="reading">${info('保留','左右双瓶、心脏直挂、原型的方格坐标和两条作用路径。满杯亮四角，底池与杯内充能分开看。')}
    ${info('改动','预警靠近敌方来源，底栏并列下一击与碎铃。解除后改报实际结果。上方弧线攻心，下方波形攻瓶。')}
    ${info('尚待验证','底栏会不会拉远视线？多只碎铃或多个敌方意图同时出现时，单一时间差可能误导。只在这道单锤题里试用。')}</div>`
}
function gallery(sheet=false){
  return `<div class="${sheet?'sheet':''}">${sheet?'<div class="print-title"><div class="over">BLOODLETTING　/　07</div><h2>六款实机 · 界面灰度图谱</h2><span class="small">按操作阶段选帧　/　每行从左往右读　/　间隔不等</span></div>':'<div class="top"><h2>六款实机 · 24 个界面时刻</h2><div class="tools"><a href="overview.png">查看长图 ↗</a><a href="#trial/1/ab">对照本作底栏 →</a></div></div>'}
  ${studies.map((c,v)=>`<div class="map-title"><h3><span class="num">${c.id}</span>${c.name}</h3><p>${casesUI[v][0]}</p></div>
    <div class="archive">${casesUI[v][4].map((_,k)=>{const x=item(v,k);return `<a href="#${c.id}/${k}"><img src="${x.svg}" alt="${x.name}"><span class="plate-label">${x.name}<time>${labelTime(x.key,x.t)}</time></span></a>`}).join('')}</div>`).join('')}</div>`
}
function review(){
  const i=view.index,f='svg/review-'+i+'.svg';
  const steps=['5.5 秒　敌锤落下','10.0 秒　碎铃震断','10.2 秒　血刃接续'];
  return `<div class="top"><div class="topic"><h2>片段回看</h2><span class="lead">B05　/　硬接分支　/　非终局</span></div><div class="tools"><a href="#current/2">现版复盘 ↗</a><a href="#trial/6">回到试排</a><span id="review-link">${dl(f)}</span></div></div>
  <div class="board"><div class="review-shot"><button class="art" data-action="zoom"><img id="replay" src="${f}" alt="片段回看"></button>
  ${steps.map((t,n)=>`<button class="hit" data-v="${n}" data-action="event" aria-label="${t}" style="top:${(256+112*n)/9}%"></button>`).join('')}</div>
  <div class="side"><div><div class="over">EVENTS　/　03</div><h2>让事件指回原位</h2><p>把鼠标移到图中事件行，或点击下方按钮。先看哪一件回亮，再核对作用落在哪里。</p>
  <div class="event-buttons">${steps.map((t,n)=>`<button class="btn" data-action="event" data-v="${n}" aria-pressed="${i===n}">${t}</button>`).join('')}</div></div>
  <section>${info('回看范围','前两行显示事件结算时的切片。第三行显示 11 秒时的已知状态，血刃在 10.2 秒释放。没有生成中间过程或虚构终局。')}</section></div></div>
  <div class="reading">${info('沿用','保留现版左侧的原瓶与悬停回亮。右侧事件行解释当时的结果。')}${info('补充','在真实战报中应作为贡献条下的展开内容。终局胜因、死因与原有贡献概览继续保留。')}${info('检查','让人从 10 秒一行指出是谁阻止了重击，3 L 到了哪里，再看是否能区分创击与自流。')}</div>`
}
function chooseEvent(n){
  view.index=n;
  const f='svg/review-'+n+'.svg';
  $('#replay').src=f;$('#review-link').innerHTML=dl(f);
  document.querySelectorAll('.event-buttons button').forEach((b,j)=>b.setAttribute('aria-pressed',String(n===j)));
  history.replaceState(null,'','#review/'+n)
}
main.addEventListener('pointerover',e=>{if(e.target.matches('.hit')&&e.pointerType==='mouse')chooseEvent(+e.target.dataset.v)});
function route(){
  const [id,step,mode]=location.hash.slice(1).split('/');
  view.section=/^V0[1-6]$/.test(id)||['current','trial','review','gallery','sheet'].includes(id)?id:'V01';
  const v=view.section;
  const n=v==='trial'?8:['current','review'].includes(v)?3:4;
  view.index=Number.isInteger(+step)&&+step>=0&&+step<n?+step:(v==='trial'?1:0);
  view.test=['time','plain','ab','diff'].includes(mode)?mode:'time';
  if(v==='trial'&&(view.index===0||view.test==='diff'&&view.index===7))view.test='time';
  if($('dialog').open)$('dialog').close();
  paint();window.scrollTo(0,0)
}
function paint(){
  const v=view.section,i=view.index;
  document.body.classList.toggle('printing',v==='sheet');
  document.querySelectorAll('nav a').forEach((a,j)=>a.setAttribute('aria-current',String(j===(['trial','review'].includes(v)?2:v==='current'?1:v==='gallery'?3:0))));
  main.innerHTML=v==='review'?review():v==='trial'?trial():v==='gallery'||v==='sheet'?gallery(v==='sheet'):refs(v==='current');
  const next='#'+v+(v==='gallery'||v==='sheet'?'':'/'+i+(v==='trial'?'/'+view.test:''));
  if(v==='trial') document.querySelectorAll('[data-action="test"]').forEach(b=>b.disabled=i===0||(b.dataset.v==='diff'&&i===7));
  if(location.hash!==next)history.replaceState(null,'',next)
}
function step(n){
  view.index=n;
  if(view.section==='trial'&&(!n||(n===7&&view.test==='diff')))view.test='time';
  paint()
}
function toggleTest(mode){
  if(view.index===0||(mode==='diff'&&view.index===7))return;
  view.test=mode;paint()
}
document.addEventListener('click',e=>{
  if(e.target===$('dialog')){$('dialog').close();return}
  const b=e.target.closest('[data-action]');if(!b)return;
  const {action,v}=b.dataset;
  if(action==='zoom'){
    $('#large').innerHTML=b.querySelector('img').outerHTML+(b.closest('figure')?.querySelector('figcaption')?.outerHTML||'');
    $('dialog').showModal();return
  }
  if(action==='close'){$('dialog').close();return}
  if(action==='event'){chooseEvent(+v);return}
  if(action==='step')step(+v);
  if(action==='test')toggleTest(v);
  if(action==='style'){view.style=v;paint()}
  if(e.detail===0)$(`[data-action="${action}"][data-v="${v}"]`)?.focus({preventScroll:true})
});
main.addEventListener('input',e=>{if(e.target.type==='range'){
  view.split=e.target.value;$('.wipe').style.setProperty('--at',view.split+'%')
}});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='INPUT'||$('dialog').open||['gallery','sheet'].includes(view.section))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();const n=view.section==='trial'?8:['current','review'].includes(view.section)?3:4;
    step((view.index+n+(e.key==='ArrowLeft'?-1:1))%n)
  }
});
window.addEventListener('hashchange',route);
route();
