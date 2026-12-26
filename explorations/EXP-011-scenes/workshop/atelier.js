/* Inspect on the hanger. A successful payment starts a physical hand-off. */
const Atelier=(()=>{
  const {shop:{shelf},contents,upgrade}=specimen;
  const mounts=[[172,324,210],[390,416,171],[968,310,190],[1192,420,158],[1414,318,190]];
  const scaleX=797,scaleY=724;
  const desk=[231,666,162];
  const point=n=>n==='forge'?desk:mounts[n];
  const key=n=>n==='forge'?'forge':'pick'+n;
  const id=n=>n==='forge'?upgrade.id:shelf[n].id;
  const basePad=m=>window.Voyage?Loot.pad(contents[m].n):m==='VSL-0005'?.222:m==='VSL-0003'?.287:.378;
  function suspended(x,y,w,i,bare,highlight,t){
    const plate=y+w*basePad(id(i)),r=i===0?108:91;
    at(x,plate,()=>{
      light(0,-40,134,'#973a22',highlight?.45:.19);
      for(let f of [-1,1])at(0,0,()=>{
        const u=-plate*.48-76;
        chain(0,u,r-7,0,11,highlight?'#b37c54':'#6c493b');
        stroke([r-12,-7,r+6,-20,r+1,1,r-7,7],ink,8);
        stroke([r-12,-7,r+6,-20,r+1,1,r-7,7],copper,2.5);
        stroke([r-6,4,r-26,17,0,20],dark,6);
        stroke([r-6,3,r-26,15,0,20],'#996743',2)
      },f,1);
      chain(0,-plate-13,0,-plate*.48-76,14,'#8a5536');
      jewel(0,-plate*.48-76,6);
      oval(0,4,r,12,dark,ink,5);
      oval(0,1,r,11,'#1e1219',highlight?straw:'#a36940',2);
      oval(0,2,r-15,7,bare?'#100c12':ink,'#653d2b');
      if(bare)stroke([-23,4,0,-1,28,4],'#85502f',1.65);
      for(let f of [-1,1])at(0,0,()=>{
        stroke([r,1,r-22,11,12,12],copper,3);
        stroke([13,12,43,9],highlight?iv:straw,2)
      },f,1);
      jewel(0,13,4);
    })
  }
  function tag(x,y,blood,hi,t){
    at(x,y,()=>{
      shape([-64,-13,-51,-18,53,-18,64,-11,64,14,53,19,-53,19,-64,11],blood?'#45111b':'#241318',ink,5);
      stroke([-63,-10,-51,-17,52,-17,63,-10,63,10,53,17,-53,17,-63,10,-63,-10],hi?straw:blood?'#c13731':'#965736',2.35);
      for(let f of [-1,1]){jewel(f*55,0,2.8,blood?'#cb3b2f':straw)}
    })
  }
  function pan(x,y,w,hot,t){
    at(x,y,()=>{
      blot(0,18,159,34,1);
      oval(0,24,81,13,dark,ink,5);
      oval(1,20,84,13,'#744027','#d38e43',2.5);
      for(let i=0;i<13;i++){
        let u=(i-6)/7;
        stroke([u*80,24+8*cos(u*1.57),u*73,16],ink,3)
      }
      shape([-113,-1,-63,19,-29,20,0,25,33,20,63,19,113,-1],'#4a2720','#180c12',4);
      oval(0,0,114,19,'#32181d',ink,6);
      oval(0,-3,113,19,'#64332a',hot?iv:straw,3);
      oval(0,-2,98,14,'#190f14','#a26534',2.5);
      oval(0,0,78,9,'#2f1d1f','#794832',1.5);
      for(let j of [-1,1])at(0,0,()=>{
        stroke([8,17,70,13,102,6,119,-7,123,-22],ink,6);
        stroke([8,17,70,13,102,6,119,-7,123,-22],straw,2);
        stroke([58,11,84,6],iv,2);jewel(123,-20,4)
      },j,1);jewel(0,18,9,'#ab2525');
      if(hot)flash(0,-6,141,'#eb9931',.48,.3)
    },w)
  }
  // Inspection, hand-off and the object left on the counter all use the
  // same mount positions. A sale can remove exactly one hanger.
  function delivery(n){
    const w=n===0?281:247;
    return {x:scaleX,y:scaleY-w*basePad(id(n))-6,w,yaw:.25}
  }
  function ready(n,atPan=false){
    if(atPan)return delivery(n);
    const [x,y,w]=point(n);
    return {x,y:y-24,w:w*1.09,yaw:.27}
  }
  function examine(n,t,anim,r){
    const end=ready(n),lift=anim?.kind==='lift',start=lift&&anim.origin||point(n);
    const u=lift?ease(anim.p):1;
    const x=mix(start[0],end.x,u)+r,y=mix(start[1],end.y,u)-sin(u*PI)*(anim?.origin?88:12);
    const w=mix(start[2],end.w,u);
    light(x,y,151,'#e5772d',.32);
    vessel(id(n),x,y,w,mix(0,end.yaw,u)+.17*sin(t*1.7));
    if(!lift)pointer(x,y,w*.99,Math.min(160,w*.90))
  }
  // A dark glaze follows the alpha of the metal. Reducing the opacity of
  // the entire display would show the silhouette through solid vessels.
  const glazed=document.createElement('canvas');
  glazed.width=glazed.height=118;
  const glaze=glazed.getContext('2d');
  function stock(id,x,y,w,yaw,focus){
    if(!focus)return vessel(id,x,y,w,yaw);
    glaze.globalCompositeOperation='copy';
    glaze.drawImage(Cabinet.get(id,yaw,.25),0,0);
    glaze.globalCompositeOperation='source-atop';
    glaze.fillStyle='rgba(12,5,13,'+focus*.53+')';
    glaze.fillRect(0,0,118,118);
    c.drawImage(glazed,round(x-w/2),round(y-w/2),w,w)
  }
  function paint(s,t,h,anim,drag){
    const pick=s.picked,offer=Journey.offer(s),isForge=pick==='forge',fx=anim?.kind;
    const job=fx==='buy'||fx==='forge'?Keeper.motion(anim,delivery(anim.slot)):null;
    const ok=offer&&Journey.payment(s,offer.cost,offer.unit==='L');
    const r=fx==='deny'?sin(anim.p*PI*6)*6:0,focus=job?.focus||0;
    const inHand=drag?.moving;
    const atPan=s.counter==='forge'&&fx!=='forge';
    Night.draw('shop',t,job);
    motes(t,685,590,904,462,47,'#ef8249',.72,.49);
    if(job?.heat)flash(743,711,617,'#fc4923',job.heat*.28,.19);
    for(let i=0;i<mounts.length;i++){
      const [x,y,w]=mounts[i],hi=!job&&h===key(i),chosen=pick===i;
      const sold=s.sold.includes(i),leaving=fx==='buy'&&job.slot===i;
      if(sold&&(!leaving||job.rise>=1))continue;
      const dy=leaving?5*sin(PI*job.rise*2)-(y+135)*job.rise:0;
      at(0,dy,()=>{
        fade(1-(leaving?.15:.5)*focus,()=>suspended(x,y,w,i,sold||chosen,hi||chosen,t));
        if(sold)return;
        if(!chosen&&!(inHand&&drag.i===i)){
          const a=.14*sin(t*.84+i)+.06*(i-2);
          if(hi&&!inHand){light(x,y,115,'#feb036',.29);pointer(x,y,w*.97,147)}
          stock(id(i),x,y-(hi?9:0),w,hi?.46*sin(t*2):a,focus)
        }
        if(job)return;
        for(let side of [-1,1]){
          const ax=x+side*47;
          stroke([ax,y+w*basePad(id(i))+11,ax,y+115],'#713f2a',2.7)
        }
        tag(x,y+131,i===4,hi||chosen,t);
        Sign.draw(i===4?'blood':'coin',x-25,y+131,.69);
        if(chosen)flash(x,y+131,87,'#d48137',.22,.33)
      })
    }
    if(Journey.smith(s)){
      pan(231,722,.72,h==='forge'||isForge,t);
      light(231,805,62,'#c47726',h==='forge'?.46:.19);
      Sign.draw('up',197,809,1.24,h==='forge'?iv:straw);
      Sign.draw('coin',250,810,.67);
      if(!atPan&&!isForge&&fx!=='forge')vessel(upgrade.id,...desk,-.18+.16*sin(t));
      if(s.plus&&fx!=='forge'){jewel(209,730,4);if(s.plus>1)jewel(251,730,4)}
      if(h==='forge'&&!isForge&&!job)pointer(231,664,174,144);
    }
    const shown=s.counter!=null&&!job;
    const hot=Boolean(offer||inHand||shown||job);
    pan(scaleX,scaleY+(job?.contact||0)*6,1,hot,t);
    if(shown){
      const {x,y,w,yaw}=delivery(s.counter);
      light(x,y,172,'#d77826',.21);
      vessel(id(s.counter),x+(isForge?r:0),y,w,yaw+.14*sin(t*1.32));
      if(atPan&&(h==='again'||isForge))pointer(x,y,w*.97,159)
    }
    if(offer&&!(inHand&&drag.i===pick)&&!(isForge&&atPan))examine(pick,t,anim,r);
    if(inHand)vessel(id(drag.i),drag.x,drag.y,195,.45);
    if(job)Keeper.carry(job,t);
    Sign.exit(job?'':h,t);
    if(offer){
      const blood=offer.unit==='L';
      blot(486,703,136,68,.76);
      const effect=isForge?[[upgrade.sign||'hit',upgrade.hit+s.plus]]:stats(offer.id,s),n=effect.length;
      effect.forEach(([type],i)=>Sign.draw(type,482+(i-(n-1)/2)*99-15,706,.91,type==='ward'?'#ffe0a3':iv));
      Sign.draw(blood?'blood':'coin',blood?975:1001,702,.97);
      const priceX=blood?1098:1085;
      if(ok)stroke([priceX-9,702,priceX+9,702,priceX+2,695,priceX+9,702,priceX+2,709],straw,2.7);
      else stroke([priceX-4,714,priceX+4,690],'#dd6a60',2.5);
      if(isForge){
        stroke([523,704,545,704,539,698,545,704,539,710],straw,2.4)
      }
    }else if(shown){
      if(atPan)Sign.draw(upgrade.sign||'hit',792,808,.91,straw);
      Sign.draw('check',atPan?734:797,807,1.03,'#b4ca91')
    }
    if(inHand||(!offer&&!shown&&!job&&h.startsWith('pick'))){
      const k=sin(t*4)*5;
      for(let j of [-1,1])stroke([797+j*11,603+k,797,615+k,797,582+k],straw,2.7)
    }
    if(s.live)Market.paint(s,t,h)
  }
  function stats(id,s){
    const m=contents[id],a=[];
    if(m.cap)a.push(['capacity',m.cap]);
    if(m.hit)a.push(['hit',m.hit+(!s.live&&id===upgrade.id?s.plus:0)]);
    if(s.live){
      if(m.shield)a.push(['ward',m.ward?m.shield+'+':m.shield]);
      if(m.flood)a.push(['wave',m.flood]);
      if(m.pump)a.push(['heal',2]);
      if(m.drain)a.push(['wave','−'+m.drain]);
      if(m.quake)a.push(['wave',m.quake]);
      if(m.vamp)a.push(['blood','½']);
      if(m.pierce)a.push(['pierce','']);
      if(m.spill||m.surge)a.push(['wave',(m.spill||m.surge)*100+'%']);
      if(m.relic)a.push([m.n===15?'ward':'hit',m.n===17?'+3':'+2']);
      return a
    }
    switch(id){
      case 'VSL-0004':a.push(['wave',3]);break;
      case 'VSL-0008':a.push(['blood','½']);break;
      case 'VSL-0011':a.push(['ward','2+']);break;
      case 'VSL-0009':a.push(['pierce','']);break;
      case 'RLC-0003':a.push(['blood',''],['hit','+3']);break
    }
    return a
  }
  function buttons(s){
    const a=Journey.offer(s),forge=s.picked==='forge';
    let html=Journey.smith(s)?note(280,809,46,upgrade.cost,'gold'):'';
    function option(slot,x,y,w,h,name,cl){
      const chosen=slot==='again'||slot==='forge'?forge:key(s.picked)===slot;
      const description=name+(name.endsWith('。')?'':'。');
      let label=description+'单击选中，双击确认',blocked=false;
      if(chosen&&a){
        const {cost,unit}=a,blood=unit==='L';
        blocked=!Journey.payment(s,cost,blood);
        const balance=blood?(s.heartL-cost).toFixed(2):s.gold-cost;
        label=description+'已选中，'+(blocked?(blood?'心血不足，须保留至少 1 L':'还差 '+(cost-s.gold)+' 凝血'):
          '双击或按回车确认，支付 '+cost+' '+unit+'，余 '+balance)
      }
      return button(slot,x,y,w,h,'',label,cl,blocked)
    }
    mounts.forEach(([x,y],i)=>{
      if(s.sold.includes(i))return;
      const {id,name,cost,unit}=shelf[i];
      html+=option(key(i),x,y+29,211,273,name+' '+cost+' '+unit+'。'+contents[id].desc,'stock')+
        note(x+14,y+130,60,cost,i===4?'blood ticket':'gold ticket');
    });
    if(Journey.smith(s))html+=s.live?button('forge',231,731,198,232,'','挑选器物与精修方式','repair'):
      option('forge',231,731,198,232,'精修斜嘴导流皿','repair');
    html+=button('leave',1472,802,127,130,'','离开工坊','exit');
    if(s.counter==='forge'){
      html+=s.live?button('again',797,640,248,194,'','继续精修','repair'):
        option('again',797,640,248,194,'继续精修斜嘴导流皿','repair');
      if(!a)html+=note(831,807,54,upgrade.hit+s.plus,'gold ticket')
    }
    if(!a)return html;
    const {cost,unit}=a,blood=unit==='L',ok=Journey.payment(s,cost,blood);
    const before=blood?s.heartL:s.gold,after=ok?(blood?(s.heartL-cost).toFixed(2):s.gold-cost):cost;
    const stat=forge?[[upgrade.sign||'hit',upgrade.hit+s.plus]]:stats(a.id,s);
    stat.forEach(([,v],i)=>html+=note(482+(i-(stat.length-1)/2)*99+20,702,63,v,'tally'));
    if(forge)html+=note(563,702,41,upgrade.hit+s.plus+1,'gold');
    const mid=blood?1098:1085;
    html+=note(blood?1034:1042,702,90,before,blood?'blood':'gold')+
      note(mid+(blood?58:36),702,92,after,ok&&!blood?'gold':'blood');
    return html
  }
  return {buttons,paint,stats,ready}
})();
