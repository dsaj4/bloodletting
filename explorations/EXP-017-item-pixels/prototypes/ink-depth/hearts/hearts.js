'use strict';
const directions=[
  ['current','','现行','原战斗画法'],
  ['sinew','A','赤肌金脉','露出肌束，金线循脉'],
  ['ivory','B','骨瓷护心','白瓷收边，留出心室'],
  ['iron','C','铆铁心甲','铁甲承重，铜钉收口']
];
const types=[['常搏凡心','单口 · 恒流'],['双瓣裂心','双口 · 分流'],['沉钟慢心','单口 · 重搏']];
const $=s=>document.querySelector(s);
const board=$('#board'),dialog=$('dialog');
let active=2,row=0;
function choose(n,c){
  row=(n+3)%3;active=(c+4)%4;
  const [key,,title]=directions[active];
  $('h2').textContent=types[row][0]+' · 战斗定帧';
  $('#full').alt=title+' · '+types[row][0];
  $('#full').src='plates/'+key+row+'-scene.webp';
  [...$('#choose').children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===active)));
  if(!dialog.open)dialog.showModal();
}
function show(view){
  const battle=view==='battle',columns=directions.slice(battle?0:1);
  document.querySelectorAll('nav button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.view===view)));
  board.classList.toggle('battle',battle);
  board.innerHTML='<div class="head">'+(battle?'同场定帧':'造型提案')+'</div>';
  for(const [,letter,title,sub] of columns){
    const el=document.createElement('div');
    el.className='head';
    el.innerHTML='<h3>'+(letter?'<b>'+letter+'</b>':'')+title+'</h3><p>'+sub+'</p>';
    board.append(el);
  }
  types.forEach(([name,port],i)=>{
    const label=document.createElement('div');
    label.className='type';
    label.innerHTML='<span>HRT — 0'+(i+1)+'</span><h3>'+name+'</h3><em>'+port+'</em>';
    board.append(label);
    for(const [key,,title] of columns){
      const cell=document.createElement('button');
      cell.className='tile';
      const img=new Image();
      img.alt=title+' · '+name;
      img.src='plates/'+key+i+'-'+(battle?'scene':view)+'.webp';
      cell.append(img);
      cell.onclick=()=>choose(i,directions.findIndex(s=>s[0]===key));
      board.append(cell);
    }
  });
  $('#instruction').textContent=battle?'同一场首战的 2.475 秒处　·　点选看完整画面':'点选心脏，查看同一机位下的双瓶战斗定帧';
}
for(const nav of document.querySelectorAll('nav button'))nav.onclick=()=>show(nav.dataset.view);
directions.forEach(([,letter,title],i)=>{
  const b=document.createElement('button');
  b.textContent=(letter?letter+'　':'')+title;
  b.onclick=()=>choose(row,i);
  $('#choose').append(b);
});
$('.close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
dialog.addEventListener('keydown',e=>{
  const step={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];
  if(step){e.preventDefault();choose(row+step[0],active+step[1]);}
});
show(location.hash==='#battle'?'battle':'face');
