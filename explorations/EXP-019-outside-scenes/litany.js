  // Keep the seal preview local to this visit. The page and the final offer use the same Run rules.
  const Litany=(()=>{
    const cx=1180,w=640;
    // INSERT ETCH
    const offers=Etch.ys;
    const selected=(s,value)=>s.picked===value?' chosen':'';
    const action=(key,x,y,width,height,text,title,cls,off=false)=>
      button(key,x,y,width,height,text,title,'verse '+cls,off);
    const heading=(text,y)=>note(cx,y,w,'<span>'+text+'</span>','verse heading',50);
    const line=(title,text)=>'<b>'+title+'</b><small>'+text+'</small>';
    // Temporarily set aside a free choice while previewing the other seal.
    const pending=new WeakMap();
    let etchedAt=-10;
    function stamped(run,axis){
      // markAgain advances the random sequence, spends hp and moves the mark.
      // Isolate all three until the replacement itself succeeds.
      const draft=Object.assign(Object.create(Object.getPrototypeOf(run)),run,{
        hero:{...run.hero},mark:[...run.mark]
      });
      return draft.markAgain(axis)?draft:null
    }
    function preview(s){
      if(!pending.has(s))return s;
      const draft=stamped(Voyage.run,s.axis);
      if(!draft)return s;
      return {...s,marks:draft.mark,precise:draft.hero.hp,heartL:+draft.hero.hp.toFixed(2)}
    }
    function replace(s,run){
      if(!pending.has(s))return run.replace(s.axis,s.picked);
      const draft=stamped(run,s.axis);
      if(!draft||draft.mark[s.axis]!==s.picked||!draft.replace(s.axis,s.picked))return false;
      Object.assign(run,draft);
      pending.delete(s);
      return true
    }
    function handle(s,key,kbd){
      if(key==='heart'||key==='bottle'||key==='back')pending.delete(s);
      if(s.axis===null)return press(s,key,kbd);
      if(key==='transfer'){
        if(pending.has(s)){
          s.picked=pending.get(s)??s.picked;
          pending.delete(s)
        }else{
          if(!cost(s)){announce('至少保留 1 L 心血');return}
          const free=s.picked===0||s.picked===s.marks[s.axis];
          pending.set(s,free?s.picked:null);
          etchedAt=quiet?-10:time;
          if(free)s.picked=null
        }
        const view=preview(s),gift=Rite.plan(view,view.marks[s.axis]);
        hover='';update(kbd?key:'');
        announce((pending.has(s)?'开启转印，确认更换时支付 5 L 心血':'关闭转印')+
          '，'+gift.name+'，'+(gift.bottle?'每行 '+gift.row:'上限 '+gift.max)+' L');
        return
      }
      if(pending.has(s)&&/^offer[012]$/.test(key)){
        const n=Number(key.at(-1));
        if(n===0||n===s.marks[s.axis])pending.delete(s);
        else{
          pending.set(s,null);
          s.picked=s.picked===n?null:n;
          hover='';update(kbd?key:'');
          const p=Rite.plan(preview(s),s.picked);
          announce(p?opt(p)+'，转印消耗 5 L 心血，回收 '+p.gold+' 凝血':'放回');
          return
        }
      }
      return press(s,key,kbd)
    }
    function buttons(s){
      if(s.axis===null){
        return heading('蜡百合司祭',154)+
          note(cx,245,w,'「你愿将什么交给我？」','verse voice',78)+
          action('bottle',cx,410,w,182,line('身体','重塑瓶身'),'身体，查看瓶身的更换与强化','reply')+
          action('heart',cx,600,w,182,line('灵魂','重塑心脏'),'灵魂，查看心脏的更换与强化','reply soul')+
          action('leave',cx,790,282,91,'默然离开','离开圣所，保留原装','hush')
      }
      const view=preview(s),on=view!==s,can=cost(s);
      const row=bottles[s.bottle].w*2+s.extra;
      const target=3-s.marks[s.axis];
      let html='';
      for(const n of [1,2,0]){
        const p=Rite.plan(view,n),gift=p.marked?'<em>+'+(p.bottle?1:6)+'</em>':'';
        const amount=(p.bottle?p.row:p.max)+' L';
        const value=p.marked?'<strong>'+amount+'</strong>':amount;
        const stat=p.keep?(p.bottle?'每行 '+row:'上限 '+s.maxL)+' → '+amount:
          p.bottle?bottles[n].w+' × '+bottles[n].h+'　每行 '+value:
            '上限 '+value+(n===2?'　'+p.q+' L/s':'');
        const effect=p.keep?'强化原装':p.bottle?(n===1?'水位缓升':'水位速升'):
          n===1?'双口各 1.2 L/s':'每 6 秒重搏 1.5 秒，流速 2.8 L/s';
        const title=opt(p)+'，'+stat.replace(/<[^>]+>/g,'')+'，'+effect;
        html+=action('offer'+n,1115,offers[n],510,202,
          line(p.name+gift,stat)+'<small class="effect">'+effect.replace('，','<br>')+'</small>',
          title,'vow reply option '+(p.bottle?'body':'soul')+(p.keep?' keep':'')+selected(s,n))
      }
      const price=can?'−5 L':'不足';
      html+=action('transfer',Etch.dropX,offers[target],120,172,
        '<small>'+price+'</small>'+(on?'<em>还原</em>':''),
        can?'转印至'+Rite.plan(s,target).name+'，更换时消耗 5 L 心血':'转印，心血不足，需保留 1 L','vow transfer',!can)
        .replace('<button ','<button role="switch" aria-checked="'+on+'" ');
      const p=Rite.plan(view,s.picked);
      html+=action('back',919,815,117,90,'返回','返回司祭的问话','vow hush');
      if(p){
        if(!p.keep){
          const result=p.bottle?'退仓 '+p.retreat.length+' 件':'心血 '+s.heartL+' → '+p.hp+' L';
          html+=note(cx,751,w,'<small class="returnValue">'+result+'　回收 +'+p.gold+' 凝血</small>','verse vow detail',40)
        }
        html+=action('accept',cx,817,310,90,p.keep?'确认强化':on?'转印并更换':'确认更换',
          '确认'+opt(p)+(on?'，消耗 5 L 心血':''),'vow seal')
      }
      return html+action('leave',1444,815,112,90,'离开','离开圣所，保留原装','vow hush')
    }
    function paint(s,t,h,a){
      const idle=s.axis===null,swap=a?.kind==='consecrate',paid=!idle&&pending.has(s);
      const q=a?.kind==='present'?ease(a.p):1,p=swap?a.p:0,glow=sin(PI*p);
      // Preview runs on scene time and never locks the controls or pays early.
      const elapsed=paid&&!quiet?t-etchedAt:10;
      const spell=paid&&s.axis?elapsed:0;
      const u=s.axis?1:clamp(elapsed/1.86);
      const pull=sin(PI*clamp(u/.57));
      const answer=idle?(h==='heart'?1:h==='bottle'?-1:0):(s.axis?-1:1);
      const mouth=Apse.vigil(t,glow,answer,idle,a?.kind==='present'?sin(PI*a.p):1.76*pull,spell);
      if(idle)return;
      const target=3-s.marks[s.axis],mark=paid?target:s.marks[s.axis];
      const burn=paid?ease(s.axis?(elapsed-Etch.contact)/.82:(u-.37)/.56):0;
      let landing;
      if(!swap)fade(q,()=>Etch.cord(t));
      for(const n of [1,2,0]){
        const hot=h==='offer'+n||s.picked===n;
        const rise=hot?7:0,charged=mark===n;
        const x=Etch.xs[n],y=offers[n]-rise+round(2*sin(t*1.38+n))+(s.axis&&n===2?5:0);
        fade(q*(swap&&s.picked!==n?1-ease(p*4):1),()=>{
          const k=(.87+.13*q)*(hot?1.035:1);
          const size=(s.axis?[.51,.52,.469][n]:[.502,.576,.576][n])*k;
          const turn=swap&&s.picked===n?PI*2*ease(p):0;
          Etch.dish(n,s.axis,t,charged,hot);
          if(swap&&s.picked===n)aureole(x,y,75,t,glow);
          display(s,s.axis,n,x,y,size,t,turn);
          if(n===target&&paid){
            landing=[x-12,y+19];
            at(x,y,()=>Etch.tarnish(n,s.axis,t,size,turn,burn))
          }
        })
      }
      if(!swap)fade(q,()=>Etch.seal(target,t,paid,h==='transfer',cost(s)));
      if(paid&&s.axis)Etch.curse(spell,mouth,...landing);
      else if(paid)Etch.thread(target,t,u);
      if(swap&&s.picked!==0){
        for(let i=0;i<8;i++){
          const k=ease((p-i*.021)*2.4);
          fade(sin(PI*k),()=>Sign.draw('coin',mix(Etch.xs[s.picked],216,k),mix(offers[s.picked],54,k)-127*sin(PI*k),.59))
        }
      }
    }
    return {buttons,paint,replace,press:handle}
  })();
  if(new URLSearchParams(location.search).get('temple')!=='balance'){
    return {...Litany,gemHeart,heart}
  }
