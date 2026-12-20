// Only the trial equipment and the existing render hook are different in this copy.
const FiveRelics=(()=>{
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
    gate.textContent='五器开战';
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
    link(wood?'三维精绘　↗':'原画对照　↗',1018,'wood');
    const hint=document.createElement('div');
    hint.className='lesson';hint.textContent='蓄满后左键释放　·　按住右键查看';
    cover.append(hint);
    // The ordinary gate (including keyboard / pull) still starts the run. Select
    // the first open encounter once, never on resume or on subsequent maps.
    const front=document.getElementById('front');
    const observer=new MutationObserver(()=>{
      if(!front.hidden){
        hint.hidden=gate.textContent==='继续旅程';
        if(!hint.hidden)gate.textContent='五器开战';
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

  function surface(w){
    const c=document.createElement('canvas');
    c.width=c.height=w;
    return c.getContext('2d',{willReadFrequently:true});
  }

  // A single, small edge pass after reducing the inventory plate. Keep the
  // alpha intact as the game's stream renderer samples the outer contour.
  function refine(p,w){
    const original=p.slice();
    for(let j=0;j<p.length;j+=4){
      if(original[j+3]<110)continue;
      for(let k=j;k<j+3;k++){
        const avg=(original[k-4]+original[k+4]+original[k-w*4]+original[k+w*4])*.25;
        p[k]=original[k]+.39*(original[k]-avg)+(original[k]-70)*.09;
      }
    }
  }

  // The legacy API gives all items an eight-pixel gutter. Both the click
  // silhouette and the art must see the very same, origin-clean stamp.
  function stamp(card,src,cell,turn,frame){
    const side=cell*Math.max(card.w,card.h),w=side+8;
    const ctx=surface(w);
    ctx.imageSmoothingQuality='high';
    function raster(image){
      ctx.clearRect(0,0,w,w);
      ctx.save();
      ctx.translate(w/2,w/2);
      if(turn)ctx.rotate(Math.PI/2);
      if(frame!=null){
        const d=image.naturalWidth/6;
        ctx.drawImage(image,d*(frame%6),d*Math.floor(frame/6),d,d,-side/2,-side/2,side,side);
      }else ctx.drawImage(image,-side/2,-side/2,side,side);
      ctx.restore();
      return ctx.getImageData(0,0,w,w);
    }
    if(frame!=null){
      raster(src[2]);
      return {paint:()=>ctx.canvas,w,cell};
    }
    const full=raster(src[1]).data,base=raster(src[0]).data;
    if(cell<=78){refine(full,w);refine(base,w);}
    const image=ctx.createImageData(w,w),out=image.data;
    const rows=[],shell=[];
    let top=w,bottom=0,lo=w,hi=0,up=w,down=0;
    // The two lit plates are registered. Only growing red chroma belongs
    // to the inner volume. Bone, glass glints and the shell hide it naturally.
    for(let j=0,i=0;j<base.length;j+=4,i++){
      const x=i%w,y=Math.floor(i/w);
      if(Math.max(base[j+3],full[j+3])<34)continue;
      lo=Math.min(x,lo);hi=Math.max(x,hi);up=Math.min(y,up);down=Math.max(y,down);
      const delta=(full[j]-base[j])-(full[j+1]-base[j+1]+full[j+2]-base[j+2])*.5;
      if(delta>15&&full[j]>full[j+1]*1.44&&full[j]>full[j+2]*1.24){
        rows.push([j,y,Math.min(1,delta/70)]);
        full[j]+=Math.min(27,delta*.21);
        if(delta>41&&full[j+3]>110){top=Math.min(top,y);bottom=Math.max(bottom,y);}
      }
      if(base[j+3]>97&&Math.min(base[j-1],base[j+7],base[j-4*w+3],base[j+4*w+3])<80)
        shell.push(j);
    }
    let previous=-1,immersed;
    function paint(fill=0,wet=false){
      // Work in mounted screen coordinates, even for a vertical whale. This
      // keeps the meniscus level and lets the original flow drive every change.
      const step=Math.round(Math.max(0,Math.min(1,fill))*cell);
      if(step===previous&&immersed===wet)return ctx.canvas;
      previous=step;immersed=wet;
      out.set(base);
      if(step){
        const line=bottom+1-(bottom-top+1)*step/cell;
        for(const [i,y,strength] of rows){
          const q=step===cell?1:Math.min(1,y+1-line);
          if(q<=0)continue;
          const edge=step<cell&&y-line<1?strength:0;
          out[i]=base[i]+q*(full[i]-base[i]+edge*68);
          out[i+1]=base[i+1]+q*(full[i+1]-base[i+1]+edge*43);
          out[i+2]=base[i+2]+q*(full[i+2]-base[i+2]+edge*12);
          out[i+3]=base[i+3]+q*(full[i+3]-base[i+3]);
        }
      }
      if(wet)for(const j of shell){
        out[j]=out[j]*.56+35;out[j+1]=out[j+1]*.61+72;out[j+2]=out[j+2]*.57+76;
      }
      ctx.putImageData(image,0,0);
      return ctx.canvas;
    }
    return {paint,cell,w,n:rows.length,box:[lo,up,hi,down]};
  }
  function install(plates){
    if(wood){title(Promise.resolve());return;}
    const art=new Map(),cache=new Map(),images=[];
    for(const [key,row] of Object.entries(plates)){
      const src=row.map(data=>{
        const img=new Image();
        img.src='data:image/webp;base64,'+data;
        images.push(img.decode());
        return img;
      });
      art.set(+key,src);
    }
    const legacy=Voyage.forms.render;
    Voyage.forms.render=function(n,cell=100,yaw=.05,turn=false,pitch=.21,age=0){
      const card=BL.cards[n],src=art.get(card?.tide);
      if(!src||!src.every(im=>im.complete&&im.naturalWidth))return legacy(...arguments);
      // .05 and .067 are the mounted and catalogue cameras. A freely
      // spinning inspection plate uses the turntable, with its own lighting.
      const frame=(yaw===.05||yaw===.067)?null:(Math.round(yaw*18/Math.PI)%36+36)%36;
      const key=[n,cell,+turn,frame].join('/');
      if(!cache.has(key)){
        if(cache.size>=100)cache.delete(cache.keys().next().value);
        cache.set(key,stamp(card,src,cell,turn,frame));
      }
      return cache.get(key);
    };
    title(Promise.all(images).catch(err=>{
      console.error('器物图读取失败，保留原画',err);
      Voyage.forms.render=legacy;
    }));
  }
  return {install};
})();
