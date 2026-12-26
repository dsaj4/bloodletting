// 图录只调取已有图版、无声短片和绘制源件。每段试画独立计时。
'use strict';
const study='../../../../explorations/EXP-008-ritual-table/';
const pathTo=key=>study+key;
const entries=[
 {
  id:'duel',label:'整桌',name:'暗桌对峙',status:'已采用',
  caption:'左侧为玩家，右侧为对手。两颗心分别悬在自己的瓶口上方。',
  note:'一线暖光照出桌沿，人物留在黑暗里。先认出两颗悬心和两只厚玻璃瓶，再从心尖向下，沿着血流看清器物和落点。',
  detail:'玻璃用黑白画出厚度，污痕聚在肩、角和侧壁。器物、心脏与木桌保留本色。这里保留战斗试画时的桌边指影，开场手势单独看下一页。',
  links:[['画法分工','../combat-rendering.md'],['光色推敲',pathTo('light.md')],['绘制源件',pathTo('battle-study.js')]]
 },
 {
  id:'hands',label:'开场',name:'放瓶与挂心',status:'已通过',
  caption:'原速 6.4 秒。画面停在整备前，尚未开闸。',
  note:'双手从左右画外伸入。左手扣着瓶沿落桌，右爪把瓶子推到位。再翻掌托心，等链钩接住分量，依次收手。',
  detail:'这版手与袖口采用 2D，瓶子、器物和心脏保持 3D。先看指头与玻璃的遮挡，再看托架下沉时吊链如何绷直。',
  times:[['落瓶',1.46],['松指',1.70],['挂扣',4.04],['收手',4.72]],
  links:[['开场源件',pathTo('opening.mjs')],['设计与分镜',pathTo('README.md#双手放瓶与挂心')]]
 },
 {
  id:'depth',label:'瓶体',name:'玻璃与托架',status:'结构对照',study:true,
  caption:'从左到右为正面、侧转 32°、同角度移去外壁。点击大图可看原尺寸。',
  note:'第一格看器物占在哪里，第二格看杯口和侧壁，第三格看后板怎样托住每一件器物。装配好的瓶子是一整套炼金装置。',
  detail:'这是早期侧转试画。画面里的直角血路和心脏只作位置参考。血流看分流页，心脏以开场和战中画面为准。',
  links:[['摆放研究',pathTo('placement.md')],['战前灰度母版','../composition/baseline.png']]
 },
 {
  id:'vessels',label:'器物',name:'六件器物',status:'造型试画',study:true,
  caption:'上排为像素原色，中排为炭笔图签，下排只保留剪影。点击可放大。',
  note:'从左到右依次为斜嘴导流皿、震响碎铃杯、嗜血獠牙杯、倾渊浊罐、深渊骨爪和凝血护盾杯。',
  detail:'先辨认器形，再察觉异样。铃挂在外侧，牙长在内沿，浊罐的怪相藏在荆棘与液面之间。炭笔图签和剪影用于辨形，战中实体沿用 3D。',
  links:[['器物造型',pathTo('vessels.md')],['绘画语言',pathTo('drawing.md')]]
 },
 {
  id:'flow',label:'血流',name:'淌流与挂珠',status:'表现已认可',t:6.21,
  note:'心尖持续供血。杯中满溢后，血先沿托臂向下淌，再在末端聚珠、收颈、脱落。两股内流汇入盾杯，外侧各有一个去处。',
  caption:'分流专项试画。金色角标来自该轮演示，暂未确定为战斗界面样式。',
  detail:'可在同一时刻切换三种流法。上淌下滴是这组图的默认示例，具体滴速与托臂形状仍可调整。',
  times:[['越沿',.94],['脱落',1.64],['再分流',4.92],['汇流',6.21]],
  links:[['原稿说明',pathTo('README.md#黏在杯沿的血怎样落下')],['绘制源件',pathTo('battle-study.js')]]
 },
 {
  id:'bone',label:'骨刺',name:'骨刺穿心',status:'战斗示例',t:1.46,
  note:'嗜血獠牙杯的牙尖合拢，锈红三角阵从杯后显出。敌方心脏旁的同形阵纹立起，骨刺从中穿出。',
  detail:'让悬心挡住骨刺中段，保留入刺点和穿出的尖端。杯牙与心脏有体积，骨刺作为短暂法术用平面像素画。',
  times:[['起阵',.71],['穿心',1.46],['停留',1.65],['碎落',2.58]]
 },
 {
  id:'ward',label:'护盾',name:'悬浮六角盾',status:'战斗示例',t:1.94,
  note:'凝血护盾杯背后的灰绿阵纹在己方心脏旁呼应。前后两层盾片围成一圈，片与片之间露出心肌和心尖。',
  detail:'遇袭时只让受击一片内收、变亮，邻片轻轻响应。六角片的数量没有指定防御层数或方向。',
  times:[['起阵',.71],['成形',1.94],['挡刺',2.51],['恢复',3.17]]
 },
 {
  id:'claw',label:'召物',name:'召物挠瓶',status:'生物画法待定',study:true,t:2.11,
  note:'深渊骨爪睁眼，琥珀阵纹落到桌面上。小兽从桌面阵心爬出，抬爪抓挠敌方玻璃，亮痕留在瓶壁。',
  detail:'阵纹和抓痕采用 2D 像素特效。这里的手绘小兽只用来检查大小、站位与遮挡，生物本体的画法单独保留。',
  times:[['起阵',.71],['探头',1.53],['抓挠',2.11],['末爪',3.77]]
 }
];
const $=id=>document.getElementById(id);
const picture=$('picture'),canvas=$('screen'),film=$('film'),slider=$('time');
const viewport=$('switches'),marks=$('keys'),player=$('player'),play=$('play');
const source=name=>'plates/'+name+'.png';
const effectLinks=[['阵纹与盾片',pathTo('ritual-fx.png')],['透明图层源件',pathTo('ritual-fx.mjs')],['整桌源件',pathTo('battle-study.js')]];
let page,art,view='detail',mode=0,seconds=0,length=0,running=false,paused=false,rate=1,raf=0,stamp=0;
function button(text,fn){
 const b=document.createElement('button');
 b.type='button';b.textContent=text;b.addEventListener('click',fn);return b;
}
function group(labels,selected,fn){
 const row=document.createElement('div');row.className='row';
 labels.forEach((label,i)=>{
  const btn=button(label,()=>{
   Array.from(row.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   fn(i);draw();
  });
  btn.setAttribute('aria-pressed',String(i===selected));row.append(btn);
 });
 viewport.append(row);
}
function draw(){
 if(page.t===undefined)return;
 art.render(page.id,seconds,view,mode);
 slider.value=Math.round(seconds*100);
 $('timing').value=seconds.toFixed(2)+' / '+length.toFixed(2)+' s';
 slider.setAttribute('aria-valuetext',seconds.toFixed(2)+' 秒');
 play.textContent=running?'暂停':paused?'继续':seconds>=length?'重播':'播放';
}
function stop(){
 cancelAnimationFrame(raf);running=false;film.pause();
}
function seek(t){
 stop();
 if(page.id==='hands'){film.currentTime=t;return}
 seconds=t;paused=t>0&&t<length;draw();
}
function tick(now){
 if(!running)return;
 seconds=Math.min(length,seconds+Math.max(0,Math.min(100,now-stamp))*.001*rate);
 stamp=now;
 if(seconds>=length){stop();paused=false}
 draw();if(running)raf=requestAnimationFrame(tick);
}
function start(){
 stop();running=true;paused=false;draw();stamp=performance.now();raf=requestAnimationFrame(tick);
}
play.addEventListener('click',()=>{
 if(running){seek(seconds);return}
 if(!paused)seconds=0;
 start();
});
$('rewind').onclick=()=>{seconds=0;start()};
$('slow').onclick=()=>{
 rate=rate===1?.35:1;
 $('slow').setAttribute('aria-pressed',String(rate<1));
 $('slow').textContent=rate===1?'慢放':'0.35×';
};
slider.oninput=()=>seek(+slider.value/100);
function select(id){
 stop();
 const n=Math.max(0,entries.findIndex(x=>x.id===id));
 page=entries[n];id=page.id;
 document.title=page.name+' · Bloodletting 战中美术图录';
 $('position').textContent=String(n+1).padStart(2,'0')+' / 08';
 $('verdict').textContent=page.status;
 $('verdict').dataset.status=page.study?'study':'approved';
 $('heading').textContent=page.name;
 $('note').textContent=page.note;
 $('detail').textContent=page.detail;
 const caption=()=>{$('legend').textContent=page.caption||(view==='table'?'整桌对峙。两侧的杯与心保持原位。':'左图看施法器物，右图看同一时刻的落点。')};
 caption();
 const animated=page.t!==undefined,video=id==='hands';
 film.hidden=!video;
 $('sheet').hidden=video||animated;
 canvas.hidden=player.hidden=!animated;
 $('original').href=video?film.getAttribute('src'):source(id);
 $('original').textContent=video?'原片 ↗':animated?'关键帧 ↗':'原图 ↗';
 if(!video&&!animated){
  picture.src=$('sheet').href=source(id);picture.alt=page.name+'。'+page.caption;
 }
 $('paths').replaceChildren();
 for(const [title,url] of (page.links||effectLinks)){
  const a=document.createElement('a');a.href=url;a.textContent=title;
  $('paths').append(a);
 }
 viewport.replaceChildren();viewport.hidden=!animated;
 if(video&&film.currentTime>0)film.currentTime=0;
 if(animated){
  art??=createBattleStudy(canvas);
  view='detail';mode=0;seconds=page.t;paused=false;
  canvas.setAttribute('aria-label',page.name+'。'+page.note);
  length=art.lengths[id];slider.max=Math.round(length*100);
  if(id==='flow'){
   group(['两层分流','杯沿特写'],0,i=>view=i?'lip':'detail');
   group(['上淌下滴','汩汩下淌','挂珠滴落'],0,i=>mode=i);
  }else{
   group(['触发与落点','整桌'],0,i=>{view=i?'table':'detail';caption()});
  }
  draw();caption();
 }
 marks.replaceChildren();marks.hidden=!page.times;
 if(page.times){
  const row=document.createElement('div');row.className='row';
  for(const [label,t] of page.times){
   const b=button(label,()=>seek(t));const tm=document.createElement('span');
   tm.textContent=t.toFixed(2)+'s';b.prepend(tm);row.append(b);
  }
  marks.append(row);
 }
 Array.from($('strip').children).forEach((btn,i)=>{
  if(i===n)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');
 });
 $('live').textContent=page.name+'，'+page.status;
}
entries.forEach((e,i)=>{
 const b=button(e.label,()=>{
  if(location.hash!=='#'+e.id)location.hash=e.id;
  if(matchMedia('(max-width:800px)').matches)window.scrollTo(0,0);
 });
 b.setAttribute('aria-label',e.name);
 const num=document.createElement('b');num.textContent=String(i+1).padStart(2,'0');
 const thumb=document.createElement('img');thumb.src=source(e.id);thumb.alt='';
 b.prepend(thumb,num);$('strip').append(b);
});
window.addEventListener('hashchange',()=>select(location.hash.slice(1)));
window.addEventListener('pagehide',()=>{if(running)seek(seconds);else stop()});
select(location.hash.slice(1));
