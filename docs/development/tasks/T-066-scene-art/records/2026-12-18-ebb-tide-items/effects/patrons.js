// These lines belong to the relic that actually supplied a benefit. Being
// lit by itself only draws a small steady glint (marks.js), never a spell.
function knellFlower(k,t,front){
  const P=k===111?rust:k===112?salt:gold;
  const q=soft(t,0,.27),r=13+q*(front?6:12);
  if(!front){
    halo(P,39,.37);
    for(let j=0;j<11;j++)stampAt(0,0,j*tau/11-.4*q,1,1,()=>{
      const L=6+5*(j%2);
      if(k===111){
        face(rust[2],[r-2,1,r,-2,r+L,-4,r+5,0,r,2],dark,.54);
        streak(pale,.82,r,-1,r+L,-4)
      }else if(k===112){
        face(salt[2],[r-3,0,r,-4,r+6,-3,r+7,0,r+4,3,r+1,3],coal,.58);
        streak(salt[4],.94,r-2,.5,r+4,-2.5,r+6,-2,r+7,0)
      }
    })
  }else{
    for(const d of [-1,1])stampAt(0,0,d*.18,d,1,()=>{
      if(k===111){
        chipped(rust,r,-3,15,2.63,-.67);
        chipped(rust,r,4,11,1.97,.21)
      }else if(k===112){
        face(salt[3],[13,6,16,1,23,3,26,10,19,10,12,14,10,11,18,7],coal,.79);
        streak(salt[1],1.26,16,1,18,7,26,10)
      }
    })
  }
}
function pairedWings(t){
  const h=soft(t,.03,.38);
  mirror(d=>stampAt(d*(13+14*h),10-12*h,.06,d*.91,.91,()=>{
    const a=-7+3*sin(17*t);
    face(pearl[3],[-9,-2,-5,-3,-1,0,4,a,13,a-.5,8,a+3,1,4,-3,4],coal,.73);
    streak(bone,1,-9,-2,-3,-1,0,2,4,a,13,a-.6);
    stud(0,2,1.12,gold)
  }))
}
function witnessEyes(t){
  const q=soft(t,-.03,.16),w=8*q+.1;
  mirror(d=>stampAt(-14+d*11,-11,.13*d,1,1,()=>{
    face(salt[1],[-w,0,-3,-3,3,-3,w,0,3,3,-3,3],coal,.54);
    streak(salt[4],.97,-w,0,-2,-3,3,-3,w,0);
    stud(0,0,2,gold)
  }))
}
function jaggedPennant(t){
  stampAt(-19,-1,-.46,.94,.94,()=>{
    const p=-3+sin(t*18)*2;
    streak(coal,3,-2,-14,-2,12);streak(bone,1.41,-2,-14,-2,12);
    face(rust[1],[0,-12,7,-11,16,-13,20,p-6,15,p-5,18,p-3,13,p-3,15,p,8,p+1,0,-3],coal,.78);
    streak(gold[3],1.12,0,-11,9,-10,16,-12,18,p-6);
    face(bone,[0,-9,10,-8,4,-7,6,-4,0,-6],null)
  })
}
function patrons(c,own,front,t){
  const lit=c.lit;
  if(!lit.size)return;
  if(own){
    if(lit.has(112))knellFlower(112,t,front);
    if(lit.has(107)&&front)pairedWings(t);
    if(lit.has(114)&&front&&c.e.healed){
      const h=soft(t,.02,.28);
      stampAt(-19,20-18*h,.21,.95,.95,()=>{
        face(salt[3],[-6,-5,3,-5,6,-2,2,2,0,9,-2,4,-5,1],dark,.76);
        streak(bone,1.21,-5,-4,3,-4,5,-2,0,8);
        flare(-4,-3,3.7,salt)
      })
    }
  }else{
    if(lit.has(111))knellFlower(111,t+.21,front);
    if(front&&lit.has(108)&&c.e.damage&&t>=-.08)witnessEyes(t);
    if(front&&lit.has(106)&&t>=-.06)jaggedPennant(t)
  }
  if(front&&lit.has(117)&&(own?c.compass>0:c.compass<0)){
    const k=soft(t,0,.19),dir=own?1:-1;
    stampAt(18*dir,4,dir*(1.16*k+.22),.84,.84,()=>{
      face(rust[2],[-2,1,0,-13,2,1],dark,.6);
      face(gold[3],[-2,1,0,11,2,1],dark,.6);
      stud(0,0,2.21)
    })
  }
}
function cutWick(x,y,t){
  at(x,y,.9,.9,()=>{
    for(const d of [-1,1])stampAt(0,0,d*(.73-.52*soft(t,0,.23)),1,d,()=>{
      face(ash[3],[-8,0,0,-1.2,10,-1,7,1.5,0,1.9],dark,.67);
      streak(bone,.84,-8,0,0,-1,10,-1);
      ring(coal,2.42,-10,0,2.61,2.61);
      ring(gold[3],1.15,-10,0,2.61,2.61)
    });
    stud(0,0,1.41)
  })
}
function trailingPetals(c,t,x,y,a){
  const {lit}=c;
  if(!lit.size)return;
  if(lit.has(111)){
    for(let j=0;j<5;j++){
      const h=j*1.29+t*13;
      chipped(rust,x+cos(h)*12,y+sin(h)*12,7,1.7,h+1.27)
    }
  }
  if(lit.has(108))mirror(d=>stampAt(x-9,y+d*9,a,.63,.63,()=>{
    const l=8+1.7*sin(t*22);
    face(salt[1],[-l,0,0,-4,l,0,0,4],coal,.76);
    streak(salt[3],1.23,-l,0,0,-4,l,0);
    stud(0,0,2.53,gold)
  }));
  if(lit.has(106))stampAt(x-10,y,-.18,.72,.72,()=>jaggedPennant(t))
}
