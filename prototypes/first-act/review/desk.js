const $ = id => document.getElementById(id);
const template = JSON.parse($('source').textContent);
$('source').remove();
const tideEntry = key => profile.tide && (key==='5C' || key==='tide');
const startKey = profile.tide ? '5C' : 'title';
const main = {
  '开场': {title:'标题画面',gate:'开门入场',map:'第一幕地图',sound:'声音设置'},
  '整备': {pack:'背包整备',flow:'血流预演',shelf:'器物试摆',forge:'工坊锻造'},
  '战外': {'2A':'调流工坊','2B':'试刃','5C':'听潮','3C':'养血庭','4A':'器脏圣所',blade:'试刃 · 付血',tide:'听潮 · 收取',classic:'旧卡工坊'},
  '实战': {'1A':'左刃','1B':'右盾','5B':'割喉','3B':'圣坛巨坝','8A':'深渊巨潮兽',charged:'首战 · 蓄满',intro:'落瓶挂心',warden:'精英入场'},
  '转场': {sail:'法阵踏入',break:'碎瓶与倾倒',loot:'战利品',eliteLoot:'精英战利品',bonus:'精英祝福',victory:'胜利',defeat:'失败',journal:'旅程账本'},
  '手册': {manual1:'心与瓶',manual2:'合并与水路',manual3:'沿河而上',classicMap:'旧卡整局'}
};
const rows = [['左刃','右盾'],['调流工坊','试刃','左刃'],['右盾','圣坛巨坝','养血庭'],
  ['器脏圣所','器脏圣所'],['调流工坊','割喉','听潮'],['割喉','圣坛巨坝','调流工坊'],['养血庭'],['深渊巨潮兽']];
const group = (mode, label, records) => ({mode,label,records});
const groups = Object.entries(main).map(([label,entries])=>group('main',label,
  Object.entries(entries).map(([id,name])=>({id,name}))));
rows.forEach((names,i)=>groups.push(group('route','第 '+(i+1)+' 层',
  names.map((name,j)=>({id:String(i+1)+'ABC'[j],name})))));
let mode='main', id='title', frame, loading=true, paused=false, rate=1, timer, sequence=[], cue;
let catalog=false, origin=0, previous='';
const all = () => groups.flatMap(g=>g.records);
const lookup = key => all().find(r=>r.id===key.replace(/^trial-/,''));
function buttons() {
  const term=$('filter').value.trim().toLowerCase();
  const list=$('list');
  list.replaceChildren();
  for(const btn of $('tabs').querySelectorAll('button'))
    btn.setAttribute('aria-pressed',btn.dataset.mode===mode&&!term);
  sequence=[];
  const drawn=new Set();
  for(const g of groups) {
    if(!term&&g.mode!==mode) continue;
    const section=document.createElement('section');
    section.dataset.mode=g.mode;
    const title=document.createElement('h2');
    title.textContent=g.label;
    section.append(title);
    for(const item of g.records) {
      if (drawn.has(item.id) || term && !(g.label+item.name+item.id).toLowerCase().includes(term)) continue;
      drawn.add(item.id);
      sequence.push(item.id);
      const btn=document.createElement('button');
      btn.dataset.id=item.id;
      btn.setAttribute('aria-current',id.replace(/^trial-/,'')===item.id);
      if(g.mode==='items'||g.mode==='route'){
        const code=document.createElement('b');
        code.textContent=item.id;
        btn.append(code);
      }
      btn.append(item.name);
      section.append(btn);
    }
    if(section.childElementCount>1) list.append(section);
  }
  if(!sequence.length)list.textContent=catalog?'没有匹配的起点':'正在读取器物…';
  $('note').textContent=mode==='items'||mode==='kits'?'直接进入整备。用左右切换键逐件查看。':'切换将重置本段进度。关闭目录可继续。';
  list.scrollTop=0;
}
function hint(message) {
  clearTimeout(timer);
  $('tip').textContent=message;
  $('tip').hidden=false;
  timer=setTimeout(()=>$('tip').hidden=true,3000);
}
function sync() {
  const hold=paused||!$('mask').hidden;
  $('pause').textContent=paused?'继续':'暂停';
  $('pause').setAttribute('aria-pressed',paused);
  $('step').disabled=!paused;
  $('stage').inert=hold;
  if (!loading) frame.contentWindow.reviewTime.set(hold,rate);
}
function menu(show) {
  document.body.classList.remove('clean');
  $('mask').hidden=!show;
  if(show) {
    buttons();
    $('list').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
    $('tabs').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  }
  sync();
}
function label() {
  const row=lookup(id);
  const view=tideEntry(id) ? (cue.parallel?' · r4 并列':' · 断阶') : '';
  const text=(/^[1-8][ABC]$/.test(id)?id+' · ':'')+(row?.name||id)+(id.startsWith('trial-')?' · 重炮':'')+view;
  $('name').textContent=text;
  $('compare').setAttribute('aria-pressed',String(cue.parallel));
  document.title=text+'｜放血仪式 · 审阅 '+profile.label;
}
function bookmark() { return '#'+id+(cue.parallel?'~r4':''); }
function remember() {
  try{history.replaceState(null,'',bookmark())}catch{}
}
function compare() {
  if(loading || !tideEntry(id) || !$('mask').hidden)return;
  if(!frame.contentWindow.reviewTide(!cue.parallel))return;
  cue.parallel=!cue.parallel;
  remember();
  label();
}
function go(key, initial=false) {
  const parallel=key.endsWith('~r4') && tideEntry(key.slice(0,-3));
  if(parallel)key=key.slice(0,-3);
  const row=lookup(key);
  if(!row&&!(initial&&/^(trial-)?(VSL-\d{4}|RLC-\d{4}|[a-z]+)$/.test(key))) key='title';
  if(!initial && id!==key && lookup(id)) previous=id;
  id=key;
  $('swap').disabled=!previous;
  $('swap').title=previous?'切回 '+lookup(previous).name+'（J）':'在两个起点之间切换（J）';
  const clean=id.replace(/^trial-/,'');
  const item=/^(VSL|RLC)-\d{4}$/.test(clean)?clean:null;
  const kit=!item&&!groups.some(g=>['main','route'].includes(g.mode)&&g.records.some(r=>r.id===clean))?clean:null;
  const query=new URLSearchParams({seed:'24'});
  if(item)query.set('item',item);
  if(kit)query.set('kit',kit);
  if(id.startsWith('trial-'))query.set('trial','1');
  if(id==='classic'||id==='classicMap')query.set('classic','1');
  cue={id,item,kit,parallel,query:String(query),log:report};
  if (!sequence.includes(clean) || $('filter').value) {
    mode=item?'items':kit?'kits':groups.find(g=>g.records.some(r=>r.id===id))?.mode||'main';
    $('filter').value='';
    buttons();
  }
  if(!initial || location.hash || profile.tide) {
    remember();
    $('mask').hidden=true;
  }
  $('compare').hidden=true;
  label();
  if (!loading) frame.contentWindow.reviewTime.set(true,1);
  loading=true;paused=false;
  $('clock').textContent='0.0 s';
  $('status').hidden=false;
  $('status').textContent='正在打开 '+$('name').textContent+'…';
  frame=document.createElement('iframe');
  frame.title='第一幕 · '+id;
  frame.allow='autoplay; fullscreen';
  frame.srcdoc=template;
  $('stage').replaceChildren(frame);
  sync();
}
function change(dir) {
  if(!sequence.length)return;
  const i=sequence.indexOf(id.replace(/^trial-/,''));
  go(sequence[i<0 ? (dir>0?0:sequence.length-1) : (i+dir+sequence.length)%sequence.length]);
}
function ready(w,cards,kits) {
  if(w!==frame.contentWindow)return;
  if(!catalog){
    groups.push(group('items','容器',cards.filter(c=>!c.relic)),
      group('items','圣物',cards.filter(c=>c.relic)),group('kits','联动',kits));
    catalog=true;
    buttons();
  }
  if(!lookup(id)){go('title');return}
  loading=false;
  label();
  $('compare').hidden=!tideEntry(id);
  origin=w.reviewTime.now();
  $('status').hidden=true;
  sync();
}
function error(w,msg){
  if (w!==frame.contentWindow)return;
  $('status').hidden=false;
  $('status').textContent=msg+'　请重播或切换场景';
  console.error(id,msg);
}
function pause() {
  if(loading)return;
  $('mask').hidden=true;
  paused=!paused;
  sync();
}
function step(){
  if(!$('mask').hidden)menu(false);
  if(!paused)pause();
  if(!loading)frame.contentWindow.reviewTime.step();
}
function key(e) {
  if (e.ctrlKey||e.metaKey||e.altKey||e.isComposing) return;
  if (e.code==='Escape'&&!$('mask').hidden) {
    if($('filter').value){$('filter').value='';buttons()} else menu(false);
  } else if(e.target?.matches?.('input,textarea,select,[contenteditable=true]'))return;
  else {
    const action={Backquote:()=>menu($('mask').hidden),BracketLeft:()=>change(-1),BracketRight:()=>change(1),
      KeyV:$('compare').hidden?null:compare,Backslash:()=>go(bookmark().slice(1)),KeyJ:()=>previous&&go(previous),KeyK:pause,Period:step,F2:hide}[e.code];
    if (!action||e.repeat&&e.code!=='Period')return;
    action();
  }
  e.stopImmediatePropagation();e.preventDefault();
}
function hide(){
  if(!document.body.classList.contains('clean')) {
    menu(false);
    document.body.classList.add('clean');
  } else document.body.classList.remove('clean');
}
function jumpFromHash(){go(location.hash.slice(1)||startKey)}
window.desk={start:()=>cue,ready,go,key,error};
window.addEventListener('keydown',key,true);
window.addEventListener('hashchange',jumpFromHash);
$('open').onclick=()=>menu($('mask').hidden);
$('close').onclick=()=>menu(false);
$('mask').onclick=e=>{if(e.target===$('mask'))menu(false)};
$('tabs').onclick=e=>{
  if(!e.target.dataset.mode)return;
  mode=e.target.dataset.mode;
  $('filter').value='';
  buttons();
};
$('filter').oninput=buttons;
$('filter').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&sequence.length)go(sequence[0])};
$('list').onclick=e=>{const btn=e.target.closest('button');if(btn)go(btn.dataset.id)};
$('prev').onclick=()=>change(-1);
$('next').onclick=()=>change(1);
$('pause').onclick=pause;
$('step').onclick=step;
$('replay').onclick=()=>go(bookmark().slice(1));
$('compare').onclick=compare;
$('swap').onclick=()=>go(previous);
$('rate').onchange=()=>{rate=parseFloat($('rate').value);sync();$('rate').blur();hint('画面 '+rate+'× · 声音保持原速')};
$('hide').onclick=$('return').onclick=hide;
$('copy').onclick=async()=>{
  if(loading)return;
  const s=frame.contentWindow.reviewInfo();
  const name=$('name').textContent;
  const screens={title:'标题',manual:'手册',shelf:'器物试摆',map:'地图',arrange:'整备',shop:'工坊',blade:'试刃',tide:'听潮',temple:'器脏圣所',rest:'养血庭',loot:'战利品',bonus:'精英祝福',fight:'战斗',report:'结算',ending:'结局'};
  const text=['放血仪式 '+profile.label+' · 种子 24 · 起点 '+name+' ['+id+']',
    [s.path,screens[s.screen]||s.screen,s.picked,s.animation,s.t!=null?'战斗 '+s.t.toFixed(2)+'s':null,'本段 '+((frame.contentWindow.reviewTime.now()-origin)/1000).toFixed(2)+'s'].filter(Boolean).join(' · '),
    location.href.split('#')[0]+bookmark()].join('\n');
  try {await navigator.clipboard.writeText(text);hint('已复制反馈定位 · 链接回到本段起点')}
  catch {prompt('复制反馈定位（链接回到本段起点）',text.replaceAll('\n','  '))}
};
setInterval(()=>{
  if(loading)return;
  const w=frame.contentWindow;
  if(tideEntry(id))$('compare').hidden=w.reviewInfo().screen!=='tide';
  $('clock').textContent=((w.reviewTime.now()-origin)/1000).toFixed(1)+' s';
},100);
buttons();
go(location.hash.slice(1)||startKey,true);
