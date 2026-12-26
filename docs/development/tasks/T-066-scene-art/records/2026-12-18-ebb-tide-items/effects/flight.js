// At sea the whale flexes vertically. Each rib is attached to its own vertebra.
// Jaw, pectoral fin and tail follow different phases of the travelling wave.
function whale(t,last){
  const S=last?salt:ash;
  const bend=x=>sin(t*12+.079*x)*Math.max(0,13-x)*.143;
  const dots=[];
  for(let i=0;i<14;i++)dots.push([-31+3*i,bend(-31+3*i)]);
  halo(S,38,last?.68:.41);
  stampAt(-31,bend(-31),cos(12*t)*.42,1,1,()=>{
    face(S[2],[0,2,-4,2,-16,11,-13,3,-8,0,-14,-5,-15,-10,-3,-2,1,-1]);
    face(S[4],[-15,-10,-6,-4,2,-1,-3,-1,-10,-6],null);
    face(S[4],[-15,10,-7,2,-1,1,-6,4],null);
    streak(S[1],1,-13,-6,-8,-2,-4,-1,-6,1,-11,5)
  });
  for(let i=0;i<13;i++){
    const [x,y]=dots[i],[u,v]=dots[i+1];
    const w=.8+i*.095;
    streak(coal,w*2.35,x,y,u+.5,v);
    streak(S[2],w*1.45,x,y,u+.5,v);
    streak(bone,.86,x,y-w*.43,u,v-w*.43);
    streak(S[3],1.2,x+.3,y,x-.64,y-w*1.83);
    if(i>3)streak(S[0],.63,x+1,y-.3,x+1.2,y+1.4)
  }
  const sail=-9+bend(-10);
  face(S[1],[-18,bend(-18),-13,sail+4,-14,sail,-6,sail+2,1,bend(1)],dark,.65);
  streak(S[4],.97,-17,bend(-18),-13,sail+4,-13,sail,-7,sail+2,0,bend(1));
  const swing=sin(13*t)*.26;
  stampAt(8,1,swing,1,1,()=>{
    face(S[2],[1,-3,-3,2,-18,16,-10,14,-3,10,4,1],coal,.8);
    streak(bone,.92,-17,15,-7,9,1,0)
  });
  for(let j=0;j<7;j++){
    const x=9.7-j*3.55,reach=14-.225*j*j,y=bend(x);
    stampAt(x,y,.09*j-.14+.045*sin(t*20+j),1,1,()=>{
      const points=[1,-4,-1,-1,-1.9,reach*.48,-1,reach*.73,2,reach,1,reach*.51,2,-1];
      face('#bd8257',points,dark,.63);
      streak(bone,1.5,.66,-3,-.8,reach*.4,-.5,reach*.7,1.8,reach);
      streak(pale,.66,0,0,-.77,reach*.41);
      rect(wood,.34,-1,.9,1.8)
    })
  }
  const jaw=.12+.19*(1+sin(t*10));
  stampAt(8,2,jaw,1,1,()=>{
    face(rim,[0,-1,9,1,25,0,31,-2,29,1,21,5,6,6,1,4]);
    streak(pale,1.23,1,2,8,4,18,3,28,.5);
    for(let i=0;i<8;i++)streak(bone,.73,8+2*i,2,9+2*i,-2+(i%2))
  });
  face('#cf9f6c',[5,1,7,-8,15,-13,29,-12,36,-9,42,-2,34,1,19,.5,14,4,9,2]);
  face(bone,[5,0,8,-8,15,-12,30,-11,36,-8,42,-2,35,-3,23,-4,15,-2,10,1],null);
  face(wood,[21,-8,33,-6,40,-2,22,-3,17,0],null);
  face(dark,[11,-4,16,-8,20,-6,17,-1,12,0],null);
  face(S[1],[24,-6,36,-4,40,-2,30,-3],null);
  streak(pale,1.4,8,-7,15,-11,29,-10,36,-7);
  streak(S[3],.9,19,.5,26,-.5,36,.4,41,-2);
  for(let j=0;j<6;j++)streak(wood,.71,22+1.55*j,-8,21+1.55*j,-6.4);
  flare(15,-4,last?5:2.4,last?rust:gold);
  if(last){
    for(let j=0;j<5;j++)chipped(gold,10+4*j,-11-j%2,4+5*(1-Math.abs(j-2)/2),1.45,-2.12+.061*j);
    for(let j=0;j<11;j++)flare(-33+j*6,-15+3*sin(j*.75+t*9),.69+j%3*.46,salt)
  }
}
function axe(t){
  stampAt(0,0,6.32*t-1.42,1,1,()=>{
    streak(coal,4.1,-5,15,3,-13);
    streak(wood,2,-5,15,3,-13);streak(gold[3],.81,-5.8,14,2.3,-13);
    face('#8c654d',[-12,-13,1,-11,6,-8,15,-11,14,-4,9,2,3,4,1,-4,-11,-7]);
    face(bone,[-12,-13,1,-11,7,-8,15,-11,12,-6,6,-4,-2,-7],null);
    face(pale,[15,-10,14,-3,8,3,3,4,11,-2],null);
    stud(1,-8,2.1)
  })
}
function spike(k,e,t){
  const P=colour(k,e);
  if(k===53){whale(t,e.last);return}
  if(k===28){axe(t);return}
  if(k===30){
    face(wood,[-20,-5,11,-5,19,0,11,5,-20,5,-16,0]);
    streak(bone,1.4,-20,-4,11,-4,18,0);
    for(const x of [-13,-6,3,9]){
      rect(dark,x-1.6,-6.5,3.4,13);rect(gold[2],x-1,-6,2,12);rect(pale,x-1,-5,.85,5)
    }
    face(bone,[8,-6,15,-6,20,0,14,5,10,6,14,0],dark,.76);
    return
  }
  if(k===51){starWheel(t*10,10);return}
  if(k===21){
    mirror(d=>stampAt(0,0,d*(.37+.29*sin(t*16)),1,d,()=>{
      for(let j=0;j<3;j++)chipped(ash,2,0,20-3*j,2.3,Math.PI-.28-.22*j)
    }));
    chipped(e.choice?rust:gold,-4,0,17,4,.01);return
  }
  if(k===18){
    stampAt(-6,1,-1.55,.97,.97,()=>flame(0,0,1.53,t,rust));
    face(gold[2],[-6,-6,3,-5,10,0,3,5,-5,6,-3,1],coal);
    face(rust[1],[-3,-4,4,-2,6,0,4,2,-3,4,-1,0],null);
    flare(0,0,5,gold);return
  }
  if(k===16){
    const big=e.cutOff;
    mirror(d=>stampAt(0,0,d*(big?.33:.16),1,d,()=>{
      face(P[2],[-8,-2,-2,-1,big?13:8,3,-4,3,-9,1]);
      streak(bone,1,-8,-2,-3,-1,big?13:8,3)
    }));return
  }
  if(k===31||k===46||k===45||k===22){
    const pierce=k===31;
    streak(coal,3.3,-16,0,11,0);streak(P[3],1.5,-16,0,11,0);
    const hunted=k===45&&e.notes.includes('猎潜');
    const lift=k===46&&e.shell;
    if(hunted){
      for(const d of [-1,1]){
        chipped(salt,10,0,17,2.14,d*2.74);
        chipped(salt,4,0,14,1.39,d*2.7);
        flare(1,4*d,2.82,salt)
      }
    }
    for(const d of [-1,1]){
      if(!pierce)chipped(lift?rust:ash,-8,0,8,2,Math.PI+d*.51);
      if(k===22||k===45||lift)chipped(lift?gold:P,-2,3*d,13,1.8,-.13*d)
    }
    if(k!==22)chipped(P,-4,0,pierce?24:16,pierce?2.6:3.5,.0);
    return
  }
  if(k===55){
    for(let j=0;j<3;j++){
      const l=11-j*2.2;
      ellipseArc(-10+j*7,0,l,-.96,.96,1.36,gold)
    }
    flare(8,0,e.last?5.4:3,gold);return
  }
  if(k===38){
    stampAt(0,0,t*11,1,1,()=>{
      cutLine(wood,2.9,'M-1 12V-7');
      face(ash[2],[-11,-11,-9,-14,9,-14,11,-11,11,-5,6,-3,-10,-4],coal,.93);
      streak(ash[4],1.2,-9,-12,7,-12,10,-10,10,-6);
      for(const d of [-1,1])streak(rust[1],1.36,d*5,-13,d*5,-4)
    });return
  }
  if(k===32){
    for(const d of [-1,1])stampAt(0,0,d*(.37+.16*sin(19*t)),1,d,()=>{
      cutLine(pearl[3],1.53,'M-11 0L3 0Q10 -2 12 3');ring(pearl[4],1,-12,0,3,2.4)
    });
    stud(0,0,1.88);return
  }
  if(k===44){
    const r=e.proof.drawn?1.2:.82;
    stampAt(0,0,t*7,r,r,()=>{
      face(black[2],[-6,-9,6,-9,9,1,0,10,-9,1],dark,.94);
      face(salt[2],[-6,-9,0,8,-8,1],null);
      streak(P[4],1.12,-6,-8,6,-8,8,1,0,9);
      cutLine(P[3],1.2,cuts[44])
    });return
  }
  const n=e.hit>=8?4:2;
  for(let j=0;j<n;j++)chipped(P,-9,0,19-j*2,1.84,(j-(n-1)*.5)*.236);
  flare(0,0,3.2,P)
}
function inFlight(c){
  const {e,a,origin,attack,scale}=c;
  if(calm||!attack||a<.045||a>.56)return;
  const u=clamp((a-.045)/(contact(e)-.045));if(u>=1)return;
  const j=rack(liveSides[1-e.side]);
  const d=e.side?-1:1,X=j.x-d*(e.blocked&&!e.damage?44:24),Y=bridge.view.heartY(36)+3;
  const [x0,y0]=origin,P=e.lights.length?gold:colour(attack,e);
  const point=q=>{
    const k=1-q;
    return [x0+(X-x0)*(.78*q+.22*soft(q,0,1)),y0*k*k*k+(37+Math.max(0,y0-93)*.38)*3*q*k*k+3*q*q*k*6+Y*q*q*q]
  };
  const [x,y]=point(u),[x1,y1]=point(Math.min(1,u+.014)),angle=Math.atan2(y1-y,x1-x);
  const big=attack===53,high=big&&e.last;
  const strength=({28:1.43,30:1.21,31:1.15,18:1.24,51:1.24,21:1.12,32:1.12})[attack]||1;
  const size=(big?(high?1.44:1.04):strength)*(.43+.57*soft(u,.10,.34))*(1-.43*soft(u,.75,1));
  const alpha=scale*windowAt(u,0,.13,.80,.956);
  faded(alpha,()=>{
    // Silhouettes fly through the space above the active grids. No flying
    // object is allowed to pass in front of a different clickable furnace.
    const gap=new Path2D();gap.rect(-64,-65,640,435);
    for(const s of liveSides){
      const b=rack(s);gap.rect(b.left-1,b.top-5,b.w+2,b.h+8)
    }
    g.clip(gap,'evenodd');
    for(let i=0;i<(big?12:6);i++){
      const w=u-(i+1)*.026;
      if(w<=0)continue;
      const [xx,yy]=point(w);
      const side=i%2?1:-1;
      const z=(big?9:4)+i*.9;
      const h=Math.min(1,w*6);
      stampAt(xx,yy+side*z*h,angle,1,1,()=>{
        if(high||i<4)chipped(P,-9,-.4,11-i*.29,1.0-i*.04,.0);
        if(i%2===0)flare(-5,side*2,1.97,P)
      })
    }
    trailingPetals(c,a,x,y,angle);
    stampAt(x,y,big?angle*.52:angle,size,size,()=>{
      halo(P,big?48:22,.72);
      if(e.lights.length)flame(-7,0,.88,a,rust);
      spike(attack,e,a)
    })
  })
}
