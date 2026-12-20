// Only the trial equipment and the existing render hook are different in this copy.
const InkRelics=(()=>{
  'use strict';
  const params=new URLSearchParams(location.search);
  const trial=!EbbItems.classic&&!EbbItems.pick&&!params.has('kit')&&!EbbItems.trial;
  const wood=params.has('wood');
  const kit=[[34,3,5],[47,2,4],[18,4,3],[53,1,2],[28,4,1]];
  if(trial)EbbItems.init=()=>BL.loadout(0,0,kit.map(([id,x,y])=>[EbbItems.n(id),x,y]));
  function title(ready){
    if(!trial||EbbItems.quick)return;
    const cover=document.getElementById('cover');
    const gate=document.getElementById('enter');
    const label=wood?'原画开战':'五器开战';
    document.title='Bloodletting · '+(wood?'原画对照':'墨绘五器');
    gate.textContent=label;
    const style=document.createElement('style');
    style.textContent=
      '#cover .five{position:absolute;bottom:24px;width:302px;height:55px;line-height:55px;'+
      'font:600 24px KaiTi,serif;text-align:center;letter-spacing:3px;color:#efd49e;'+
      'display:grid;place-items:center;text-decoration:none;text-shadow:0 2px 3px black;'+
      'background:linear-gradient(90deg,transparent,#291c18aa,transparent)}'+
      '#cover .five:hover,#cover .five:focus-visible{color:#fff5c9;text-decoration:underline}'+
      '#cover .lesson{position:absolute;top:599px;width:100%;font:23px KaiTi,serif;'+
      'text-align:center;letter-spacing:3px;color:#edd4ab;text-shadow:0 2px 4px black;pointer-events:none}';
    document.head.append(style);
    function link(label,x,key){
      const a=document.createElement('a'),url=new URL(location.href);
      if(params.has(key))url.searchParams.delete(key);
      else url.searchParams.set(key,'1');
      a.href=url.href;a.className='five';a.textContent=label;
      a.style.left=x+'px';cover.append(a);
    }
    link('先行整备',280,'desk');
    link(wood?'墨绘加厚　↗':'原画对照　↗',1018,'wood');
    const hint=document.createElement('div');
    hint.className='lesson';hint.textContent='蓄满后左键释放　·　按住右键查看';
    cover.append(hint);
    // The ordinary gate (including keyboard / pull) still starts the run. Select
    // the first open encounter once, never on resume or on subsequent maps.
    const front=document.getElementById('front');
    const observer=new MutationObserver(()=>{
      if(!front.hidden){
        hint.hidden=gate.textContent==='继续旅程';
        if(!hint.hidden)gate.textContent=label;
        return;
      }
      if(hint.hidden)return;
      ready.then(function reach(){
        if(Front.active||Voyage.fighting||state.screen!=='map'||Voyage.run.path.length)return;
        if(anim||!Voyage.packArt)return requestAnimationFrame(reach);
        if(Journey.canEnter(state,'1A'))choose('1A');
      });
    });
    observer.observe(front,{attributes:true,attributeFilter:['hidden']});
  }

  // Match the four-pixel gutter on every side. Battle, click silhouettes,
  // and stream sampling all use this same origin-clean canvas.
  function view(sheet,span,cell,frame){
    const canvas=document.createElement('canvas'),side=span*cell,w=side+8;
    canvas.width=canvas.height=w;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingQuality='high';
    const src=sheet.naturalWidth;
    let previous=-1,immersed=false;
    function paint(fill=0,wet=false){
      const charge=Math.round(54*Math.min(1,Math.max(0,fill)));
      const step=frame??charge;
      if(previous===step&&immersed===wet)return canvas;
      previous=step;immersed=wet;
      ctx.clearRect(0,0,w,w);
      ctx.drawImage(sheet,0,step*src,src,src,4,4,side,side);
      if(wet){
        const image=ctx.getImageData(0,0,w,w),a=image.data;
        for(let j=0;j<a.length;j+=4){
          if(a[j+3]>97&&Math.min(a[j-1],a[j+7],a[j-4*w+3],a[j+4*w+3])<80){
            a[j]=a[j]*.56+35;a[j+1]=a[j+1]*.61+72;a[j+2]=a[j+2]*.57+76;
          }
        }
        ctx.putImageData(image,0,0);
      }
      return canvas;
    }
    return {paint,cell,w,ink:true};
  }

  function install(atlas){
    if(wood){title(Promise.resolve());return;}
    const cache=new Map(),pending=[];
    const decode=data=>{
      const image=new Image();
      image.src='data:image/webp;base64,'+data;
      pending.push(image.decode());
      return image;
    };
    const art=new Map(Object.entries(atlas).map(([id,{rack,orbit}])=>
      [+id,{rack:rack.map(decode),orbit:decode(orbit)}]));
    const legacy=Voyage.forms.render;
    Voyage.forms.render=function(n,cell=100,yaw=.05,turn=false){
      const card=BL.cards[n],plates=art.get(card?.tide);
      if(!plates)return legacy.apply(this,arguments);
      const rotated=!!(turn&&card.wide);
      // The original item inspector spins freely. Rock through the painted
      // arc there, keeping the mounted view fixed in combat and on the desk.
      const frame=yaw===.05||yaw===.067?null:9+Math.round(Math.sin(yaw)*9);
      const sheet=frame==null?plates.rack[Number(rotated)]:plates.orbit;
      if(!sheet.complete||!sheet.naturalWidth)return legacy.apply(this,arguments);
      const key=[n,cell,+rotated,frame].join('/');
      if(!cache.has(key)){
        if(cache.size>=128)cache.delete(cache.keys().next().value);
        cache.set(key,view(sheet,Math.max(card.w,card.h),cell,frame));
      }
      return cache.get(key);
    };
    title(Promise.all(pending).catch(err=>{
      console.error('墨绘图集读取失败，保留原画',err);
      Voyage.forms.render=legacy;
    }));
  }
  return {install};
})();
