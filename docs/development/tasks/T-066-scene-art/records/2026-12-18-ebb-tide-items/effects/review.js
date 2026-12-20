'use strict';
const {chapters,pairs,fps,cards}=album;
const $=id=>document.getElementById(id),video=document.querySelector('video');
const two=n=>String(n).padStart(2,'0');
const idOf=k=>chapters.findIndex(c=>c.key===k);
const status=(el,v)=>el.setAttribute('aria-pressed',!!v);
const secs=t=>(Math.round(t*100)/100).toFixed(2);
const preferStill=matchMedia('(prefers-reduced-motion: reduce)').matches;
let index=0,frame=0,selection='all',matches=[],loop=false,sequence=false,raf=0,intent=0;
let current=()=>chapters[index];
function tile(el,i){
  el.style.setProperty('--x',(i%8*100/7)+'%');
  el.style.setProperty('--y',(Math.floor(i/8)*100/6)+'%')
}
function showActive(){
  const list=$('list');
  for(const el of list.querySelectorAll('[aria-current]'))el.removeAttribute('aria-current');
  const b=list.querySelector('[data-take="'+current().key+'"]');
  if(!b)return;
  b.setAttribute('aria-current','true');
  if(b.offsetTop<list.scrollTop)list.scrollTop=b.offsetTop;
  if(b.offsetTop+b.offsetHeight>list.scrollTop+list.clientHeight)
    list.scrollTop=b.offsetTop+b.offsetHeight-list.clientHeight
}
function filter(){
  const q=$('search').value.toLowerCase().trim().split(/\s+/);
  const list=$('list');list.replaceChildren();matches=[];
  for(const button of document.querySelectorAll('[data-filter]'))status(button,button.dataset.filter===selection);
  chapters.forEach((c,i)=>{
    const item=cards[c.i];
    if(selection==='D'&&item.pool!=='D')return;
    if(selection==='S'&&!c.items.some(s=>s.startsWith('RLC-')))return;
    const searchTerms=[c.title,c.note,c.node,...c.items,...cards.filter(x=>c.items.includes(x.id)).map(x=>x.name)].join(' ').toLowerCase();
    if(!q.every(k=>searchTerms.includes(k)))return;
    matches.push(i);
    const b=document.createElement('button');b.dataset.take=c.key;
    b.innerHTML='<em>'+two(i+1)+'</em><i class="cut"></i><div><strong>'+c.title.split(' · ')[0]+'</strong><small>'+c.title.split(' · ')[1]+'　'+item.id+'</small></div>';
    tile(b.querySelector('i'),c.i);
    b.onclick=()=>{
      choose(i,!preferStill,true);
      if(innerWidth<=830&&$('screen').getBoundingClientRect().top<-30)
        document.querySelector('.linehead').scrollIntoView({block:'start'})
    };
    list.append(b)
  });
  $('amount').textContent=matches.length;
  $('prev').disabled=$('next').disabled=!matches.length;
  if(!matches.length){
    const p=document.createElement('p');
    p.textContent='没有匹配的片段。请换个词或清除筛选。';list.append(p)
  }
  showActive()
}
function identify(i){
  index=i;
  const c=current(),card=cards[c.i];
  const names=c.items.filter(x=>x!==card.id).map(id=>cards.find(v=>v.id===id).name);
  $('title').textContent=c.title;$('now').textContent=c.title;
  $('number').textContent=card.id+'　'+(card.pool==='S'?'圣物':card.pool+' 池')+(names.length?'　联动　'+names.join('、'):'');
  tile($('portrait'),c.i);
  $('note').textContent=c.note;
  $('node').textContent=c.node==='8A'?'8A 直战重炮':c.node+' 首战';
  $('moves').textContent=c.moves.map(([name,t])=>secs(t)+' 秒点'+name).join('　→　');
  $('duoLink').hidden=twins.match(c)<0;
  $('try').href=c.url;
  $('try').title='开启这组试摆，勾印后'+(c.node==='8A'?'自动进重炮战':'在图上进入 '+c.node);
  $('index').textContent=two(i+1)+' / '+chapters.length;
  $('pair').textContent='对看　'+chapters[idOf(c.related)].title+' ↗';
  $('scrub').max=c.frames-1;
  showActive()
}
function update(n){
  frame=Math.max(0,Math.min(n,current().frames-1));
  $('scrub').value=frame;
  $('scrub').style.setProperty('--mark',(frame*100/(current().frames-1))+'%');
  $('progress').textContent=secs(frame/fps)+' s';
  $('scrub').setAttribute('aria-valuetext','第 '+(frame+1)+' 帧，共 '+current().frames+' 帧')
}
function seek(n){
  update(n);
  video.currentTime=(current().start+frame+.21)/fps
}
function button(playing){
  $('play').querySelector('use').setAttribute('href',playing?'#pause':'#start');
  $('play').querySelector('span').textContent=playing?'暂停':sequence?'继续播放':'播放本段'
}
function freeze(){
  intent++;video.pause();cancelAnimationFrame(raf);button(false)
}
function still(n){freeze();seek(n)}
function nextIndex(delta){
  if(!matches.length)return index;
  let p=matches.indexOf(index);
  if(p<0)return delta<0?matches.at(-1):matches[0];
  return matches[(p+matches.length+delta)%matches.length]
}
function sync(){
  if(video.paused||video.ended)return;
  const c=current();
  const at=Math.floor(video.currentTime*fps+.001)-c.start;
  if(!video.seeking&&at>=c.frames){
    if(loop)seek(0);
    else if(sequence&&matches.length){
      const i=nextIndex(1);
      if(i===index+1){
        identify(i);
        update(Math.max(0,at-c.frames))
      }else if(i<=index){still(c.frames-1);return}
      else choose(i,true,false)
    }else{still(c.frames-1);return}
  }else if(!video.seeking)update(at);
  cancelAnimationFrame(raf);raf=requestAnimationFrame(sync)
}
function play(){
  twins.stop();
  const pending=++intent;
  video.play().then(()=>{
    if(intent!==pending)return;
    button(true);sync()
  }).catch(error=>{
    if(error.name!=='AbortError')$('progress').textContent='请点击播放'
  })
}
function choose(i,go=false,remember=false){
  if(i<0||i>=chapters.length)return;
  freeze();identify(i);
  if(remember&&location.hash.slice(1)!==current().key)history.replaceState(null,'',location.href.split('#')[0]+'#'+current().key);
  seek(go?0:current().focus);
  if(go)play()
}
function toggle(){
  if(!video.paused){freeze();return}
  if(frame===current().focus||frame>=current().frames-1)seek(0);
  play()
}
function change(delta){choose(nextIndex(delta),!preferStill,true)}
function switchMode(cycle,all){
  loop=cycle;sequence=all;
  status($('cycle'),loop);status($('all'),sequence);button(!video.paused)
}
$('play').onclick=toggle;
video.onclick=toggle;
$('prevFrame').onclick=()=>still(frame-1);
$('nextFrame').onclick=()=>still(frame+1);
$('prev').onclick=()=>change(-1);
$('next').onclick=()=>change(1);
$('scrub').oninput=e=>still(+e.target.value);
$('focus').onclick=()=>still(current().focus);
$('cycle').onclick=()=>{
  switchMode(!loop,false);
  if(loop&&video.paused){seek(0);play()}
};
$('all').onclick=()=>{
  switchMode(false,!sequence);
  if(sequence&&video.paused){
    if(!matches.includes(index)&&matches.length)choose(matches[0],true,true);
    else{seek(0);play()}
  }
};
$('pair').onclick=()=>{
  const i=idOf(current().related);
  if(!matches.includes(i)){selection='all';$('search').value='';filter()}
  choose(i,!preferStill,true)
};
$('rate').onclick=()=>{
  const rates=[1,.5,.25];
  video.playbackRate=rates[(rates.indexOf(video.playbackRate)+1)%rates.length];
  $('rate').textContent=video.playbackRate+'×'
};
$('full').onclick=async()=>{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if($('screen').requestFullscreen)await $('screen').requestFullscreen();
  else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen()
};
video.onended=()=>{
  if(loop)choose(index,true);
  else still(current().frames-1)
};
$('search').oninput=filter;
for(const b of document.querySelectorAll('[data-filter]'))b.onclick=()=>{selection=b.dataset.filter;filter()};
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,a')||e.target.closest('#states'))return;
  if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();toggle()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    const delta=e.key==='ArrowLeft'?-1:1;
    if(e.shiftKey)change(delta);else still(frame+delta)
  }
});
let pair=0;
function before(mode){
  const r=pairs[pair],v=mode==='old'?'old':'off';
  $('past').src=r.key+'-'+v+'.png';
  $('present').src=r.key+'-new.png';
  const split=mode==='both';
  $('seam').hidden=$('slide').hidden=!split;
  $('plate').style.setProperty('--p',(split?$('slide').value:mode==='new'?0:100)+'%');
  for(const key of ['old','off','both','new'])status($(key),key===mode);
  $('compareText').textContent=({
    old:'本次加特效以前留存的整局，包含当时的场景版本。',
    off:'同版整局关闭本轮器物特效，保留原战斗法术。',
    both:'拖动分界线。左侧关闭器物特效，右侧开启。两边使用相同的场景、输入和结算。',
    new:'本次接入的器物特效。心血和盾值即时结算，伤害飘字跟随命中。'
  })[mode]
}
function compare(i){
  pair=i;
  const r=pairs[pair];
  document.querySelectorAll('#pairNames button').forEach((b,j)=>status(b,i===j));
  $('watch').href='#'+r.clip;
  $('timing').textContent=secs(r.press.t)+' 秒发动　·　点击后 '+Math.round(r.offset*1000)+' ms';
  before('both')
}
pairs.forEach((r,i)=>{
  const b=document.createElement('button');
  b.textContent=['鲸落','借镜','铁棺','弩蟹'][i];b.onclick=()=>compare(i);
  $('pairNames').append(b)
});
$('slide').oninput=e=>$('plate').style.setProperty('--p',e.target.value+'%');
for(const key of ['old','off','both','new'])$(key).onclick=()=>before(key);
$('watch').onclick=e=>{
  e.preventDefault();$('search').value='';selection='all';filter();
  choose(idOf(pairs[pair].clip),!preferStill,true);
  $('screen').scrollIntoView({block:'start'})
};
window.addEventListener('hashchange',()=>{
  const key=location.hash.slice(1),i=idOf(key);
  if(key==='compare')freeze();
  if(i>=0)choose(i,false)
});
video.onerror=()=>{$('progress').textContent='录像读取失败'};
/*DUO*/
filter();compare(0);
new ResizeObserver(showActive).observe($('list'));
const init=()=>choose(Math.max(0,idOf(location.hash.slice(1))),false);
if(video.readyState>=1)init();
else video.addEventListener('loadedmetadata',init,{once:true});
