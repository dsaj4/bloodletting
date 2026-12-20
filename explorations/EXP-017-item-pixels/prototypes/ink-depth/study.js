'use strict';
(()=>{
  const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
  const items={
    bell:['小丧钟','0034','铜拱下的环形血腔','钟口折回内壁，钟舌悬在后方'],
    axe:['断桅斧','0028','嵌入斧眼的三叉血槽','薄刃收至刃线，圆形斧眼凸出斧背'],
    crab:['白瓷寄居蟹','0047','瓷壳里的螺旋血道','大钳靠前，小钳退入卷壳的阴影'],
    lamp:['鲸油长灯','0018','双骨柄间的梨形灯胆','两侧骨柄向外弯，灯胆悬在铜冠下'],
    whale:['鲸落','0053','五道鲸肋下的长血囊','肋骨拱出囊壁，尾鳍收在铜铰后方']
  };
  const keys=Object.keys(items),modes=['old','flat','ink'],labels={old:'前版精模',flat:'纯平墨绘',ink:'墨绘加厚',clay:'素模'};
  const state={page:'pair',key:'lamp',mode:'ink',jar:'ink',q:2,water:0,turn:0,hud:true};
  let previous,drag,playing=false,raf,detail=1,pan=[0,0],timer;
  const paper=$('#paper'),gallery=$('#show'),bottles=$('#rack'),textures={},old=new Map();
  const pressed=(b,on)=>b.setAttribute('aria-pressed',String(on));
  const clamp=(n,a,b)=>Math.min(b,Math.max(n,a));
  function backdrop(){
    const w=paper.width=1536,h=paper.height=960,ctx=paper.getContext('2d'),raw=ctx.createImageData(w,h);
    let seed=317;
    const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    for(let i=0;i<raw.data.length;i+=4){
      raw.data[i]=raw.data[i+1]=raw.data[i+2]=Math.floor(70+112*rnd());raw.data[i+3]=230;
    }
    ctx.putImageData(raw,0,0);
    for(let i=0;i<7200;i++){
      const x=rnd()*w,y=rnd()*h,d=rnd();
      ctx.fillStyle=rnd()>.47?'#eed9b941':'#00000033';
      ctx.fillRect(x,y,d<.97?d*2:3+rnd()*7,rnd()*1.8);
    }
  }
  // The dial stays fixed while the specimen turns.
  function dial(){
    let out='<svg viewBox="-180 -180 360 360"><g stroke="currentColor">';
    for(const [r,width,dash] of [[164,.6,0],[159,1.6,'2 5 66 3 4 1 10 5'],[143,.65,0],[116,.65,'1 4']]){
      out+='<circle r="'+r+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>';
    }
    for(let i=0;i<120;i++){
      const span=i%5?3:i%15?8:19;
      out+='<path transform="rotate('+i*3+')" d="M0 -157v'+span+'"/>';
    }
    for(let i=0;i<8;i++){
      out+='<g transform="rotate('+i*45+')"><path d="M0 -174L4 -157 0 -130 -4 -157Z"/>'+
        '<path d="M0 -170L0 -136 3 -157Z" fill="currentColor"/></g>';
    }
    return out+'</g></svg>';
  }
  const circle=dial();
  async function load(key){
    const im=new Image();im.src='data:image/webp;base64,'+pigments[key];await im.decode();
    const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
    const g=c.getContext('2d');g.drawImage(im,0,0);
    textures[key]=g.getImageData(0,0,im.width,im.height);
  }
  function foundry(c,key,turn){
    const step=Math.round(turn/10),frame=(step+36)%36;
    const url='../foundry/plates/'+key+'-'+['empty','half','full'][state.q]+(frame?'-orbit':'')+'.webp';
    if(!old.has(url)){
      const im=new Image();
      im.onload=()=>redraw();
      im.onerror=()=>{$('#guide').textContent='前版图集读取失败，请保留相邻的 foundry/plates/ 目录。';};
      old.set(url,im);im.src=url;
    }
    const im=old.get(url);if(!im.naturalWidth)return;
    const {cols,rows}=InkModels[key],span=Math.max(cols,rows),s=frame?480:im.naturalWidth;
    const w=c.width=s*cols/span,h=c.height=s*rows/span;
    c.getContext('2d').drawImage(im,frame%6*s+(s-w)/2,Math.floor(frame/6)*s+(s-h)/2,w,h,0,0,w,h);
  }
  function draw(c,key,mode,moving){
    if(!textures[key])return;
    if(mode==='old'){foundry(c,key,state.turn);return;}
    const {cols,rows}=InkModels[key],span=Math.max(cols,rows),full=state.page==='focus';
    const bounds=c.parentElement.getBoundingClientRect();
    const at=Math.min(bounds.width/cols,bounds.height/rows)*span;
    const density=moving?1:full?1.6:2;
    // Keep both margins whole when taking a 1×2 or 3×1 crop of a square render.
    const step=2*span;
    const w=step*Math.round(clamp(at*density*detail,180,moving?560:full?1600:1080)/step);
    const spec=[key,mode,state.turn,state.q,w].join('/');
    if(c.dataset.spec===spec)return;
    const image=Ink.render(key,textures[key],mode,state.turn,state.q*.5,w);
    c.width=w*cols/span;c.height=w*rows/span;c.dataset.spec=spec;
    c.getContext('2d').putImageData(new ImageData(image,w,w),(c.width-w)/2,(c.height-w)/2);
  }
  function redraw(moving=false){
    if(state.page==='bottle')return;
    for(const el of all('.display'))draw(el.querySelector('canvas'),el.dataset.id,el.dataset.style,moving);
  }
  function angle(next,moving=false){
    state.turn=clamp(Math.round(next),-27,27);
    $('#turn').value=state.turn;$('#angle').textContent=(state.turn>0?'+':'')+state.turn+'°';
    redraw(moving);
  }
  function stop(){
    playing=false;cancelAnimationFrame(raf);
    pressed($('#swing'),false);$('#swing span').textContent='自动侧转';
  }
  function resizeZoom(){
    if(state.page!=='focus')return;
    const btn=$('.display'),c=btn.querySelector('canvas');
    const {cols,rows}=InkModels[state.key],ratio=cols/rows;
    const w=Math.min(btn.clientWidth,btn.clientHeight*ratio)*detail,h=w/ratio;
    const x=Math.max(0,(w-btn.clientWidth)/2),y=Math.max(0,(h-btn.clientHeight)/2);
    pan=[clamp(pan[0],-x,x),clamp(pan[1],-y,y)];
    c.style.transform='translate('+pan[0]+'px,'+pan[1]+'px) scale('+detail+')';
    btn.classList.toggle('enlarged',detail>1);
    btn.setAttribute('aria-label',(detail===1?'放大':'缩小')+items[state.key][0]);
  }
  function focus(key,mode){
    stop();
    previous={...state,scroll:scrollY};
    Object.assign(state,{page:'focus',key,mode});
    if(previous.page==='bottle')state.turn=0;
    display();window.scrollTo(0,0);
  }
  function back(){
    const {scroll,...save}=previous;
    Object.assign(state,save);
    display();window.scrollTo(0,scroll);
  }
  function choose(spec){
    const {id,style}=spec.dataset;
    if(state.page!=='focus')return focus(id,style);
    detail=detail===1?1.95:1;pan=[0,0];resizeZoom();redraw();guide();
  }
  function addPlate(key,mode){
    const node=$('#plate').content.cloneNode(true),btn=node.querySelector('button');
    const [title,num,note,info]=items[key],comparing=state.page==='compare',large=state.page==='focus';
    btn.dataset.id=key;btn.dataset.style=mode;
    btn.querySelector('.dial').innerHTML=circle;
    btn.setAttribute('aria-label','放大'+title+' · '+labels[mode]);
    node.querySelector('.mark').textContent=comparing?['I','II','III'][modes.indexOf(mode)]:'VSL · '+num;
    node.querySelector('h2').textContent=comparing?labels[mode]:title;
    node.querySelector('p').textContent=large?(mode==='ink'||mode==='clay'?info:note):
      comparing?{old:'第五轮 · 三维出图',flat:'单层原画',ink:note}[mode]:note;
    btn.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      stop();btn.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,pan,turn:state.turn,id:e.pointerId,moved:false};
    });
    btn.addEventListener('pointermove',e=>{
      if(!drag||e.pointerId!==drag.id)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;
      if(!drag.moved)return;
      if(detail>1){pan=[drag.pan[0]+dx,drag.pan[1]+dy];resizeZoom();}
      else angle(drag.turn+dx*.22,true);
    });
    btn.addEventListener('pointercancel',()=>{drag=null;redraw();});
    btn.addEventListener('pointerup',()=>{
      if(!drag)return;
      const click=!drag.moved;drag=null;
      if(click)choose(btn);else redraw();
    });
    btn.addEventListener('click',e=>{if(e.detail===0)choose(btn);});
    gallery.append(node);
  }
  function rack(){
    for(const [i,mode] of modes.entries()){
      const piece=document.createElement('article');
      piece.innerHTML='<h2>'+labels[mode]+'</h2><div class="frame"><div class="crop">'+
        '<img alt="'+labels[mode]+'战斗实寸" src="art/bottles.webp"><div class="marks"></div></div></div>';
      const crop=piece.querySelector('.crop');
      crop.parentElement.addEventListener('scroll',()=>placeLens(crop),{passive:true});
      const src=crop.querySelector('img');
      src.style.left=-600*i+'px';
      for(const key of keys){
        const target=document.createElement('button');target.dataset.id=key;
        target.setAttribute('aria-label','放大瓶内'+items[key][0]+' · '+labels[mode]);
        target.onclick=()=>magnify(key===loupe?null:key);
        crop.append(target);
      }
      bottles.append(piece);
    }
  }
  // On narrow screens focusing a wide item can pan the bottle. Keep the
  // magnifier within the part of the 600 px plate that is actually visible.
  function placeLens(crop){
    const lens=crop.querySelector('.lens'),frame=crop.parentElement;
    if(!lens||!frame.clientWidth)return;
    lens.style.left='';
    if(innerWidth>480)return;
    const half=lens.offsetWidth/2+3,x=frame.scrollLeft;
    lens.style.left=clamp(lens.offsetLeft,x+half,x+frame.clientWidth-half)+'px';
  }
  let loupe=null;
  function magnify(key){
    loupe=key;
    for(const el of all('.lens'))el.remove();
    for(const b of all('.crop button'))pressed(b,b.dataset.id===key);
    if(!key)return;
    const [x,y,w,h,target]={
      bell:[256,112,94,94,3],crab:[176,191,94,94,3],axe:[339,429,172,94,2],
      lamp:[337,190,94,173,2],whale:[96,349,254,94,2]
    }[key];
    const width=Math.max(...all('.frame').map(el=>el.clientWidth))||600;
    const scale=Math.min(target,Math.floor((width-10)*10/w)/10);
    for(const crop of all('.crop')){
      const lens=document.createElement('button');
      lens.className='lens '+key;
      lens.setAttribute('aria-label','收起'+items[key][0]+'局部');
      lens.innerHTML='<span class="clip"></span><span class="key">'+items[key][0]+'　× '+scale+'<b>×</b></span>';
      const clip=lens.firstChild,source=crop.querySelector('img');
      const pixels=source.cloneNode();
      Object.assign(clip.style,{width:w*scale+'px',height:h*scale+'px'});
      Object.assign(pixels.style,{width:1800*scale+'px',height:600*gauges.length*scale+'px',
        left:(parseFloat(source.style.left)-x)*scale+'px',top:(parseFloat(source.style.top)-y)*scale+'px'});
      clip.append(pixels);
      lens.onclick=()=>magnify(null);
      crop.append(lens);
      placeLens(crop);
    }
  }
  function remount(){
    const row=state.water*3+state.q;
    for(const el of all('.crop')){
      el.querySelector('img').style.top=-600*row+'px';
      el.querySelector('.marks').innerHTML=state.hud?gauges[row]:'';
    }
    pressed($('#hud'),state.hud);
    magnify(loupe);
  }
  function guide(){
    const narrow=innerWidth<=1250?'切换上方画法，原位比较。':'';
    $('#guide').textContent=state.page==='bottle'?
      narrow+'1600 × 900 战斗实寸定帧，每格按 54 px 绘制。点任一器物放大局部，按 Esc 收起。':
      detail>1?'拖动查看局部，点图缩小。按 Esc 返回。':
      state.page==='focus'?'横拖转面，点图放大。按左右键转动，Esc 返回。':
      '横拖任一器物转面，点图放大。'+(state.mode==='old'||state.page==='compare'?'前版转面按 10° 取样。':'');
  }
  function sync(){
    bottles.className=state.jar;
    for(const name of ['page','mode','key','q','water','jar']){
      for(const b of all('[data-'+name+']'))pressed(b,String(state[name])===b.dataset[name]);
    }
    const clay=!['bottle','compare'].includes(state.page)&&state.mode==='clay';
    for(const b of all('#charge button'))b.disabled=clay;
    $('#charge').title=clay?'素模只显示几何和光影':'';
    $('#charge').style.opacity=clay?'.45':'';
  }
  function display(){
    stop();detail=1;pan=[0,0];
    const {page,key,mode}=state;
    const jar=page==='bottle',compare=page==='compare';
    $('main').className=page;gallery.className=page;
    gallery.hidden=jar;bottles.hidden=!jar;
    $('#turntable').hidden=jar;
    $('#water').hidden=!jar;
    $('#modes').hidden=jar||compare;
    $('#items').hidden=!compare;
    $('#back').hidden=page!=='focus';
    gallery.replaceChildren();
    sync();
    if(jar){
      loupe=null;
      remount();
      centerJars();
    }else{
      if(page==='pair')for(const k of ['lamp','whale'])addPlate(k,mode);
      else if(page==='gallery')keys.forEach(k=>addPlate(k,mode));
      else if(compare)modes.forEach(m=>addPlate(key,m));
      else addPlate(key,mode);
      angle(state.turn);
    }
    guide();
  }
  function centerJars(){
    for(const f of all('.frame')){
      f.scrollLeft=innerWidth<=480?Math.max(0,(600-f.clientWidth)/2):0;
      placeLens(f.firstElementChild);
    }
  }
  for(const b of all('button[data-page]'))b.onclick=()=>{state.page=b.dataset.page;display();};
  for(const b of all('button[data-jar]'))b.onclick=()=>{state.jar=b.dataset.jar;sync();centerJars();};
  for(const b of all('button[data-mode]'))b.onclick=()=>{state.mode=b.dataset.mode;display();};
  for(const b of all('button[data-key]'))b.onclick=()=>{state.key=b.dataset.key;display();};
  for(const b of all('button[data-water]'))b.onclick=()=>{state.water=+b.dataset.water;sync();remount();};
  for(const b of all('button[data-q]'))b.onclick=()=>{
    state.q=+b.dataset.q;sync();state.page==='bottle'?remount():redraw();
  };
  $('#back').onclick=back;
  $('#hud').onclick=()=>{state.hud=!state.hud;remount();};
  $('#turn').oninput=e=>{stop();angle(+e.target.value,true);};
  $('#turn').onchange=()=>redraw();
  $('#zero').onclick=()=>{stop();detail=1;pan=[0,0];resizeZoom();angle(0);guide();};
  $('#swing').onclick=()=>{
    if(playing){stop();redraw();return;}
    playing=true;pressed($('#swing'),true);$('#swing span').textContent='暂停侧转';
    const phase=Math.asin(state.turn/27),start=performance.now();
    function step(t){
      const next=Math.round(Math.sin((t-start)*.001+phase)*27);
      if(next!==state.turn)angle(next,true);
      if(playing)raf=requestAnimationFrame(step);
    }
    raf=requestAnimationFrame(step);
  };
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'&&state.page==='focus'){back();return;}
    if(e.key==='Escape'&&state.page==='bottle')magnify(null);
    if(state.page==='bottle'||e.target===$('#turn'))return;
    if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){
      e.preventDefault();stop();angle(e.key==='Home'?0:state.turn+(e.key==='ArrowLeft'?-3:3));
    }
  });
  window.addEventListener('resize',()=>{
    clearTimeout(timer);timer=setTimeout(()=>{
      resizeZoom();redraw();centerJars();guide();
      if(state.page==='bottle'&&loupe)magnify(loupe);
    },100);
  });
  backdrop();rack();
  Promise.all(keys.map(load)).then(()=>{
    display();document.body.dataset.ready='true';
  }).catch(e=>{console.error(e);$('#guide').textContent='请保留样机旁的 art 文件夹。';});
})();
