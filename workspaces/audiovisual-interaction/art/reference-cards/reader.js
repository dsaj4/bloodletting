'use strict';
const $ = s=>document.querySelector(s);
const main=$('#main'), zoom=$('#zoom'), {studies:all,sources:src,notes:guide}=window;
const two=n=>String(n).padStart(2,'0');
const clock=t=>two(Math.floor(t/60))+':'+two(Math.floor(t%60))+(Number.isInteger(t)?'':(t%1).toFixed(2).slice(1));
const img=(c,n)=>`evidence/${c.slug}/${two(n)}.jpg`;
const url=(k,t=0)=>`https://www.bilibili.com/video/${src[k].bv}/?p=${src[k].p}&t=${Math.floor(t)}`;
const ext=(href,txt)=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${txt} ↗</a>`;
const attr=(v,k='pressed')=>`aria-${k}="${!!v}"`;
const select=(arr,cur)=>arr.map((name,i)=>`<option value="${i+1}" ${i+1===cur?'selected':''}>${name}</option>`).join('');
const state={duo:false,which:0,spots:[[1,1],[5,1]],annotate:false,zone:0,gray:false};
function openRoute(){
  const p=location.hash.slice(1).split('/');
  state.duo=p[0]==='compare';
  const id=k=>Math.max(1,all.findIndex(c=>c.id===p[k])+1);
  const num=k=>Number.isInteger(+p[k])&&+p[k]>=1&&+p[k]<=10?+p[k]:1;
  state.spots[0]=state.duo?[id(1),num(2)]:[id(0),num(1)];
  if(state.duo) state.spots[1]=[id(3),num(4)];
  state.zone=0;state.which=0;
  draw();
}
function nav(){
  return '<nav aria-label="六款参考">'+all.map((c,i)=>`<button class="tab" data-do="card" data-no="${i+1}" ${attr(state.spots[0][0]===i+1,'current')}><img src="${img(c,1)}" alt=""><span><span class="mono">${c.id} / ${c.group==='空间'?'3D 空间':c.group}</span><strong>${c.name}</strong></span></button>`).join('')+'</nav>';
}
function caption(c,n,side){
  const [k,t,label]=c.shots[n-1];
  return `<div class="shotlabel"><div class="counter"><span class="mono">${two(n)} / 10</span><strong>${label}</strong>
  ${ext(url(k,t),`<time>P${src[k].p} ${clock(t)}</time>`)}</div><div class="arrows"><button class="arrow" data-do="prev" data-side="${side}" aria-label="上一帧">←</button><button class="arrow" data-do="next" data-side="${side}" aria-label="下一帧">→</button></div></div>`;
}
function plate(c,n,side){
  const zones=state.annotate&&!state.duo&&n===1?c.zones.map(([title,x,y,w,h],i)=>`<span class="zone ${state.zone===i+1?'active':''}" ${state.zone&&state.zone!==i+1?'hidden':''} style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"><b>${i+1}</b></span>`).join(''):'';
  const film=c.shots.map(([k,t,label],i)=>`<button data-do="frame" data-side="${side}" data-no="${i+1}" ${attr(n===i+1)} title="${label} · P${src[k].p} ${clock(t)}"><img src="${img(c,i+1)}" alt="${label}"><span>${state.duo?two(i+1):clock(t)}</span></button>`).join('');
  return `<div class="art"><button class="zoomBtn" data-do="zoom" data-side="${side}" aria-label="放大${c.name} · ${c.shots[n-1][2]}"><img src="${img(c,n)}" style="aspect-ratio:${c.measure.size.join('/')}" alt="${c.name} · ${c.shots[n-1][2]}"></button>${zones}</div>
  ${caption(c,n,side)}<figcaption aria-live="polite">${c.shots[n-1][3]}</figcaption>
  <div class="film">${film}</div>`;
}
function panel(c,n){
  const mark=n===1 && state.annotate;
  return `<aside><div class="meta">${c.id}　/　${src[c.key].en.toUpperCase()}</div>
    <h2>${c.theme}</h2><p>${c.answer}</p>
    <div class="rule row"><strong>主图分区</strong><button class="smallbtn" data-do="annotate" ${attr(mark)}>${mark?'查看原帧':(n===1?'显示全部标注':'回主图看标注')}</button></div>
    <div class="zlist">${c.zones.map(([title,,,,,note],i)=>`<button data-do="zone" data-no="${i+1}" ${attr(mark&&state.zone===i+1)}><b>${two(i+1)}</b><div><strong>${title}</strong><small>${note}</small></div></button>`).join('')}</div>
    <div class="jump"><a href="#seq" data-do="scroll" data-to="seq">动作拆解 ↓</a><a href="#essay" data-do="scroll" data-to="essay">读设计卡 ↓</a><a href="#idea" data-do="scroll" data-to="idea">试画建议 ↓</a></div></aside>`;
}
function measures(c){
  const m=c.measure;
  return `<div class="note"><div><h3>主图明暗与色样</h3>
    <div class="colors">${m.colors.map(x=>`<span style="--color:${x}"><i></i>${x}</span>`).join('')}</div>
    <div class="small">暗部 ${m.dark}%　·　亮部 ${m.light}%　·　${m.size.join(' × ')} px</div></div>
    <div><div class="meta">图 03 → 06　/　各区变化占比</div><div class="stats">${m.change.map((d,i)=>`<small>${['左侧','中央','右侧'][i]}<strong>${d}%</strong></small>`).join('')}</div><p>${c.reading}</p>
    <details class="detail"><summary>取色与计算方法</summary><p>${guide.luma}</p><p>${guide.delta}</p></details></div></div>`;
}
function credit(c){
  const keys=[...new Set(c.shots.map(s=>s[0]))];
  return `<div class="credit">${keys.map(k=>ext(url(k),`${src[k].author} · ${src[k].bv} P${src[k].p}`)).join('')}
    ${ext('https://store.steampowered.com/app/'+src[c.key].app+'/',src[c.key].en)}<a href="${c.id}-${c.slug}.md">文字版 ↗</a>
    <p>${c.scope}</p></div>`;
}
function single(c,n){
  const seq=c.sequence||[3,4,5,6];
  return nav()+`<div class="focus" id="study"><figure>${plate(c,n,0)}</figure>${panel(c,n)}</div>
    <article id="seq"><div class="row section-title"><div><div class="meta">动作拆解　/　${two(seq.length)} 个时刻</div><h2>${c.chain}</h2></div>
    <span class="small">按录像顺序排列　·　点击截帧回到主图</span></div>
    <div class="sequence" style="--ratio:${c.measure.size.join('/')}">${seq.map(i=>{
      const [k,t,label,note]=c.shots[i-1];
      return `<button data-do="jump" data-no="${i}" ${attr(n===i)}><img src="${img(c,i)}" alt="${label}"><span><time>${clock(t)}</time>　${label}</span><small>${note}</small></button>`;
    }).join('')}</div></article>
    <article id="essay"><div class="meta">设计解读　/　${c.tag}</div><h2>${c.question}</h2>
    <div class="editorial">${c.essay.map(([title,txt])=>`<div><h3>${title}</h3><p>${txt}</p></div>`).join('')}${measures(c)}</div></article>
    <section class="idea" id="idea"><div class="meta">BLOODLETTING　/　待试验</div><h2>${c.transfer}</h2>
    <p><b>可编辑分层</b>${c.layers}</p><p><b>怎么检查</b>${c.probe}</p><p><b>取舍</b>${c.limit}</p>
    <div class="jump"><a href="../../../../explorations/EXP-006-ui-directions/index.html">B05 同题切片 ↗</a><a href="../composition/baseline.png">战前母版 ↗</a><a href="../../../gameplay-content/rules/07-combat-information-and-interaction-contract.md">规则 07 ↗</a></div></section>
    ${credit(c)}<div class="credit">${guide.rule}${guide.source}</div>`;
}
function comparison(){
  const match=guide.pairs.findIndex(x=>x.slice(1,5).join()===state.spots.flat().join());
  const prompt=guide.pairs[match]||['自由对照',0,0,0,0,'左右两边可以分别更换游戏和时间点。试着打开灰阶，检查最容易找回的形状和读数。'];
  return `<div class="pairtitle"><h2>${prompt[0]}</h2><p>${prompt[5]}</p></div>
    <div class="preset">${guide.pairs.map(([name],i)=>`<button data-do="preset" data-no="${i}" ${attr(match===i)}>${name}</button>`).join('')}</div>
    <div class="duo">${state.spots.map(([id,n],side)=>{
      const c=all[id-1],name=side?'右':'左';
      return `<figure style="--accent:${c.accent}"><div class="selects"><select data-kind="id" data-side="${side}" aria-label="${name}侧游戏">${select(all.map(c=>c.id+' · '+c.name),id)}</select>
      <select data-kind="n" data-side="${side}" aria-label="${name}侧时刻">${select(c.shots.map(([k,t,label])=>label+' · P'+src[k].p+' '+clock(t)),n)}</select></div>
      ${plate(c,n,side)}<h3>${c.theme}</h3><p>${c.answer}</p>
      <div class="foot"><button class="smallbtn" data-do="read" data-side="${side}">打开本卡 ↗</button><small>主图暗部 ${c.measure.dark}%</small></div>${credit(c)}</figure>`;
    }).join('')}</div><div class="credit">${guide.scope}${guide.source}</div>`;
}
function enlarged(){
  const side=state.which,[id,n]=state.spots[side],c=all[id-1];
  $('#enlarged').innerHTML=`<img src="${img(c,n)}" alt="${c.name} ${c.shots[n-1][2]}">${caption(c,n,side)}`;
}
function draw(){
  const [id,n]=state.spots[0], c=all[id-1];
  document.body.style.setProperty('--accent',state.duo?'#e8c394':c.accent);
  for(const m of ['pair','single']) $('[data-do="'+m+'"]').setAttribute('aria-pressed',String((m==='pair')===state.duo));
  const hash=state.duo?'compare/'+state.spots.map(([i,j])=>all[i-1].id+'/'+j).join('/'):c.id+(n===1?'':'/'+n);
  if(location.hash!=='#'+hash) history.replaceState(null,'','#'+hash);
  document.title=(state.duo?'并排对照':c.name)+' · Bloodletting 实机美术设计卡';
  main.innerHTML=state.duo?comparison():single(c,n);
  if(zoom.open) enlarged();
}
function changeShot(side,by){
  const spot=state.spots[side];
  spot[1]=(spot[1]+by+9)%10+1;
  state.zone=0;state.annotate=false;
}
function gray(){
  state.gray=!state.gray;
  document.body.classList.toggle('gray',state.gray);
  $('[data-do="gray"]').setAttribute('aria-pressed',String(state.gray));
}
function chooseCard(no){
  state.spots[0]=[no,1];state.duo=false;state.zone=0;state.annotate=false;state.which=0;
}
document.addEventListener('click',e=>{
  if(e.target===zoom){zoom.close();return}
  const b=e.target.closest('[data-do]');
  if(!b)return;
  e.preventDefault();
  const {do:action,no,to}=b.dataset, n=Number(no), side=Number(b.dataset.side||0);
  if(action!=='gray') state.which=side;
  let up=false;
  switch(action){
    case 'scroll': $('#'+to).scrollIntoView();return;
    case 'gray':gray();return;
    case 'close':zoom.close();return;
    case 'zoom':enlarged();zoom.showModal();return;
    case 'pair':if(state.duo)return;
      if(state.spots[1][0]===state.spots[0][0])state.spots[1]=[state.spots[0][0]===5?1:5,1];
      state.duo=true;break;
    case 'single':state.duo=false;break;
    case 'read':state.spots[0]=[...state.spots[side]];state.duo=false;state.which=0;state.annotate=false;up=true;break;
    case 'preset':{
      const [,a,x,b,y]=guide.pairs[n];
      state.spots=[[a,x],[b,y]];break;
    }
    case 'card':chooseCard(n);break;
    case 'annotate':
      state.annotate=state.spots[0][1]!==1||!state.annotate;state.spots[0][1]=1;state.zone=0;up=innerWidth<=960;break;
    case 'zone':state.spots[0][1]=1;state.zone=state.zone===n?0:n;state.annotate=true;up=innerWidth<=960;break;
    case 'prev':case 'next':changeShot(side,action==='prev'?-1:1);break;
    case 'frame':case 'jump':state.spots[side][1]=n;state.zone=0;state.annotate=false;up=action==='jump';break;
    default:return;
  }
  draw();
  if(up) $('#study').scrollIntoView({block:'start'});
  if(e.detail===0&&!up&&!zoom.open) {
    const selector=`[data-do="${action}"]${no===undefined?'':`[data-no="${no}"]`}${b.dataset.side===undefined?'':`[data-side="${side}"]`}`;
    $(selector)?.focus({preventScroll:true});
  }
});
main.addEventListener('change',e=>{
  const el=e.target;
  if(el.tagName!=='SELECT')return;
  const {kind,side}=el.dataset;
  state.which=+side;
  if(kind==='id') state.spots[side]=[+el.value,1];
  else state.spots[side][1]=+el.value;
  draw();
  $(`select[data-side="${side}"][data-kind="${kind}"]`).focus({preventScroll:true});
});
window.addEventListener('hashchange',openRoute);
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT')return;
  if(e.key.toLowerCase()==='g'){gray();return}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();changeShot(state.duo?state.which:0,e.key==='ArrowLeft'?-1:1);draw();return;
  }
  if(/^[1-6]$/.test(e.key)&&!zoom.open){chooseCard(+e.key);draw();window.scrollTo(0,0)}
});
openRoute();
