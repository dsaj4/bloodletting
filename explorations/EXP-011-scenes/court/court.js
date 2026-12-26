/* Three places in one garden. The foreground grindstone calls the
   actual equipped and loose vessels out of their reflections. */
const Court=(()=>{
  const wells={
    heal:{x:686,y:486,w:282,h:265,base:611,label:'回充心血，最多为上限的 40%'},
    grow:{x:1135,y:314,w:238,h:286,base:436,label:'提高心血上限 6 L，当前心血不变'},
    hone:{x:298,y:588,w:263,h:262,base:716,label:'免费淬炼一件器物'}
  };
  const seals=[837,798];
  function places(s){
    const items=Journey.items(s),n=items.length;
    return items.map((m,i)=>{
      if(n>5){
        const row=Math.floor(i/6),count=Math.min(6,n-row*6);
        return {...m,x:866+(i%6-(count-1)/2)*186,y:251+row*251,sign:m.key==='shield'?'ward':'hit'}
      }
      const dx=i-(n-1)/2;
      return {...m,x:837+dx*226,y:508-42*dx*dx+17*sin(3.8*i),sign:m.key==='shield'?'ward':'hit'}
    })
  }
  function buttons(s){
    const plan=Journey.treatment(s),forge=s.picked==='hone',full=s.heartL>=s.maxL;
    let html='';
    for(const [k,{x,y,w,h,base,label}] of Object.entries(wells)){
      if(forge&&k!=='hone')continue;
      const off=k==='heal'&&full||k==='hone'&&!Journey.items(s).length;
      html+=button(k,x,y+9,w,h,'',off?(k==='heal'?'心血已满':'没有可淬炼的器物'):s.picked===k?'取消'+label:label,'',off);
      const n=k==='grow'?'+6':k==='heal'?'40%':'+1';
      if(!off&&!forge)html+=note(x+18,base,88,n,'gold sprig')
    }
    if(forge){
      for(const m of places(s)){
        const stat=m.sign==='ward'?'护盾':'创击';
        html+=button(m.id,m.x,m.y,s.live?179:201,243,'',m.name+'，'+stat+' '+m.value+' 升至 '+(m.value+1));
        html+=note(m.x+16,m.y+98,62,m.value,'gold sprig')
      }
    }
    if(plan){
      html+=note(753,701,114,plan.from,'change')+note(914,701,108,plan.to,'gold change');
      html+=button('tend',...seals,153,111,'','确认'+plan.name+'，'+plan.from+' 变为 '+plan.to)
    }
    return html+button('leave',1472,802,128,122,'','直接离庭')
  }
  function select(s,k){
    if(Object.hasOwn(wells,k)){
      if(k==='hone'&&!Journey.items(s).length||k==='heal'&&s.heartL>=s.maxL)return false;
      s.picked=s.picked===k?null:k;s.target=null;return true
    }
    if(s.picked==='hone'&&Journey.items(s).some(m=>m.id===k)){
      s.target=s.target===k?null:k;return true
    }
    return false
  }
  function silkmoth(x,y,r,t){
    at(x,y,()=>{
      for(let f of [-1,1])at(0,0,()=>{
        shape([0,0,6,-11,24,-14,22,-7,13,0,16,6,9,14,12,19,4,13], '#b39171','#30212a',1.8);
        shape([0,0,6,-9,22,-14,12,-4,9,5],'#fce4ab',null);
        oval(14,-7,3,2,'#4b1821');oval(9,7,1.5,2,'#6e2535');
        stroke([0,0,1,-6,7,-12],'#ebba87',1.3)
      },f*(.12+.76*abs(sin(t*6))),1)
    },r,r,-.3+.55*sin(1.7*t))
  }
  // Petals split into two depths so the foot really sits inside the flower.
  function lily(x,y,r,front,bloom=0){
    at(x,y,()=>{
      if(!front){
        oval(0,2,118,18,'#130812ad');
        oval(0,1,121,18,null,'#9b4035',2)
      }
      for(let j=5;j>=0;j--)for(const f of [-1,1]){
        if(!j&&f<0)continue;
        const a=j*.285,k=1+bloom*.37;
        const X=sin(a)*(104+14*(j%2))*k;
        const Y=front?14-j*6-7*(j%2):-23-71*cos(a)-22*(j%2)+34*bloom;
        const hi=front?'#f7be83':'#bb7659',edge=front?'#ca6a50':'#743338';
        at(0,0,()=>{
          const u=.57*X+22,v=Y*.72;
          shape([1,-2,X*.49-19,v+15,X*.84,Y+5,X,Y-11,u,v+7,36,1,6,9],front?'#6b202e':'#481627','#220d18',2);
          shape([5,6,X*.61-5,v+13,X,Y-9,u-5,v+9,42,0],edge,null);
          shape([X*.74-4,v+4,X,Y-11,X*.85+11,Y+9,15,3],hi,null);
          stroke([6,5,X*.67,v+11,X,Y-9],'#782c2b',2)
        },f,1)
      }
    },r)
  }
  function wave(x,y,k,r,alpha=1){
    fade(sin(PI*k)*alpha,()=>{
      oval(x,y,7+k*r,2+k*r*.166,null,'#d55b43',2);
      oval(x,y,3+k*r*.88,1+k*r*.147,null,'#a43d3d',1.4);
      stroke([x-.31*k*r,y+k*r*.166,x+.17*k*r,y+k*r*.166],'#f69e63',2)
    })
  }
  function surface(t){
    for(let i=0;i<127;i++){
      const x=700+(noise(3*i)-.5)*994+sin(i+t*.84)*9,y=461+noise(7*i)*258;
      if(((x-724)/597)**2+((y-593)/173)**2>1)continue;
      const k=.5+.5*sin(t*(.72+noise(i))+i*8.16);
      fade(.15*k,()=>stroke([x,y,x+k*(26+noise(5*i)*47),y],i%2?'#f87e5a':'#f34d45',2))
    }
    for(let i=0;i<26;i++){
      const k=(t*.3+noise(i))%1;
      const x=674+(noise(9*i)-.49)*74+8*sin(3*t+i),y=547+116*k;
      fade((1-k)*.43,()=>stroke([x,y,x+8+noise(17*i)*28,y],'#e34836',3))
    }
    for(let [x,y,n] of [[467,536,.3],[953,591,.85],[851,486,.51],[568,693,0]])wave(x,y,(.25*t+n)%1,82,.47)
  }
  function fountain(t,hi,full,p){
    const k=(t*.49)%1,rise=ease(2.7*p),x=686,y=470+3*sin(t*2)-44*rise;
    wave(x,535,k,192,.68);
    wave(x,535,(k+.42)%1,151,.58);
    flash(x,513,205,'#d31a22',hi?.67:.41,.57);
    lily(x,538+2*sin(t*2),1.04,false,rise);
    if(!full&&k<.49&&!p){
      const a=k/.49;
      drop(x,325+67*a*a,3+a*3)
    }
    fade(full?.39:1,()=>{
      flash(x,y,101,'#fc6734',hi?.6:.21);
      vessel('spring',x,y,193+rise*20,.19*sin(.78*t),.15);
      if(!full)flash(x,y+19,58,'#fb1921',.41+.19*sin(t*3));
      sparkle(x-33,y-7,4+(hi?5:2)*sin(t*2.1)**4)
    });
    lily(x,536+2*sin(t*2),1.04,true,rise);
    if(hi&&!full)motes(t,x,y+60,169,182,19,'#ffda94',.41)
  }
  function fruit(t,hi,p){
    const k=t*.83%1,beat=exp(-((k-.22)**2)*480)+.44*exp(-((k-.43)**2)*386);
    const b=ease(p*2.3),a=3*sin(t*1.63);
    const x=1135,y=295+a-21*b;
    for(const f of [-1,1])at(x,y,()=>{
      stroke([9,22,45,38,69,21,83,-28,83,-47],'#410f20',6);
      stroke([10,20,44,36,68,19,82,-31,83,-47],'#a33931',2.1);
      shape([52,57,95,25,97,-10,85,7,73,31,49,32],'#321421','#905839',2.6);
      stroke([41,42,75,23,91,5],'#e0a366',2.2)
    },f,1);
    light(x,y,151,'#430918',.99);
    flash(x,y,139,'#ef2417',.26+.17*beat+(hi?.15:0)+b*.24);
    vessel('heart',x,y,152+b*37,-.09+.135*sin(.87*t),.18,.069*beat+b*.09);
    for(const f of [-1,1])at(x,y,()=>{
      shape([0,82,43,61,64,12,45,31,0,76],'#4a2023','#955134',2.8);
      stroke([0,76,42,44,63,15],'#efbb75',2.4)
    },f,1);
    jewel(x,y+76,7,'#d52324');
    if(hi)motes(t,x,y+50,219,189,18,'#ffa466')
  }
  function whetstone(t,hi,forge){
    at(298,595,()=>{
      light(0,52,194,'#150e17',.97);
      shape([-85,149,-59,73,-77,50,72,48,59,79,92,154,39,168,-57,166],'#18121a',ink,6);
      for(let f of [-1,1])at(0,0,()=>{
        shape([23,92,67,70,85,148,60,142,41,161],'#302329',null);
        stroke([62,84,61,124,83,152],'#6c5341',3);
        stroke([36,112,51,103,41,134],'#725547',2)
      },f,1);
      shape([-96,21,-116,47,-95,78,0,96,107,73,125,43,93,17],'#241d27','#070812',8);
      shape([-113,37,-65,12,75,12,121,34,69,53,-27,59,-98,50],'#50404a','#8e6552',3);
      stroke([-107,40,-26,58,67,52,115,36],'#dfad78',3);
      for(let i=0;i<268;i++){
        const x=noise(i)*191-94,b=26+noise(i*3)*49;
        stroke([x,b,x+2+noise(11*i)*9,b-1],i%3?'#0a071536':'#eb957426',1+noise(7*i)*3)
      }
      for(let f of [-1,1])at(0,0,()=>{
        stroke([97,42,74,38,55,45,69,47,50,63,40,78,45,86],ink,3);
        stroke([50,64,58,59,71,60],'#8c6753',1.8);
        stroke([108,53,113,66,97,73,85,79,79,96],'#18231f',5);
        shape([92,71,109,58,125,67,111,69,123,82,103,75,98,87],'#39352b','#1b191a');
        stroke([112,65,100,72,92,74],'#877551',2)
      },f,1);
      for(let i=-5;i<=5;i++){
        const x=i*18,y=73-abs(i)*2.1;
        stroke([x-4,y-5,x,y+6,x+3,y-1],'#aa6547',2)
      }
      oval(0,33,61,12,'#120913');
      flash(0,3,154,'#dc803c',hi?.62:.29);
      if(!forge){
        vessel('VSL-0003',0,-22-(hi?11:0),188,-.26+.12*sin(t),.31);
        flash(17,13,65,'#cc6329',.18);
        sparkle(53,-65-(hi?11:0),3+4*sin(t*2)**10)
      }else Sign.draw('up',0,-5,1.9);
      if(hi)motes(t,0,15,148,153,19,'#ebac5c')
    })
  }
  function grind(s,t,h,p,bud){
    fade(.63*bud,()=>{c.fillStyle='#070510';c.fillRect(0,0,1600,900)});
    whetstone(t,h==='hone',true);
    stroke([310,698,282,714,310,729],iv,4);
    for(const m of places(s)){
      const chosen=s.target===m.id,hot=h===m.id||chosen;
      const a=chosen?p:0,x=m.x,y=m.y+(1-bud)*101;
      const r=chosen?1.19:hot?1.04:.91;
      const v=y-22+(hot?-16:0)+sin(t*1.7+x)*3-ease(a*3)*44;
      fade(bud*(s.target&&!hot?.59:1),()=>{
        blot(x,y+96,117,63);
        wave(x,y+45,(t*.49+x)%1,125,.65);
        light(x,y,126,hot?'#ae4625':'#672336',hot?.9:.47);
        lily(x,y+44,.72,false);
        vessel(Bloodlines.model(m),x,v,169*r,-.1+.18*sin(t*.87+x)+ease(a*1.75)*2*PI,.31);
        lily(x,y+45,.72,true);
        if(hot)flash(x,v+16,117,'#ff9d3c',.21);
        if(!p){
          Sign.draw(m.sign,x-21,m.y+98,.75);
          if(s.stash.includes(m.id))Sign.draw('pack',x+56,m.y+96,.66);
          if(chosen)silverLine(x,m.y+121,114)
        }
        if(a){
          const q=ease((a-.21)*2.6);
          fade(sin(q*PI),()=>{
            const z=v-91+q*180;
            flash(x,z,121,'#ffaf4e',.92,.28);
            stroke([x-87,z+15,x+86,z-15],'#ffdc9a',3);
            sparkle(x+137*q-68,z,15,iv)
          });
          fade(ease((a-.36)*6),()=>motes(t*2,x,v+75,175,189,42,'#ffbf66'))
        }
      })
    }
  }
  function answer(key,p,t,target){
    const heal=key==='heal',grow=key==='grow';
    const r=heal?260:211;
    const x=heal?686:grow?1135:target.x,y=heal?433:grow?283:target.y-71;
    flash(x,y,r,grow?'#ff291f':'#f59e4e',sin(PI*p)**2*.45);
    if(grow){
      for(let i=0;i<3;i++){
        const k=ease((p-i*.098)*2.15);
        fade(sin(k*PI),()=>oval(x,y,52+116*k,67+114*k,null,'#ff9e54',3))
      }
      for(let i=0;i<16;i++){
        const a=i*PI/8,k=ease((p-.05*noise(i))*1.7);
        const u=x+cos(a)*167,v=y+sin(a)*145;
        fade(sin(k*PI),()=>{
          stroke([u,v,x+cos(a)*101,y+sin(a)*93,x+cos(a)*56,y+sin(a)*65],'#ec633b',1.7);
          sparkle(mix(u,x,k),mix(v,y,k),9)
        })
      }
    }
    if(heal||grow){
      for(let i=0;i<13;i++){
        const a=clamp((p-.09-i*.023)*2.33),q=ease(a);
        const u=mix(x,51,q)+sin(i*4)*94*sin(PI*a);
        const v=mix(y,52,q)-(grow?45+23*noise(i):95+38*noise(i))*sin(PI*a);
        fade(sin(a*PI)**.45,()=>{
          flash(u,v,44,'#ff452b',.56);
          if(heal)drop(u,v,5+5*noise(i));else sparkle(u,v,4+6*noise(i))
        })
      }
    }
  }
  function paint(s,t,h,anim){
    const tending=anim?.kind==='tend',p=tending?anim.p:0,key=s.picked;
    const plan=Journey.treatment(s),full=s.heartL>=s.maxL;
    Garden.paint();surface(t);
    const hot=k=>h===k||key===k;
    const bud=anim?.kind==='bloom'?ease(anim.p):1;
    const selected=key==='grow'||key==='heal';
    fade(key==='hone'?1-bud:selected&&key!=='heal'?.57:1,()=>fountain(t,hot('heal'),full,key==='heal'?p:0));
    fade(selected&&key!=='grow'?.6:1,()=>fruit(t,hot('grow'),key==='grow'?p:0));
    motes(t,695,683,1140,603,84,'#e5ae71',1.62,.35);
    silkmoth(493+82*sin(t*.57),348+37*cos(t*.85),.68,t);
    silkmoth(1008+70*sin(t*.71),516+20*cos(t*1.18),.54,t+.57);
    moth(322+77*sin(t*.37),265+31*sin(t*.8),.81,t);
    if(key==='hone'){
      grind(s,t,h,p,bud)
    }else{
      fade(selected?.61:1,()=>whetstone(t,hot('hone'),!Journey.smith(s)));
      if(!tending)for(const [k,{x,y,w,base}] of Object.entries(wells)){
        const lock=k==='heal'&&full;
        blot(x,base,106,51,.95);
        if(k==='grow')vessel('heart',x-26,base,52);
        else Sign.draw(lock?'lock':k==='heal'?'heal':'up',x-(lock?0:k==='heal'?34:26),base,.83,lock?'#aa7063':iv);
        if(!lock&&hot(k))silverLine(x,base+24,118);
        if(k===key)flash(x,base,101,'#d9924b',.25,.38)
      }
    }
    if(plan){
      if(tending)answer(key,p,t,key==='hone'?places(s).find(m=>m.id===s.target):null);
      blot(805,707,285,83,.93);
      if(plan.key==='heart')vessel('heart',662,699,53);
      else Sign.draw(plan.key,662,698,.91);
      stroke([820,701,854,701,845,692,854,701,845,710],straw,2.6);
      if(!tending)Sign.press(...seals,true,h==='tend');
      else flash(920,699,111,'#ffb746',ease((p-.37)*5)*.38,.45)
    }
    if(!tending)Sign.exit(h,t)
  }
  return {buttons,select,paint}
})();
