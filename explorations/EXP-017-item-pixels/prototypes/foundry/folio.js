'use strict';
(() => {
  const $=s=>document.querySelector(s);
  const all=s=>Array.from(document.querySelectorAll(s));
  const notes={
    lamp:'铆接骨架悬着一只梨形玻璃胆。看液面椭圆和刻度，再转到侧面看骨柄与玻璃之间的空隙。',
    crab:'血道沿瓷壳盘绕。同一条管穿过液面多次，半满时会出现几段分开的红弧。背面露出放射状壳肋。',
    axe:'斧眼嵌着凸透镜，三条血槽沿刃面向下分开。横管藏在柄侧，侧转时能看清铜箍和皮绳。',
    bell:'血液储在钟身的双层玻璃之间。转到侧面看八道拱窗，钟口内仍留着钟舌摆动的空间。',
    whale:'六对肋骨护着一条长血囊。转过鲸首，能从两排肋骨的空隙看见同一条液面。'
  };
  const ids=Object.keys(notes);
  const oldNotes={lamp:'玻璃与骨架',crab:'腹部血囊',axe:'斧眼与柄内横管',bell:'钟身血腔',whale:'肋骨与血囊'};
  const newNotes=Object.fromEntries(all('article').map(el=>[el.dataset.id,el.querySelector('p').textContent]));
  const amounts={empty:0,half:.5,full:1};
  const labels={empty:'空腔',half:'半满',full:'蓄满'};
  const view={mode:'gallery',fill:'half',selected:'lamp',water:'half',size:86};
  const angles=Object.fromEntries(ids.map(id=>[id,0]));
  const panes=all('article');
  const dialog=$('#viewer'),detail=$('#detail');
  const images=new Map();
  const drag=new Map();
  let clock=0,zoom=false,offsetX=0,offsetY=0;
  const press=(el,on)=>el.setAttribute('aria-pressed',String(on));
  function picture(id,kind='') {
    const fill=view.fill;
    const url='plates/'+id+'-'+fill+kind+'.webp';
    if(!images.has(url)) {
      const im=new Image();
      im.onload=()=>{if(fill===view.fill)redraw();};
      im.onerror=()=>{$('#tip').textContent='读取失败，请保留 foundry/plates 目录。';};
      images.set(url,im);
      im.src=url;
    }
    return images.get(url);
  }
  const tile=(width,height)=>{
    const c=document.createElement('canvas');
    c.width=width; c.height=height;
    return c;
  };
  function oldPlate(id,cell,moving=false) {
    const item=Relics[id],w=cell*item.w,h=cell*item.h;
    const projection=Impression.project(item,w,h,cell,item.pose[0]-(moving?10*angles[id]:0),item.pose[1],moving);
    return Impression.print(tile(w,h),projection,'carved',amounts[view.fill]);
  }
  function render(c,id,large=false,wood=false) {
    const frame=angles[id];
    const src=wood?oldPlate(id,id==='crab'?152:108,true):picture(id,frame?'-orbit':'');
    c.setAttribute('aria-busy',String(!wood&&!src.naturalWidth));
    if(!wood&&!src.naturalWidth)return;
    const w=large?Math.round(c.clientWidth*Math.min(2,devicePixelRatio)):wood?src.width:frame?480:src.naturalWidth;
    const h=large?Math.round(c.clientHeight*Math.min(2,devicePixelRatio)):wood?src.height:w;
    if(!w||!h)return;
    if(c.width!==w)c.width=w;
    if(c.height!==h)c.height=h;
    const ctx=c.getContext('2d');
    ctx.clearRect(0,0,w,h);
    ctx.imageSmoothingEnabled=!wood;
    ctx.imageSmoothingQuality='high';
    const s=frame&&!wood ? 480 : src.width;
    const fromX=frame&&!wood?(frame%6)*s:0, fromY=frame&&!wood?Math.floor(frame/6)*s:0;
    const factor=large?(zoom?2.04:1):1;
    const span=Math.min(w,h*(id==='whale'?2.4:id==='axe'?1.7:1))*factor;
    const dw=large?span:w,dh=large?span:h;
    const x=(w-dw)*.5+(large?offsetX*w:0),y=(h-dh)*.5+(large?offsetY*h:0);
    ctx.drawImage(src,fromX,fromY,s,wood?src.height:s,x,y,dw,dh);
  }
  function jars() {
    const cell=view.size;
    const plates=ids.map(id=>picture(id,'-icon'));
    const loading=!$('#jar').naturalWidth||plates.some(im=>!im.naturalWidth);
    $('#jars').setAttribute('aria-busy',String(loading));
    if(loading)return;
    const old={},fresh={};
    for(const [id,item] of Object.entries(Relics)) {
      old[id]=oldPlate(id,cell);
      if(!ids.includes(id)) {fresh[id]=old[id];continue;}
      const src=picture(id,'-icon'), w=item.w*cell,h=item.h*cell;
      const c=fresh[id]=tile(w,h),ctx=c.getContext('2d');
      // Keep the 3D plate's true aspect and discard transparent margins only.
      const unit=src.width/Math.max(item.w,item.h);
      const x=(src.width-unit*item.w)/2,y=(src.height-unit*item.h)/2;
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(src,x,y,unit*item.w,unit*item.h,0,0,w,h);
    }
    Cabinet.bottle($('#before'),$('#jar'),cell,old,view.water);
    Cabinet.bottle($('#after'),$('#jar'),cell,fresh,view.water);
    $('#tip').textContent=$('#after').clientWidth<$('#after').width?
      '已缩放适应窄屏。选 62 px 可看实寸。':'浏览器缩放 100% 可看实寸，瓶内水线独立于腔内血量。';
  }
  function redraw() {
    if(dialog.open){
      render(detail,view.selected,true);
      $('input').value=angles[view.selected];
      $('output').value=angles[view.selected]*10+'°';
      return;
    }
    if(view.mode==='jars'){jars();return;}
    if(view.mode==='cuts')return;
    for(const el of panes)render(el.querySelector('canvas'),el.dataset.id,false,view.mode==='wood');
  }
  function prepareCuts(){
    if($('#cuts img'))return;
    for(const [fill,label] of Object.entries(labels)){
      const name=document.createElement('span');
      name.textContent=label;
      $('.grid').appendChild(name);
      for(const id of ids){
        const b=document.createElement('button');
        const image=new Image();
        image.alt=Relics[id].name+' · '+label;
        image.src='plates/'+id+'-'+fill+'.webp';
        b.dataset.cut=id;
        b.onclick=()=>{choose('fill',fill);turn(id,0);show(id);};
        b.appendChild(image);
        $('.grid').appendChild(b);
      }
    }
  }
  function choose(key,val) {
    view[key]=val;
    for(const b of all('[data-'+key+']'))press(b,b.dataset[key]===String(val));
    if(key==='mode'){
      stop();
      if(val==='cuts')prepareCuts();
      $('#cuts').hidden=val!=='cuts';
      $('#jars').hidden=val!=='jars';
      $('#gallery').hidden=$('#common').hidden=val==='jars'||val==='cuts';
      $('header .fill').hidden=val==='cuts';
      document.body.classList.toggle('wood',val==='wood');
      for(const a of panes) a.querySelector('p').textContent=(val==='wood'?oldNotes:newNotes)[a.dataset.id];
      $('#tip').textContent={gallery:'横向拖动转面　·　点选器物放大',wood:'第三轮木刻版　·　点选查看对应新模型',
        cuts:'点选任一局部，查看对应血量的完整器物。',jars:'浏览器缩放 100% 可看实寸，瓶内水线独立于腔内血量。'}[val];
    }
    if(key==='fill'){
      for(const id of ids)picture(id);
      for(const thumb of all('#other img'))thumb.src=picture(thumb.parentNode.dataset.pick).src;
    }
    redraw();
  }
  function stop() {
    clearInterval(clock);
    clock=0;
    for(const b of all('[data-spin]')){
      press(b,false);
      b.querySelector('span').textContent=b.closest('dialog')?'自动转动':'转动全组';
    }
  }
  function turn(id,n) {
    angles[id]=(n+36*100)%36;
  }
  function changeZoom(val) {
    zoom=val; offsetX=offsetY=0;
    press($('.zoom'),zoom);
    $('.zoom').setAttribute('aria-label',zoom?'缩回全貌':'放大细节');
  }
  function show(id) {
    stop();
    changeZoom(false);
    view.selected=id;
    $('#name').textContent=Relics[id].name;
    $('.number').textContent='VSL · '+Relics[id].id;
    $('#caption').textContent=notes[id];
    $('#model').href=id+'.blend';
    for(const b of all('[data-pick]'))press(b,b.dataset.pick===id);
    if(!dialog.open)dialog.showModal();
    detail.focus({preventScroll:true});
    redraw();
  }
  function makeDraggable(c,id) {
    const current=()=>id||view.selected;
    c.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      stop();
      drag.set(c,{x:e.clientX,y:e.clientY,a:angles[current()],left:offsetX,top:offsetY,moved:false});
      c.setPointerCapture(e.pointerId);
    };
    c.onpointermove=e=>{
      const start=drag.get(c);
      if(!e.isPrimary||!start)return;
      const dx=e.clientX-start.x,dy=e.clientY-start.y;
      if(Math.hypot(dx,dy)<5&&!start.moved)return;
      start.moved=true;
      if(zoom&&!id){
        const limitX=Math.max(0,Math.min(c.clientHeight,c.clientWidth)*1.02/c.clientWidth-.5);
        const limitY=Math.max(0,Math.min(c.clientHeight,c.clientWidth)*1.02/c.clientHeight-.5);
        offsetX=Math.min(limitX,Math.max(-limitX,start.left+dx/c.clientWidth));
        offsetY=Math.min(limitY,Math.max(-limitY,start.top+dy/c.clientHeight));
      }else turn(current(),start.a-Math.round(dx/Math.max(8,c.clientWidth/29)));
      redraw();
    };
    c.onpointercancel=()=>drag.delete(c);
    c.onpointerup=e=>{
      if(!e.isPrimary)return;
      const state=drag.get(c);
      drag.delete(c);
      if(state&&!state.moved&&id)show(id);
    };
    if(id)c.onclick=e=>{if(e.detail===0)show(id);};
  }
  for(const bar of all('.fill')){
    for(const [key,title] of Object.entries(labels)){
      const b=document.createElement('button');
      b.dataset.fill=key;
      b.innerHTML='<svg aria-hidden="true"><use href="#drop"/></svg>'+title;
      bar.appendChild(b);
    }
  }
  for(const a of panes) {
    const id=a.dataset.id;
    makeDraggable(a.querySelector('button'),id);
    const b=document.createElement('button');
    b.dataset.pick=id;
    const img=new Image();
    img.alt=Relics[id].name;
    b.appendChild(img);
    b.onclick=()=>show(id);
    $('#other').appendChild(b);
  }
  for(const key of ['mode','size','water','fill']){
    for(const b of all('[data-'+key+']'))b.onclick=()=>choose(key,key==='size'?Number(b.dataset[key]):b.dataset[key]);
    choose(key,view[key]);
  }
  for(const b of all('[data-spin]'))b.onclick=()=>{
    if(clock)return stop();
    changeZoom(false);
    press(b,true);
    b.querySelector('span').textContent='暂停转动';
    clock=setInterval(()=>{
      for(const id of dialog.open?[view.selected]:ids)turn(id,angles[id]+1);
      redraw();
    },130);
  };
  for(const b of all('[data-reset]'))b.onclick=()=>{
    stop();
    changeZoom(false);
    for(const id of dialog.open?[view.selected]:ids)turn(id,0);
    redraw();
  };
  makeDraggable(detail);
  $('input').oninput=e=>{stop();turn(view.selected,Number(e.target.value));redraw();};
  $('.zoom').onclick=detail.ondblclick=()=>{stop();changeZoom(!zoom);redraw();};
  $('.close').onclick=()=>dialog.close();
  dialog.onclose=()=>{stop();changeZoom(false);redraw();};
  dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
  detail.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
    e.preventDefault();stop();
    turn(view.selected,e.key==='Home'?0:angles[view.selected]+(e.key==='ArrowLeft'?-1:1));
    redraw();
  };
  window.addEventListener('resize',redraw);
  window.addEventListener('load',redraw);
  window.addEventListener('pagehide',stop);
})();
