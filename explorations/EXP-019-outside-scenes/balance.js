  // Within Temple. Preserve the same physical targets, including the text-only original.
  function buttons(s){
    let html='';
    const caption=(title,sub)=>'<span class="answer"><b>'+title+'</b><small>'+sub+'</small></span>';
    if(s.axis===null){
      html=note(800,849,754,'「你愿将什么放上天平？」','question',66)+
        button('bottle',367,441,375,442,caption('身体','重塑瓶身'),'身体，查看瓶身的更换与强化','panChoice')+
        button('heart',1233,441,377,442,caption('灵魂','重塑心脏'),'灵魂，查看心脏的更换与强化','panChoice')
    }else{
      const family=s.axis?bottles:hearts;
      const plan=Rite.plan(s,s.picked),transfer=s.picked==='transfer';

      const row=bottles[s.bottle].w*2+s.extra;
      const bonus=s.axis?'每行容量 +1 L':'心血上限 +6 L';
      let title=s.axis?'「这副身体还容得下你吗？」':'「可还认得自己的心跳？」';
      let desc=s.axis?'现有瓶身每行容纳 '+row+' L。':'现有心脏的心血上限为 '+s.maxL+' L。';
      let change='带赠印的新器将额外获得强化。';
      let reward='';
      if(transfer){
        title='转移赠印';
        const a=s.marks[s.axis];
        desc=family[a].name+' → '+family[3-a].name;
        change='心血  '+s.heartL+' → '+Number((s.heartL-5).toFixed(2))+' L';
        reward='赠印效果  '+bonus
      }else if(plan){
        title=plan.name+(plan.marked?' · 赠印':'');
        desc=family[plan.n].desc;
        change=s.axis?'每行容量  '+row+' → '+plan.row+' L':
          plan.keep?'心血上限  '+s.maxL+' → '+plan.max+' L':
            '心血  '+s.heartL+'/'+s.maxL+' → '+plan.hp+'/'+plan.max+' L';
        reward=plan.keep?'':('回收 +'+plan.gold+' 凝血'+(s.axis?'　退仓 '+plan.retreat.length+' 件':''))
      }
      html+=note(800,449,449,'<b>'+title+'</b><span>'+desc+'</span><small>'+change+'</small>','vow oracle',196);
      if(reward)html+=note(800,710,529,reward,'vow returnValue',50);
      for(const n of [1,0,2]){
        const p=Rite.plan(s,n);
        const stats=!n?bonus:s.axis?bottles[n].w+' × '+bottles[n].h+'　每行 '+p.row+' L':
          '上限 '+p.max+' L　'+(n===1?'2 × 1.2':p.q)+' L/s';
        const name=n?p.name+(p.marked?' · 赠印':''):'强化原装';
        const label=opt(p)+'，'+stats+(p.bottle?'，退仓 '+p.retreat.length+' 件':'');
        html+=button('offer'+n,centers[n],n?457:478,n?387:302,n?438:344,
          caption(name,stats),label,'vow '+(n?'panChoice':'keepChoice')+(s.picked===n?' chosen':''))
      }
      html+=button('back',161,799,114,102,'返回','返回天平','vow minor')+
        button('transfer',368,792,178,123,caption('转印',cost(s)?'−5 L 心血':'心血不足'),
          cost(s)?'支付 5 L 转移赠印':'心血不足，需至少保留 1 L','vow moveSeal'+(transfer?' chosen':''),!cost(s));
      if(plan||transfer){
        const accept=transfer?'确认转印':plan.keep?'确认强化':'确认更换';
        html+=button('accept',800,805,155,117,accept,transfer?'确认支付 5 L 转印':'确认'+opt(plan),'vow confirmRite')
      }
    }
    return html+button('leave',1472,802,119,115,'离开','离开圣所，保留原装','minor')
  }

  function paint(s,t,h,anim){
    const idle=s.axis===null,show=anim?.kind==='present';
    const swap=anim?.kind==='consecrate',mark=anim?.kind==='mark';
    const q=idle?0:show?ease(anim.p):1,p=swap||mark?anim.p:0,active=sin(PI*p);
    const side=idle?h==='bottle'?-1:h==='heart'?1:0:
      s.picked===1?-1:s.picked===2?1:h==='offer1'?-1:h==='offer2'?1:0;
    Apse.paint(t,active,q,side,(f,x,y)=>{
      const n=f<0?1:2,marked=s.marks[s.axis]===n,chosen=s.picked===n;
      const z=y-136+24*(1-q),light=side===f;
      fade(q*(swap&&!chosen?1-ease(p*4):1),()=>{
        if(marked)fade(mark?1-ease(p*3):1,()=>star(x,y-314,1+.06*sin(t*3)));
        if(light||chosen)flash(x,z,198,'#ffa043',.26);
        if(swap&&chosen)aureole(x,z,149,t,active);
        const k=swap&&chosen?1-.22*ease(p):1;
        display(s,s.axis,n,x,z,k*(s.axis?.77:.9)*(.8+.2*q),t,swap&&chosen?2*PI*ease(p):0)
      })
    });
    if(mark)blessing(s,t,p);
    if(swap&&s.picked!==0)recovery(t,p);
    if(swap){
      flash(800,478,356,'#ffb43e',.48*sin(PI*p)**6);
      fade(active,()=>motes(3*t,800,642,323,441,83,'#ffd575',.54))
    }
  }
