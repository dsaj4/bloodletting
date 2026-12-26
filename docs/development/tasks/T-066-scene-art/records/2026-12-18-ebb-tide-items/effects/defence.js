// The final shield *amount* is always the existing HUD and suspended hexes.
// All shapes here are short cast impressions, including two spent porcelain halves.
function coffin(t,front){
  const u=soft(t,.065,.29),life=1-soft(t,.41,.77),p=(1-u)*8+(1-life)*4;
  if(!front){
    for(const r of [26,29])ellipseArc(0,-1,r,-1.22,4.35,1,salt);
    return
  }
  for(const d of [-1,1])stampAt(d*(20+p),-.5,d*(.25-.18*u),d,1,()=>{
    face(black[2],[-7,-14,-3,-21,4,-22,11,-13,9,10,2,17,-5,15,-2,3,-2,-7],coal,1.03);
    face('#3a4747',[-4,-13,3,-19,8,-12,6,8,2,12,0,4,0,-7],null);
    face(salt[2],[-7,-14,-3,-21,3,-22,-1,-18,-4,-12,-2,2],null);
    streak(salt[4],1.12,-6,-14,-3,-20,3,-21,10,-13,9,-3);
    streak(gold[3],.74,8,-9,7,8,2,16,-4,15);
    for(const j of [-10,7]){
      face(gold[2],[-2,j-1.54,10,j-1.54,10,j+1.13,-2,j+1.13],coal,.51);
      stud(5,j,1)
    }
    cutLine(salt[3],.93,'M3 -6V3M.5 -3H5.5');
    if(!calm)burst(0,4,t-.28,salt,4,.41,.88,2.81)
  })
}
function helm(t,front){
  if(!front){
    const a=.45-2.36*easeOut(t/.62);
    ellipseArc(0,-1,26,-2.88,2.68,1.5,salt);
    for(let j=0;j<8;j++)stampAt(0,0,a+j*tau/8,1,1,()=>{
      streak(dark,2.86,15,0,32,0);streak(gold[3],1.47,15,0,31,0);
      stud(31,0,1.26)
    })
  }else{
    const u=soft(t,.04,.39);
    stampAt(-18+36*u,10+6*sin(3.14*u),.65-u*1.3,1,1,()=>{
      face(gold[2],[-4,-5,0,-8,3,-4,2,2,-3,9,-6,7,-2,1],dark,.6);
      streak(salt[4],1.1,0,-7,-3,-1,-1,1,-4,8)
    })
  }
}
function lungs(t,front,warning){
  const q=soft(t,.04,.32)*(1-soft(t,.4,.8))*(warning?1.31:.48);
  for(const d of [-1,1])stampAt(0,-1,0,d,1,()=>{
    if(!front){
      glow(23,0,17+3*q,22,salt[2],.72);
      cutLine(salt[3],1.3,'M0 -27L0 -16 13 -8 25 13');
      return
    }
    const count=warning?6:4;
    for(let i=0;i<count;i++){
      const a=8+.9*i,w=18+q*(8-i*.72)+i%2,y=-15+5.6*i;
      const rib='M'+a+' '+y+' Q'+w+' '+(y-5)+' '+w+' '+(y+4)+' L'+(w-4)+' '+(y+6);
      cutLine(i%2?salt[2]:salt[3],1.25,rib,salt[0]);
      if(warning){
        streak(gold[2],1.22,w-4,y+6,w+1,y+3,w-1,y-1);
        flare(w-1,y+1,2.04+(i%2),gold)
      }
    }
  })
}
function votive(t,front){
  if(front)return;
  for(const d of [-1,1])stampAt(0,0,0,d,1,()=>{
    const u=soft(t,.03,.27);
    for(let j=0;j<3;j++){
      const x=19+6*j,y=16-u*(33-8*j);
      rect(coal,x-2,y,4,15-y);
      rect(ash[2],x-1.4,y,2.5,15-y);rect(gold[4],x-1.2,y,.9,15-y);
      flame(x,y-1,.65,t+j*.18,gold)
    }
    streak(dark,4,15,15,34,15);streak(gold[2],2,15,15,34,15);
    streak(bone,.8,14,14,35,14)
  })
}
function claws(t,front,spent){
  if(!front)return;
  const u=soft(t,.11,.37);
  for(const d of [-1,1])stampAt(d*(spent?13+17*u:28-8*u),5+u*(spent?5:0),d*(spent?.23+.86*u:.4-.46*u),d,1,()=>{
    face(pearl[2],[-5,11,-8,3,-6,-5,-2,-10,1,-2,3,-8,1,-15,7,-11,10,-2,7,6,2,12],dark);
    face(pearl[4],[-7,2,-6,-5,-2,-10,-1,-2,-3,3,-1,11],null);
    face(bone,[1,-15,7,-11,10,-2,8,2,5,-6],null);
    streak(pearl[1],1,-4,3,-1,0,3,3,6,0,9,1);
    if(spent)streak(rust[1],1.24,-4,-7,-2,.4,2,3,-1,9)
  });
  if(spent&&!calm)for(const d of [-1,1])burst(15*d,4,t-.145,pearl,7,.62,d<0?-2.71:-.44,2.17)
}
function feathers(t,choice,P){
  mirror(d=>stampAt(0,6,d*(.45-.72*soft(t,.04,.45)),d,1,()=>{
    const high=choice?8:4;
    for(let j=0;j<high;j++){
      const a=-.91+.172*j,w=choice?30:16;
      chipped(j%2?P:ash,11,0,w-j*1.35,choice?3.83:2.34,a);
      if(choice&&j%2===0)flare(12+cos(a)*(w-j),sin(a)*(w-j),1.94,P)
    }
  }))
}
function restore(c,t,front){
  const {e,heal:k}=c;
  if(!e.healed)return;
  if(!front&&k===21)feathers(t,e.choice,e.choice?gold:salt);
  if(!front){
    if(k===54){
      for(const d of [-1,1])ring(ash[3],1.33,0,0,28,20,d>0?.1:2.1,d>0?1.22:3.3)
    }
    return
  }
  const n=e.healed>=3?5:3;
  if(k===32||k===54||k===48){
    const l=soft(t,.04,.29);
    stampAt(0,0,-.43,1,1,()=>{
      streak(salt[0],1.42,-11,0,11,0);
      streak(salt[3],1,-11,0,ler(-11,11,l),0);
      for(let i=0;i<5;i++)if(i<=5*l)streak(pale,1,-11+5*i,-3,-9+5*i,2)
    })
  }
  for(let i=0;i<n;i++){
    const q=clamp((t-i*.048)/.48),d=i%2?1:-1;
    const x=d*(17+i*2.05-5*q),y=13-q*25;
    faded(Math.sin(q*Math.PI),()=>{
      glow(x,y,7,8,salt[2],.62);
      rect(salt[0],x-2.4,y-1,5,2);rect(salt[0],x-1,y-2.4,2,5);
      rect(salt[4],x-2.1,y-.53,4.2,1.08);rect(salt[4],x-.53,y-2.1,1.08,4.2)
    })
  }
}
function protect(c,front){
  const {e,a,guard:k,scale}=c;
  const alpha=calm?1-soft(a,.16,.46):windowAt(a,.004,.086,.50,.88);
  if(!alpha)return;
  const t=calm?.32:a;
  faded(scale*alpha,()=>{
    if(!front&&(e.healed||e.proof.gained)){
      seal(k||c.heal||c.k,0,0,27.6,salt,t,.76,bump(t,.23,.21));
      if(!calm)pulse(salt,t-.08,33,.84)
    }
    if(k===29)coffin(t,front);
    if(k===23)helm(t,front);
    if(k===27)lungs(t,front,e.proof.warning);
    if(k===36)votive(t,front);
    if(k===47||!k&&e.shell)claws(t,front,e.shell);
    if(k===49&&front){
      for(let j=0;j<8;j++){
        const d=j%2?1:-1;
        chipped(salt,d*(11+j*2),14,13+4*(j%3),2,-1.57+d*.22)
      }
    }
    if(k===40&&!front)for(let j=0;j<3;j++)ellipseArc(0,-1,23+j*4,.54,2.6,1.3,gold,.74);
    if(k===15&&front)mirror(d=>flame(22*d,7,1,t*1.12,rust));
    if(e.theft&&front){
      for(let j=0;j<3;j++)stampAt(-26+5*j,14-j*7,t*3,.66,.66,()=>cutLine(gold[3],1.5,cuts[50]))
    }
    if(!calm&&e.shield&&front)for(const d of [-1,1])burst(d*20,1,t-.15,salt,5,.55,d===1?-.95:-2.21,1.7);
    patrons(c,true,front,t);
    restore(c,t,front)
  })
}
function bloodSpeed(s){
  if(!s.cut&&!s.clot)return;
  const t=calm?.33:now;
  if(s.cut){
    const reaches=s.cutEnd-s.t;
    faded(.7*clamp(reaches*4),()=>{
      for(const d of [-1,1])stampAt(d*24,-9,-d*.32,d*.75,.75,()=>{
        if(!s.side)starWheel(t*3.2,7.08);
        else for(let j=0;j<4;j++)chipped(rust,-4,j*3,8,1.64,-.41)
      })
    })
  }
  if(s.clot){
    faded(.78*clamp((s.clotEnd-s.t)*4),()=>{
      for(let j=0;j<3;j++){
        const w=12+1.5*sin(t*3+j);
        ring(salt[1],1.57,0,-10+3*j,w+4*j,4.6,.19,2.92);
        ring(salt[3],.67,0,-10+3*j,w+4*j,4.6,.47,2.4)
      }
      flare(17,-2,2.6,salt)
    })
  }
}
