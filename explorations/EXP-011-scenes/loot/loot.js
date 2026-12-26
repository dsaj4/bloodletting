/* Victory is settled already. Only pulling one object out, or taking the
   clot, changes the award. No encounter or battle is run by this screen. */
const Loot=(()=>{
  const active=s=>s.screen==='loot'||s.screen==='bonus';
  const elite=s=>s.victory.elite;
  const {gradient,twins}=Spill;
  const seal=[800,812],coins=[1378,743],socket=[800,752];
  const inside=(x,y)=>abs(x-socket[0])<172&&y>673&&y<886;
  const spots=[[414,546],[801,421],[1154,550]];
  // Lowest point relative to local mesh span at 0.31 pitch.
  const foot={1:.351,2:.368,3:.304,4:.453,5:.225,6:.343,7:.334,8:.427,9:.361,10:.427,
    11:.412,12:.427,13:.368,14:.295,15:.402,16:.419,17:.436};
  const gifts=s=>s.victory.gifts.map(id=>packSample[id]);
  const holding=s=>Number.isInteger(s.picked);
  // Pick up the displayed projection, including an interrupted lift. Only
  // its centre moves from here on. The front plank hides it at full size.
  let poses=[];
  function grip(i){
    const m=poses[i];
    return m&&{x:m.px,y:m.y,w:m.w,turn:m.turn,pitch:m.pitch}
  }
  function carried(d,x=d.x,y=d.y){
    const pick=d.grip,dist=Math.hypot(x-d.start.x,y-d.start.y);
    // Guide a drop at either corner over the opening before the lip can
    // obscure it. Use this same position on the first released frame.
    const hold=1-ease(dist/155),near=ease((y-525)/145)*ease((322-abs(x-socket[0]))/150);
    const u=x+(pick.x-d.start.x)*hold,v=y+(pick.y-d.start.y)*hold;
    return {...pick,dragged:true,x:mix(u,socket[0],near*.9),
      y:mix(v,Math.min(v,790-pick.w*.35),near)}
  }
  const amount=v=>v.flood?['wave',v.flood]:v.pump?['heal','2']:v.shield?['ward',v.shield]:['hit',v.hit];
  let entry=0;
  const arrive=t=>{entry=t};
  const clock=t=>quiet?4:Math.max(0,t-entry);
  function income(s,t){
    const u=clock(t);
    if(quiet||s.picked!==null||u>2.3||u<.14)return;
    fade(ease((u-.14)*2.7)*(1-ease((u-1.62)*1.53)),()=>{
      c.font='bold 25px Georgia';c.textAlign='left';c.fillStyle=straw;
      c.fillText('+'+s.victory.cash,238,107-12*ease(u*.63))
    })
  }
  function specs(v){
    if(v.relic)return v.n===15?[['ward','+2'],['heal','+2']]:[['hit',v.n===16?'+2':'+3']];
    const stats=[['capacity',v.cap],amount(v)];
    if(v.quake)stats.push(['wave',v.quake]);
    if(v.vamp)stats.push(['blood','½']);
    if(v.spill)stats.push(['wave','60%']);
    if(v.flow)stats.push(['wave',v.flow>0?'+0.8':'−0.4']);
    if(v.pierce)stats.push(['pierce','']);
    if(v.surge)stats.push(['wave','+40%']);
    if(v.ward)stats.push(['ward','+4']);
    if(v.drain||v.pump)stats.push(['wave','−'+(v.drain||8)]);
    return stats
  }
  const mark=(x,y,w,v,cl='gold')=>note(x,y,w,v,'prize '+cl);
  function buttons(s){
    const bonus=s.screen==='bonus',p=bonus?Journey.blessing(s):Journey.prize(s);
    let html='';
    if(bonus){
      for(const i of [0,1]){
        const x=i?1069:532,k=i?'bottle':'heart',b=Journey.blessing({...s,picked:k});
        html+=button(k,x,403,393,436,'',b.name+' '+b.from+' → '+b.to+' L'+(i?'':'，当前心血不变'));
        html+=mark(x+16,615,68,i?'+1':'+6')
      }
      html+=button('leave',1472,802,133,130,'','放弃本次额外强化，保留已领战利品');
      if(p)html+=mark(735,677,120,p.from)+mark(879,677,120,p.to);
    }else{
      gifts(s).forEach((m,i)=>{
        const [x,line]=spots[i],y=line-103;
        html+=button('pick'+i,x,y-10,328,307,'',m.name+'，占 '+(m.wide?2:1)+' 格，容量 '+m.cap+'。'+m.desc+' 点选或拖进下方箱子','pick')
      });
      html+=button('coins',coins[0],coins[1]+15,225,195,'','放弃三件器物，改取 '+s.victory.pass+' 凝血，需确认')+
        mark(coins[0]+16,coins[1]+77,96,'+'+s.victory.pass);
      if(p?.id){
        html+=button('lens',p.tide?1008:1046,p.tide?598:546,92,94,'',s.lens?'还原铭牌':'放大铭牌，I');
        if(p.tide){
          if(s.lens)html+=note(758,578,373,'<b>'+p.name+'</b>'+p.desc,'prize reading',141);
          else specs(p).forEach(([,v],i)=>{html+=mark(670+i*118,597,84,v)})
        }else{
          const list=specs(p),start=844-(list.length-1)*59;
          list.forEach(([,v],i)=>{html+=mark(start+i*118,547,84,v)})
        }
      }else if(p)html+=mark(744,598,94,s.gold)+mark(882,598,94,s.gold+p.cash)
    }
    if(p)html+=button('claim',800,792,325,182,'',bonus?'确认强化'+p.name:p.id?'收下'+p.name+'，其余沉没':'确认放弃器物，获得 '+p.cash+' 凝血');
    return html
  }
  function press(s,key,kbd,origin){
    const bonus=s.screen==='bonus';
    if(key==='leave'&&bonus){
      start('leave',.42,{},()=>{if(Journey.bestow(s,true))cross(kbd,s.victory)});return
    }
    if(key==='lens'&&!bonus&&holding(s)){
      s.lens=!s.lens;hover='';update(kbd?'lens':'');
      const v=Journey.prize(s);announce(s.lens?v.name+'，'+v.desc:'收起铭牌');return
    }
    const picking=/^pick[012]$/.test(key);
    if(key==='cancel'||(bonus?['heart','bottle'].includes(key):key==='coins'||picking)){
      const was=s.picked,choice=picking?Number(key[4]):key;
      s.picked=key==='cancel'||was===choice&&!origin?null:choice;
      s.lens=false;hover='';
      if(!origin){
        const p=bonus?Journey.blessing(s):Journey.prize(s);
        if(p)start('lift',.39,{was},draw);
        update(kbd?(p?'claim':key==='cancel'?bonus?'heart':'pick0':key):'');
        announce(!p?'已放回':bonus?p.name+' '+p.from+' → '+p.to+'，点勾印确认':
          p.id?p.name+'，'+p.desc+' 点勾印收下':'+ '+p.cash+' 凝血，放弃三件器物，点勾印确认');
        return
      }
    }
    if(key!=='claim'&&!origin)return;
    const picked=bonus?Journey.blessing(s):Journey.prize(s);
    if(!picked)return;
    s.lens=false;
    if(origin?.dragged)update();
    start(bonus?'bless':'claim',bonus?2.12:2.32,{origin},()=>{
      if(bonus?Journey.bestow(s):Journey.take(s))cross(kbd,s.victory)
    })
  }
  function keydown(s,k){
    const bonus=s.screen==='bonus';
    const quick=bonus?['heart','bottle']:['pick0','pick1','pick2','coins'];
    const key=k==='escape'?s.lens?'lens':'cancel':k==='i'?'lens':quick[Number(k)-1];
    if(!key)return false;
    choose(key,true);return true
  }
  function ripple(x,y,w,d,k,col){
    if(k<=0||k>=1)return;
    const u=1-(1-k)**2,r=w*(.27+.84*u);
    fade(sin(PI*sqrt(k))*.76,()=>{
      oval(x,y,r,d*u,null,'#250716',5);
      oval(x,y-1,r,d*u,null,col,2.1);
      for(let j=0;j<5;j++){
        const a=j*1.93+.34;
        stroke([x+r*cos(a),y+d*u*sin(a),x+r*cos(a+.36),y+d*u*sin(a+.36)],j%2?'#e66245':'#651025',1.85)
      }
    })
  }
  function crest(x,y,r,k,color){
    const a=ease(k*3)*ease((1-k)*1.27);
    if(a<=.001)return;
    fade(Math.min(1,a*2.1),()=>{
      for(let i=0;i<25;i++){
        const u=noise(i+12)*2*PI,h=(.63+.46*noise(i+9))*r;
        const a0=x+h*cos(u)*(.38+k),b0=y+h*sin(u)*.21-4*k*(1-k)*(62+89*noise(i+135));
        const q=1.6+5*noise(7+i)*a;
        oval(a0,b0,q*.67,q*1.39,'#a9192a','#540d21',1.8);
        oval(a0-q*.24,b0-q*.45,q*.27,q*.48,color)
      }
    })
  }
  // Reflection uses the same projected pose as the prize. Displace each
  // horizontal strip independently, so the image breaks up as it sinks.
  function mirror(image,x,y,w,line,t,alpha){
    if(alpha<.01)return;
    fade(alpha,()=>{
      const a=image.width/w;
      for(let i=0;i<28;i++){
        const sy=floor((line-y+w/2-i*6.1)*a);
        if(sy<0||sy>=image.height)continue;
        c.globalAlpha=alpha*(1-i/28)*(.59+.41*sin(i*5.8+t*1.22)**2);
        const dx=sin(i*2.6+t*3)*i*.82+3*sin(i+t*1.71);
        c.drawImage(image,0,sy,image.width,2,x+dx-w/2,line+i*3,w,3)
      }
    })
  }
  function drawAbove(id,x,y,w,yaw,pitch,line,t,wet){
    const icon=Cabinet.get(id,yaw,pitch);
    const r=w*(id==='VSL-0011'?.255:.29);
    mirror(icon,x,y,w,line,t,.57*wet);
    c.save();c.beginPath();c.rect(x-w/2-2,y-w/2-2,w+4,Math.max(0,line-y+w/2+3));c.clip();
    c.drawImage(icon,round(x-w/2),round(y-w/2),w,w);
    c.restore();
    if(wet>.01){
      const q=clamp((line-y+w*.32)/(w*.29));
      // Three broken lines skim the front of the foot.
      fade(wet*q,()=>{
        const arc=(start,end,width,color,dy)=>{
          const linePts=[];
          for(let i=0;i<17;i++){
            const a=mix(start,end,i/16);
            linePts.push(x+r*cos(a),line+dy+8*sin(a)+1.3*sin(3*t+7*a))
          }
          stroke(linePts,color,width)
        };
        arc(.21,2.94,5,'#4a0616',-.7);
        arc(.21,1.41,2.2,'#da4e39',-2);
        arc(1.64,2.78,1.78,'#ad1e30',-2);
        arc(.76,1.35,1.55,'#f79764',.63)
      })
    }
  }
  // A small reliquary at the near edge. Back, catch and front are
  // separate layers. The incoming mesh is occluded by the front lip.
  function caseBack(lit,t){
    at(800,773,()=>{
      blot(0,54,303,131,1);
      shape([-153,-13,-140,-75,-112,-101,-76,-104,69,-104,114,-100,141,-73,153,-13],gradient(0,-103,0,-35,'#643729','#251321','#0d0914'),ink,9);
      shape([-131,-13,-121,-69,-102,-86,102,-86,121,-69,131,-13],'#220d19','#784932',4);
      shape([-115,-19,-106,-60,-85,-78,85,-78,106,-60,115,-19],gradient(0,-71,0,-19,'#170813','#411023','#0d0710'),ink,4);
      stroke([-139,-68,-111,-96,106,-96,140,-68],lit?'#f5c680':'#8c5b40',3.4);
      twins(()=>{
        shape([98,-26,92,-90,103,-102,130,-79,140,-18],gradient(95,-48,140,-44,'#3e2524','#985637','#321e22'),shadow,4);
        stroke([109,-26,106,-90,126,-72,134,-23],gold,2);
        jewel(119,-67,5);
        for(let j=1;j<=4;j++)stroke([j*18,-28,j*19+5,-71],j%2?'#582432':'#32111d',2.2);
        shape([4,-68,48,-72,35,-61,20,-60,39,-52,21,-51,8,-58],lit?gold:'#65402b',ink,2)
      });
      jewel(0,-63,11,lit?straw:'#8a3929');
      shape([-137,-31,137,-31,166,22,-166,22],'#07040b',lit?gold:'#714229',6);
      shape([-126,-24,128,-24,149,23,-142,21],gradient(0,-22,0,25,'#08060e','#371422','#280a16'),null);
      if(lit){
        flash(0,-9,177,'#f29630',.46+.05*cos(3*t),.43);
        motes(t,0,0,174,93,19,'#ffc372',.17,1.15)
      }
    })
  }
  const shadow='#07050c',gold='#b07040';
  function caseFront(lit,hi,p,t){
    at(800,792,()=>{
      shape([-168,-2,168,-2,152,78,134,91,-134,91,-152,78],gradient(0,2,0,90,'#5b302a','#341b22','#150e16','#090611'),shadow,7);
      for(let j=0;j<75;j++){
        let x=noise(j)*275-145,y=noise(j+601)*63+10;
        stroke([x,y,x+noise(j+14)*28,y-1],j%3?'#1a0c14':'#532d27',1.3)
      }
      stroke([-158,4,156,4],lit?iv:gold,4);
      stroke([-150,14,150,14],ink,6);
      twins(()=>{
        shape([87,0,98,0,115,40,108,82,82,87,91,70,98,35],dark,shadow,3);
        shape([110,-4,143,-4,138,73,111,85,97,65,105,35],gradient(113,0,139,5,'#603425','#b4763e','#412322'),shadow,3);
        stroke([111,2,108,33,100,64,107,80],lit?straw:'#a2704a',3);
        for(let y of [6,29,58])jewel(123-y*.12,y,5);
        stroke([136,72,106,85,0,85],gold,4);
        shape([61,12,82,22,72,25,94,39,76,58,57,49,33,60,48,31],dark,'#78432b',2.3);
        jewel(72,39,5,lit?straw:gold)
      });
      if(p>0){
        flash(0,11,216,'#fcbc63',.87*sin(PI*p),.57);
        motes(t,0,20,228,193,36,straw,.41,1.16)
      }
      if(lit)Sign.press(0,23,true,hi);
      else{
        shape([-47,2,-33,-8,33,-8,47,2,38,37,0,67,-38,37],'#20131b',gold,3.2);
        Sign.draw('pack',0,27,1.22);
        if(p===0)stroke([-14,-49,0,-37,14,-49],straw,3)
      }
    })
  }
  // There are five actual clots in the broken stopper. They fly to the
  // purse only when the player exchanges all the vessels.
  function clots(s,t,h,p,rise){
    const [x,y]=coins,chosen=s.picked==='coins',hot=h==='coins'||chosen;
    const grooved=hot?straw:'#94643e';
    at(x,y,()=>{
      blot(-9,0,185,92,1);
      oval(0,20,102,36,'#23131c',shadow,6);
      for(let i=-5;i<=5;i++){
        const u=i*18,v=20+28*sqrt(1-u*u/10000);
        stroke([u,v-19,u*.97,v],ink,7);
        stroke([u,v-19,u*.97,v],grooved,2.8);
      }
      oval(0,-7,109,46,gradient(0,-43,0,29,'#473223','#100912','#22131f'),shadow,8);
      oval(0,-7,106,44,null,grooved,3.5);oval(0,-7,95,39,null,gold,2.4);
      light(-4,-26,124,'#ff922e',.27+(hot?.36:0));
    });
    const keys=[[-36,-12,.91,-.61],[25,-22,1.13,.34],[3,-30,1.49,.11],[46,4,.78,.26],[-19,7,.81,-.45]];
    keys.forEach(([dx,dy,r,a],j)=>{
      const q=chosen?ease((p-.09-j*.051)*2.24):0;
      const ax=mix(x+dx,215,q),ay=mix(y+dy-rise*31,52,q)-sin(PI*q)*156;
      const size=(1-q*.72)*r;
      if(q<1){
        Sign.draw('coin',ax,ay,size,straw,a+q*3.7);
        if(!p&&j===2)sparkle(ax-9,ay-13,9+4*sin(t*3),iv)
      }
      if(q>.93)flash(216,52,49,'#efad47',.22)
    });
    if(hot&&!p)silverLine(x,y+96,104);
    if(!p)Sign.draw('coin',x-36,y+78,.8)
  }
  function inspector(s,t,h){
    const p=Journey.prize(s);
    if(!p)return;
    if(!p.id){
      blot(795,595,253,67);
      Sign.draw('coin',680,599,1.18);arrow(810,598);
      return
    }
    if(!p.tide){
      blot(800,569,446,141,.92);
      const list=specs(p),start=844-(list.length-1)*59;
      list.forEach(([tag],i)=>Sign.draw(tag,start-46+118*i,548,.85,tag==='ward'?'#addcda':straw));
      const n=p.wide?2:1;
      for(let j=0;j<n;j++){
        const x=start-117-(n-1-j)*23;
        shape([x-9,539,x+9,539,x+9,557,x-9,557],ink,straw,2.3)
      }
      if(p.spout)stroke([start-102,548,start-82,548,start-89,541,start-82,548,start-89,555],straw,3.3)
    }else if(s.lens){
      blot(782,584,414,119,1);
      blot(771,592,358,134,1);
      silverLine(763,499,318);silverLine(766,657,329)
    }else{
      blot(804,589,310,93,.96);
      const stats=specs(p);
      stats.forEach(([tag],i)=>Sign.draw(tag,622+118*i,598,.85,tag==='ward'?'#addcda':straw));
      for(let j=0;j<(p.wide?2:1);j++){
        const x=772+23*j-(p.wide?11.5:0);
        shape([x-9,539,x+9,539,x+9,557,x-9,557],ink,straw,2.3)
      }
      if(p.spout)stroke([791,548,816,548,809,541,816,548,809,555],straw,3.3)
    }
    const hi=h==='lens'||s.lens;
    at(p.tide?1008:1046,p.tide?597:545,()=>{
      if(hi)flash(0,-1,57,'#f39435',.54);
      stroke([7,12,28,35],ink,13);stroke([7,12,28,35],gold,7);
      oval(-4,-5,21,21,'#17111b',hi?iv:straw,3.3);
      stroke([-16,-11,-10,-17,-3,-18],edge,2.1);
      stroke([-13,-3,5,-3],iv,3);
      if(!s.lens)stroke([-4,-12,-4,6],iv,3)
    },hi?1.12:1)
  }
  const edge='#ccc7b2';
  function arrow(x,y){
    stroke([x-13,y,x+10,y,x+3,y-7,x+10,y,x+3,y+7],straw,2.8)
  }
  function pull(s,t,h,a,d,elapsed){
    const opening=a?.kind==='pour',p=a?.kind==='claim'?a.p:0,done=a?.kind==='claim';
    const moving=d?.loot&&d.moving,focus=moving?Number(d.key[4]):s.picked;
    const selected=focus!==null,over=moving&&inside(d.x,d.y);
    const lifted=a?.kind==='lift'?ease(a.p):1;
    const lit=selected&&(!moving||over)&&!done;
    const settled=!opening;
    const batch=gifts(s);
    const rows=spots.map(([x,line],i)=>{
      const flags=focus===i,hot=h==='pick'+i,swim=Upwell.phase(elapsed,i);
      const rise=settled?1:Upwell.rise(swim),sink=done&&!flags?ease((p-.04-.048*i)/.37):0;
      const lift=flags?lifted:a?.kind==='lift'&&i===a.was?1-lifted:0;
      const base=batch[i],w=(base.wide?308:i===0?290:237)*(1+.115*lift);
      let px=x+lift*(i===0?43:i===2?-44:0);
      const home=line-w*foot[base.n]+2+sin(t*1.64+i*2.3)*3-51*lift;
      const py=mix(line+w*.47,home,rise*(1-sink))-(opening?Upwell.current(swim,i):0);
      const turn=-.07+.18*sin(t*.94+1.87*i)+lift*.33*sin(1.74*t)+(1-rise)*(i===2?-.63:.51);
      const shown=rise>.02&&sink<.995;
      return {id:base.id,x,y:py,px,line,hot,flags,shown,rise,w,turn,pitch:.31+.048*cos(t+x),swim,lift,sink}
    });
    if(!done&&!moving)poses=rows;
    let carry=null;
    for(const [i,m] of rows.entries()){
      const {x,line,flags,rise,swim,sink,hot}=m;
      const z=hot||flags;
      if(opening&&swim<=0)continue;
      if(selected&&!flags)blot(x,m.y,224,151,.42);
      const alpha=done&&flags?1-ease(p*3):rise*(1-sink);
      blot(x,line,203,84,.76*alpha);
      fade(alpha,()=>{
        oval(x,line+1,110,22,'#210613ae');
        oval(x,line+1,122,23,null,'#9c2535',1.35);
        light(x,line,177,'#ff744a',.21,.2)
      });
      flash(x,line-21,211,'#f62819',(.14+.08*alpha)*(z?1.66:1),.45);
      ripple(x,line,135,27,(t*.43+.24*m.w/267+.3*x)%1,'#ad2933');
      if(z)ripple(x,line,169,37,(t*.6)%1,'#ffc87a');
      if(opening)Upwell.foam(m,i,t,swim,false);
      if(sink)ripple(x,line,183,42,sink*.96,'#e7462d');
      if(!selected&&!done){
        light(x,line-94,202,'#ec7540',.145*rise);
        fade(.54*rise,()=>motes(t,x,line+7,216,218,13,'#fb8550',.44,.72))
      }
      if(z&&!done){
        flash(m.px,m.y,210,'#ff9b46',.34,.95);
        motes(t,m.px,line+10,254,302,28,'#ffa96e',.5,.78)
      }
      if(m.shown){
        if(flags&&(done||moving))carry=m;
        else{
          fade((selected&&!flags?.57:1)*(1-sink*.72),()=>{
            drawAbove(m.id,m.px,m.y,m.w,m.turn,m.pitch,line,t,1-m.lift);
            if(hot&&!done)pointer(m.px,m.y,m.w*.88,197);
            if(z||(sin(t*1.9+x)>.72&&!selected))sparkle(m.px-41,m.y-54,4+sin(4*t+x)*3)
          })
        }
      }
      if(flags&&!done&&!moving&&m.lift>.16){
        for(let i=0;i<3;i++){
          const k=(t*.95+noise(i*3))%1;
          const x=m.px+38*sin(5*i+1);
          fade(.91*sin(PI*k),()=>drop(x,line-53*m.lift*(1-k*k),3+3*noise(i+11)));
          ripple(x,line+3,48,8,(k-.63)/.37,'#fda363')
        }
      }
      if(opening){
        crest(x,line,118,(swim-.45)/1.053,'#ffb765');
        Upwell.foam(m,i,t,swim,true)
      }else if(!selected&&!quiet)Upwell.slow(m,t,i);
      if(sink>0)crest(x,line,108,sink,'#ff785b')
    }
    if(opening){
      const box=ease((elapsed-5.606)/.786),dish=ease((elapsed-5.83)/.68);
      if(box>0)at(0,257*(1-box)-12*sin(box*PI),()=>{
        caseBack(false,t);caseFront(false,false,0,t)
      });
      if(dish>0)at(321*(1-dish),0,()=>clots(s,t,'',0,0));
      return
    }
    clots(s,t,h,p,focus==='coins'?lifted:0);
    if(!done&&!moving)inspector(s,t,h);
    caseBack(lit||done&&focus!=='coins',t);
    if(carry){
      const pose=moving?carried(d):a.origin;
      const {w,turn,pitch,dragged}=pose;
      const lip=790,u=clamp(p/(dragged?.376:.59));
      const x=mix(pose.x,socket[0],ease(u/.68));
      const y=mix(pose.y,lip+w/2+2,u*u)-(dragged?0:62*sin(PI*u));
      if(u<1){
        c.save();
        if(done){c.beginPath();c.rect(0,0,1600,lip);c.clip()}
        flash(x,y,157,'#ffb336',.34);
        vessel(carry.id,x,y,w,turn,pitch);
        c.restore()
      }
      if(!moving){
        const trail=ease((p-(dragged?.35:.55))*3.4);
        if(trail>0&&trail<1){
          const tx=mix(800,328,trail)-78*sin(PI*trail),ty=mix(745,52,trail);
          flash(tx,ty,91,'#ffad43',.68);sparkle(tx,ty,12,iv);
          stroke([tx+17,ty+31,tx+7,ty+18,tx,ty],straw,2)
        }
        flash(328,52,90,'#ff9847',ease((p-.76)*10)*.64)
      }
    }
    const contact=done&&focus!=='coins'?ease((p-(a.origin.dragged?.12:.44))/.29):0;
    caseFront(lit,h==='claim'||over,contact,t)
  }
  function hoop(x,y,w,t,front,progress){
    const face=front?1:-1;
    at(x,y,()=>{
      const outer=[],inner=[];
      for(let i=0;i<=30;i++){
        const a=i/30*PI,u=w*cos(a),v=face*sin(a)*w*.244;
        outer.push(u,v);inner.unshift(u,v+15)
      }
      shape([...outer,...inner],gradient(0,-17,0,36,'#15101a','#725c54','#e3c794','#624037','#281522'),shadow,5);
      stroke(outer,front?'#edc285':'#9b8075',3.5);
      for(let i=1;i<16;i++){
        const a=i/16*PI,u=w*cos(a),v=face*sin(a)*w*.244;
        stroke([u,v+2,u,v+15],ink,2.7);
        if(i%3===2)jewel(u,v+6,i===8?10:5,i===8?'#c5332b':'#ba8448')
      }
      if(front){
        const k=(t*.5)%1;
        sparkle(w*cos(k*PI),w*.244*sin(k*PI),4+7*progress,iv);
        fade(progress,()=>{stroke(outer,iv,4);stroke(inner,straw,2.6)})
      }
    })
  }
  function crown(s,t,h,a){
    const age=clock(t),p=a?.kind==='bless'?a.p:0;
    const plan=Journey.blessing(s);
    const q=plan?1:ease(age/1.22);
    blot(806,399,760,300,.49);
    for(const i of [0,1]){
      const x=i?1069:532,k=i?'bottle':'heart',hot=h===k;
      const lit=s.picked===k,go=lit?ease(p*2.24):0;
      const lift=lit?(a?.kind==='lift'?ease(a.p):1):0;
      const y=383+sin(t*1.3+i)*6-31*lift+112*(1-q),sz=(i?145:134)*(1+.085*lift);
      const r=sz*(1.16-.38*go),action=sin(PI*ease((p-.24)/.49));
      const y0=mix(y+123,y+9,go)+7*sin(t*1.91);
      blot(x,523,185,61,.84);
      ripple(x,531,195,41,(t*.51+i*.54)%1,lit?'#f4b859':'#c5362c');
      if(!plan)crest(x,516,165,q,'#e48252');
      flash(x,y,238,lit||hot?'#ffab43':i?'#9cb8d7':'#ec3121',lit||hot?.47:.24);
      fade(q*(plan&&!lit?.51:1),()=>{
        hoop(x,y0,r,t,false,go);
        if(i){
          Glass.draw(s.bottle,x,y,sz*.264,t);
          Glass.fill(s,x,y,sz*.264,t)
        }else{
          for(let f of [-1,1])chain(x+f*96,-12,x+f*55,y-93,16,'#7c583f');
          const pulse=.38+.31*cos(2*PI*t)+.24*cos(4*PI*t);
          flash(x,y,183,'#ec2030',pulse*.31);
          vessel(Temple.heart(s.heart),x,y,sz*2.18,.21*sin(t),.16,pulse*.083)
        }
        hoop(x,y0,r,t,true,go);
        if(lit){
          flash(x,y0,254,'#ffb449',action*.69,.51);
          motes(t,x,y0+45,258,283,43,'#ffb644',.56,1.44);
          if(action>.01)fade(action,()=>{
            for(let j=0;j<28;j++){
              const rad=(1+p*.68)*r,b=PI*j/14+t*.63;
              sparkle(x+cos(b)*rad,y0+sin(b)*rad*.53,5+noise(j)*6)
            }
          })
        }
        if(hot&&!p)pointer(x,y,299,301)
      });
      if(!p){
        blot(x,615,116,54,.86);
        Sign.draw(i?'capacity':'blood',x-36,615,.92);
        if(lit)silverLine(x,648,135)
      }
    }
    if(p)return;
    if(plan){
      blot(797,688,257,93);
      Sign.draw(s.picked==='heart'?'blood':'capacity',672,677,.87);
      arrow(805,677);Sign.press(800,786,true,h==='claim')
    }
    Sign.exit(h,t)
  }
  function paint(s,t,h,a,d){
    const elapsed=a?.kind==='pour'?a.p*Fall.ready:Fall.ready;
    Fall.paint(elapsed,elite(s),t);
    if(elapsed<3.52)return;
    if(s.screen==='bonus')crown(s,t,h,a);
    else pull(s,t,h,a,d,elapsed)
  }
  return {pad:n=>foot[n],active,arrive,income,press,grip,carried,inside,keydown,buttons,paint}
})();
