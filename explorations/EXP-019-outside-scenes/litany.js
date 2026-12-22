  // Keep the seal preview local to this visit. The page and the final offer use the same Run rules.
  const Litany=(()=>{
    const cx=1180,w=640,left=cx-w/2;
    const offers=[514,212,388];
    const selected=(s,value)=>s.picked===value?' chosen':'';
    const action=(key,x,y,width,height,text,title,cls,off=false)=>
      button(key,x,y,width,height,text,title,'verse '+cls,off);
    const heading=(text,y)=>note(cx,y,w,'<span>'+text+'</span>','verse heading',50);
    const line=(title,text)=>'<b>'+title+'</b><small>'+text+'</small>';
    // Temporarily set aside a free choice while previewing the other seal.
    const pending=new WeakMap();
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
      let html=heading(s.axis?'重塑瓶身':'重塑心脏',88);
      for(const n of [1,2]){
        const p=Rite.plan(view,n),value=(p.bottle?p.row:p.max)+' L';
        const tag=p.marked?'<em>赠印 +'+(p.bottle?1:6)+'</em>':'';
        const stat=p.marked?'<strong>'+value+'</strong>':value;
        const label=p.bottle?bottles[n].w+' × '+bottles[n].h+'　每行 ':'上限 ';
        const flow=p.bottle?'':'　'+(n===1?'2 × 1.2':p.q)+' L/s';
        html+=action('offer'+n,cx,offers[n],w,170,line(p.name+tag,label+stat+flow),
          opt(p)+'，'+label+value+flow+(p.bottle?'，退仓 '+p.retreat.length+' 件':''),
          'vow reply option'+selected(s,n))
      }
      const keep=Rite.plan(s,0),gain=(s.axis?'每行 '+row+' → '+keep.row:'上限 '+s.maxL+' → '+keep.max)+' L';
      html+=action('offer0',cx,offers[0],w,82,line('强化原装',gain),
        '强化原装，'+gain,'vow keep'+selected(s,0));
      const price=can?'−5 L 心血':'心血不足';
      const toggle='转印<i class="thread" aria-hidden="true"><span>'+(on?'开':'关')+'</span></i><small>'+price+'</small>';
      html+=action('transfer',cx,602,460,88,toggle,
        can?'转印，确认更换时消耗 5 L 心血':'转印，需至少保留 1 L 心血','vow transfer',!can)
        .replace('<button ','<button role="switch" aria-checked="'+on+'" ');
      const p=Rite.plan(view,s.picked);
      if(p&&!p.keep){
        const result=p.bottle?'退仓 '+p.retreat.length+' 件':'心血 '+s.heartL+' → '+p.hp+' L';
        const effect=p.bottle?(p.n===1?'水位缓升':'水位速升'):
          p.n===1?'双口分流':'每 6 秒重搏 1.5 秒，流速 2.8 L/s';
        html+=note(cx,702,w,'<span>'+effect+'</span><small class="returnValue">'+result+
          '　回收 +'+p.gold+' 凝血</small>','verse vow detail',100)
      }
      html+=action('back',919,801,117,90,'返回','返回司祭的问话','vow hush');
      if(p){
        html+=action('accept',cx,801,310,98,p.keep?'确认强化':on?'转印并更换':'确认更换',
          '确认'+opt(p)+(on?'，消耗 5 L 心血':''),'vow seal')
      }
      return html+action('leave',1444,801,112,90,'离开','离开圣所，保留原装','vow hush')
    }
    function paint(s,t,h,a){
      const idle=s.axis===null,swap=a?.kind==='consecrate';
      const q=a?.kind==='present'?ease(a.p):1,p=swap?a.p:0,glow=sin(PI*p);
      // Preview on focus, then sustain the chosen response even after the pointer leaves.
      const answer=idle?(h==='heart'?1:h==='bottle'?-1:0):(s.axis?-1:1);
      Apse.vigil(t,glow,answer,idle,a?.kind==='present'?sin(PI*a.p):0);
      if(idle)return;
      for(let n of [1,2]){
        const x=left+110,y=offers[n],hot=h==='offer'+n||s.picked===n;
        fade(q*(swap&&s.picked!==n?1-ease(p*4):1),()=>{
          const k=(.87+.13*q)*(hot?1.035:1);
          if(hot)flash(x,y,118,s.axis?'#ff8034':'#8dccde',.21);
          if(swap&&s.picked===n)aureole(x,y,75,t,glow);
          display(s,s.axis,n,x,y+(s.axis&&n===2?4:0),s.axis?[0,.55,.481][n]*k:.61*k,t,swap&&s.picked===n?PI*2*ease(p):0)
        })
      }
      if(swap&&s.picked!==0){
        for(let i=0;i<8;i++){
          const k=ease((p-i*.021)*2.4);
          fade(sin(PI*k),()=>Sign.draw('coin',mix(965,216,k),mix(offers[s.picked],54,k)-127*sin(PI*k),.59))
        }
      }
    }
    return {buttons,paint,replace,press:handle}
  })();
  if(new URLSearchParams(location.search).get('temple')!=='balance'){
    return {...Litany,gemHeart,heart}
  }
