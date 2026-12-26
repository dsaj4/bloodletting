// Keep the printed rule distinct from live numerical previews. Never parse,
// truncate or rewrite effect sentences to infer the result of the move.
const ItemText=(()=>{
  const lookup=(s,p)=>p&&(s.live?BL.cards[p.n]:packSample[Bloodlines.model(p)]);
  const unit=(s,id)=>s.units?.find(u=>u.id===id);
  function inscription(s){
    if(s.screen==='arrange'){
      const p=unit(s,drag?.refit&&drag.moving?drag.key:s.picked);
      if(p)return ['bag',lookup(s,p),p]
    }else if(s.screen==='shop'){
      if(s.dish?.kind==='smith'){
        const p=s.units.find(u=>u.uid===s.dish.uid);
        if(p)return ['smith',lookup(s,p),p]
      }else if(!s.dish&&Number.isInteger(s.picked)){
        const item=specimen.shop.shelf[s.picked];
        return ['shelf',packSample[item.id]||item]
      }else if(!s.live&&s.picked==='forge')return ['shelf',packSample[specimen.upgrade.id]]
    }else if(s.screen==='loot'){
      const p=Journey.prize(s);
      if(p?.id)return ['award',p]
    }else if(s.screen==='rest'&&s.picked==='hone'&&s.target){
      const p=unit(s,s.target);
      return ['garden',lookup(s,p)||packSample[s.target],p]
    }else if(s.screen==='blade'&&s.armed)return ['blade',packSample[specimen.pact.paid.stash.at(-1)]];
    else if(s.screen==='tide'&&s.armed)return ['tide',Journey.gifts.map(id=>packSample[id])];
    return []
  }
  function changes(s,p,v){
    if(!s.live||!p)return '';
    const mods=[];
    if(p.hit)mods.push('创击 '+((v.hit||0)+p.hit));
    if(p.shield)mods.push('护盾 '+((v.shield||0)+p.shield));
    if(p.pierce&&!v.pierce)mods.push('全炉穿盾');
    if(p.spout&&!v.spout)mods.push('加装斜嘴');
    return mods.join(' · ')
  }
  let plaque;
  function locate(){
    if(!plaque)return;
    const box=frame.getBoundingClientRect();
    const free=innerHeight-box.bottom;
    const small=box.width<850&&free>135;
    const parent=small?document.body:ui;
    if(plaque.parentNode!==parent)parent.append(plaque);
    plaque.classList.toggle('below',small);
    if(small)plaque.style.setProperty('--below',Math.round(box.bottom+7)+'px')
  }
  function mount(s){
    const [scene,items,p]=inscription(s);
    if(plaque){plaque.remove();plaque=null}
    if(!items)return;
    // A variant with its own glossary has its own typesetter for these panes.
    if(items.tide&&['shelf','bag','award'].includes(scene))return;
    const list=Array.isArray(items)?items:[items];
    if(list.some(v=>!v?.desc))return;
    plaque=document.createElement('aside');
    plaque.className='itemText '+scene+(s.screen==='arrange'&&s.details||scene==='award'&&s.lens?' enlarged':'');
    plaque.id='itemText';
    plaque.setAttribute('aria-label','器物效果');
    for(const item of list){
      const line=document.createElement('div');
      const title=document.createElement('b'),effect=document.createElement('span');
      const extra=changes(s,p,item);
      line.dataset.item=item.id;
      title.textContent=item.name;
      effect.textContent=item.desc;
      line.append(title,effect);
      if(extra){
        const result=document.createElement('small');
        result.textContent='精修后　'+extra;
        title.after(result);line.classList.add('improved')
      }
      plaque.append(line)
    }
    locate()
  }
  return {mount,locate}
})();
