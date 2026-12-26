// Enemy-heart plane. +x is beyond the heart and -x faces the attacker.
// The inlet at (0,23) remains free, even at the peak of the blow.
function starWheel(angle,r){
  stampAt(0,0,angle,r/13,r/13,()=>{
    ring(dark,3,0,0,7.4,7.4);
    ring(rust[3],1.25,0,0,7.8,7.8);
    for(let j=0;j<10;j++){
      const a=j*tau/10;
      stampAt(0,0,a,1,1,()=>{
        face(j%2?ash[2]:gold[2],[3,-1,7,-3,14,1,8,2,3,1],dark,.68);
        streak(pale,.77,5,-1,7,-2,14,1)
      })
    }
    stud(0,0,4.7,rust);flare(0,0,3.5)
  })
}
function crack(P,t,x=-15,y=5,reach=1){
  faded(windowAt(t,-.035,.032,.15,.46),()=>stampAt(x,y,-.15,reach,reach,()=>{
    halo(P,15,.64);
    face(P[1],[-9,4,-3,1,-7,-6,-2,-2,2,-9,2,-3,10,-5,4,0,7,6,1,2,-3,8,-3,3],coal,.4);
    flare(0,0,8-8*soft(t,.04,.35),P);
    streak(P[3],.8,-8,5,-3,1,0,2,4,-2,8,-2)
  }))
}
function serrated(t,e,front){
  const radius=e.cutOff?22:15;
  const pressure=soft(t,-.11,.012)*(1-soft(t,.11,.48));
  const spread=(1-pressure)*10;
  const P=e.lights.length?gold:e.cutOff?rust:ash;
  for(const sign of [-1,1]){
    if((sign>0)!==front)continue;
    const teeth=e.cutOff?7:3;
    stampAt(-1,-sign*spread,-.32,1,sign,()=>{
      // Two interlocking jaws close from behind and just across the near shoulder.
      ring(coal,3.7,0,0,radius,14,3.45,6.06);
      ring(P[2],2.3,0,0,radius,14,3.45,6.06);
      ring(bone,.78,0,0,radius,15.3,3.54,5.99);
      for(let i=0;i<teeth;i++){
        const z=(i/(teeth-1)-.5)*2,X=radius*z*.87,Y=-14*Math.sqrt(1-z*z*.84);
        const h=(i%2?4.5:9.2)*(e.cutOff?1.21:1);
        stampAt(X,Y,z*.7,1,1,()=>{
          face(P[2],[-2.77,-.72,2.23,-.6,-.48,h],coal,.64);
          face(bone,[-2.77,-.72,.33,.15,-.48,h],null)
        })
      }
    })
  }
}
function whaleFall(t,e,front){
  const P=e.last?salt:ash;
  const rise=soft(t,-.17,.07),fold=soft(t,.06,.46);
  if(!front){
    // Upper jaw sweeps *behind* the heart. Lower fragments turn up in front.
    stampAt(-3,-9+6*rise,-.24,1,.85,()=>{
      fill(P[1],'M-36 4Q-23 -24 12 -17L31 -8L39 3L28 -1Q-12 -17 -36 8Z');
      line(P[4],2.1,'M-36 4Q-21 -22 10 -16L26 -10L37 0');
      for(let i=0;i<11;i++)chipped(P,-24+i*5,-10+Math.abs(i-5)*1.2,7+2*(i%2),1.2,1.4)
    });
    return
  }
  const w=e.last?5:3;
  for(let j=w-1;j>=0;j--){
    const dx=14+3.6*j,dy=15.4-j*4.96+4*fold;
    for(const sign of [-1,1]){
      const dist=(1-rise)*9+fold*8;
      stampAt((dx+dist)*sign,dy,sign*(.09-.14*j),sign,1,()=>{
        const h=(j===0?13:10.6)-j*.81;
        const bend=h*(e.last?1.15:.81);
        face(P[2],[3,-6,4,0,2,3,-3,4.3,-bend,1.5,-4,.8,.2,-1.6,2,-5],coal,.74);
        streak(P[4],1,2,-5,1.5,-1,-3,1,-bend,1.5);
        streak(rim,.78,-bend,1.5,-2,3,1,2)
      })
    }
  }
  if(e.last)faded(1-soft(t,.24,.52),()=>{
    stampAt(-27,-2,-.24,.57,.57,()=>{
      halo(gold,21,.73);
      for(const d of [-1,1])stampAt(0,0,0,d,1,()=>{
        face(gold[2],[0,-1,13,-9,9,-2,1,3,2,10,-1,10],dark,.81);
        streak(pale,1.3,0,2,12,-8)
      })
    })
  })
}
function blow(k,e,t,front){
  const u=soft(t,-.12,.017),fall=soft(t,.16,.45);
  if(k===53)return whaleFall(t,e,front);
  if(k===16)return serrated(t,e,front);
  if([28,30,31,45,46,22,51,32,18,21,44,38].includes(k)&&t<-.041)return;
  if(k===28){
    if(!front){
      ellipseArc(-9,1,27.5,-2.79,-2.79+3.55*u,2.76,gold,.87);
      chipped(ash,-26,-19,59*u,4.2,.65)
    }else{
      stampAt(-31+16*u, -14+18*u,.54+u*.76+fall*.34,.96,.96,()=>axe(.23));
      streak(rust[0],2.7,-17,-10,-8,-1,-3,0,8,11);
      streak(rust[3],1,-17,-10,-8,-2,-3,0,8,11)
    }
    return
  }
  if(k===30||k===31||k===45||k===46||k===22){
    const press=k===30,shift=ler(-35,-3,u)-6*fall;
    if(k===45&&e.notes.includes('猎潜')&&!front){
      for(let j=0;j<3;j++)ellipseArc(-8,2,14+j*5+u*3,-2.9,2.8,1.09,salt,.71);
    }
    stampAt(shift,press?1:1.7,press?-.083:-.39,1,1,()=>{
      if(front){
        g.beginPath();g.rect(-50,-16,press?49:46,33);g.clip()
      }
      const w=press?1.34:1.65;
      at(0,0,w,w,()=>spike(k,e,t))
    });
    return
  }
  if(!front)return;
  if(k===44&&e.proof.drawn){
    stampAt(-13+u*3,5,-.35,1,1,()=>spike(44,e,.34));
    for(const d of [-1,1])chipped(salt,-14,7,24-6*fall,3,-1.5+d*.49)
  }else if(k===38&&e.picked){
    stampAt(-20,4,-.74+u,1,1,()=>spike(38,e,.12));
    if(!calm&&t>0)burst(-14,1,t,gold,e.picked*3,.8)
  }else if(k===32){
    mirror(d=>stampAt(-22,3,(.19+.56*(1-u)+fall*.37)*d,1,d,()=>{
      face(rim,[-18,-2,-15,-5,-6,-5,1,-1,8,-6,17,-6,13,0,5,-2,-1,3,-8,0,-15,0],coal,.91);
      streak(bone,1,-16,-4,-8,-5,1,-.6,7,-5,16,-6,11,-.7)
    }));
    stud(-22,3,3)
  }else if(k===51){
    at(-15-6*fall,3-4*u,1,1,()=>starWheel(12*t,11-u));
    ellipseArc(-16,0,16,1.22+3*fall,1.5+4*u+3*fall,1,rust)
  }else if(k===18){
    for(let i=-2;i<=2;i++)flame(-14+i*6,9-i*1.4,(1.32-.21*Math.abs(i))*(1-.56*fall),t+.64*i,rust);
    stampAt(-16,1,-.18,1.4,1.4,()=>cutLine(gold[4],1.03,cuts[18],dark))
  }else if(k===21){
    const P=e.choice?rust:ash;
    mirror(d=>stampAt(-23,4,-.24+d*(.52-.49*u),1,d,()=>{
      face(P[2],[-15,1,-3,-4,12,-2,23,.7,11,1,-6,2],dark,.64);
      streak(pale,1.17,-14,1,-5,-2,9,-1.6,23,.7)
    }))
  }else{
    const P=e.pierce?gold:colour(k,e);
    for(let j=0;j<3;j++)chipped(P,-25,7,14+5*u-j*3,1.64,-.83+.42*j)
  }
}
function strike(c,front){
  const {e,a,attack:k,scale}=c;
  const dt=contact(e);
  const t=calm?.065:a-dt,P=e.lights.length?gold:colour(k,e);
  const alpha=calm?1-soft(a,.13,.44):windowAt(t,-.23,-.085,.18,.48);
  if(!alpha)return;
  faded(alpha*scale,()=>{
    if(!front){
      seal(k,-5,0,27,P,t+.29,.91,bump(t,0,.21));
      if(e.pierce)ellipseArc(-21,3,14,-1.6,4.51,1.27,gold,.93);
      if(e.lights.length)ellipseArc(-18,3,16,-2.47,1.11,1.64,gold)
    }
    // A complete guard stops at the hexes. No penetrative cut or red wound.
    if(e.damage>0){
      patrons(c,false,front,t);
      blow(k,e,t,front);
      if(front){
        crack(e.last?gold:rust,t,-12,k===53?5:2,e.hit>=12?1.2:.76);
        if(!calm)burst(-13,2,t,P,e.hit>=10?15:8,e.last?1.17:.87,-1.52,5.45,k);
        if(e.lights.length)flame(-25,1,.85,t*1.3,gold)
      }
    }else if(e.blocked&&front){
      at(-32,0,1,1,()=>{pulse(salt,t,13,.86);cutLine(salt[4],1.21,cuts[k]||cuts[22])});
      if(!calm)burst(-29,2,t,salt,8,.62,-2.54,3.17)
    }
  })
}
