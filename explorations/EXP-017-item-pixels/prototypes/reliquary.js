'use strict';
const $ = sel => document.querySelector(sel);
const buttons = sel => document.querySelectorAll(sel);
const state = {
  key:'lamp', finish:'carved', candidate:'carved', fill:1, scene:'jar', size:86, water:'low',
  yaw:0, pitch:0, spinning:false
};
const titles = {source:'原版',planes:'明暗块面',carved:'木刻精绘'};
const hero=$('#hero');
let stage, drag, spinFrame;
const fixed = () => state.finish==='source';
const wrap = a => (a%360+360)%360;
const clampPitch = a => Math.max(-88,Math.min(88,a));
const canvas = () => document.createElement('canvas');

function original(item,cell) {
  const out=canvas();
  out.width=cell*item.w; out.height=cell*item.h;
  const ctx=out.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(document.getElementById(item.sheet || 'sheet'),item.atlasX,state.fill*216,
    item.w*54,item.h*54,0,0,out.width,out.height);
  return out;
}

function stamp(item,cell,finish) {
  if (finish==='source') return original(item,cell);
  const projection=Impression.project(item,cell*item.w,cell*item.h,cell,...item.pose);
  return Impression.print(canvas(),projection,finish,state.fill);
}

function measure() {
  const w=$('#studio').clientWidth,h=$('#studio').clientHeight;
  Cabinet.dial($('#dial'),w,h+110);
  const step=w<520?2:3;
  const width=Math.floor((w-8)/step),height=Math.floor(.9*h/step);
  stage={w,h,step,width,height};
}

// Keep a fixed inspection scale while turning. Small plates are independently sampled at their actual size.
function inspect() {
  const item=Relics[state.key];
  const {w,h,step,width,height}=stage;
  if(fixed()) {
    const zoom=Math.max(1,Math.floor(Math.min(.9*w/(54*item.w),.86*h/(54*item.h))));
    hero.width=item.w*54; hero.height=item.h*54;
    hero.getContext('2d').drawImage(original(item,54),0,0);
    hero.style.width=hero.width*zoom+'px';
    hero.style.height=hero.height*zoom+'px';
  } else {
    const [a,b]=item.pose;
    const cell=Math.min(height*(item.h>1 ? .96 : .89)/item.h,width*(item.w===1 ? .75 : .87)/item.w);
    const view=Impression.project(item,width,height,cell,a+state.yaw,clampPitch(b+state.pitch),true);
    Impression.print(hero,view,state.finish,state.fill);
    hero.style.width=width*step+'px';
    hero.style.height=height*step+'px';
  }
  $('#degrees').textContent=fixed()?'—':wrap(Math.round(state.yaw))+'°';
}

function drawBottle(target,finish) {
  const sprites={};
  for(const [id,item] of Object.entries(Relics)) sprites[id]=stamp(item,state.size,finish);
  Cabinet.bottle($(target),$('#jar'),state.size,sprites,state.water);
}

function inventory() {
  const {size,candidate,finish,scene}=state;
  const rack=scene==='rack';
  document.body.style.setProperty('--cell',size+'px');
  $('#pack').hidden=!rack;
  $('#bottle').hidden=rack;
  for(const [id,item] of Object.entries(Relics)) {
    if(rack) {
      Cabinet.slot($('#fresh [data-id='+id+'] canvas'),id,stamp(item,size,candidate),size);
      Cabinet.slot($('#base [data-id='+id+'] canvas'),id,original(item,size),size);
    }
    const pic=stamp(item,Math.floor(Math.min(56/item.h,96/item.w)),candidate);
    $('.pick[data-id='+id+'] .mini').replaceChildren(pic);
  }
  $('#current').textContent=titles[candidate];
  $('#jarTitle').textContent=titles[finish];
  if(!rack) drawBottle('#glass',finish);
  if($('#pair').open) {
    drawBottle('#before','source');
    drawBottle('#after','carved');
  }
  $('#rackTip').textContent=rack?'每格 '+size+' px　·　点选器物查看大图':'每格 '+size+' px　·　静态水线';
}

function refresh() {
  const item=Relics[state.key];
  $('#title').textContent=item.name;
  $('#code').textContent='VSL-'+item.id;
  $('.chamber').classList.toggle('fixed',fixed());
  hero.setAttribute('aria-label',item.name+'，'+titles[state.finish]+(fixed()?'，固定原图':'，拖动或按方向键旋转'));
  $('#hint').textContent=fixed()?'原版固定视角　·　切换至块面或精绘可旋转':'拖动器物旋转　·　双击复位';
  for(const el of buttons('.transport button')) el.disabled=fixed();
  for(const attr of ['fill','finish','size','scene','water']) {
    for(const btn of buttons('[data-'+attr+']')) btn.setAttribute('aria-pressed',String(String(state[attr])===btn.dataset[attr]));
  }
  for(const btn of buttons('[data-id]')) {
    const match=btn.dataset.id===state.key;
    const active=btn.closest('#base')?fixed():btn.closest('#fresh')?!fixed():true;
    btn.setAttribute('aria-pressed',String(match && active));
  }
  inventory();
  inspect();
}

function spin(playing) {
  if(state.spinning===playing) return;
  state.spinning=playing;
  cancelAnimationFrame(spinFrame);
  $('#spin').setAttribute('aria-pressed',String(playing));
  $('#spin use').setAttribute('href',playing?'#pause':'#play');
  $('#spin span').textContent=playing?'暂停旋转':'自动旋转';
  if(!playing) return;
  let last=performance.now();
  function frame(now) {
    state.yaw=wrap(state.yaw+Math.min(80,now-last)*.034);
    last=now; inspect();
    spinFrame=requestAnimationFrame(frame);
  }
  spinFrame=requestAnimationFrame(frame);
}

function reset() {
  spin(false);
  state.yaw=state.pitch=0;
  inspect();
}
function rotate(yaw,pitch=0) {
  if(fixed()) return;
  spin(false);
  state.yaw=wrap(yaw);
  const base=Relics[state.key].pose[1];
  state.pitch=clampPitch(base+pitch)-base;
  inspect();
}

function pick(id,group) {
  spin(false);
  state.key=id;
  state.yaw=state.pitch=0;
  if(group==='fresh') state.finish=state.candidate;
  if(group==='base') state.finish='source';
  refresh();
}

function prepareControls() {
  // Reuse identical controls inside the modal so both bottles always share the three settings.
  for(const selector of ['.size','.bleed','.water']) {
    const group=$(selector).cloneNode(true);
    $(selector==='.size'?'.pairTop':'.pairFoot').append(group);
  }
  $('#compare').onclick=()=>{
    spin(false);
    $('#pair').showModal();
    inventory();
  };
  $('#close').onclick=()=>$('#pair').close();
  for(const frame of buttons('.frame')) {
    for(let i=0;i<4;i++) frame.insertAdjacentHTML('beforeend','<svg class="corner" aria-hidden="true"><use href="#corner"/></svg>');
  }
  for(const [id,item] of Object.entries(Relics)) {
    for(const group of ['picks','fresh','base','contents']) {
      const btn=document.createElement('button');
      btn.dataset.id=id;
      btn.onclick=()=>pick(id,group);
      const section={picks:'检视',fresh:'试作',base:'原版',contents:'瓶内'}[group];
      btn.setAttribute('aria-label',section+' '+item.name+'，占'+item.w+'×'+item.h+'格');
      if (group==='picks') {
        btn.className='pick';
        btn.innerHTML='<span class="mini"></span><span>'+item.name+'</span>';
      } else {
        btn.style.gridColumn=(item.x+1)+' / span '+item.w;
        btn.style.gridRow=(item.y+1)+' / span '+item.h;
        if(group!=='contents') btn.append(canvas());
      }
      $('#'+group).append(btn);
    }
  }
  for(const attr of ['finish','fill','scene','size','water']) {
    for(const btn of buttons('[data-'+attr+']')) btn.onclick=()=>{
      const value=btn.dataset[attr];
      state[attr]=typeof state[attr]==='number'?Number(value):value;
      if(attr==='finish') {
        if(fixed()) spin(false);
        else state.candidate=value;
      }
      refresh();
    };
  }
  $('#spin').onclick=()=>spin(!state.spinning);
  $('#left').onclick=()=>rotate(state.yaw-15,state.pitch);
  $('#right').onclick=()=>rotate(state.yaw+15,state.pitch);
  $('#home').onclick=hero.ondblclick=reset;
  hero.onkeydown=e=>{
    const steps={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,10],ArrowDown:[0,-10]};
    if(e.key==='Home') reset();
    else if(steps[e.key]) {
      const [x,y]=steps[e.key];
      rotate(state.yaw+x,state.pitch+y);
    } else return;
    e.preventDefault();
  };
  hero.onpointerdown=e=>{
    if(fixed() || e.button!==0 || drag) return;
    spin(false);
    hero.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:state.yaw,pitch:state.pitch};
  };
  hero.onpointermove=e=>{
    if(e.pointerId!==drag?.id) return;
    const speed=310/Math.min(stage.w,630);
    rotate(drag.yaw+(e.clientX-drag.x)*speed,drag.pitch+(e.clientY-drag.y)*speed);
  };
  hero.onlostpointercapture=()=>{ drag=null; };
}

window.addEventListener('load',()=>{
  prepareControls();
  measure();
  refresh();
  new ResizeObserver(()=>{measure();inspect();}).observe($('#studio'));
});
