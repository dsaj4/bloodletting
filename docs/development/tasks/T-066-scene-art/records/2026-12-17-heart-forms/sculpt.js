// Additional pieces live inside T-041's depth renderer. +Z is toward the
// viewer. A glass wall has its own depth layer over the contracting core.
const carmine=21,clot=22,crimson=23,wax=24,bronze=25,tarnish=26,
      fissure=27,marrow=28,sap=29,steel=30,dropRed=31,cold=32;
[
 '100513 280716 520b1e 891324 bb2531 e84037 ff7550 ffbe82 ffe9b2',
 '07040c 140611 270919 410c1c 601025 92162c b93635 de6651 ffbb83',
 '0b0412 240619 470d24 74102c ab1136 cf223e ee3744 f27473 ffc88b',
 '090610 220816 460d20 6c1022 981e24 b3352b d55032 ff9150 ffe098',
 '0c080e 20131a 392125 633529 8c5535 b07a47 e3b170 ffe1a7 fff2d1',
 '09080b 10171b 20272a 2f3833 525441 88875a b0a36b cebb85 f7e9bb',
 '14080a 421713 752412 a03b1b dd6623 f79c33 ffce57 ffe391 fff7ce',
 '290916 560c22 8b1a2e b13637 d14b40 f37457 f5a073 ffc38b ffeeca',
 '0b040a 1e0510 490818 751129 bb2830 e9443d ff9866 ffd4a6 fff5c8',
 '0a0710 191820 2b2930 413a3b 665d52 9b8c70 bfb499 e9dabe fff3da',
 '250415 580815 840d1a ae1221 dd1522 ff3928 ff6331 ffa344 fff4cc',
 '070911 0d1520 212b33 314348 61777a 95aaa5 c6d4c3 efe2ba f7f9da'
].forEach((r,i)=>palette[21+i]=ramp(r));
let living=null;
function engrave(q,m,x,y,z,i,j,d,edge,rim,gloss,grain){
  const hot=pow(Math.max(0,gloss),70),cut=pow(Math.max(0,.63*x-.28*y+.726*z),56);
  const wet=(m>=21&&m<=24)||m===marrow||m===sap||m===plum||m===blood;
  if(wet){
    // A wide, warm light through the wall and two narrow hand-cut wet glints.
    const face=m<=16?q+.035:q*.735-.05;
    const edgeLight=pow(Math.max(0,-.77*x-.53*y+.32*z),5);
    const u=(i-ox)/scale,v=(j-oy)/scale;
    // Scored facets wrap toward the tip. Group cuts in pairs and leave the
    // crest of the form intact. Do not allow screen noise to crawl on it.
    const dir=(living.n===1?Math.sign(u)*-.48:.49),r=u+dir*v+.013*v*v+.13*d;
    const score=Math.cos(r*3.73)+.32*Math.sin(r*1.53)+.33*cos(.7*v);
    const blade=(score>.93&&q<.74&&m!==marrow)?.086:0;
    const graincut=sin(2.94*(v+.44*u)+.21*d);
    q=face+.29*hot+.21*cut+.102*edgeLight+.008*grain-blade-(q<.56&&graincut>.77?.055:0);
    if(hot>.63&&graincut>.39)q+=.18;
    if(m===wax&&v<-4)q-=.034;
    q-=living.low*(.054+.115*(1-z))+.078*living.impact*(1-z);
    if(m===clot)q-=.015;
    if(m===wax)q+=.013;
    if(m===marrow)q+=.084;
    if(living.n===2)q+=living.pressure*.058*(.2+z);
  }
  if(m===bronze||m===tarnish||m===steel||m===cold){
    q=-.021+q*.80+.10*cos(15*(x-y))+.019*grain+.19*hot;
    if(m===tarnish)q-=.072;
  }
  if(m===fissure){
    const level=(j-oy)/(scale*38)+.5;
    q=.004+.39*q+.18*hot+living.pressure*(.33+.23*hilite(level,living.sweep,.28))+.016*grain;
  }
  if(m===dropRed)q=.19+.59*q+.14*hot;
  if(m===black)q*=.38;
  return q
}
function vitreous(n,i,j,z,r,g,b,a,tag){
  const dx=diff(film[n-1],z,film[n+1])*scale;
  const dy=diff(film[n-size],z,film[n+size])*scale;
  const nz=1/Math.sqrt(1+dx*dx+dy*dy),nx=-dx*nz,ny=-dy*nz;
  const rim=pow(1-nz,1.55);
  const bevel=Math.min(film[n-1],film[n+1],film[n-size],film[n+size])===voidZ;
  const bar=hilite(nx-.16*ny,.61,.098)*hilite(ny,-.26,.75);
  const light=pow(clamp(.54*nx-.56*ny+.628*nz),38);
  const streak=bar*(.63+.27*sin((i+2*j)/scale));
  const other=pow(clamp(-.68*nx-.43*ny+.59*nz),25);
  const silver=clamp(Math.round((.59*rim+light+streak+.84*other+
    .74*hilite(nx,-.79,.105)*hilite(ny,.18,.68)+.28*hilite(ny,.83,.12))*6)/6);
  const u=(i-ox)/scale,v=(j-oy)/scale,gleam=bevel?.48:0;
  const edge=bevel?(.5+.38*sin(.38*v-.2*u)):0;
  const strength=clamp(.115+.4*rim+.89*silver+gleam+(tag===53?.17:0));
  const f=a/255*(1-strength),h=f+strength;
  // Leave a deep central window. Split the highlight over the thick edge.
  const t=clamp(silver+edge+.27*rim);
  return [(r*f+(27+223*t)*strength)/h,(g*f+(61+196*t)*strength)/h,(b*f+(74+171*t)*strength)/h,255*h]
}

function specimen(p,yaw,res,rig){
  const {side,cycle,tide,glass,impact,recoil,n}=p;
  const enemy=side<0,split=n===1,heavy=n===2;
  const armor=enemy?steel:bronze,edge=enemy?cold:gold;
  const {ordinary,first,second,slowBeat}=p;
  const time=tide/30;
  const load=tide<0?0:soft(time,0,.5)*(1-soft(time,.52,.7));
  const hammer=tide<0?0:hilite(time,.68,.163)+.46*hilite(time,.972,.162);
  const pressure=tide<0?0:soft(time,0,.46)*(1-.48*soft(time,.72,1.03))*(1-soft(time,1.49,2));
  const pulse=heavy?slowBeat*(1-load)*(1-.7*pressure)+hammer*1.68:
    split?.68*(first+second):ordinary;
  const rise=heavy?1.4*load-1.9*hammer+slowBeat*.48:pulse*.28;
  living={...p,pressure,sweep:tide<0?0:Math.min(1,time*1.38)};
  init(83,85,yaw,.107,res,355);
  glassAlpha=1;
  // A hanging mass can yaw on its links. Both tips remain fixed to the
  // throat of the bottle. Dampen any lateral kick near the glass ends.
  const hinge=([x,y,z],skin=true)=>{
    const pin=1-soft(y,9,22);
    const force=impact*hilite(x,10,13)*hilite(y,1.6,12)*soft(z,0,9);
    const twist=(split?.029:heavy?-.055:.145)+.024*pulse+.067*recoil;
    const a=spin([x+(skin?-force*1.32:0),y,z-(skin?force*3.45:0)],twist*pin);
    return [side*(a[0]+recoil*pin*2.35),a[1]+(rise+.58*recoil)*pin,a[2]]
  };
  const mount=v=>hinge(v,false);
  const point=q=>hinge(q);
  const stem=(ps,rs,m,n=8)=>pipe(ps.map(point),rs,m,n);
  const wire=(ps,rs,m,n=6)=>pipe(ps.map(mount),rs,m,n);
  const knob=(at,r,m=armor,stretch=1)=>stone(mount(at),r,m,stretch);
  function branch(ps,rs,m,cut=true){
    const q=ps.map(point);
    pipe(q,rs,m,12);
    if(!cut)return;
    const tip=q.at(-1),axis=unit(sub(tip,q.at(-2))),w=unit(across(axis,[0,0,1]));
    const h=across(w,axis),r=rs.at(-1);
    disk(tip,w,h,r*.96,.44,m===clot?crimson:marrow,14,5);
    disk(add(tip,mul(axis,-.81)),w,h,r*1.02,.28,clot,14,5);
    pipe([tip,add(tip,mul(axis,.1))],r*.78,black,11)
  }
  // Cross-sections measured down a ventricle. Loft rather than flatten:
  // grooves, arterioles and the contact of each brace share this parameterization.
  function wall(rows,tone,contract,style=0){
    const first=rows[0][0],last=rows.at(-1)[0];
    function contour(y,a,lift=0){
      y=Math.max(first,Math.min(last,y));
      let j=1;while(rows[j][0]<y&&j<rows.length-1)j++;
      const A=rows[j-1],B=rows[j],t=(y-A[0])/(B[0]-A[0]);
      const get=k=>(A[k]||0)*(1-t)+(B[k]||0)*t;
      const centre=get(3),deep=get(4);
      const form=hilite(y,2,21),free=1-soft(y,10,20);
      const twist=style===2?a-.016*y:style===1?a+.042*y:a+.043*y-.12;
      const furrow=style===2?.082*pow(.5+.5*cos(twist*7-.2),5):
        style===1?.064*pow(.5+.5*cos(twist*5),9):
        .128*pow(.5+.5*cos(twist),49)+.06*pow(.5+.5*cos(twist*3-1),12);
      const solid=tone>=51;
      const delta=solid?1:1+.019*sin(twist*4)+.017*cos(7*twist)-furrow-
        form*(contract*.133+p.low*.04)+(heavy?.081*load*form:0);
      const x=centre+sin(a)*(get(1)*delta+lift),z=deep+cos(a)*(get(2)*delta+lift);
      const u=(solid?0:contract)*free*(1.41-.34*sin(a))*(.97-.023*y);
      return point([x,y+u,z])
    }
    grid(style===2?64:40,rows.length*2,(a,v)=>contour(first+v*(last-first),TAU*a),tone);
    return contour
  }
  function scar(surface,y,h,a,b,width,m,curve=0,elev=.12,tip=.86){
    const path=t=>surface(y+(h-y)*t,a+(b-a)*t+curve*sin(t*PI),elev);
    const w=t=>.041+width*pow(Math.max(0,sin(t*PI)),tip);
    vein(Math.max(5,Math.ceil(abs(y-h)*.59+abs(a-b)*4)),path,w,m,5)
  }
  function fork(surface,y,h,a,b,width,m,curl=0,elev=.2){
    const path=t=>surface(y+(h-y)*t,a+(b-a)*t+curl*sin(t*PI),elev);
    vein(Math.max(6,Math.ceil(abs(y-h)*.69+abs(a-b)*6)),path,
         t=>.053+width*pow(1-t,.79),m,6)
  }
  function lumen(f,r){
    const x=f*rig.fork,ring=(y,b,w,m)=>disk(mount([x,y,0]),[1,0,0],[0,0,1],b,w,m,18,6);
    // A short transparent spout. The connecting fluid starts under its lower ferrule.
    const end=23.95;
    wire([[x,16,0],[x,20,0],[x,end+.05,0]],[r*.79,r*.56,r*.39],dropRed,10);
    wire([[x,17.4,0],[x,20.65,0],[x,22.76,0],[x,end,0]],[r,r*.85,r*.59,r*.49],53,14);
    ring(18.2,r*1.05,.68,armor);ring(19.38,r*.96,.38,edge);
    ring(23.68,r*.47,.26,glass?cold:steel);
    for(const s of [-1,1])wire([[x+r*.69*s,19.45,1],[x+r*.56*s,21.4,r*.5],[x+r*.35*s,23.7,.37*r]],
      [.57,.40,.09],split?edge:cold)
  }

  function natural(){
    // The traditional arterial arch, pushed off-centre by a slanting
    // pulmonary trunk. The silhouette is fuller at the right, bent into the stem.
    const shell=wall([[-16.9,.4,1,-1.6],[-15.7,8,7,-1],[-13.5,14,10],
      [-10.1,17.6,13,.3],[-6.3,18.85,14.5,.08],[-2.1,18.68,14.32,-.55],
      [2.8,16.5,13.6,-1],[7.85,13.39,11,-1.42],[12.3,9.56,8.8,-1.81],
      [15.9,6.18,6,-1.55],[18.8,3.65,3.46,-.44],[19.2,2.48,2.55,0]],carmine,pulse);
    // Three oblique sheets of muscle, with fine parallel cuts branching out of the deep sulci.
    for(const a of [-2.1,-1.24,.08,1.28,2.13,3.15]){
      scar(shell,-9,16.4,a+.56,a-.66,.88,clot,.06,-.02);
      scar(shell,-7,13,a+.45,a-.37,.36,black,.103,.18);
      scar(shell,-6,14,a+.57,a-.32,.38,marrow,.14,.18);
      scar(shell,.1,14.6,a+.38,a+.026,.48,clot,-.095,.12);
      for(let j=0;j<3;j++)
        scar(shell,2.5+j*1.55,4.1+j*1.46,a-.004-.079*j,a-.39-.095*j,.19,clot,-.03,.1)
    }
    // The coronary artery wraps around the front and sinks under the upper flesh.
    scar(shell,-10,2.7,1.72,-1.36,1.15,clot,-.33,.03);
    scar(shell,-9.6,1.3,1.54,-1.24,.63,crimson,-.32,.61);
    fork(shell,-3.8,7,.13,-.51,.75,clot,.15);
    fork(shell,-1.0,4.8,.082,.46,.47,clot,-.11);
    fork(shell,-7,-1,.57,1.31,.55,clot,.09);
    // A shallow tributary splits around the full cheek, then vanishes
    // in the diagonal groove. The shadow is wider than the raised skin.
    for(const [y,h,a,b,r,c] of [[-2,10,-.36,-.72,.51,.145], [2,8,-.38,-.19,.37,-.12],
       [-.66,8.51,-.66,-1.46,.63,-.07],[.53,5.41,-.79,-.8,.37,-.12],
       [-4,6,.54,.88,.72,-.11],[.47,9.61,.58,.39,.49,.12],[-.2,3.33,.61,1.12,.41,.03]]){
      fork(shell,y,h,a,b,r+.22,clot,c,.05);
      fork(shell,y,h,a+.02,b+.029,r*.62,marrow,c,.53)
    }
    branch([[-6,-10,0],[-8,-15,0],[-8,-18.3,0],[-7,-21.4,-.5],[-4,-23.3,-1.4],
      [-.5,-23.84,-1.5],[4,-23.11,-1.4],[7.7,-20,-1],[8.9,-16,-.8],[9,-11,-2]],
      [4.36,4.24,4,3.92,3.9,3.86,4.1,4.3,4.62,5.6],carmine,false);
    branch([[-4.2,-23,-1],[-5,-26,-1],[-7,-29.5,.4]],[2.2,1.76,1.9],clot);
    branch([[.7,-23,-2],[.9,-27,-2],[.58,-30.1,.15]],[2.48,1.95,1.76],carmine);
    branch([[4.6,-21,-1],[6.4,-25,.2],[7.6,-27.6,1]],[2.1,1.45,1.54],clot);
    branch([[-6,-7,8.6],[-11,-12.1,6.5],[-13.1,-17.6,6.1],[-15.85,-20.1,7.3]],
      [4.6,3.93,3.01,3.18],clot);
    branch([[.2,-3.9,9.3],[.31,-8.66,10.82],[1.73,-13.24,10.7],[4.96,-16,8.9],
      [8.7,-16.6,7.9],[12.6,-16.82,6.1],[16,-18.54,8]], [5.11,4.35,4.22,3.9,3.44,2.74,2.9],carmine);
    branch([[-9,-5.8,9],[-7.8,-10,10.7],[-4.9,-13.22,9.67],[-.3,-16.18,8.7]],
      [4.16,3.68,3.22,.86],crimson,false);
    stem([[-1.5,-5.1,13.73],[-1.1,-10.95,14.65],[1.6,-14,14.2],[5,-15.9,12.6]],[.55,.76,.56,.06],clot);
    stem([[2,-9.7,14.37],[4,-13.1,13.5],[9.6,-15.7,10.6]],[.2,.43,.06],marrow);
    stem([[-10,-16,3.51],[-8.36,-20.6,3.07],[-4.71,-22.08,3.01],[1,-22.28,2.3]],
      [.19,.47,.29,.07],clot);
    stem([[-9.82,-17,3.9],[-8.21,-21,3.29],[-5.32,-22.51,3.49]], [.18,.45,.05],marrow);
    lumen(0,3.42)
  }

  function bifid(){
    // Two pointed chambers with a shared root and a negative space below it.
    // The two pressures overlap. Each duct is continuously fed by its own valve.
    branch([[-11,-9,-3],[-10,-18,-3],[-6,-21,-3],[-1,-21.7,-4],[5,-20,-3],[9,-17,-2],[11,-11,-1]],
      [3.5,3.44,3.3,3.64,3.5,3.85,4.3],clot,false);
    orb(point([0,-9.71,-2]),9.5,9,8.61,clot,0,16,9);
    branch([[-6,-11,4],[-5,-15.3,5],[-6.3,-18.8,4.3],[-4.7,-22.6,4.1],
      [-.14,-23.8,4],[3.7,-21.7,5.3],[5,-16.8,5.74],[7,-10,5]],
      [3.41,3.38,3.2,3.32,3.5,3.26,3.21,4.54],crimson,false);
    branch([[0,-21.2,3],[-1.8,-24.3,3],[-.4,-27.16,5.61]],[2.54,2.15,1.57],clot);
    for(const f of [-1,1]){
      const beat=f<0?first:second;
      const profile=[[-16.75,.22,.68,7.45],[-15.6,5.1,6.1,7.71],[-12.8,8.3,9,8.95],
        [-8.63,10.1,11.89,10.05],[-4.4,11.21,12.24,10.08],[.45,11.2,11.62,10.83],
        [5.1,9.97,10.28,11.73],[9.8,8.15,8.44,13.18],[13.65,5.39,5.44,14.08],
        [16,3.87,4,13.74],[19.37,2.18,2.34,rig.fork]]
        .map(([y,x,z,c])=>[y,x,z,c*f,f*.32]);
      const scale=glass?.61:1;
      const muscle=wall(profile.map(([y,x,z,c,d])=>[y,x*scale,z*scale,c,d]),glass?sap:crimson,beat*1.12,1);
      const s=(y,h,a,b,w,t,curve=0,lift=.17)=>scar(muscle,y,h,a*f,b*f,w,t,f*curve,lift);
      s(-14.4,16,-.38,.04,1.12,clot,-.53,.04);
      s(-11.4,16,-.43,.13,.44,marrow,-.40);
      s(-11,16.7,-.24,.82,.77,clot,.16);
      s(-10.1,14.35,-.2,.83,.32,black,.24);
      s(-11,12.33,.71,1.29,.68,clot,.43);
      s(-7,10,.58,1.11,.36,marrow,.19);
      s(-8.8,8,-.49,-1.42,.5,clot,.17);
      s(-3.7,4,.69,.1,.36,clot,-.21);
      for(let i=0;i<4;i++)s(.2+i*1.48,1.8+i*1.63,-.47+i*.1,-.14+i*.118,.21,clot,-.06);
      for(const [a,b,y,h,c] of [[.41,-.065,-9,2,-.1],[.6,1.26,-12,-3,.16],[.125,.46,-3,8,-.066]]){
        fork(muscle,y,h,a*f,b*f,.67,clot,c*f);
        fork(muscle,y,h,(a+.024)*f,b*f,.34,glass?dropRed:marrow,c*f,.62)
      }
      if(glass){
        // Rigid, blown covers over shrunken muscle sacs. The wall and the
        // contents have independent depths. Each little bubble is a solid.
        const shell=wall(profile,52,0,1);
        for(const [a,b] of [[-1.09,-1.0],[.79,1.17],[2,2.8],[-2.9,-3.1]]){
          scar(shell,-13,14,a*f,b*f,.39,cold,.13,.04);
          scar(shell,-10,-3,(a+.06)*f,(b-.04)*f,.23,frost,.075,.15)
        }
        scar(shell,-11.14,-5.9,-.41*f,-.71*f,.44,frost,-.14,.03);
        scar(shell,-4.54,-2.16,-.72*f,-.7*f,.36,cold,-.03,.08);
        scar(shell,-2.11,6.32,.74*f,.82*f,.34,cold,-.01,.08);
        scar(shell,6.71,11.27,.82*f,.74*f,.24,frost,-.006,.02);
        for(let i=0;i<3;i++){
          const w=(cycle+i*.342+(f+1)*.094)%1;
          const bubble=shell(11-20*w,f*(.28+.25*sin(6*w)-i*.23),-.97);
          const r=.61+.46*sin(PI*w);
          orb(bubble,r*.87,r,r*.91,cold,0,7,5);
          orb(add(bubble,[.25,-.35,.65]),.3,.3,.3,frost,0,6,4)
        }
      }
      // Upper branches sweep apart, then roll inward. Each ends in a near-black oval.
      const neck=[[f*11,-10,1],[f*13.5,-15.35,1],[f*14.1,-20.1,.77],[f*12.42,-23.47,.76],
        [f*9.5,-26.3,1.4],[f*8.66,-29.9,3.2]];
      if(glass){
        stem(neck,[4.57,4.25,3.81,3.52,3.19,3.05],53,14);
        stem(neck,[2.35,1.91,1.69,1.7,1.38,1.2],dropRed,10);
        for(const y of [-20,-29.63]){
          const tip=neck[y===-20?2:5];
          disk(point(tip),[1,0,0],[0,.39,.92],y===-20?4:3.12,.53,cold,16,6)
        }
      }else branch(neck,[4.56,3.86,3.52,3.09,2.49,2.25],crimson);
      branch([[f*8,-8.5,5],[f*6,-14.45,7],[f*4.3,-18.18,7.3],[f*3.75,-21.92,6.32],
       [f*5.27,-25.35,5.1]],[4.73,3.68,3.16,2.04,1.51],clot);
      branch([[f*16,-11,3],[f*18,-15.63,1.3],[f*21,-20.62,2.61]],[3.3,2.35,1.17],clot);
      // Three narrow sutures hold the septum. Their ends disappear into the lobes.
      for(let i=0;i<3;i++){
        const v=i*2.2;
        wire([[f*5.36,-12.23+v,10.35],[f*2.61,-10.81+v,10.62],[0,-11.52+v,10.47]],
          [.61,.43,.36],i===1?edge:armor);
      }
      wire([[f*3.37,-14,8.2],[f*2.54,-10.26,10.54],[f*3.82,-5.66,10.25],[f*6.11,-3.75,9.85]],
        [.12,.81,.61,.1],armor);
      lumen(f,2.74)
    }
  }

  function great(){
    // Deep lower ventricle. The load rests on two low forks instead of a
    // literal bell rim. The engraved bronze follows living, branching vessels.
    const sh=wall([[-18.36,2,1],[-16.7,9.31,9.71],[-13.89,14.1,13.25,-.35],
      [-10,16.52,15.21,-1],[-4.52,19.95,16.32,-.65],[2,22.16,17,.11],
      [6.6,23.35,16.23,.67],[10.5,22.62,15.14,.3],[13.72,19.7,12.73,-.32],
      [16,14.34,10.95],[18.4,7.3,7.27],[19.1,4.89,5.21]],wax,pulse,2);
    for(let j=-3;j<=3;j++){
      const a=j*TAU/7;
      scar(sh,-14,17.7,a-.31,a+.27,1.29,clot,-.07,-.12);
      scar(sh,-12,15.6,a-.286,a+.24,.54,black,-.07,.48);
      scar(sh,-11,16.9,a-.19,a+.36,.53,marrow,-.10,.09);
      scar(sh,-6,14.8,a+.47,a+.51,.72,clot,-.14,.04);
      for(let i=0;i<4;i++)scar(sh,5+i*1.44,6.62+i*1.32,a+.35,a+.58,.21,clot,0,.15);
    }
    // Copper-coloured arterioles rooted below the great vessels. A raised
    // outer bank casts a shadow even when the vein is cold.
    function trunk(path,r){
      for(const [material,offset,width] of [[clot,.05,1.57],[tarnish,.37,1.20],[fissure,.78,.74]]){
        const points=[],radii=[];
        for(let j=1;j<path.length;j++){
          const [y,a]=path[j-1],[h,b]=path[j];
          const steps=Math.ceil(Math.hypot(y-h,19*(b-a))/1.1);
          for(let k=0;k<steps;k++){
            const v=k/steps,w=(j-1+v)/(path.length-1);
            const angle=a+(b-a)*v+.0165*sin(17*w+a*2.31);
            points.push(sh(y+(h-y)*v,angle,offset*(1-.58*w)));
            radii.push(.052+r*width*(1-w*.88)*(.93+.13*sin(2.7*j+v)))
          }
        }
        pipe(points,radii,material,5)
      }
    }
    trunk([[-12,-.22],[-7,-.19],[-4,-.04],[-.5,-.1],[3,-.28],[7,-.22],[9,-.35],[13,-.38],[17,-.26]],1.36);
    trunk([[-7,-.19],[-4,-.42],[-2,-.68],[1,-.76],[3,-1.08],[6,-1.22],[6.6,-1.51]],1.08);
    trunk([[-2,-.68],[-4,-.9],[-4.3,-1.15],[-9,-1.48]],.76);
    trunk([[1,-.78],[4,-.66],[6,-.87],[8,-.83],[11,-1.09]],.74);
    trunk([[3,-.29],[4.54,-.49],[7,-.6],[10,-.59],[14,-.85]],.69);
    trunk([[-4,-.04],[-4,.22],[-1,.36],[0,.63],[3.6,.73],[5,.93],[9,.97],[12,1.13]],1.18);
    trunk([[-1,.36],[2,.25],[5,.32],[8,.22],[10,.37],[12,.34],[16,.16]],1.04);
    trunk([[0,.63],[-1.68,.84],[-1,1.03],[-4,1.35]],.87);
    trunk([[3.6,.73],[3.45,1.07],[6,1.27],[6.84,1.52]],.74);
    trunk([[5,.32],[7,.55],[11,.71],[12.6,.63]],.63);
    trunk([[9,-.35],[12,-.09],[14,.11],[17,.21]],.61);
    for(const f of [-1,1]){
      branch([[f*10,-11,0],[f*11.6,-17.2,3],[f*11.51,-20.9,3.3],[f*9.43,-23.4,2.54],
        [f*7.9,-25,2.6],[f*8.6,-27.4+f,4.23]],[5.96,5.52,4.97,4.2,3.47,3.28],clot);
      branch([[f*11,-10,4],[f*14.5,-11.6,4.7],[f*17.3,-15,6.15]],
        [4.8,3.82,3.12],wax);
    }
    branch([[-6,-9,10],[-7.4,-15.3,9.87],[-6,-19,9.22],[-2.4,-21.9,8.47],
      [2,-21.46,9.65],[6,-18.32,9.4],[7,-10.1,9]],[5.2,4.83,4.3,4.2,4,4.5,5.64],wax,false);
    branch([[-2.2,-7.89,13.49],[.7,-11.85,12.7],[4.7,-14.6,12.1],[9.53,-14.44,11.21],[12.87,-17.01,11.62]],[3.64,3.71,3.03,2.83,2.49],clot);
    branch([[-1.6,-24,2],[.55,-27.22,.22],[-1,-30.2,2.7]],[2.52,2.14,2.15],wax);
    stem([[-10.1,-15.6,10.55],[-6.6,-20.2,11.87],[-2.3,-21.06,12.84],[.2,-21.64,12.11]],
      [.39,.76,.56,.04],clot);
    stem([[-9.1,-15.53,12.83],[-5.2,-17.3,13],[-3.8,-20.2,12.45]],[.11,.52,.2],marrow);
    lumen(0,5.66);
    for(let k=-1;k<=1;k++)wire([[k*3.85,16.62,8.54],[k*3.21,18.93,6.42],[k*2.14,21.61,4.36]],
        [.95,1.01,.14],k===0?edge:armor)
  }

  function hang(){
    const width=heavy?23:split?21:18;
    for(const f of [-1,1]){
      const at=(x,y,z)=>[x*f,y,z];
      const end=at(width,-12.73,2.7);
      const link=(origin,ceiling,weight)=>{
        const base=mount(origin),anchor=[side*ceiling[0],ceiling[1],ceiling[2]];
        const dir=unit(sub(anchor,base)),length=mag(sub(anchor,base));
        for(let j=0;j<Math.ceil(length/4.46);j++){
          const p=add(base,mul(dir,4.46*j));
          const acrossWire=spin([1,0,0],j%2?1.23:.08);
          disk(p,mul(acrossWire,1.21*weight),mul(dir,2.86),1,.53*weight,j%2?iron:armor,10,5)
        }
      };
      link(end,at(width+11,-51,-1.36),heavy?1.28:1);
      if(heavy)link(at(17,-17.5,-6.3),at(15,-50,-10),.84);
      const rods=heavy?
        [[5.4,18.2,4.1],[14.7,16.51,8.22],[21,13.71,8.4],[25.4,8,4.91],
         [25.84,3.24,4.17],[23.16,-9.9,3.32],[width,-12.73,2.7],[16.7,-18.1,-4.73],[9,-14,-11]]:
        split?
        [[13,18.7,2.9],[17.89,13.35,5.11],[21.5,7,6.6],[23.46,-1.48,5.39],
         [22.1,-7.94,5.6],[21,-12.73,2.7],[15,-16.2,-4.8],[8.46,-13,-6]]:
        [[2.2,18.65,1.55],[9.9,15,5.83],[17.5,7,6.56],[20.3,1,4.62],[21,-5.7,3.67],
         [18,-12.73,2.7],[14,-15,-4],[11,-12,-8]];
      const band=rods.map(([x,y,z])=>at(x,y,z));
      const size=heavy?[.61,1.44,2.26,2.1,1.89,1.6,1.36,1.25,.3]:
        [.33,.56,.76,1.32,1.62,1.28,1.1,.24];
      wire(band,size,armor,7);
      wire(band.slice(1,-1).map(v=>add(v,[0,.0,1.05])),size.slice(1,-1).map(x=>x*.36),edge);
      for(const j of (heavy?[2,4,6]:[3,5])){
        const v=band[j];
        knob(v,heavy?2.51:1.91,armor,1.21);
        knob(add(v,[0,0,1.39]),heavy?1.73:1.22,edge,1.08);
        knob(add(v,[0,0,2.5]),heavy?1.05:.69,heavy?tarnish:enemy?clot:lens);
      }
      if(heavy){
        wire([at(25.4,8,6),at(21.6,9.76,10),at(15.6,11.6,13.94),at(12.8,10.2,15.31)],
          [1.29,1.65,1.24,.09],armor);
        wire([at(23.9,6.32,7.7),at(19.4,8.7,11.63),at(17.4,10.9,13.6)],[.09,.76,.66],edge);
        link(at(22.35,10.4,5.88),at(33,-50,2),.83);
        wire([at(23,-10,2),at(21,-5,6),at(18,-2.6,10),at(17,1.6,10.5)],
          [1.2,1.08,.94,.18],tarnish);
      }
      if(enemy){
        const tip=[at(9,-13,-7),at(14,-18,-7),at(17,-24,-6),at(17.6,-28,-6),at(16.7,-31,-4)];
        wire(tip,[3.3,2.8,1.73,1,.05],horn);
        wire([tip[1],at(18.9,-18.74,-7),at(22,-21,-6)],[1.3,.71,.05],steel)
      }
    }
  }
  if(split)bifid();else if(heavy)great();else natural();
  hang();
  finish(0,35.2);
  living=null
}
