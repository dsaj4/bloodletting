/* 4B: touch an object on the palms to open that family. The incumbent
   rises to the chest. Only the stamped alternative carries a free upgrade. */
const Temple=(()=>{
  const {hearts,bottles}=templeSample,centers=[800,367,1233];
  const heart=n=>n?hearts[n].id:'heart';
  function beat(n,t){
    const f=t*(n===2?.7:n===1?1.19:1.06)%1;
    return (exp(-((f-.21)**2)*413)+.49*exp(-((f-.43)**2)*444))*(n===2&&t%6>4.5?1.72:1)
  }
  const cost=s=>Journey.payment(s,5,true);
  const opt=(p)=>p.keep?'强化'+p.name:'更换为'+p.name+(p.marked?'，附赠强化':'');
  const med=(x,y,w,val,cl='gold')=>note(x,y,w,val,'vow '+cl);
  function buttons(s){
    let html='';
    if(s.axis===null){
      html+=button('heart',367,441,375,442,'','查看心脏，可以更换或强化')+
        button('bottle',1233,441,377,442,'','查看瓶身，可以更换或强化')
    }else{
      for(const n of [1,0,2]){
        const x=centers[n],p=Rite.plan(s,n),y=n?651:620;
        const label=opt(p)+'，'+(p.bottle?
          bottles[n].w+' 乘 '+bottles[n].h+'，每行 '+p.row+' L，退仓 '+p.retreat.length+' 件':
          '上限 '+p.max+'，心血 '+p.hp+'，流量 '+p.q);
        html+=button('offer'+n,x,n?457:478,n?387:302,n?438:344,'',label);
        if(n){
          if(!s.axis)html+=med(x-47,y,65,p.max)+med(x+76,y,98,n===1?'2×1.2':'1.6');
          else html+=med(x-51,y,93,bottles[n].w+'×'+bottles[n].h)+med(x+74,y,62,p.row)
        }else html+=med(x+21,y,56,s.axis?'+1':'+6');
      }
      html+=button('back',161,799,114,102,'','放回司祭双掌')+
        button('transfer',368,792,178,123,'',cost(s)?'支付 5 L 转移赠印':'心血不足，需至少保留 1 L','',!cost(s))+
        med(391,831,62,'−5','blood');
      const p=Rite.plan(s,s.picked);
      if(p||s.picked==='transfer'){
        const blood=!p,lo=blood?s.heartL:p.bottle?bottles[s.bottle].w*2+s.extra:p.keep?s.maxL:s.heartL+'/'+s.maxL;
        const hi=blood?+(s.heartL-5).toFixed(2):p.bottle?p.row:p.keep?p.max:p.hp+'/'+p.max;
        const x=p&&!p.keep?710:800;
        html+=med(x-84,718,155,lo,'change')+med(x+97,718,174,hi,blood?'blood':'gold');
        if(p&&!p.keep){
          html+=med(966,718,64,'+'+p.gold);
          if(p.bottle)html+=med(1071,718,40,p.retreat.length)
        }
        html+=button('accept',800,805,155,117,'',blood?'确认支付 5 L 转印':'确认'+opt(p))
      }
    }
    return html+button('leave',1472,802,119,115,'','离开圣所，保留原装')
  }
  function star(x,y,r,hot=true){
    at(x,y,()=>{
      for(let i=0;i<4;i++)at(0,0,()=>{
        shape([0,-24,4,-6,0,0,-5,-6],i%2?'#b47537':'#ffdf87','#512b19',1.8);
        shape([6,-6,14,-14,9,-4],'#e7a74b',null)
      },1,1,i*PI/2);
      sparkle(0,0,7,iv);
      if(hot)flash(0,0,45,'#ffa435',.48)
    },r)
  }
  function aureole(x,y,r,t,a){
    fade(a,()=>{
      flash(x,y,r*1.54,'#ed862e',.34);
      for(const f of [-1,1]){
        at(x,y,()=>{
          oval(0,0,r,r,null,'#cc7d36',2.4);
          oval(0,0,r-8,r-8,null,'#94512c',1.7);
          for(let i=0;i<28;i++)at(0,0,()=>{
            stroke([0,-r,0,-r-6-(i%7?0:10)],straw,2);
            if(!(i%7))jewel(0,-r-1,4)
          },1,1,i*PI/14)
        },1,1,t*.17*f)
      }
    })
  }
  function gemHeart(n,x,y,sz,t,turn=0){
    const k=beat(n,t);
    flash(x,y,sz*.72,'#ec1824',.27+k*.16);
    vessel(heart(n),x,y,sz,-.11+.12*sin(.97*t)+turn,.16,.069*k);
    if(n===1&&!turn)for(let f of [-1,1])drop(x+f*.14*sz,y+.408*sz,3.4)
  }
  function display(s,bottle,n,x,y,scale,t,turn=0){
    if(bottle){
      const d=[41,41,34][n]*scale;
      flash(x,y,d*5.8,'#96664c',.27);
      Glass.draw(n,x,y,d,t);
      if(n===0)Glass.fill(s,x,y,d,t);
      else for(const m of s.units)if(m.x&&Rite.fits(m,s.units,bottles[n])){
        const [w,h]=Rite.size(m),[a,b]=Glass.ground(n,d).local(m.x+(w-1)/2,m.y+(h-1)/2);
        Glass.piece(m,x+a,y+b,d)
      }
    }else gemHeart(n,x,y,(n===0?286:262)*scale,t,turn)
  }
  function sealBowl(s,t,h){
    const lit=h==='transfer'||s.picked==='transfer';
    at(368,774,()=>{
      if(lit)flash(0,0,118,'#ed4a21',.48);
      shape([-62,-3,-39,21,-7,26,-11,32,-32,38,33,38,11,32,7,26,39,21,62,-3],'#2d1820',straw,3);
      oval(0,-3,63,12,'#580d1a',straw,2.4);
      oval(0,-2,54,7,'#c82024',wine,2);
      stroke([-45,0,-6,2,16,0],'#fd7d54',2);
      stroke([-37,-18,-25,-29,15,-29,31,-20,21,-18],straw,2.5);
      if(!cost(s))Sign.draw('lock',0,-35,.9);
      else star(0,-31,.76+.063*sin(t*4));
      Sign.draw('blood',353-368,57,.78)
    })
  }
  function keyline(s,h,t){
    for(let n of [0,1,2]){
      const x=centers[n],y=n?651:620;
      blot(x,y,184,53,.86);
      if(n){
        if(s.axis)Sign.draw('capacity',x+26,y,.74);
        else{
          vessel('heart',x-98,y,49);
          Sign.draw('blood',x+17,y,.77);
          if(n===2)stroke([x+101,y+2,x+108,y+2,x+112,y-8,x+117,y+10,x+120,y+2,x+129,y+2],straw,2)
        }
      }else Sign.draw('up',x-28,y,.8);
      if(s.picked===n||h==='offer'+n)silverLine(x,y+25,143)
    }
    sealBowl(s,t,h);
    at(161,799,()=>{
      stroke([18,-13,-13,-13,0,-25,-13,-13,0,-1,-13,-13,20,-13,23,6,12,14,-14,14],h==='back'?iv:straw,4)
    });
    const p=Rite.plan(s,s.picked);
    if(p||s.picked==='transfer'){
      const x=p&&!p.keep?710:800;
      blot(800,721,409,66,.87);
      if(p&&!p.bottle)vessel('heart',x-176,716,47);
      else Sign.draw(p?'capacity':'blood',x-169,716,.86);
      stroke([x-10,718,x+16,718,x+9,710,x+16,718,x+9,726],straw,2.3);
      if(p&&!p.keep){
        Sign.draw('coin',919,718,.78);
        if(p.bottle){
          Sign.draw('pack',1037,718,.83);
          if(p.retreat.length)vessel(p.retreat[0].split('~')[0],1122,716,73)
        }
      }
      Sign.press(800,805,true,h==='accept',!p)
    }
  }
  function blessing(s,t,p){
    const side=centers[s.marks[s.axis]];
    for(let j=0;j<11;j++){
      const k=ease((p-.016*j)/.78),z=sin(PI*k);
      const x=mix(side,1600-side,k),y=234-119*z+z*28*sin(t*2+j);
      fade(z**.37,()=>{
        if(j%3===2)drop(x,y,6);
        else star(x,y,j?.44:1.61)
      })
    }
    for(let i=0;i<8;i++){
      const q=ease((p-i*.015)*3);
      fade(sin(PI*q),()=>drop(mix(50,368,q)+75*sin(PI*q),mix(51,766,q),6))
    }
  }
  function recovery(t,p){
    for(let i=0;i<8;i++){
      const k=ease((p-i*.021)*2.4);
      const x=mix(800,216,k)+57*sin(i)*sin(PI*k),y=mix(463,54,k)-129*sin(PI*k);
      fade(sin(PI*k)**.55,()=>{Sign.draw('coin',x,y,.57);flash(x,y,32,'#ffb241',.48)})
    }
  }
  function votive(t){
    const x=800+11*sin(t*.88),y=554+3*sin(t*1.2);
    for(const f of [-1,1]){
      chain(800+f*131,314,x+6*f,y-40,14,'#805139');
      chain(800+f*137,330,x+21*f,y-62,12,'#4f352c')
    }
    at(x,y,()=>{
      for(let f of [-1,1])at(0,0,()=>{
        shape([0,-57,23,-43,54,-63,41,-23,25,-4,6,47,0,78],'#21151f','#704331',3);
        stroke([1,-37,21,-28,47,-52,29,-20,16,-7,0,60],'#ae7544',2);
        stroke([0,-22,8,-4,0,22],'#b67741',3)
      },f,1);
      jewel(0,-20,11,'#ae2125',2.27);
      flash(0,-16,62,'#ea3326',.31)
    },.86,.86,-.08*sin(t*.88));
    const q=t*.37%1,v=clamp(q*1.75);
    if(v<1)drop(x,627+v*v*151,4+2*ease(v*4));
    light(800,783,209,'#7c181b',.51,.24);
    oval(800,781,155,30,'#230e17','#724030',2.6);
    oval(800,779,143,25,'#480e1d','#251018',5);
    flash(805,775,129,'#b92621',.32,.15);
    for(let i=0;i<4;i++){
      const k=(q+.43+i*.26)%1;
      fade(.65*sin(k*PI),()=>oval(x,779,5+119*k,1.5+21*k,null,'#d65f3e',1.9))
    }
    for(let f of [-1,1])at(800,781,()=>{
      for(let j=0;j<10;j++){
        const d=j*13;
        stroke([170+d,3,180+d,0,170+d,-3],'#845032',1.9)
      }
      jewel(163,0,5,'#9d432c')
    },f,1)
  }
  function paint(s,t,h,anim){
    const idle=s.axis===null,show=anim?.kind==='present',swap=anim?.kind==='consecrate';
    const mark=anim?.kind==='mark',p=swap||mark?anim.p:0;
    const q=show?ease(anim.p):1,active=sin(PI*p),seal=swap&&s.picked!==0;
    Apse.paint(t,active);
    if(idle||show)fade(idle?1:1-q,()=>votive(t));
    if(show)fade(1-ease(q*2),()=>display(s,!s.axis,0,s.axis?367:1233,410+95*q,1-q*.36,t));
    const objects=[];
    for(let f of [-1,1]){
      const n=f<0?1:2,x=centers[n],jug=idle?f>0:s.axis===1;
      const hot=h===(idle?(jug?'bottle':'heart'):'offer'+n)||!idle&&s.picked===n;
      const moving=seal&&s.picked===n;
      const lift=hot?12+4*sin(t*2.5):0;
      const go=moving?ease((p-.07)/.52):0;
      const y=jug?(idle?421:n===1?442:409):407;
      Apse.handsAt(f,false,lift);
      const marked=!idle&&s.marks[s.axis]===n;
      if(!idle&&marked)fade(q*(mark?1-ease(p*3):1),()=>{
        aureole(x,y,165,t,1-go);if(go<.65)star(x,y-186-lift,(1-go)*1.14+.09*sin(t*3))
      });
      if(hot)flash(x,y,254,'#ca7636',.41);
      const normal=()=>{
        const u=mix(x,800,go),v=mix(y-lift,470,go)-134*sin(PI*go);
        if(idle||!show)display(s,jug,idle?0:n,u,v,1,t,go*PI*2);
        else fade(q,()=>display(s,jug,n,u,v+72*(1-q),.61+q*.39,t,PI*2*q));
        if(moving)aureole(u,v,188+17*sin(t*4),t,active)
      };
      if(moving)objects.push(normal);else fade(swap?.36+.64*(1-ease(p*5)):1,normal);
      Apse.handsAt(f,true,lift);
      if(idle){
        blot(x,666,132,55);
        silverLine(x,667,hot?138:90,hot?iv:'#a67a4b');
        if(hot)motes(t,x,y+119,238,298,23,'#ffdd93')
      }
    }
    if(!idle){
      const hot=s.picked===0||h==='offer0';
      const x=mix(s.axis?1233:367,800,q),y=mix(410,477,q)-sin(PI*q)*53;
      const keep=swap&&!seal;
      fade(seal?1-ease(p*4):1,()=>{
        for(const f of [-1,1])fade(q,()=>chain(x+f*120,262,x+f*55,y-67,12,'#775038'));
        const v=y-(hot?10:0)-active*25;
        light(x,v,163,'#040306',.94);
        if(keep)aureole(x,v,133+active*43,t,active);
        if(hot)flash(x,v,148,'#e1944f',.41);
        display(s,s.axis,0,x,v,1-.29*q+(keep?.21*active:0),t,keep?2*PI*ease(p*1.4):0)
      });
      for(const draw of objects)draw();
      if(mark){sealBowl(s,t,h);blessing(s,t,p)}
      if(seal)recovery(t,p);
      if(swap){
        flash(800,478,356,'#ffb43e',.48*sin(PI*p)**6);
        fade(active,()=>motes(3*t,800,642,323,441,83,'#ffd575',.54));
        fade(ease((p-.35)*4)*(1-ease((p-.68)*4)),()=>star(800,593,2.13))
      }
      if(!mark&&!swap&&!show)keyline(s,h,t)
    }
    if(!swap&&!mark)Sign.exit(h,t)
  }
  function press(s,key,kbd){
    const focus=k=>update(kbd?k:'');
    if(key==='heart'||key==='bottle'){
      if(s.axis!==null)return;
      s.axis=Number(key==='bottle');s.picked=null;
      start('present',.68,{},draw);focus('offer1');return
    }
    if(key==='back'){
      const old=s.axis?'bottle':'heart';
      s.axis=null;s.picked=null;hover='';focus(old);return
    }
    if(s.axis===null)return;
    if(key==='transfer'||/^offer[012]$/.test(key)){
      if(key==='transfer'&&!cost(s)){announce('至少保留 1 L 心血');return}
      const n=key==='transfer'?key:Number(key.at(-1));
      s.picked=s.picked===n?null:n;hover='';focus(key);
      const p=Rite.plan(s,s.picked);
      announce(p?opt(p)+(p.keep?'':'，回收 8 凝血'):s.picked?'支付 5 L 转印':'放回');return
    }
    if(key==='accept'){
      if(s.picked==='transfer'&&cost(s)){
        start('mark',1.76,{},()=>{if(Rite.remark(s)){focus('offer'+s.marks[s.axis]);announce('已转印，心血 −5 L')}})
      }else if(Rite.plan(s,s.picked)){
        start('consecrate',2.49,{},()=>{
          if(!Rite.offer(s))return;
          if(s.screen==='map')cross(kbd);
          else{$('place').textContent='';focus('ready');announce(s.receipt);if(!quiet)start('dawn',.29,{},draw)}
        })
      }
    }
  }
  return {paint,buttons,press,gemHeart,heart}
})();
