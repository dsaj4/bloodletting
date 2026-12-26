// Reuse the original hanger, counter and Keeper hand-off. A second set of
// chains carries the player's own vessels when the smith's dish is touched.
const Market=(()=>{
  const {shop:{shelf},upgrade}=specimen;
  const tools={hit:['hit','创击 +1'],shield:['ward','护盾 +1'],spout:['wave','加装斜嘴'],pierce:['pierce','穿盾']};
  const forgeable=s=>s.units.filter(m=>Object.keys(Voyage.run.options(m)).length);
  const canForge=s=>forgeable(s).length>0;
  function quote(m,k){
    const v=BL.cards[m.n],key=k||Object.keys(Voyage.run.options(m))[0];
    const [sign,effect]=tools[key];
    return {id:v.id,name:v.name,key,cost:Voyage.run.options(m)[key],sign,effect,hit:Number(v[key]||0)+Number(m[key]||0)}
  }
  function target(s,m,k){
    const q=quote(m,k);
    s.forgeUid=m.uid;s.forgeKey=q.key;s.plus=0;
    Object.assign(upgrade,q)
  }
  function recheck(s){
    const list=forgeable(s),m=list.find(m=>m.uid===s.forgeUid);
    if(m&&Object.hasOwn(Voyage.run.options(m),s.forgeKey))return;
    if(s.picked==='forge'||s.back?.picked==='forge'){
      s.picked=null;if(s.back)s.back.picked=null
    }
    if(s.counter==='forge')delete s.counter;
    if(list.length)target(s,list[0])
  }
  function stock(s){
    shelf.splice(0,shelf.length,...Voyage.run.shelf.map((n,i)=>{
      const v=BL.cards[n],blood=i===4;
      return {...v,cost:blood?7:v.price,unit:blood?'L':'凝血'}
    }));
    delete s.counter;s.sold=[];s.picked=null;s.dish=null;
    recheck(s)
  }
  function charge(s){
    const a=Journey.offer(s),slot=s.picked,smith=slot==='forge';
    if(!a)return false;
    const g=Voyage.run;
    if(smith?!g.refine(s.forgeUid,s.forgeKey):!g.buy(slot))return false;
    if(smith)s.plus++;
    else s.sold.push(slot);
    Voyage.sync(s);s.picked=null;
    s.receipt=a.name+(smith?' · '+upgrade.effect:'已入仓')+'　−'+a.cost+' '+a.unit;
    return true
  }
  function positions(s){
    const list=forgeable(s),n=list.length;
    const pieces=list.map((m,i)=>{
      const cols=Math.min(7,n),row=Math.floor(i/cols),count=Math.min(cols,n-row*cols);
      return {m,x:800+(i%cols-(count-1)/2)*176,y:n>7?243+row*206:365}
    });
    const selected=list.find(m=>m.uid===s.dish.uid)||list[0];
    const opts=Object.entries(Voyage.run.options(selected));
    const choices=opts.map(([k,price],i)=>({k,price,x:800+(i-(opts.length-1)/2)*216,y:654}));
    const offer=Object.hasOwn(Voyage.run.options(selected),s.dish.key)?quote(selected,s.dish.key):null;
    return {pieces,selected,choices,offer}
  }
  function mount(s){
    if(s.screen==='map'){
      ui.insertAdjacentHTML('beforeend',button('harbor',1513,75,86,85,
        '<svg viewBox="0 0 48 48"><path d="M7 24 24 7l17 17M12 20v18h24V20M20 38V27l4-4 4 4v11M24 4v9"/></svg>',
        '回到标题，保留本局 (Esc)','harbor'));return
    }
    if(s.screen!=='shop')return;
    let html='';
    if(!s.dish){
      for(const [blood,x] of [[false,1342],[true,1483]]){
        const k=blood?'redrawBlood':'redrawGold';
        html+=button(k,x,68,136,100,'',blood?'放血 4 L 换货':'花 4 凝血换货','',!Voyage.run.can(4,blood))+
          note(x+24,68,44,'4',blood?'blood':'gold')
      }
      ui.insertAdjacentHTML('beforeend',html)
    }else{
      html+=button('dismiss',800,450,1600,900,'','取消');
      if(s.dish.kind==='smith'){
        const {pieces,choices,selected,offer}=positions(s);
        for(const {m,x,y} of pieces){
          const a=Bloodlines.card(s,m);
          html+=button('part'+m.uid,x,y,167,199,'',a.name+' · '+(m.x?'瓶内':'暂存仓')+' · '+a.desc,'smithPart')
        }
        for(const {k,x,y,price} of choices){
          const on=offer?.key===k,ok=Voyage.run.can(price);
          const hint=!ok?'还差 '+(price-s.gold)+' 凝血':on?'已选中，双击或按回车确认，余 '+(s.gold-price)+' 凝血':'单击选中，双击确认';
          html+=button('mod-'+k,x,y,178,140,'',BL.cards[selected.n].name+' · '+tools[k][1]+' · '+price+' 凝血。'+hint,'upgrade',on&&!ok)+
            note(x+17,y+34,54,price,'gold')
        }
        if(offer){
          html+=note(636,805,64,offer.hit,'tally')+note(734,805,64,offer.hit+1,'gold')+
            note(923,805,73,s.gold,'gold')+note(1024,805,80,s.gold-offer.cost,s.gold<offer.cost?'blood':'gold')
        }
      }else{
        const blood=s.dish.blood,from=blood?s.heartL:s.gold;
        html+=button('resupply',963,449,142,116,'','确认更换全部货物')+
          note(715,449,105,from,blood?'blood':'gold')+note(853,449,100,+(from-4).toFixed(2),blood?'blood':'gold')
      }
      html+=button('cancelDish',1434,774,144,101,'','收起');
      ui.innerHTML=html
    }
    for(const el of ui.querySelectorAll('[data-key^="mod-"],[data-key^="part"],[data-key^="redraw"],[data-key="forge"]'))
      el.title=el.getAttribute('aria-label')
    if(Number.isInteger(s.picked)){
      const selected=ui.querySelector('[data-key="pick'+s.picked+'"]');
      if(selected)selected.title=selected.getAttribute('aria-label')
    }
  }
  function press(s,key,kbd,confirm){
    if(key==='harbor'&&s.screen==='map'){Front.show(true);return true}
    if(s.screen!=='shop')return false;
    if(s.dish){
      if(s.dish.kind==='smith'&&key.startsWith('part')){
        const uid=Number(key.slice(4));
        if(uid!==s.dish.uid){s.dish.uid=uid;delete s.dish.key;failed=false}
        update(kbd?key:'');return true
      }
      if(s.dish.kind==='smith'&&key.startsWith('mod-')){
        const {selected:m,choices,offer}=positions(s),k=key.slice(4);
        if(!choices.some(opt=>opt.k===k))return true;
        if(!confirm||offer?.key!==k){
          s.dish.key=k;failed=false;update(kbd?key:'');
          announce(ui.querySelector('[data-key="'+key+'"]').getAttribute('aria-label'));return true
        }
        if(!Voyage.run.can(offer.cost)){
          failed=true;update(kbd?key:'');announce('还差 '+(offer.cost-s.gold)+' 凝血，未锻造');
          start('deny',.32,{},draw);return true
        }
        if(s.counter==='forge'&&s.forgeUid!==m.uid)delete s.counter;
        target(s,m,k);s.picked='forge';s.dish=null;
        order(kbd,'forge');return true
      }
      if(key==='resupply'&&Voyage.run.reroll(s.dish.blood)){
        Voyage.sync(s);stock(s);announce('五盘货物已更换')
      }
      s.dish=null;update(kbd?'leave':'');return true
    }
    if(['forge','again'].includes(key)&&canForge(s)){
      s.dish={kind:'smith',uid:s.forgeUid};
    }else if(key==='redrawBlood'||key==='redrawGold'){
      const blood=key==='redrawBlood';
      if(!Voyage.run.can(4,blood)){announce('余额不足，未换货');return true}
      s.dish={kind:'stock',blood}
    }else return false;
    failed=false;s.picked=null;hover='';update(kbd?(s.dish.kind==='smith'?'part'+s.forgeUid:'resupply'):'');
    return true
  }
  function key(s,e){
    if(!s.dish)return false;
    if(e.key==='Escape'){e.preventDefault();press(s,'cancelDish',true)}
    return true
  }
  function ring(x,y,hi,red=false,r=46){
    if(hi)light(x,y,r*2,'#d97923',.42);
    oval(x,y+3,r+4,r+4,'#0b080d','#412429',4);
    oval(x,y,r,r,red?'#3b101a':'#25161a',hi?iv:copper,3);
    oval(x,y,r-6,r-6,'#130d12',hi?straw:'#7f5338');
    for(let i=0;i<8;i++)at(x,y,()=>jewel(0,r-3,i%2?2:3,hi?iv:straw),1,1,i*PI/4)
  }
  function paint(s,t,h){
    if(!s.dish){
      for(const [blood,x] of [[false,1342],[true,1483]]){
        const hi=h===(blood?'redrawBlood':'redrawGold');
        chain(x,0,x,40,10);ring(x,68,hi,blood,45);
        fade(Voyage.run.can(4,blood)?1:.5,()=>{
          Sign.draw(blood?'blood':'coin',x-5,67,.8);
          at(x-4,68,()=>{
            stroke([-17,-17,-8,-26,12,-26,22,-20,13,-20,22,-20,22,-29],straw,2.8);
            stroke([16,15,7,25,-14,25,-23,17,-23,26,-23,17,-13,17],straw,2.8)
          })
        })
      }
      return
    }
    c.fillStyle='#07030aeb';c.fillRect(0,0,1600,900);
    if(s.dish.kind==='smith'){
      const {pieces,selected,choices,offer}=positions(s);
      for(const {m,x,y} of pieces){
        const on=m===selected,hi=h==='part'+m.uid||on;
        chain(x,0,x,y-70,14);ring(x,y,hi,false,76);
        vessel(BL.cards[m.n].id,x,y-5,146,hi?.27*sin(t):-0.15);
        if(!m.x)Sign.draw('pack',x+48,y+49,.63);
        if(on)pointer(x,y,161,166)
      }
      for(const {x,y,k} of choices){
        const on=offer?.key===k,hi=h==='mod-'+k||on;
        const no=on&&!Voyage.run.can(offer.cost);
        stroke([800,538,800,555,x,562,x,y-62],on?straw:copper,on?3:2);
        ring(x,y,hi,no,65);Sign.draw(tools[k][0],x,y-13,1.3,hi?iv:straw);
        Sign.draw('coin',x-19,y+34,.68)
        if(on)pointer(x,y,147,147)
      }
      if(offer){
        const ok=Voyage.run.can(offer.cost);
        Sign.draw(offer.sign,580,805,1,iv);
        Sign.draw('coin',862,805,.92);
        for(const x of [684,972])stroke([x-14,805,x+12,805,x+4,797,x+12,805,x+4,813],x>800&&!ok?'#fa7060':straw,3)
        if(anim?.kind==='deny')flash(985,805,122,'#e7281a',sin(PI*anim.p)*.65,.43)
      }
    }else{
      const blood=s.dish.blood;
      light(800,450,374,blood?'#c72530':'#95491c',.22);
      Sign.draw(blood?'blood':'coin',628,449,1.14);
      stroke([768,449,804,449,795,440,804,449,795,458],straw,3);
      Sign.press(963,449,true,h==='resupply',blood)
    }
    Sign.draw('leave',1434,774,1.51,h==='cancelDish'?iv:straw)
  }
  return {mount,stock,canForge,press,charge,recheck,paint,key}
})();
