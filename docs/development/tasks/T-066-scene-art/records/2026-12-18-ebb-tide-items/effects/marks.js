// Two passes around the meshes. Gold edges and red countdowns still belong to
// gauges(). Status marks live on the rim of a cell, never across its reservoir.
function sourceCut(c,b){
  const {a,e,scale}=c;
  if(a>.84)return;
  const s=liveSides[e.side];
  for(const [index,[uid,k]] of e.proof.parts.entries()){
    if(!k)continue;
    const u=a-(calm?0:Math.min(.11,index*.022));
    const fade=windowAt(u,0,calm?.016:.08,.34,calm?.52:.76);
    if(!fade)continue;
    const p=s.byId[uid].parts.find(p=>p.uid===uid),{x,y,w,h}=placeOf(p,b);
    const strong=BL.cards[p.n].pool==='D';
    const r=((strong?.8:.69)+.12*(w+h-2))*Math.min(b.a,b.b);
    const P=colour(k,e);
    seal(k,x,y,r,P,u,fade*scale,bump(u,.17,.16));
    if(!calm)at(x,y,1,1,()=>{
      pulse(P,u-.09,r*1.32);
      if(strong)for(const d of [-1,1])faded(fade*scale*.89,()=>{
        const angle=d*1.727+u*3;
        ellipseArc(0,0,r+1.72,angle-.7,angle+.77,.81,P)
      })
    })
  }
  for(const id of e.proof.lit){
    const r=s.byId[id],k=getKey(r.p);
    seal(k,...gridLens(r.p,b),18,colour(k,e),a,scale*windowAt(a,0,.045,.3,.74),1)
  }
}
function blossom(x,y,k,t,open){
  const P=k===111?rust:k===113?gold:salt,n=k===113?5:7;
  const size=open?1:.63;
  at(x,y,size,size,()=>{
    for(let i=0;i<n;i++){
      const a=i*tau/n+.22*t;
      const r=8+(open?sin(i*2+t*3):0);
      stampAt(...waveAt(a,r),a,1,1,()=>{
        if(k===113&&open)cutLine(P[3],.87,'M-1 -1L2 -2 4 -4V4L2 2 -1 1Z');
        else chipped(P,-1,0,open?6:4,open?2.04:1,0)
      })
    }
  })
}
function relicLight(s,r,b){
  const k=getKey(r.p),[x,y]=gridLens(r.p,b);
  const t=calm?.3:now;
  if(r.brine)blossom(x,y,k,t,r.active);
  if(!r.active){
    if(r.brine){
      for(const d of [-1,1])stampAt(x+d*8,y-7,d*.17,1,1,()=>chipped(salt,0,4,6,2,-1.57))
    }
    return
  }
  const P=colour(k);
  glow(x,y,17,17,P[2],.36+.1*sin(t*4));
  faded(.85,()=>mirror(d=>{
    const a=d*(.69+.08*sin(t*3));
    ring(P[3],.7,x,y,10.2,10.2,a-.19+(d<0?3.14:0),a+.46+(d<0?3.14:0));
    flare(x+d*9,y+d*5,1.44+sin(5*t+d)*.6,P)
  }))
}
function centre(o,b){
  return [b.X((o.left+o.right)/2),b.Y((o.top+o.bottom+1)/2)]
}
function condition(s,b,o){
  const ready=BL.full(o),inflow=s.flow.incoming[o.id],t=calm?.4:now;
  const wet=o.sub||o.drawn;
  const a=o.left,z=o.right,v=b.Y(o.top)-b.b*.5;
  if(wet){
    for(const d of [-1,1]){
      const x=b.X(d<0?a:z)+d*(b.a*.5-3.25),y=v+3.4;
      cutLine(salt[3],1.15,'M'+x+' '+(y+5)+'v-5h'+(-d*5));
      for(let i=0;i<2;i++){
        const q=(t*(ready?.68:1.14)+.4*i+d*.16+2)%1;
        const yy=y+15-17*q,xx=x-d*(1.2+1.35*sin(q*6.28)),r=i===1?1.23:.9;
        faded(.94*Math.sin(3.14*q),()=>{
          oval(salt[0],xx,yy,r+.5,r+.5);ring(salt[3],.69,xx,yy,r,r);
          rect(salt[4],xx-.6,yy-r,1,.8)
        })
      }
    }
  }else if(!inflow&&ready&&(o.many[16]||o.many[20])){
    for(const d of [-1,1])stampAt(b.X(d<0?a:z)+d*(b.a*.5-2.1),v+3.18,0,d,1,()=>{
      face(rust[2],[-5,-1,1,-1,0,8,-2.7,2],dark,.56);
      streak(pale,.76,-4,-.38,.32,0,0,5)
    })
  }else if(inflow&&!ready&&o.v>0&&!calm){
    // A pair of short recording ticks rides the outside of a filling piece.
    const q=(t*1.6)%1;
    faded(.81*sin(q*3.14),()=>mirror(d=>{
      const x=b.X(d<0?a:z)+d*(b.a*.5-2.37),y=v+12-6*q;
      streak(dark,2,x-2*d,y+1,x,y,x,y+3);
      streak(rust[3],.92,x-2*d,y+1,x,y,x,y+3)
    }))
  }
  if(ready&&!s.side){
    if([53,54,55,47,49,46,48].some(k=>o.many[k])){
      const mode=BL.effects(s,o,liveSides[1-s.side]);
      if(mode.last)mirror(d=>{
        const x=b.X(d<0?a:z)+d*(b.a*.5-3.6);
        stampAt(x,v+3.8,0,d*.82,.82,()=>{
          face(gold[2],[-8,1,-10,-6,-6,-3,-5,-9,-2,-3,1,-5,1,1],coal,.66);
          streak(bone,.95,-9,-4,-6,-1,-5,-8,-2,-1,0,-4);
          flare(-5,-7,1.9+.56*sin(7*t),salt)
        })
      });
      else if(mode.shell)mirror(d=>{
        const x=b.X(d<0?a:z)+d*(b.a*.5-1.29);
        stampAt(x,v+b.b*.52,0,d*.73,.73,()=>{
          face(pearl[3],[1,-10,5,-5,4,1,6,4,2,9,1,3,-1,1,2,-1],dark,.74);
          streak(rust[1],1.1,1,-5,3,-1,1,2,4,4)
        })
      })
    }
    // The same warning window that upgrades the lungs from 1 to 4.
    // Use two little brass ribs at the edge, away from the fluid and digits.
    const foe=liveSides[1-s.side];
    if(o.many[27]&&foe.groups.some(g=>g.at>foe.t)){
      mirror(d=>{
        const x=b.X(d<0?a:z)+d*(b.a*.5-2.72);
        stampAt(x,v+b.b*.49,0,d,1,()=>{
          glow(0,0,7,11,gold[2],.56);
          for(let i=0;i<3;i++){
            const y=i*4.5-5.5;
            cutLine(i===1?gold[4]:gold[2],1.27,'M-4 '+y+'q4 -3 5.2 2l-2.2 1');
          }
          flare(1,-.4,2.3+.5*sin(t*9),gold)
        })
      })
    }
    const q=(t*.9+o.id*.35)%1;
    flare(b.X(z)+b.a*.5-3.5,v+1.35,1.7+1.58*bump(q,.34,.29),wet?salt:gold);
    if(o.beak){
      const d=o.beak,x=b.X(d<0?a:z)+d*(b.a*.5-1.5);
      stampAt(x,v+10+.96*sin(t*9),0,d,1,()=>{
        face(gold[2],[-6,-3,2,0,-6,3,-4,0],dark,.66);
        streak(pale,.75,-5,-2.27,2,0,-3.8,.15)
      })
    }
    for(const lamp of o.lamps){
      if(wet)continue;
      const {x,y,h}=placeOf(lamp.p,b),py=y-b.b*h*.5+6;
      const spare=s.relics.some(r=>r.active&&getKey(r.p)===104&&r.targets.has(o));
      const count=(spare?2:1)-lamp.used.size;
      if(count>0){
        glow(x,py,9,8,gold[2],.76);
        flame(x,py,.53,t,rust);
        if(count===2)flame(x+4.2,py,.37,t+.43,gold)
      }else{
        streak(black[1],1.57,x-1,py-3,x+2,py+1);
        rect(ash[2],x-2,py-3,2,1.2)
      }
    }
  }
}
// Fire follows the granting lamp (and the actual mirror, if any). One dry
// spark jumps from vertex to vertex, leaving no connecting line on the glass.
function carry(A,B,t,P,second){
  if(!A||!B||t<=0||t>=1)return;
  const x=ler(A[0],B[0],t),y=ler(A[1],B[1],t)-8*sin(t*3.14);
  glow(x,y,8,8,P[2],.76);
  flame(x,y,.68,t,P);
  if(second)flare(x+4,y-2,2.6,gold)
}
function hookHead(x,y,d,t){
  stampAt(x,y,.28*(1-easeOut(t*4)),d*.85,.85,()=>{
    cutLine(gold[3],1.42,'M-7 -4L-2 -8L6 0 1 5Q-4 9 -7 4L-8 0');
    stud(-4,-6,1.37);
    face(bone,[-9,-4,-4,.7,-9,2],dark,.7)
  })
}
function sourceMarks(c,s,b){
  const {a,e,origin:[x,y],scale}=c,t=calm?.21:a;
  const active=windowAt(a,.0,.04,.32,calm?.5:.73);
  if(!active)return;
  faded(active*scale,()=>{
    if(!calm)burst(x,y,t-.04,colour(c.k,e),6,.62,-1.52,3.7,e.uid);
    for(const link of e.proof.borrow){
      const A=where(e.side,link.id),B=link.mirror?where(e.side,link.mirror):null;
      const P=link.second?gold:rust;
      flare(A[0],A[1]-8,4.5,P);
      if(calm){flame(x-6,y-5,.59,t,P);continue}
      if(B){
        carry(A,B,t/.17,P,link.second);
        carry(B,[x,y],(t-.17)/.22,P,link.second);
        flare(B[0],B[1],bump(t,.17,.15)*7,salt)
      }else carry(A,[x,y],t/.34,P,link.second)
    }
    for(const id of e.proof.lit){
      const r=s.byId[id],k=getKey(r.p),[u,v]=gridLens(r.p,b),P=colour(k,e);
      at(u,v-8,.78,.78,()=>cutLine(P[4],1.37,cuts[k],P[0]));
      if(k===104)cutWick(u,v-4,t);
      if(e.flowers.includes(id)){
        blossom(u,v,k,t,true);
        if(!calm)burst(u,v,t-.09,P,12,.72,-1.59,5.74,k)
      }
    }
    if(e.shell){
      const A=c.from(first([...c.parts],[47,49,46,48]));
      for(const d of [-1,1]){
        const q=soft(t,0,.4);
        stampAt(A[0]+d*(9+8*q),A[1]+8*q,d*q,d*.75,.75,()=>{
          face(pearl[3],[-1,-9,4,-6,6,-2,6,4,0,9,3,2,-1,0,2,-4],dark,.57);
          streak(pearl[1],.85,1,-6,4,-2,3,0,5,3)
        })
      }
    }
    if(e.lights.length||contains(c,18))flame(x+8,y-6,.84,t,rust);
    if(e.last)for(const d of [-1,1])chipped(gold,x+d*6,y-12,8,1.84,-1.57+d*.67);
    if(e.board)hookHead(x+7,y-6,1,t);
    if(e.proof.drawn)mirror(d=>flare(x+d*9,y+8,2.6,salt));
    if(e.tooth)at(x-9,y-9,.95,.95,()=>cutLine(salt[4],1.69,cuts[114]))
  })
}

// Signal flashes are driven by the observed transition, including breaks of
// a warning. They do not predict the next tick or invent a target on a miss.
function signalUnder({e,a},s,b){
  const o=s.byId[e.uid];
  if(!o||a>.54)return;
  const t=calm?.13:a;
  if(o.p){
    const k=getKey(o.p);
    if(!k||e.type!=='relic'||e.t===0)return;
    const [x,y]=gridLens(o.p,b);
    if(e.on&&!calm)at(x,y,1,1,()=>pulse(colour(k),t,18));
    return
  }
  const [x,y]=centre(o,b);
  if(e.type==='ready'&&Object.keys(o.many).length&&!calm){
    at(x,y,1,1,()=>pulse(e.sub?salt:gold,t,19,.89))
  }
  if(e.type==='wick')seal(116,x,y,22,gold,t,1-soft(a,.26,.52),1);
  if(e.type==='sub'&&e.on&&!calm)at(x,y,1,1,()=>pulse(salt,t,22,.58))
}
function signalOver({e,a},s,b){
  if(a>.7)return;
  const t=calm?.19:a;
  const active=windowAt(a,0,.042,.29,calm?.48:.67);
  if(!active)return;
  if(e.type==='intercept'){
    if(!e.litres)return;
    const d=s.side?-1:1;
    if(s.side===e.side){
      const x=b.x+d*(b.w*.46),y=surface(s,b)-4;
      faded(active,()=>{
        hookHead(x,y,d,t);
        if(!calm)burst(x,y,t-.1,salt,9,.58)
      })
    }else{
      const o=s.byId[e.uid];if(!o)return;
      const [x,y]=centre(o,b);
      faded(active,()=>hookHead(x+d*9,y+4,d,t))
    }
    return
  }
  if(e.side!==s.side)return;
  const o=s.byId[e.uid];if(!o||o.p)return;
  const [x,y]=centre(o,b);
  faded(active,()=>{
    if(e.type==='wick'){
      for(const r of s.relics)if(e.proof?.lit?.includes(r.p.uid)){
        const A=gridLens(r.p,b),q=soft(t,.02,.38);
        const dx=ler(A[0],x,q),dy=ler(A[1],y,q)-12*sin(q*3.14);
        mirror(d=>stampAt(dx,dy,0,d*(.74+.22*cos(t*37)),.79,()=>{
          face(gold[3],[0,1,3,-5,10,-7,8,-1,4,1,6,5,2,4],coal,.62);
          streak(rust[1],1,2,-1,6,-4,8,-4)
        }))
      }
      for(const L of o.lamps){
        const [px,py]=gridLens(L.p,b);
        flame(px,py-5,soft(t,.02,.35),t,rust);
        if(!calm)burst(px,py-6,t-.29,gold,5,.56)
      }
    }
    if(e.type==='ready'&&Object.keys(o.many).length){
      const p=b.X(o.right)+b.a*.5-2;
      flare(p,b.Y(o.top)-b.b*.5+3,4.5,e.sub?salt:gold)
    }
    if(e.type==='sub'&&e.on&&!calm){
      for(let j=0;j<6;j++){
        const dx=(j%2?1:-1)*(7+j)+cos(t*12+j)*2,dy=6+2*j-36*t;
        ring(salt[3],.67,x+dx,y+dy,1.3,1.35)
      }
    }
    if(e.type==='quake'&&e.lost){
      mirror(d=>stampAt(x,y,0,d,1,()=>{
        chipped(rust,9,0,10,2,-.41);
        if(!calm)burst(9,0,t-.05,ash,5,.54,0,2.4)
      }));
      if(e.cancel)cutLine(rust[3],1.54,'M'+(x-10)+' '+(y+6)+'l20 -12')
    }
    if(e.type==='resist')mirror(d=>stampAt(x,y,0,d,1,()=>{
      cutLine(salt[3],1.32,'M8 -11L13 -5V5L8 11')
    }))
  })
}
