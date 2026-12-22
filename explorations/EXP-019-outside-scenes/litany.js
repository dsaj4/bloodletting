  // The scene keeps the original Temple.press and Rite.plan. Only the presentation changes.
  const Litany=(()=>{
    const cx=1180,w=640,left=cx-w/2;
    const rows=[410,600],offers=[514,212,388];
    const selected=(s,value)=>s.picked===value?' chosen':'';
    const action=(key,x,y,width,height,text,title,cls,off=false)=>
      button(key,x,y,width,height,text,title,'verse '+cls,off);
    const heading=(text,y)=>note(cx,y,w,'<span>'+text+'</span>','verse heading',50);
    const line=(title,text)=>'<b>'+title+'</b><small>'+text+'</small>';
    function buttons(s){
      if(s.axis===null){
        return heading('蜡百合司祭',154)+
          note(cx,245,w,'「你愿将什么交给我？」','verse voice',78)+
          action('bottle',cx,rows[0],w,182,line('身体','重塑瓶身，改变形状或容量。'),'身体，查看瓶身的更换与强化','reply')+
          action('heart',cx,rows[1],w,182,line('灵魂','重塑心脏，改变上限或流速。'),'灵魂，查看心脏的更换与强化','reply soul')+
          action('leave',cx,790,282,91,'默然离开','离开圣所，保留原装','hush')
      }
      const family=s.axis?bottles:hearts,bonus=s.axis?'每行容量 +1 L':'心血上限 +6 L';
      const row=bottles[s.bottle].w*2+s.extra;
      let html=heading(s.axis?'身体 · 重塑瓶身':'灵魂 · 重塑心脏',88);
      for(let n of [1,2]){
        const p=Rite.plan(s,n);
        const stats=s.axis?bottles[n].w+' × '+bottles[n].h+'　每行 '+p.row+' L':
          '上限 '+p.max+' L　'+(n===1?'2 × 1.2':p.q)+' L/s';
        const tag=p.marked?'<em>赠印</em>':'';
        html+=action('offer'+n,cx,offers[n],w,170,line(p.name+tag,stats),
          opt(p)+'，'+stats+(p.bottle?'，退仓 '+p.retreat.length+' 件':''),'vow reply option'+selected(s,n))
      }
      html+=action('offer0',cx,offers[0],w,82,line('强化原装',bonus),
        '强化原装，'+bonus,'vow keep'+selected(s,0));
      const p=Rite.plan(s,s.picked),transfer=s.picked==='transfer';
      let desc=s.axis?'这副身体还容得下你吗？':'可还认得自己的心跳？';
      let change=s.axis?'现有瓶身每行容纳 '+row+' L':'现有心脏上限 '+s.maxL+' L';
      let reward='带赠印的新器将额外获得强化。';
      if(transfer){
        const a=s.marks[s.axis];
        desc='将赠印从「'+family[a].name+'」转给「'+family[3-a].name+'」。';
        change='心血  '+s.heartL+' → '+Number((s.heartL-5).toFixed(2))+' L';
        reward='赠印效果　'+bonus
      }else if(p){
        desc=family[p.n].desc;
        change=s.axis?'每行容量  '+row+' → '+p.row+' L':
          p.keep?'心血上限  '+s.maxL+' → '+p.max+' L':
            '心血  '+s.heartL+'/'+s.maxL+' → '+p.hp+'/'+p.max+' L';
        reward=p.keep?'保留原装，不消耗心血。':'回收 +'+p.gold+' 凝血'+(s.axis?'　退仓 '+p.retreat.length+' 件':'')
      }
      html+=note(cx,651,w,'<span>'+desc+'</span><b>'+change+'</b><small class="returnValue">'+reward+'</small>','verse vow detail',172);
      html+=action('back',919,801,117,90,'返回','返回司祭的问话','vow hush')+
        action('transfer',1075,801,168,98,line('转印',cost(s)?'−5 L 心血':'心血不足'),
          cost(s)?'支付 5 L 转移赠印':'心血不足，需至少保留 1 L','vow transfer'+selected(s,'transfer'),!cost(s));
      if(p||transfer){
        html+=action('accept',1272,801,194,98,transfer?'确认转印':p.keep?'确认强化':'确认更换',
          transfer?'确认支付 5 L 转印':'确认'+opt(p),'vow seal')
      }
      return html+action('leave',1444,801,112,90,'离开','离开圣所，保留原装','vow hush')
    }
    function rule(y){
      const g=Ferry.grad(left,0,left+w,0,'#bd753800','#9b5a2f','#633729','#bc733800');
      stroke([left,y,left+w,y],g,2);
      shape([left+25,y,left+41,y-5,left+53,y,left+41,y+5],'#c69355',null)
    }
    function paint(s,t,h,a){
      const idle=s.axis===null,swap=a?.kind==='consecrate',mark=a?.kind==='mark';
      const q=a?.kind==='present'?ease(a.p):1,p=swap||mark?a.p:0,glow=sin(PI*p);
      const hue=idle?(h==='heart'?'#4ef1ea':h==='bottle'?'#ff992e':null):(s.axis?'#ff992e':'#4ef1ea');
      Apse.vigil(t,glow,hue);
      if(idle){
        for(let i=0;i<2;i++)Apse.token(i?1:-1,left+114,rows[i],t,h===(i?'heart':'bottle'));
        for(let y of [315,505,695])rule(y);
        return
      }
      for(let y of [124,300,476,555,743])rule(y);
      for(let n of [1,2]){
        const x=left+110,y=offers[n],hot=h==='offer'+n||s.picked===n;
        fade(q*(swap&&s.picked!==n?1-ease(p*4):1),()=>{
          const k=(.87+.13*q)*(hot?1.035:1);
          if(hot)flash(x,y,118,'#ff8034',.21);
          if(swap&&s.picked===n)aureole(x,y,75,t,glow);
          display(s,s.axis,n,x,y+(s.axis&&n===2?4:0),s.axis?[0,.55,.481][n]*k:.61*k,t,swap&&s.picked===n?PI*2*ease(p):0)
        })
      }
      if(mark){
        const y=offers[s.marks[s.axis]];
        for(let i=0;i<8;i++){
          const k=ease((p-.02*i)/.81);
          fade(sin(k*PI),()=>star(1372+51*sin(k*PI),mix(y,offers[1]+offers[2]-y,k)-20,i?.29:.94))
        }
      }
      if(swap&&s.picked!==0){
        for(let i=0;i<8;i++){
          const k=ease((p-i*.021)*2.4);
          fade(sin(PI*k),()=>Sign.draw('coin',mix(965,216,k),mix(offers[s.picked],54,k)-127*sin(PI*k),.59))
        }
      }
    }
    return {buttons,paint}
  })();
  if(new URLSearchParams(location.search).get('temple')!=='balance'){
    return {...Litany,press,gemHeart,heart}
  }
