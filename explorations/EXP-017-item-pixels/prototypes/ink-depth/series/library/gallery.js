// The folio shares both the decoded art and the runtime charge painter.
// It never instantiates a second run or touches the game's inventory.
function gallery(ready,art,atlas){
  if(!trial||EbbItems.quick||params.has('loot'))return ready;
  const cover=document.getElementById('cover');
  const link=document.createElement('a');
  link.className='five';link.href='?gallery=20';link.textContent='物品图鉴  ·  56　↗';
  link.style.cssText='top:24px;left:476px;width:248px;font-size:22px';
  cover.append(link);
  const bloom=link.cloneNode();
  bloom.textContent='水退花开  ·  新作试摆　↗';
  bloom.style.left='1000px';bloom.style.width='315px';
  bloom.href='?seed=24&desk=1&kit=bloom';
  cover.append(bloom);
  ready.then(()=>{
    const shelf=document.querySelector('#ebbShelf[open]');
    // If the built-in drawer opened before decode, repaint its active tab.
    if(shelf)shelf.querySelector('button[aria-pressed=true]')?.click();
    if(!params.has('gallery'))return;
    const list=EbbItems.list;
    const style=document.createElement('style');
    style.textContent=folioStyle;
    document.head.append(style);
    const dialog=document.createElement('dialog');
    dialog.id='folio';dialog.setAttribute('aria-label','退潮时分物品图鉴');
    dialog.innerHTML=folioMarkup;
    document.body.append(dialog);
    const find=q=>dialog.querySelector(q),tray=find('section');
    const controls=find('nav'),field=find('input[type=search]');
    const charge=find('#charge'),wet=find('#immerse'),yaw=find('#turn');
    let kind='all',card=list.find(v=>v.tide===+params.get('gallery'))||list[0];
    const prints=new Map(),poses=new Map(),fullSize=new Map();
    function frame(v,turn=false){
      const key=v.id+turn;
      if(!prints.has(key)){
        const sheet=art.get(v.tide).rack[+turn];
        prints.set(key,view(sheet,Math.max(v.w,v.h),54,null));
      }
      return prints.get(key).paint(+charge.value/100,wet.checked);
    }
    function ink(ctx,im,x,y,scale){
      const size=im.width*scale;
      ctx.drawImage(im,x-size/2,y-size/2,size,size);
    }
    function paint(button){
      const v=button.item,canvas=button.firstElementChild;
      const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      ink(ctx,frame(v),104,76,v.h===2?1.24:v.w===3?1.13:v.w===2?1.51:2.37);
    }
    function enlarge(v){
      if(fullSize.has(v.tide))return;
      if(fullSize.size>=5)fullSize.delete(fullSize.keys().next().value);
      const sheet=new Image();
      fullSize.set(v.tide,null);
      sheet.src='data:image/webp;base64,'+atlas[v.tide].detail;
      sheet.decode().then(()=>{
        if(!fullSize.has(v.tide))return;
        fullSize.set(v.tide,view(sheet,1,sheet.naturalWidth,null));
        if(card===v)detail();
      });
    }
    function detail(){
      const span=Math.max(card.w,card.h),angle=+yaw.value;
      const canvas=find('.casting'),ctx=canvas.getContext('2d');
      ctx.clearRect(0,0,canvas.width,canvas.height);
      const key=card.tide+':'+angle;
      if(!poses.has(key)){
        if(poses.size>36)poses.clear();
        poses.set(key,view(art.get(card.tide).orbit,span,54,9+angle/3));
      }
      const zoom=angle===0&&fullSize.get(card.tide);
      const im=zoom?zoom.paint(+charge.value/100,wet.checked):poses.get(key).paint();
      const size=Math.min(348*span/card.h,548*span/card.w);
      ink(ctx,im,300,190,size/(im.width-8));
      canvas.dataset.mode=zoom?'detail':'orbit';
      find('label[for=turn]').textContent=angle&&!card.relic?'空腔侧转':'侧转';
      find('.angle').textContent=(angle>0?'+':'')+angle+'°';
      const gauge=find('.gauge'),g=gauge.getContext('2d');
      g.clearRect(0,0,gauge.width,gauge.height);
      gauge.style.setProperty('--fit',String(54*span+2)+'px');
      const horizontal=card.h===1;
      ink(g,frame(card),card.wide?(horizontal?99:65):156,90,1);
      if(card.wide)ink(g,frame(card,true),horizontal?249:213,90,1);
    }
    function choose(v){
      card=v;enlarge(v);
      for(const button of tray.children)button.setAttribute('aria-pressed',String(button.item===v));
      find('h2').textContent=v.name;
      find('.id').textContent=v.id+'　 /　'+v.w+' × '+v.h+'　 /　'+(v.relic?'圣物':v.cap+' L');
      find('.port').textContent=v.port+'　·　'+v.use;
      find('.note').textContent=v.relic?'常态外观 · 无蓄血':'瓶内原寸 · 每格 54 px';
      find('[data-go=bag]').href='?seed=24&desk=1&item='+v.id;
      const group=drops.find(([,a,b,c])=>v.tide===a||v.tide===b||v.tide===c);
      find('[data-go=reward]').href='?loot=1&seed='+group[0];
      detail();
    }
    function browse(){
      const word=field.value.trim().toLowerCase();
      const show=list.filter(v=>(kind==='all'||(kind==='new'&&!approved.includes(v.tide))||
        (kind==='vessel'&&!v.relic)||(kind==='relic'&&v.relic))&&
        [v.id,v.name,v.port,v.use].join(' ').toLowerCase().includes(word));
      tray.replaceChildren();
      for(const v of show){
        const el=document.createElement('button');
        el.item=v;el.dataset.item=v.id;
        el.innerHTML='<canvas width="208" height="152"></canvas><span></span>';
        el.lastElementChild.textContent=v.name;
        el.onclick=()=>choose(v);
        tray.append(el);paint(el);
      }
      tray.scrollTop=0;
      find('.empty').hidden=!!show.length;
      find('aside').hidden=!show.length;
      find('.counter').textContent=show.length+' 件';
      if(show.length)choose(show.includes(card)?card:show[0]);
    }
    for(const b of controls.querySelectorAll('button'))b.onclick=()=>{
      kind=b.dataset.kind;
      for(const tab of controls.querySelectorAll('button'))tab.setAttribute('aria-pressed',String(b===tab));
      browse();
    };
    field.oninput=browse;
    charge.oninput=wet.onchange=()=>{
      find('.level').textContent=charge.value+'%';
      for(const b of tray.children)paint(b);
      detail();
    };
    yaw.oninput=detail;
    find('.angle').onclick=()=>{yaw.value=0;detail();};
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    dialog.onclose=()=>location.replace(location.pathname);
    dialog.showModal();dialog.focus();browse();
    dialog.querySelector('section [aria-pressed=true]')?.scrollIntoView({block:'nearest'});
    document.title='物品图鉴 · 退潮时分';
  });
  return ready;
}
