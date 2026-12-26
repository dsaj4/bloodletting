'use strict';
const $=id=>document.getElementById(id);
const node=(tag,text='',cls='')=>{
 const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;
};
const button=(text,click,active=false)=>{
 const n=node('button',text,active?'active':'');n.onclick=click;return n;
};
const fail=e=>$('error').textContent=e.message;
async function api(name,body){
 const res=await fetch('/lab/api/'+name,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});
 const data=await res.json();if(!res.ok)throw Error(data.error||'读取失败');return data;
}
const states={submitted:'已交片',pending:'等待收件',failed:'未完成'};
const drafts=new Map(),marked=new Set(),known=new Set();
let data,revealed=false,group,page=0,pick,zoom=false,tab='gallery',clips=[],playing=false,frame,request=0;
const choices=['未定','保留','复测','暂缓'];
const byKey=k=>data.items.find(i=>i.key===k);
const label=i=>i.details?i.details.route+' · '+i.details.id:(group==='所选对照'?i.group+' · ':'')+'样本 '+String(data.items.filter(x=>x.group===i.group).indexOf(i)+1).padStart(2,'0');
const records=key=>data.history.filter(x=>x.key===key);
const groups=()=>[...new Set(data.items.map(i=>i.group))].sort((a,b)=>['原片','结构修改','像素版'].indexOf(a)-['原片','结构修改','像素版'].indexOf(b));
const list=()=>data.items.filter(i=>group==='所选对照'?marked.has(i.key):i.group===group);
const token=()=>data.id+'/'+pick;
const viewed=()=>known.has(data.id)||sessionStorage.getItem('seen-'+data.id)==='yes';
const now=()=>Number($('seek').value);
const seconds=t=>t.toFixed(2)+' s';
function clock(t){
 $('seek').value=t;
 $('clock').textContent=seconds(now())+' / '+seconds(Number($('seek').max));
 $('at').textContent=clips.length?'记录于 '+seconds(now()):'静帧';
}
function pause(){
 playing=false;cancelAnimationFrame(frame);clips.forEach(c=>c.pause());$('play').textContent='▶ 同步播放';
}
function seek(t){
 pause();clock(t);
 for(const v of clips)if(v.readyState)v.currentTime=now();
}
function tick(){
 if(!playing)return;
 const t=clips[0].currentTime;clock(t);
 if(t>=Number($('seek').max))return pause();
 for(const v of clips.slice(1))if(Math.abs(v.currentTime-t)>0.09&&!v.seeking)v.currentTime=t;
 frame=requestAnimationFrame(tick);
}
$('play').onclick=async()=>{
 if(playing)return pause();
 if(now()>=Number($('seek').max)-0.01)seek(0);
 playing=true;$('play').textContent='Ⅱ 暂停';
 const old=clips;
 try{await Promise.all(clips.map(v=>v.play()));if(old===clips)tick()}
 catch(e){if(old===clips&&playing){pause();fail(Error('播放失败，请检查编码或刷新收件。'))}}
};
$('rate').onchange=()=>clips.forEach(v=>v.playbackRate=Number($('rate').value));
$('seek').oninput=()=>seek(now());
$('back').onclick=()=>seek(now()-0.1);
$('forward').onclick=()=>seek(now()+0.1);
function count(){
 const items=data.items.filter(i=>i.status==='submitted');
 $('count').textContent=items.filter(i=>records(i.key).length).length+' / '+items.length;
}
function edit(){
 const sample=byKey(pick);
 $('editor').hidden=sample?.status!=='submitted';
 for(const el of $('views').children){
  el.classList.toggle('picked',el.dataset.key===pick);
  el.querySelector('.badge').textContent=records(el.dataset.key).at(-1)?.choice||states[byKey(el.dataset.key).status];
 }
 if($('editor').hidden)return;
 const last=records(pick).at(-1),draft=drafts.get(token());
 $('selected').textContent=label(sample);
 $('saved').textContent=draft?'草稿尚未保存':last?'已保存 '+last.choice+' · '+seconds(last.time)+' · '+last.note:'';
 $('component').value=draft?.component||'';$('note').value=draft?.note||'';
 $('choices').replaceChildren(...choices.map(s=>button(s,()=>{update(s);edit()},s===(draft?.choice||'未定'))));
 $('detail').hidden=!revealed;$('detail').querySelector('pre').textContent=revealed?JSON.stringify(sample.details,null,2):'';
}
function update(choice){
 drafts.set(token(),{choice:choice||drafts.get(token())?.choice||'未定',component:$('component').value,note:$('note').value});
 $('saved').textContent='草稿尚未保存';
}
$('note').oninput=$('component').oninput=()=>update();
$('save').onclick=async()=>{
 const id=token(),draft=drafts.get(id),snapshot=data;
 $('save').disabled=true;$('error').textContent='';
 try{
  const {version,record}=await api('review',{batch:data.id,key:pick,choice:'未定',component:'',note:'',...draft,time:now(),revealed:viewed(),version:data.version});
  if(drafts.get(id)===draft)drafts.delete(id);
  if(data===snapshot){
   data.version=version;
   if(!record.revealed||revealed)data.history.push(record);
   count();edit();
   if(token()===id&&!drafts.has(id))$('saved').textContent='已保存 · '+(record.revealed?'知情评审':'匿名评审')+' · '+seconds(record.time);
  }
 }catch(e){fail(e)}finally{$('save').disabled=false}
};
function change(g,p,key){
 group=g;page=p;pick=key;zoom=false;show('gallery');
}
function compare(){
 pause();clips=[];$('views').replaceChildren();
 const all=list(),pages=Math.max(1,Math.ceil(all.length/3));
 if(page>=pages)page=0;
 let shown=all.slice(page*3,page*3+3);
 if(!shown.some(i=>i.key===pick))pick=(shown.find(i=>i.status==='submitted')||shown[0])?.key;
 if(zoom)shown=shown.filter(i=>i.key===pick);
 $('group').replaceChildren(...groups().concat(marked.size?['所选对照']:[]).map(g=>button(g,()=>change(g,0),g===group)));
 $('left').disabled=page===0;$('right').disabled=page===pages-1;
 $('page').textContent=(page+1)+' / '+pages;
 $('blind').textContent=revealed?'已揭晓':viewed()?'已隐藏路线 · 知情评审':'匿名评审';
 $('views').className=['','single','double',''][shown.length];
 for(const item of shown){
  const el=node('article'),bar=node('div','','row');
  el.dataset.key=item.key;
  const choose=()=>{pick=item.key;edit()};
  el.onclick=choose;
  if(item.type){
   const media=node(item.type==='video'?'video':'img');
   media.onerror=()=>fail(Error('样本无法显示，请核对交付的媒体格式。'));
   if(item.type==='video'){
    media.muted=true;media.playsInline=true;media.preload='auto';clips.push(media);
    media.onloadedmetadata=()=>{
     if(clips.includes(media)&&clips.every(c=>Number.isFinite(c.duration))){
      $('seek').max=Math.min(...clips.map(c=>c.duration));clock(now());$('play').disabled=false;
     }
    };
    media.onended=()=>{if(clips.includes(media)){pause();clock(media.currentTime)}};
   }else media.alt=label(item);
   media.src='/lab/api/media?batch='+data.id+'&key='+item.key;
   el.append(media);
  }else el.append(node('div',states[item.status],'record'));
  bar.append(node('strong',label(item)),node('span','','badge'),node('div','','grow'));
  if(item.type)bar.append(button('评价',choose),button(zoom?'还原':'放大',e=>{e.stopPropagation();pick=item.key;zoom=!zoom;compare()}));
  el.append(bar);$('views').append(el);
 }
 $('player').hidden=!clips.length;$('play').disabled=true;$('seek').max=0;clock(0);$('rate').onchange();
 edit();
}
$('left').onclick=()=>change(group,page-1);
$('right').onclick=()=>change(group,page+1);
function locate(i,time){
 change(i.group,Math.floor(data.items.filter(x=>x.group===i.group).indexOf(i)/3),i.key);
 if(time&&clips.length){
  const old=clips;
  const resume=()=>{if(old===clips&&clips.every(v=>v.readyState))seek(time)};
  for(const v of clips)v.addEventListener('loadedmetadata',resume,{once:true});
  resume();
 }
}
function table(){
 const el=$('table');el.replaceChildren();
 if(tab==='journal'){
  el.append(node('p',revealed?'已列出全部意见。':'只列出匿名阶段的意见。揭晓后可查看知情记录。','muted'));
  if(!data.history.length)el.append(node('p','暂无可显示的意见。'));
  for(const rec of data.history.slice().reverse()){
   const i=byKey(rec.key);if(!i)continue;
   const row=node('div','','record');
   row.append(node('strong',i.group+' · '+label(i)+' · '+rec.choice),button(seconds(rec.time)+' ↗',()=>locate(i,rec.time)),
    node('div',rec.note),node('div',[rec.component,rec.revealed?'知情':'匿名',new Date(rec.at).toLocaleString()].filter(Boolean).join(' · '),'muted'));
   el.append(row);
  }
  return;
 }
 if(data.events)for(const e of data.events)el.append(node('p',e.id+' · '+e.action+' → '+e.expected));
 for(const h of data.handoffs||[]){
  const d=node('details');d.append(node('summary',h.route+' 交接 · '+(h.recommended||'暂无推荐')),node('pre',JSON.stringify(h,null,2)));el.append(d);
 }
 const go=button('对照所选 ('+marked.size+'/3)',()=>change('所选对照',0));go.disabled=!marked.size;
 const controls=node('div','','record row');el.append(controls);controls.append(go,button('清空选择',()=>{marked.clear();group=groups()[0];table()}));
 for(const i of data.items){
  const row=node('div','','record'),bar=node('div','','row'),box=node('input');
  box.type='checkbox';box.checked=marked.has(i.key);box.disabled=!i.type||(!box.checked&&marked.size>=3);
  box.setAttribute('aria-label','选择 '+label(i));
  box.onchange=()=>{if(box.checked)marked.add(i.key);else marked.delete(i.key);if(!marked.size)group=groups()[0];table()};
  bar.append(box,node('strong',i.group+' · '+label(i)),node('span',states[i.status],'badge'),node('div','','grow'));
  if(i.type)bar.append(button('定位',()=>locate(i)));
  row.append(bar);
  if(revealed){const d=node('details');d.append(node('summary','展开任务信息'),node('pre',JSON.stringify(i.details,null,2)));row.append(d)}
  el.append(row);
 }
}
function show(name){
 tab=name;pause();
 for(const t of ['gallery','queue','journal'])$(t).classList.toggle('active',tab===t);
 $('compare').hidden=tab!=='gallery';$('table').hidden=tab==='gallery';
 if(tab==='gallery')compare();else table();
}
for(const t of ['gallery','queue','journal'])$(t).onclick=()=>show(t);
async function load(id,open=false){
 const n=++request;
 $('error').textContent='';
 try{
  const next=await api('board?batch='+id+(open?'&reveal=yes':''));
  if(n!==request)return;
  const reset=id!==data?.id;
  data=next;revealed=open;
  if(open){known.add(id);sessionStorage.setItem('seen-'+id,'yes')}
  if(reset){marked.clear();group=groups()[0];pick=null;page=0;zoom=false;tab='gallery'}
  $('reveal').textContent=open?'隐藏路线':'揭晓路线';
  $('title').textContent=data.title;$('question').textContent=data.question;
  $('kind').textContent=data.demo?'历史演示 · 回放':data.mode==='interactive'?'实机任务 · 仅展示预览':'回放任务';
  $('app').hidden=false;$('export').disabled=false;count();show(tab);
 }catch(e){fail(e)}
}
async function reload(){
 try{
  const batches=await api('batches');
  $('batch').replaceChildren(...batches.map(b=>new Option(b.id+' · '+b.title,b.id)));
  if(!batches.length){$('app').hidden=true;$('export').disabled=true;throw Error('暂无可审阅批次。建包后可在此查看收件进度。')}
  if(batches.some(b=>b.id===data?.id))$('batch').value=data.id;
  await load($('batch').value,revealed&&$('batch').value===data?.id);
 }catch(e){fail(e)}
}
$('batch').onchange=()=>load($('batch').value);
$('reload').onclick=reload;
$('reveal').onclick=()=>load(data.id,!revealed);
$('export').onclick=()=>{
 const a=node('a'),current=Object.fromEntries([...drafts].filter(([k])=>k.startsWith(data.id+'/')));
 a.download=data.id+(revealed?'-full':'-blind')+'.json';
 a.href=URL.createObjectURL(new Blob([JSON.stringify({...data,revealed,drafts:current},null,2)],{type:'application/json'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
};
window.addEventListener('beforeunload',e=>{if(drafts.size){e.preventDefault();e.returnValue=''}});
reload();
