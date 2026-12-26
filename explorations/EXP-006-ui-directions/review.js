'use strict';
const studies=[
 {name:'药师窗',slug:'near',tag:'让预警靠近手',title:'盯住能点的杯',range:'左右双瓶 · 改变远近',
  idea:'己杯占前景，敌瓶挂上后架。敌锤读秒时，一枚红色尖签靠近能应对的杯。两侧断流后，水柱原位只剩两道短痕。',
  path:'先看尖签剩几秒，向左落到亮杯，再顺两股水看下杯会停在哪里。第二次预警时，尖签下移到碎铃旁。',
  loss:'尖签容易让人误以为必须点盾。阵型变密时，需把尖签移到不遮住器皿的瓶外。'},
 {name:'刻时机',slug:'staff',tag:'把先后画成距离',title:'两只杯来得及吗',range:'左右双瓶 · 加入时间推算',
  idea:'共同的刻尺从“此刻”向右读。上齿是敌锤落点，下齿是下杯蓄满。两齿之间的黄线就是来不及的那段时间。',
  path:'眼睛先比较上下齿的位置，手仍在左瓶。若开盾，两杯的到时一起后移，重新蓄盾的代价体现在距离上。',
  loss:'尺上的未来按当前流量、之后不点按推算。发暗的预计落点可能改变，只有亮红起手才是正式预警。'},
 {name:'环颚',slug:'beast',tag:'让危险包住自己',title:'余光里还亮几齿',range:'实验 · 突破左右双瓶',
  idea:'己瓶居中。敌心、敌池移到左侧，敌锤单独压在右侧。下颚十五枚齿从左到右熄灭，每齿对应这场试题的 0.1 秒。',
  path:'眼睛盯住己杯，用余光看红齿还剩多长。需要精确读秒时再转向右侧。震断时，整圈红光撤掉。',
  loss:'牺牲了敌方完整水路和原有的中轴弹道。圆形外壳包着方格，水位边界也容易看错，不能按现行规则直接采用。'}
];
const pair=[1,2,1,4,3,6,5,6], draw=[near,staff,beast];
const $=q=>document.querySelector(q), params=new URLSearchParams(location.search);
const storeImage=new Map();
function render(plate,shot,scale=3,trace=false){
  const key=[plate,shot,scale,trace].join('-');
  let cv=storeImage.get(key);
  if(!cv){
    labels=[];
    let art=sprite(W,H,()=>{draw[plate](shots[shot],2)});
    cv=surface(W*scale,H*scale);finish(cv,art,scale);
    if(trace)annotate(cv,plate,shot,scale);
    storeImage.set(key,cv);
    if(storeImage.size>10)storeImage.delete(storeImage.keys().next().value);
  }
  return cv;
}
function nodes(plate,s){
  const [x,y,g,mx,my,mg]=[[172,76,36,397,89,20],[146,146,24,366,146,24],[256,74,32,446,50,34]][plate];
  return [
    [x,y+1.5*g,g,g,'凝血护盾杯',s.shield,'开盾抵 7 点，持续 3 秒。满杯不动时，来水向左右对分。'],
    [x-g,y+3.5*g,g,g,'分流血刃杯',s.blade,'攻心 5 点。满杯后向左右分流，触发时把 4 L 倒入己池。'],
    [x+g,y+3.5*g,g,g,'震响碎铃杯',s.bell,'攻心 2 点。震洒敌锤 3 L 入敌池，打断预警，目标防连震 3 秒。'],
    [mx,my+2*mg,mg,mg*2,'重击骨锤',s.maul,'攻心 14 点。此处沿用试题的 1.5 秒预警，预警中继续分流。']
  ];
}
function annotate(cv,p,i,q){
  let ctx=cv.getContext('2d'),s=shots[i], n=nodes(p,s), second=i===5;
  let target=n[second?2:s.key==='quake'?1:0],mid=target.slice(0,2);
  if(i===0||i===2||i===4||i===7)mid=n[0].slice(0,2);
  let points=[
    [s.warn?[second?280:260,second?201:130]:s.cut?[397,129]:[172,31],mid,[208,202]],
    [[85+nextEvents(s).top*64,23],[85+nextEvents(s).bottom*64,63],mid],
    [[373,153],[446,162],mid]
  ][p];
  if(p===0&&s.cut)points=[[397,129],mid,[172,255]];
  if(s.prep)points=[p===2?[256,31]:p===1?[146,109]:[172,30],mid,n[2].slice(0,2)];
  if(p===0&&second)points[2]=n[0].slice(0,2);
  ctx.save();ctx.scale(q,q);ctx.fillStyle='#0c071b85';ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='#ffda97';ctx.lineWidth=.95;ctx.setLineDash([2,1.2]);
  ctx.beginPath();
  points.forEach(([x,y],j)=>ctx[j?'lineTo':'moveTo'](x,y));ctx.stroke();ctx.setLineDash([]);
  points.forEach(([x,y],j)=>{
    let isCup=n.some(([a,b])=>a===x&&b===y);
    let fill=isCup?'#94f7ed':'#ffdf9d';
    ctx.strokeStyle=fill;ctx.lineWidth=1.25;
    ctx.beginPath();ctx.arc(x,y,18,0,2*PI);ctx.stroke();
    let ox=x>400?-23:23,oy=y>150?16:-10;
    ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x+ox,y+oy,7,0,PI*2);ctx.fill();
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 9px Georgia,serif';ctx.fillStyle=ink;ctx.fillText(j+1,x+ox,y+oy);
  });
  ctx.fillStyle='#100c1fe8';ctx.fillRect(0,268,512,20);
  ctx.fillStyle='#fae6c9';ctx.font='600 7px "Microsoft YaHei UI",sans-serif';ctx.textAlign='center';
  ctx.fillText('假设视线 · 依次看 1 → 2 → 3　　青圈标出可供定位的杯区',256,278);ctx.restore();
}
function overview() {
  // An editorial proof of six actual canvases with no browser controls.
  let sheet=surface(1920,1846),ctx=sheet.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.fillStyle='#101018';ctx.fillRect(0,0,1920,1846);
  function print(str,x,y,size,col=cream,weight=500){
    ctx.font=weight+' '+size+'px "Microsoft YaHei UI",sans-serif';ctx.fillStyle=col;ctx.fillText(str,x,y);
  }
  print('B L O O D L E T T I N G     /     界面结构研究',42,39,19,'#f7917b',600);
  print('同一记重击，眼睛先看哪里？',40,98,43,'#f7e8cd',650);
  print('4.8 秒　留满分流',42,143,24,ice,600);print('两只下杯各 2.8 L',281,143,22,'#c1b6bb');
  print('4.8 秒　已开盾',975,143,24,ice,600);print('4.5 秒点盾，两只下杯停在 2.5 L',1188,143,22,'#c1b6bb');
  for(let p=0;p<3;p++){
    let y=165+555*p;
    for(let i=1;i<=2;i++)ctx.drawImage(render(p,i),i===1?42:974,y,904,509);
    print('ABC'[p]+'    '+studies[p].name,42,y+537,24,'#ffbf8e',650);
    print(['视线留在盾杯旁，侧流一断就知道代价。','比较敌锤和下杯谁先到，开盾后下齿向右退两秒。','实验稿　让敌人围住己瓶，以亮齿报时。放弃左右并列与敌方完整水路。'][p],225,y+537,21,'#dbd1cf');
  }
  return sheet;
}
let plate=max(0,min(3,floor(Number(params.get('plate'))||0))),shot=max(0,min(7,floor(Number(params.get('shot')??1)||0)));
let trace=false,held=false;
function stamp(i){return (i?shots[i].time+' 秒':'战前')+' · '+shots[i].name}
function refresh(){
  let compare=plate===3;
  if(compare&&document.fullscreenElement)document.exitFullscreen();
  $('#single').hidden=compare;$('#compare').hidden=!compare;$('#full').hidden=compare;
  $('#trace').classList.toggle('active',trace);$('#trace').setAttribute('aria-pressed',String(trace));
  $('#gray').setAttribute('aria-pressed',String(document.body.classList.contains('gray')));
  for(let btn of document.querySelectorAll('nav button')){
    btn.classList.toggle('active',+btn.dataset.view===plate);btn.setAttribute('aria-pressed',String(+btn.dataset.view===plate));
  }
  for(const btn of $('#states').children){
    let k=+btn.dataset.i;btn.classList.toggle('active',k===shot);btn.classList.toggle('pair',compare&&k===pair[shot]);
    btn.setAttribute('aria-pressed',String(k===shot));
  }
  let s=shots[shot];
  if(compare){
    $('#compare').replaceChildren();
    for(let p=0;p<3;p++){
      let group=document.createElement('section');
      group.innerHTML='<h3>'+'ABC'[p]+'　'+studies[p].name+'<small>'+(p===2?'实验 · 突破左右双瓶':studies[p].tag)+'</small></h3>';
      for(let i of [shot,pair[shot]]){
        let btn=document.createElement('button');btn.innerHTML='<b>'+stamp(i)+'</b><span>单幅观察 ↗</span>';
        btn.append(render(p,i,2,trace));btn.onclick=()=>{plate=p;shot=i;refresh()};group.append(btn);
      }
      $('#compare').append(group);
    }
  }else{
    const a=studies[plate],img=render(plate,shot,3,trace);
    img.setAttribute('aria-label',a.name+'，'+stamp(shot)+'。'+s.memo);img.setAttribute('role','img');
    $('#visual').replaceChildren(img);
    $('#hypothesis').innerHTML='<div class="kicker '+(plate===2?'warning':'')+'">'+a.range+'</div><h2>'+a.title+'</h2><p>'+a.idea+'</p><h3>视线与落手点</h3><p>'+a.path+'</p><h3>代价</h3><p>'+a.loss+'</p>';
    clearDetail();
  }
  $('#memo').innerHTML='<b>'+stamp(shot)+'</b>'+s.memo;
}
function clearDetail(){
  $('#details').innerHTML=shots[shot].prep?'将指针移到杯或骨锤上，查看整备详情。':'按住鼠标右键查看杯或骨锤，松手收起。详情始终留在画外。';
}
function detail(e){
  if(plate===3||(!held&&!shots[shot].prep))return;
  const r=$('#visual canvas').getBoundingClientRect();
  let X=(e.clientX-r.left)*W/r.width,Y=(e.clientY-r.top)*H/r.height;
  let found=nodes(plate,shots[shot]).find(([x,y,w,h])=>abs(X-x)<w/2&&abs(Y-y)<h/2);
  if(!found){clearDetail();return}
  let [x,y,w,h,name,amt,desc]=found;
  $('#details').innerHTML='<strong>'+name+'　'+amt.toFixed(1)+' / '+(h>w?8:4)+' L</strong>'+desc;
}
async function full(){
  if(document.fullscreenElement)return document.exitFullscreen();
  if(plate!==3)await $('#visual').requestFullscreen();
}
function mount(){
  shots.forEach((s,i)=>{
    let b=document.createElement('button');b.dataset.i=i;b.innerHTML='<i>'+s.time+(i?' s':'')+'</i>'+s.name;b.onclick=()=>{shot=i;refresh()};
    $('#states').append(b);
  });
  for(const b of document.querySelectorAll('nav button'))b.onclick=()=>{plate=+b.dataset.view;refresh()};
  $('#gray').onclick=()=>{$('#gray').classList.toggle('active',document.body.classList.toggle('gray'));refresh()};
  $('#trace').onclick=()=>{trace=!trace;refresh()};
  $('#full').onclick=full;
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    let k=e.key.toLowerCase();
    if(k==='f')return full();
    if(k==='g')return $('#gray').click();
    if(k==='v')return $('#trace').click();
    if(['0','1','2','3'].includes(k))plate=k==='0'?3:+k-1;
    else if(['arrowleft','arrowright'].includes(k))shot=(shot+(k==='arrowleft'?7:1))%8;
    else return;
    e.preventDefault();refresh();
  });
  const viz=$('#visual');
  viz.oncontextmenu=e=>e.preventDefault();
  viz.onpointerdown=e=>{if(e.button===2){held=true;detail(e)}};
  viz.onpointermove=detail;viz.onpointerleave=clearDetail;
  window.addEventListener('pointerup',()=>{held=false;if(!shots[shot].prep)clearDetail()});
  window.addEventListener('blur',()=>{held=false;clearDetail()});
  refresh();
}
if(params.has('raw')||params.has('overview')){
  document.body.className='raw';
  document.body.append(params.has('overview')?overview():render(min(plate,2),shot,3,params.has('trace')));
}else mount();
