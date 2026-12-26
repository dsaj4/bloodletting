  // Review only. The Run owns placement, history and the live fight.
  const rig=document.createElement('section');
  rig.id='rig';stage.append(rig);
  let opening,info=false,stockHover=0,invalidUntil=0,stagedAt=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const seconds=()=>host.sampleTime??(performance.now()-stagedAt)/1000;
  const extended=()=>!!(hand&&ghost?.store);
  const named=(name,title,content,disabled=false)=>'<button type="button" data-id="'+name+'" aria-label="'+title+'" title="'+title+'" '+(disabled?'disabled':'')+'>'+content+'</button>';
  const mouseIcon='<svg width="18" height="24" viewBox="0 0 18 24"><path d="M4 2H14L17 6V17L13 22H5L1 17V6Z M1 10H17 M9 2V10" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M10 3H14L16 6V9H10Z" fill="currentColor"/></svg>';
  const revert='<svg width="25" height="24" viewBox="0 0 25 24"><path fill="currentColor" d="M2 10L11 1V7H16L21 9L24 14V19L21 23H17L20 18V15L16 11H11V17Z"/></svg>';
  function load(incoming){
    run=incoming;opening=null;returnToBoard()
  }
  function returnToBoard(){
    if(opening){
      run.stage='prep';run.hero=opening.hero;run.history=opening.history;run.game=null;opening=null
    }
    playing=right=manualPlay=false;point=hand=ghost=dragDrop=hover=null;
    fx=[];readHead=0;stagedAt=performance.now();clock=stockPage=stockHover=invalidUntil=0;
    info=false;host.closed=true;host.update(null);
    Sound.cancel();hideTip();page.innerHTML='';stage.dataset.place='prep';
    layer.lastInk=null;rig.hidden=false;rig.className='';
    controls();previewBoard();tray();drawPrep()
  }
  function change(){if(run.editable)drawPrep()}
  function launch(){
    if(!run.editable||hand||run.over)return;
    opening={hero:structuredClone(run.hero),history:run.history};
    if(!run.start()){opening=null;return}
    rig.hidden=true;rig.innerHTML='';layer.lastInk=null;stage.dataset.place='fight';
    dragDrop=hover=point=null;host.closed=false;
    readHead=0;fx=[];clock=0;right=false;manualPlay=playing=true;
    controls();Sound.start();advance(0);baseMs=performance.now()
  }
  function tray(){
    const count=run.stash.length,pages=Math.max(1,Math.ceil(count/4));
    stockPage=Math.max(0,Math.min(stockPage,pages-1));
    let stock='';
    for(let i=0;i<4;i++){
      const p=run.stash[4*stockPage+i];
      stock+=p?'<div class="stock" data-item="'+p.uid+'" aria-label="'+cards[p.n].name+'">'+icon(p.n,58)+dots(p)+'</div>':'<div class="socket"></div>'
    }
    rig.innerHTML='<div class="op">'+named('intel','查看对手',run.opponent.name+'<span>◇</span>')+
      '<div class="brief"><b>'+run.opponent.tag+'</b><br>'+run.opponent.desc+'</div></div>'+
      '<div class="holder"><div class="locker" title="暂存器物">'+pic('pack',bone,26)+'<b>'+count+'</b><small>/ 4</small></div>'+
      (pages>1?named('prev','前一页','‹',!stockPage):'')+stock+
      (pages>1?named('next','后一页','›',stockPage>=pages-1):'')+
      named('undo','撤回上一步　Z',revert,!run.history.length)+'</div>'+
      '<div class="open">'+named('go','开闸',run.over?'收回 '+run.over+' 件':'开　闸',!!run.over)+'</div>'+
      '<div class="legend">'+mouseIcon+' 旋转 <span>·</span> Z 撤回 <span>·</span> 拖至桌沿收起</div>';
    Art.icons();
    for(const el of rig.querySelectorAll('[data-item]')){
      const c=el.querySelector('canvas'),p=run.item(+el.dataset.item);
      if(host.forms.has(p.n)){
        const img=host.forms.render(p.n,54,.05,!!(cards[p.n].wide&&p.r%2),.21,0).paint(0,false);
        const g=c.getContext('2d'),n=cards[p.n].wide?112:166;
        g.clearRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;
        g.drawImage(img,(c.width-n)/2,(c.height-n)/2,n,n)
      }
    }
  }
  // Measure once per combination. Prefer the free stretch below the grip.
  // Neither a lower vessel nor a branch in the same lane may be covered.
  const widths=new Map(),probe=document.createElement('div');
  probe.className='near';probe.style.cssText='visibility:hidden;position:absolute;left:0;top:0;width:max-content';
  const gauge=document.createElement('div');gauge.id='readScale';
  gauge.setAttribute('aria-hidden','true');gauge.append(probe);stage.append(gauge);
  function localStats(s,g,body){
    if(!host.emphasis||g.p)return '';
    if(!widths.has(body)){probe.innerHTML=body;widths.set(body,probe.offsetWidth);probe.replaceChildren()}
    const w=widths.get(body),l=Art.layout(s),center=l.X((g.left+g.right)/2);
    const row=g.bottom;
    if(row<1||w>l.w-6)return '';
    const y=l.Y(row)-l.tileY*.5+32;
    let min=l.left+3,max=l.left+l.w-3;
    for(let k=1;k<=s.w;k++){
      if(!s.byCell[[k,row]])continue;
      if(l.X(k)<center)min=Math.max(min,l.X(k)+l.tile/2+6);
      else max=Math.min(max,l.X(k)-l.tile/2-6);
    }
    for(const v of s.flow.visible){
      const q=l.X(v.col);
      if(v.start>=row&&v.end<=row){
        if(q<center)min=Math.max(min,q+12);
        else max=Math.min(max,q-12)
      }
    }
    if(max-min<w)return '';
    const x=Math.max(min+w/2,Math.min(center,max-w/2));
    if(Math.abs(x-center)>l.tile*.39)return '';
    return at(x,y,'near shade',body)
  }
  function prepDetails(s,g,p,parts){
    let foot='',body='';
    if(g.p){
      body=parts.slice(1,3).join('');
      foot=cards[p.n].desc.replace(/^四向各照第一炉。/,'').replace(/淋血或沾底水失效。$/,'')
    }else{
      const q=s.flow.incoming[g.id]||0,joined=g.parts.length>1;
      const direct=s.flow.paths.filter(v=>v.to===g.id&&!v.from).reduce((sum,v)=>sum+v.q,0);
      const stable=!!direct&&s.heart!==2&&Math.abs(direct-q)<1e-6;
      const qty=pair('capacity',bone,g.cap+'<small>L</small>'+pic(g.dir?(g.dir>0?'right':'left'):'split','#bda486',20),'总需血与流向');
      const wait=stable?pair('sand','#d5b78b','≈ '+fmt(g.cap/direct)+'<small>s</small>','按直接来流估算'):txt(direct?'直落':q?'上游留满':'无来流');
      const start=parts.findIndex(v=>v.includes('separator'));
      const effects=parts.slice(start+1);
      const tags=effects.filter(v=>v.includes('class="txt"'));
      body=qty+wait+'<i></i>'+effects.filter(v=>!tags.includes(v)).join('');
      if(joined){
        foot=g.parts.map(m=>cards[m.n].name).join(' ＋ ')+(tags.length?'　'+tags.join(''):'　·　一起释放')
      }else foot=cards[p.n].desc.replace(/^(创击|护盾) [\d.]+[。，]/,'')
      const near=stable?localStats(s,g,pair('capacity',bone,g.cap+'<small>L</small>','总需血')+
        '<span class="pair">≈'+fmt(g.cap/direct)+'<small>s</small></span>'+effects.filter(v=>!tags.includes(v)).join('')):'';
      if(near)return near+'<div class="survey"><div><b>'+(joined?g.parts.length+' 件合炉':cards[p.n].name)+'</b></div><small>'+foot+'</small></div>'
    }
    return '<div class="survey"><div><b>'+(g.parts?.length>1?g.parts.length+' 件合炉':cards[p.n].name)+'</b>'+body+
      '</div><small>'+foot+'</small></div>'
  }
  function display(s,l){
    const B=host.emphasis;
    let edges='',hint='';
    for(const g of s.groups){
      const focus=!s.side&&ghost?.valid&&g===s.byId[ghost.p.uid]||hover?.side===s.side&&hover.obj===g;
      const join=g.parts.length>1;
      const direct=s.flow.paths.some(v=>!v.from&&v.to===g.id);
      const age=!s.side&&dragDrop&&g===s.byId[dragDrop.uid]?clock-dragDrop.start:10;
      const fresh=age>=0&&age<.52&&!reduced.matches;
      if(!join&&!focus&&!fresh&&!(B&&direct))continue;
      const d=outline(s,l,g),ink=focus?'#f2e3c6':join&&B?'#b5cfcb':B?'#d3ab89':'#dcb187';
      const opacity=focus?1:fresh?.75+.25*Math.cos(age*7):s.side?.39:join?.83:.66;
      const thick=join?2.15:1.6;
      if(focus||fresh||join){
        edges+='<path d="'+d+'" stroke="#09070b" stroke-width="5" opacity=".8"/>';
        if(focus||fresh)edges+='<path d="'+d+'" stroke="'+ink+'" stroke-width="'+(fresh?9:6)+'" opacity="'+(fresh?.27*(1-age/.52):.14)+'"/>'
      }
      if(join||focus||fresh||!B)edges+='<path d="'+d+'" stroke="'+ink+'" stroke-width="'+thick+'" opacity="'+opacity+'"/>';
      if(B&&join){
        // One short clasp across each seam between separate items. Never
        // place one in the middle of a single two-cell hammer.
        const owners=new Map(g.parts.flatMap(p=>BL.cells(p).map(c=>[String(c),p.uid])));
        for(const [u,v] of g.grid)for(const [a,b] of [[1,0],[0,1]]){
          const other=owners.get([u+a,v+b].join());
          if(other==null||other===owners.get([u,v].join()))continue;
          const x=l.X(u+a/2),y=l.Y(v+b/2);
          edges+='<g transform="translate('+x+' '+y+') rotate('+(b?90:0)+')"><path d="M-12 -4H-6L-3 -7H3L6 -4H12V4H6L3 7H-3L-6 4H-12Z" fill="#141118" stroke="#729997" stroke-width="1.5"/><path fill="#cee0ce" d="M-10 -1H-4L0 -5L4 -1H10V1H4L0 5L-4 1H-10ZM-2 0L0 2L2 0L0 -2Z" fill-rule="evenodd"/></g>'
        }
      }
      if(B&&!join&&direct&&!focus&&!fresh){
        const [u,v,c]=span(g,false),x=l.X(u),y=l.Y(v)+l.tileY/2-4,w=c*l.tile/2-7;
        edges+='<path stroke="'+ink+'" opacity="'+opacity+'" stroke-width="2" d="M'+(x-w)+' '+(y-8)+'v8h'+(w*2)+'v-8"/>'
      }
      if(fresh){
        const amount=clamp01(age/.45);
        edges+='<path d="'+d+'" stroke="#fff3d6" pathLength="100" stroke-dasharray="31 69" stroke-dashoffset="'+(-105*amount)+'" stroke-width="3" opacity="'+(1-amount)+'"/>'
      }
    }
    for(const r of s.relics)if(r.wet&&r.p.n!==17)hint+=at(l.X(r.p.x),l.Y(r.p.y)-l.tileY*.55,'warning shade',pic('blood','#ff5846',23)+' !');
    return '<svg width="1600" height="900" class="plates" fill="none" stroke-linejoin="bevel">'+edges+'</svg>'+hint
  }
  const clamp01=v=>Math.max(0,Math.min(1,v));
  function feedback(){
    const subject=ghost?.valid?{s:preview[0],obj:preview[0].byId[ghost.p.uid],p:ghost.p}:hover;
    if(ghost&&!ghost.valid){
      if(ghost.store)return '<div class="aside">'+pic('pack',bone,25)+'松手暂存</div>';
      return '<div class="aside err">'+(ghost.inside?'格位被占或超出瓶壁':'松手放回原位')+'</div>'
    }
    if(invalidUntil>clock)return '<div class="aside err">已放回原位</div>';
    if(subject)return inspect(subject);
    if(stockHover&&run.item(stockHover)){
      const m=cards[run.item(stockHover).n];
      return '<div class="survey"><div><b>'+m.name+'</b></div><small>'+m.desc+'</small></div>'
    }
    if(preview[0].relics.some(r=>r.wet&&r.p.n!==17))return '<div class="aside err">'+pic('blood',red,23)+'洁净圣物将被淋湿</div>';
    if(!preview[0].flow.paths.some(p=>p.end))return '<div class="aside err">全部落底</div>';
    return ''
  }
  function drawPrep(){
    clock=seconds();
    Art.render(reduced.matches?0:clock);
    Art.duel(preview,true,{hover,drag:hand?.p.uid,ghost,fx:[],drop:reduced.matches?null:dragDrop,ended:false});
    const panel=feedback();
    rig.classList.toggle('detail',!!panel);
    rig.classList.toggle('storing',extended());
    rig.classList.toggle('holding',!!hand);
    rig.classList.toggle('explain',info);
    const ink=preview.map(s=>readout(s,false)+display(s,Art.layout(s))).join('')+panel;
    if(layer.lastInk!==ink){
      layer.innerHTML=layer.lastInk=ink;
      const survey=layer.querySelector('.survey');
      if(survey)for(const el of survey.children){
        const w=el.scrollWidth;
        if(w>646)el.style.transform='scale('+646/w+')'
      }
    }
  }
  function refresh(){
    if(ghost)ghost.store=hand.pt.y>=807&&hand.pt.y<=900&&hand.pt.x>=0&&hand.pt.x<=1600;
    drawPrep()
  }
  function resetHand(){
    if(!run.editable)return;
    const pointer=hand?.id;
    hand=ghost=hover=null;stockHover=0;stage.style.cursor='';
    if(pointer!=null&&stage.hasPointerCapture(pointer))stage.releasePointerCapture(pointer);
    previewBoard();drawPrep()
  }
  function commit(p){
    dragDrop=p?.x?{uid:p.uid,start:seconds()}:null;
    if(p&&!p.x)stockPage=Math.floor(run.stash.findIndex(m=>m.uid===p.uid)/4);
    invalidUntil=0;tray();resetHand()
  }
  function track(e){
    if(hand){if(e.pointerId===hand.id)dragTo(point);return}
    const slot=e.target.closest('[data-item]');
    stockHover=slot?+slot.dataset.item:0;
    hover=hit(point)||null;
    stage.style.cursor=hover&&!hover.side?'grab':'';
    drawPrep()
  }
  function beginDrag(e){
    const slot=e.target.closest('[data-item]');
    const h=hit(point);
    if(e.button===2){
      rotate(slot?run.item(+slot.dataset.item):!h?.side&&h?.p);drawPrep();return
    }
    if(e.button||hand||(!slot&&(!h||h.side)))return;
    info=false;invalidUntil=0;dragDrop=null;
    pickup(e,point,h,slot)
  }
  function releasePiece(e){
    if(!run.editable||!hand||e.pointerId!==hand.id||e.button!==0)return;
    dragTo(coord(e));
    const p=hand.p;
    if(!hand.moved&&!hand.rotated){resetHand();track(e);return}
    const target=ghost.valid?ghost.p:ghost.store?{...p,x:0,y:0}:null;
    if(!target||!run.move(target)){
      invalidUntil=seconds()+.72;Sound.play('knock');resetHand();return
    }
    Sound.play(target.x&&preview[0].byId[target.uid]?.parts?.length>1?'merge':'drop');
    commit(target)
  }
  function undo(){if(!hand&&run.history.length){run.undo();commit()}}
  function focusOn(e){
    if(!run.editable)return;
    if(e.code==='KeyZ'){e.preventDefault();undo()}
    if(e.code==='Escape'){info=false;resetHand()}
    if(e.code==='KeyR')rotate(stockHover?run.item(stockHover):!hover?.side&&hover?.p)
  }
  stage.addEventListener('pointerup',releasePiece);
  stage.addEventListener('pointercancel',resetHand);
  window.addEventListener('blur',resetHand);
  rig.addEventListener('click',e=>{
    const a=e.target.closest('button')?.dataset.id;
    if(!run.editable||!a||hand)return;
    if(a==='go')launch();
    if(a==='intel'){info=!info;drawPrep()}
    if(a==='undo')undo();
    if(a==='next'||a==='prev'){stockPage+=a==='next'?1:-1;tray()}
  });
