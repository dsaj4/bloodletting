// Special machinery in the gap between the vessels. The illustration is not
// a pipe connecting two cells. Level marks follow each bottle's actual pool.
function bellows(t){
  const squeeze=1-soft(t,.04,.27)+.76*soft(t,.27,.52)-.54*soft(t,.52,.69);
  const r=5+7*squeeze;
  halo(salt,27,.77);
  mirror(d=>stampAt(0,0,0,1,d,()=>{
    face(wood,[-18,1,-11,1,-9,-2,14,-3,15,r-3,10,r+1,-11,r+2],dark,.78);
    for(let j=0;j<5;j++){
      const a=-13+j*5.8;
      face(j%2?ash[1]:ash[2],[a,-.3,a+2.8,-.3,a+3,r-1,a+1,r+1],coal,.46);
      streak(bone,.88,a+1,0,a+1,r-2)
    }
    face(salt[2],[-19,0,-11,r-1,10,r-1,22,r+2,21,r+4,-13,r+2],coal,.76);
    streak(salt[4],1.21,-18,0,-12,r+1,10,r,21,r+3);
    stud(10,r,.94)
  }));
  stud(-15,0,2.7,gold);
  for(let j=0;j<3;j++)chipped(gold,-15,-6+j*5,4+6*(1-squeeze),1.16,Math.PI+.16*(j-1))
}
function siphon(t){
  halo(salt,27,.72);
  cutLine(salt[1],6.3,'M-14 5V-4A14 14 0 0 1 14 -4V10');
  cutLine(ash[3],3.26,'M-14 4V-4A14 14 0 0 1 14 -4V12');
  line(bone,1.16,'M-15 0V-4A15 15 0 0 1 15 -4V7');
  for(const d of [-1,1])stampAt(d*14,d>0?10:5,0,d,1,()=>{
    face(gold[2],[-4,-3,4,-3,4,0,7,4,-7,4,-4,0],coal,.79);
    streak(bone,1.22,-4,-2,4,-2);
    streak(gold[3],.97,-6,3,6,3);
    for(let i=0;i<2;i++){
      const u=calm?.44:(t*2.5+i*.42)%1,y=6+8*(d>0?u:1-u);
      faded(.94*sin(u*3.14),()=>cutLine(salt[4],1.27,'M-3 '+y+'l3 '+d*2+' 3 '+(-d*2)))
    }
  });
  stud(0,-18,3.44);
  const a=Math.PI+Math.PI*soft(t,.02,.42);
  flare(cos(a)*14,sin(a)*14-4,4.2,salt)
}
function prow(t,opened){
  const q=soft(t,.01,.33),n=opened?10:4;
  halo(salt,26,.77);
  for(let j=0;j<n;j++){
    const a=-.62+1.24*j/(n-1);
    chipped(salt,9*q,5,6+10*q+(j%3)*1.26,1.68,a)
  }
  stampAt(-12+9*q,0,0,1,1,()=>{
    face(salt[1],[-12,-5,10,-3,17,-11,10,10,-4,10,-13,7],coal,.8);
    for(let i=0;i<3;i++)streak(ash[3],.81,-11+i,1+i*3,7,1+i*3,14-i*2,-6+i*6);
    face(salt[3],[7,-4,16,-12,10,10,6,10,11,-4],coal,.63);
    streak(bone,1.42,7,-4,16,-12,10,10);
    cutLine(ash[3],1.5,'M-2 -4V-16L7 -14 -2 -10');
    stud(0,2,1.76,gold)
  });
  if(opened&&t>.11)mirror(d=>chipped(salt,8,4,16,4,d*1.28))
}
function horn(t,last){
  const q=soft(t,0,.22);
  halo(gold,27,.84);
  stampAt(-2,4,.21-.48*q,1,1,()=>{
    face(gold[1],[-19,-3,-9,-2,0,-4,9,-8,13,-14,13,10,7,8,-5,4,-19,1],coal,.94);
    face(gold[2],[-17,-2,-7,-1,4,-5,11,-10,11,6,-4,1,-17,0],null);
    cutLine(gold[4],1.19,'M-19 -2L-7 -1 3 -4 11 -10M-18 -4V2M-10 -3L-9 3M-6 -3L-4 4');
    oval(coal,14,-2,6.35,13.61);oval(gold[3],14,-2,5.42,12.94);
    oval(rust[0],14,-2,3.74,11);oval(coal,13,-2,2.7,8.32);
    streak(gold[4],.83,12,-13,10,-10,9,-3,10,4,12,9);
    if(last)flame(14,1,.77,t,gold);
    for(let j=0;j<3;j++)rect(gold[4],4+j*2,-2-j,.72,5+j)
  });
  if(last)for(const d of [-1,1])chipped(gold,14,-6,13,1.48,d*.67)
}
function wheelPump(k,t){
  halo(salt,23,.66);
  const a=1.3-easeOut(t/.7)*5;
  ellipseArc(0,0,11,a,a+4.9,1.27,salt);
  stampAt(0,0,0,1.43,1.43,()=>cutLine(salt[4],1.57,cuts[k]||cuts[39]));
  stud(cos(a)*11,sin(a)*11,1.91)
}
function machinery(c){
  const {e,a,scale}=c;
  const alpha=scale*windowAt(a,0,.09,.43,calm?.58:.81);
  if(!alpha)return;
  const t=calm?.32:a,d=e.side?-1:1;
  const k=first([...c.parts],[55,49,42,40,43,39,20,24,35,33,37,44]);
  if(!k)return;
  if(k===43&&!e.board||k===39&&!e.drain||k===44&&!e.proof.drawn)return;
  const P=k===55||k===37?gold:colour(k,e);
  faded(alpha,()=>{
    const x=256-d*(1-soft(t,.01,.31))*8,y=153+12*(1-soft(t,.02,.23));
    const zoom=.76+.22*soft(t,.02,.23);
    stampAt(x,y,0,zoom*d,zoom,()=>{
      if(k===55)horn(t,e.last);
      else if(k===49)prow(t,e.shell);
      else if(k===42)siphon(t);
      else if(k===40)bellows(t);
      else if(k===43){
        const q=soft(t,.03,.35);
        halo(gold,23,.73);
        for(let j=0;j<5;j++){
          const x=-24+6*j+q*4,y=-6+8*Math.sin(j*1.03-.2);
          ring(coal,2.65,x,y,4,2.48);ring(ash[3],1.17,x,y,4,2.48)
        }
        stampAt(7*q,1,-1.1+.72*q,1.81,1.81,()=>hookHead(0,0,1,t))
      }else if(k===20){
        seal(k,0,0,19,rust,t,.91,1);
        for(let j=0;j<(e.cutOff?9:4);j++)chipped(rust,0,0,17,1.6,j*2.42+t)
      }else if(k===37){
        const angle=.8-1.76*soft(t,.055,.22)+1.14*soft(t,.22,.48);
        stampAt(-9,5,angle,.96,.96,()=>{
          cutLine(wood,3.03,'M0 13V-10');
          face(rust[1],[-9,-13,3,-13,8,-9,8,-4,-7,-4,-10,-8],coal,.79);
          streak(gold[3],1.31,-7,-13,-7,-5,3,-5,3,-13)
        });
        if(rings.some(z=>z.e.start===e.start&&z.e.cause==='tap')){
          for(let j=0;j<4;j++)chipped(gold,5,-3,9,1.13,-1.05+j*.67)
        }
      }else if(k===33){
        const a=t*2.74;
        halo(rust,21,.7);
        for(let j=0;j<4;j++){
          const h=j*1.57+a;
          ellipseArc(0,0,11,h,h+1.35,2.24,ash);
          chipped(rust,cos(h)*7,sin(h)*7,10,1.38,h)
        }
        flare(0,0,3+5*bump(t,.24,.26),gold)
      }else if(k===24){
        const q=soft(t,.04,.28);
        stampAt(-10+21*q,-9+10*q,t*10,.92,.92,()=>{
          face(ash[1],[-11,-5,-3,-10,8,-8,12,0,6,9,-5,11,-12,3],coal,.84);
          face(ash[3],[-11,-5,-3,-10,8,-8,4,-4,-4,-3,-11,2],null);
          cutLine(gold[4],1.17,cuts[24])
        });
        if(!calm)burst(12,4,t-.21,ash,8,.65)
      }else if(k===35){
        // A buoy surfaces once. Only the permanent rack counts its bells.
        const lift=4-11*soft(t,.04,.32)+3*soft(t,.32,.6);
        stampAt(0,lift,.19*sin(t*13),1,1,()=>{
          halo(gold,20,.62);
          cutLine(ash[3],1.76,'M0 -12V-5');
          face(rust[2],[0,-13,10,-10,0,-7],coal,.73);
          face(ash[2],[-9,3,-5,-5,5,-5,9,3,6,10,-6,10],dark,.9);
          streak(ash[4],1.33,-8,2,-5,-4,4,-4);
          streak(rust[1],3,-8,4,8,4);
          stud(0,4,1.54)
        });
        ellipseArc(0,7,11+5*soft(t,0,.6),.1,3.05,1.12,salt,.3);
        if(e.proof.ringing)flare(0,lift-12,3.76,gold)
      }else if(k===44){
        seal(44,0,0,21,salt,t,.77);
        spike(44,e,t);
        if(!calm)burst(0,0,t-.16,salt,9,.71)
      }else wheelPump(k,t);
      if(!calm&&[40,42,49,55].includes(k))burst(0,1,t-.16,P,8,.69,-1.58,5.46,k)
    })
  })
}
function markWater(c,s,b){
  const {a,e,scale}=c,own=s.side===e.side;
  const alpha=scale*windowAt(a,.02,.094,.41,calm?.53:.83);
  if(!alpha)return;
  const t=calm?.31:a,d=s.side?-1:1;
  if(!own&&e.board&&s.byId[e.board]?.hooks){
    const o=s.byId[e.board],[x,y]=centre(o,b);
    faded(alpha,()=>hookHead(x+d*14,y-6,-d,t))
  }
  if(!own&&c.lit.has(113)&&e.proof.ringing){
    // Bloom on the real rack, never add a countable second stack.
    faded(alpha,()=>at(b.x+42,b.top-31,1,1,()=>{
      for(let j=0;j<7;j++){
        const ang=-2.77+j*.39;
        chipped(gold,5*cos(ang),4*sin(ang),6+soft(t,.02,.28)*5,1.37,ang)
      }
    }))
  }
  if(!own&&e.picked){
    faded(alpha,()=>at(b.x+d*44,b.top-30,1,1,()=>{
      for(let j=0;j<e.picked;j++){
        const x=(j-(e.picked-1)*.5)*9,y=13*soft(t,.14,.47);
        bellBody(x,y,.43,.7*t,gold);
        streak(rust[2],1.84,x-4,y+4,x+4,y-5)
      }
    }))
  }
  const draining=own&&e.drain>0,flooding=!own&&e.proof.room&&e.flood>0;
  if(!draining&&!flooding)return;
  const P=draining?salt:contains(c,49)?salt:rust;
  const y=surface(s,b),edge=b.x+d*(b.w*.5+6.2);
  const z=draining?1:-1;
  faded(alpha,()=>{
    // Three transfer notches sit outside the playable grid. They move down on
    // an actual pump stroke, up on actual injection, even if the level capped.
    for(let j=0;j<3;j++){
      const q=calm?.29:(t*1.68)%1,yy=y+z*(4*j-8+q*9);
      cutLine(P[3],1.36,'M'+(edge-3.44)+' '+yy+'l3.44 '+(2.6*z)+' 3.44 '+(-2.6*z))
    }
    const x=b.x+d*(b.w*.5-2);
    const clear=new Path2D();
    clear.rect(b.left-b.a,b.top-38,b.w+2*b.a,b.h+78);
    for(const [pos,p] of Object.entries(s.byCell)){
      const [i,j]=pos.split(',').map(Number);
      if(p&&Math.abs(b.X(i)-x)<44&&Math.abs(b.Y(j)-y)<47)
        clear.rect(b.X(i)-b.a*.49,b.Y(j)-b.b*.49,b.a*.98,b.b*.98)
    }
    g.clip(clear,'evenodd');
    if(!calm)burst(x,y,t-.08,P,9,.62,-1.58,2.61,69);
    flare(x,y,3.41,P);
    const span=Math.min(26,b.a);
    for(let j=0;j<2;j++){
      const col=j?P[4]:P[1];
      streak(col,j?.79:1.92,x,y,x-d*span*.34,y,x-d*span*.49,y-1.86,x-d*span*.56,y)
    }
  })
}

function bellBody(x,y,size,angle,P){
  if(size<=0)return;
  stampAt(x,y,angle,size,size,()=>{
    ring(coal,3.6,0,-9,2.46,3.1);ring(P[3],1.47,0,-9,2.46,3.1);
    face(P[1],[-11,6,-8,3,-7,-4,-4,-8,4,-8,7,-4,8,3,11,6,10,8,-10,8],coal,.94);
    face(P[2],[-9,4,-7,1,-7,-4,-4,-8,3,-8,2,-6,-1,-5,-1,3],null);
    face(P[4],[-6.4,2,-5,-5,-2,-7,-4.4,2],null);
    streak(P[3],1.14,6,-2,7,3,10,5);
    streak(P[4],1.08,-10,5,9,5);
    streak(P[0],.79,-8,3,7,3);streak(P[3],.84,-6,-4,5,-4);
    oval(coal,0,7,10,2.16);ring(P[3],.91,0,7,10,1.9);
    stud(-6*angle,9,2.17,P)
  })
}
function toll({a,e}){
  if(a<0||a>.6)return;
  const [x,y]=heartCentre(liveSides[1-e.side]);
  const P=e.pierce?rust:e.keep?salt:gold;
  const t=calm?.21:a,d=e.side===0?-1:1;
  const dx=x+d*65,dy=y+16;
  const alpha=windowAt(a,.0,.056,.28,calm?.4:.57);
  faded(alpha,()=>stampAt(dx,dy,0,-d,1,()=>{
    halo(P,22,.76);
    bellBody(0,0,1.1,.67*sin(18*t),P);
    if(e.keep)ellipseArc(0,0,15,-1.56,4.56,.86,salt);
    for(let j=0;j<3;j++){
      const q=soft(t,.035+j*.06,.34+j*.06);
      if(q>0&&q<1)faded(1-q,()=>ellipseArc(0,0,13+q*24,-.64,.64,1.46,P))
    }
    if(e.pierce)chipped(rust,9,0,26,1.59,.0);
    if(!e.keep&&!calm)burst(3,7,t-.16,gold,6,.47)
  }))
}
function chime({e,a},front){
  if(a<.08||a>.69)return;
  const t=calm?.13:a-.17,P=e.pierce?rust:e.keep?salt:gold;
  const alpha=windowAt(a,.08,.17,.33,calm?.47:.64);
  faded(alpha,()=>{
    if(!front){
      if(e.keep||e.pierce)seal(e.keep?109:110,0,0,29,P,t+.16,.79,1);
      return
    }
    const x=e.damage?-12:-28;
    at(x,4,1,1,()=>{
      if(!calm)pulse(P,t,16,.78);
      if(e.damage)flare(0,0,2.6+6*bump(t,.07,.14),P);
      else cutLine(salt[4],1,cuts[34]);
      if(!calm)burst(0,0,t,P,7,.48)
    })
  })
}
