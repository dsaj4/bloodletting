// A separate choose-your-start drawer. The natural route never enters a fixture.
(()=>{
  const {list,byID,kits,classic,pick,kit,quick,trial}=EbbItems;
  const style=document.createElement('style');style.textContent=/*STYLE*/'';document.head.append(style);
  const open=document.createElement('button');open.id='ebbOpen';open.type='button';
  open.textContent='退潮时分   ·   器物试摆';document.getElementById('cover').append(open);
  const drawer=document.createElement('dialog');drawer.id='ebbShelf';
  drawer.innerHTML='<header><strong>退潮时分</strong><span>器物试摆　/　第一幕</span><button id="ebbClose">合上　×</button></header>'+
    '<div class="rack"><section><nav><button data-type="K">联动</button><button data-type="V">容器　41</button><button data-type="R">圣物　15</button><input aria-label="按名称、编号或词条查找" placeholder="名称或词条"></nav><div id="ebbList"></div></section>'+
    '<aside><div class="identity"><canvas width="336" height="210"></canvas><div><i></i><h2></h2></div></div><p class="shelfText"></p><small class="kitPieces"></small><div class="termNote"><small>点词条查阅</small><b></b><div aria-live="polite"></div><dl></dl></div><details class="extraNote"><summary></summary><div></div><small></small></details><footer><a id="toBag">试摆后走第一幕</a><a id="toBoss">试摆后直战重炮</a></footer></aside></div>'+
    '<div class="fine">试用局沿用第一幕路线，新物价与战内提案仅供试玩。新开局会替换当前旅程。<a href="?classic=1" id="oldRoute">旧卡整局</a><a href="?seed=24">默认整局</a></div>';
  document.body.append(drawer);
  const find=q=>drawer.querySelector(q),tray=find('#ebbList'),field=find('input');
  const canvas=find('canvas'),pen=canvas.getContext('2d');
  // A player can check the exact term at the point of a purchase or a reward.
  // The drawer stays on the title screen. This sheet never changes the run.
  const help=document.createElement('dialog');
  help.id='ebbHelp';
  help.setAttribute('aria-labelledby','ebbName');
  help.innerHTML='<header><h2 id="ebbName"></h2><button type="button" autofocus>合上　×</button></header><div class="sheetLines"></div><dl></dl><p></p>';
  document.body.append(help);
  help.querySelector('button').onclick=()=>help.close();
  help.addEventListener('keydown',e=>e.stopPropagation());
  help.addEventListener('click',e=>{
    const r=help.getBoundingClientRect();
    if(e.target===help&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))help.close()
  });
  function putTerms(rows,terms){
    rows.replaceChildren();
    for(const t of terms){
      const dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=t.key;dd.textContent=t.full;
      rows.append(dt,dd)
    }
  }
  document.getElementById('ui').addEventListener('click',e=>{
    const host=e.target.closest('[data-ebb-card]');
    if(!host||!e.target.closest('button'))return;
    e.stopPropagation();
    const v=byID.get(host.dataset.ebbCard);
    const unit=state.screen==='arrange'?state.units.find(m=>m.id===state.picked&&m.n===v.n):null;
    const key=e.target.dataset.term||EbbWords.primary(v).key;
    help.querySelector('h2').textContent=v.name;
    help.querySelector('.sheetLines').innerHTML=EbbWords.html(v,unit);
    putTerms(help.querySelector('dl'),EbbWords.glossary(v,key));
    const note=help.querySelector('p');
    note.hidden=!v.note;note.textContent=v.note;
    help.showModal();help.scrollTop=0
  },true);
  function blit(ctx,v,x,y,d,fill=0){
    const view=Voyage.forms.render(v.n,v.w===3?62:88,.067,false,.21,0);
    const k=d/Math.max(v.w||1,v.h||1)*view.w/view.cell;
    ctx.imageSmoothingEnabled=false;ctx.drawImage(view.paint(fill),x-k/2,y-k/2,k,k)
  }
  function show(key,el){
    const v=byID.get(key),preset=kits[key],rows=v?[v]:preset[2].filter(a=>a[0]>0).map(([i])=>list.find(c=>c.tide===i));
    tray.querySelector('[aria-current]')?.removeAttribute('aria-current');el.setAttribute('aria-current','true');
    find('h2').textContent=v?v.name:preset[0];
    find('i').textContent=v?[v.id,v.w+' × '+v.h,v.relic?'圣物':v.cap+' L',v.relic?'':v.port].join('　'):'联动试摆　/　'+rows.length+' 件新器物';
    const aside=find('aside'),desc=find('.shelfText'),termBox=find('.termNote'),more=find('.extraNote');
    aside.scrollTop=0;
    aside.classList.toggle('linked',!!v?.terms.some(t=>t.see));
    termBox.hidden=more.hidden=!v;
    more.open=false;
    if(v){
      desc.innerHTML=EbbWords.html(v,null,true);
      const inspect=key=>{
        const t=v.terms.find(t=>t.key===key);
        for(const el of desc.querySelectorAll('[data-term]'))el.setAttribute('aria-pressed',String(el.dataset.term===key));
        termBox.querySelector('b').textContent=key;
        termBox.querySelector('div').textContent=t.full;
        putTerms(termBox.querySelector('dl'),t.see||[]);
      };
      for(const button of desc.querySelectorAll('[data-term]')){
        const activate=()=>inspect(button.dataset.term);
        button.onfocus=button.onclick=button.onmouseenter=activate;
        button.setAttribute('aria-label','查看词条 '+button.dataset.term);
      }
      const match=field.value.trim();
      const found=v.terms.find(t=>t.key===match)||v.terms.find(t=>t.see?.some(r=>r.key===match));
      inspect((found||EbbWords.primary(v)).key);
      more.querySelector('summary').textContent=v.note?'细则与搭配':'搭配';
      more.querySelector('div').textContent=v.note;
      more.querySelector('small').textContent=v.idea;
    }else desc.textContent=preset[1];
    find('.kitPieces').textContent=v?'':rows.map(a=>a.name).join(' · ');
    pen.clearRect(0,0,336,210);
    const n=rows.length,w=n>3?82:n>1?108:171,col=n>3?Math.ceil(n/2):n;
    rows.forEach((a,i)=>{
      const x=168+((i%col)-(Math.min(col,n-Math.floor(i/col)*col)-1)/2)*w;
      blit(pen,a,x,n>3?59+Math.floor(i/col)*94:105,(n===1&&a.wide&&a.h===1?264:w)*.91,.64)
    });
    const q='?seed=24&desk=1&'+(v?'item=':'kit=')+key;
    find('#toBag').href=q;find('#toBoss').href=q+'&trial=1'
  }
  function browse(type,term=''){
    for(const button of drawer.querySelectorAll('[data-type]'))button.setAttribute('aria-pressed',String(type===button.dataset.type));
    tray.replaceChildren();tray.classList.toggle('combos',type==='K');
    const keys=type==='K'?Object.keys(kits):list.filter(v=>term?(v.id+v.name+v.use+v.port+v.desc+EbbWords.glossary(v).map(t=>t.key).join(" ")).toLowerCase().includes(term.toLowerCase()):v.id.startsWith(type)).map(v=>v.id);
    for(const key of keys){
      const v=byID.get(key),el=document.createElement('button');
      const image=document.createElement('canvas');image.width=120;image.height=85;
      const a=v||list.find(c=>c.tide===kits[key][2][0][0]);
      blit(image.getContext('2d'),a,60,42,a.w>1?102:79,.56);
      el.dataset.id=key;el.append(image,document.createTextNode(v?v.name:kits[key][0]));
      el.onclick=()=>show(key,el);tray.append(el)
    }
    tray.scrollTop=0;
    if(keys.length)show(keys[0],tray.firstChild);
    else tray.textContent='未找到器物，试试名称、编号或词条。';
    drawer.classList.toggle('none',!keys.length)
  }
  open.onclick=()=>{drawer.showModal();field.value='';browse('K')};
  find('#ebbClose').onclick=()=>drawer.close();
  for(const button of drawer.querySelectorAll('[data-type]'))button.onclick=()=>{field.value='';browse(button.dataset.type)};
  field.oninput=()=>browse('',field.value.trim());
  drawer.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')drawer.close()});
  if(new URLSearchParams(location.search).has('shelf'))open.click();
  if(quick){
    document.getElementById('enter').click();
    function reach(){
      if(Front.active||anim||!Voyage.packArt)return requestAnimationFrame(reach);
      choose('pack');
      if(pick){
        const m=state.units.find(u=>u.n===pick.n);
        if(m){state.picked=m.id;state.details=true;update()}
      }
    }
    requestAnimationFrame(reach)
  }
})();
