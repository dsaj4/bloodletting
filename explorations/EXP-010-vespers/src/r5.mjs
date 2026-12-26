// V. Each cup has its own section through the origin, cavity, foot and applied metal.
// Coordinates here are actual bottle-space units. No icon planes are used for the cups.
export default function edit({both,modify,insert}){
  insert(both,'function sculpt(',forge,adorn);
  modify(both,'function sculpt(x,y,id,f){','function sculpt(x,y,id,f){\n if(id!==6&&id!==7){forge(x,y,id,f);return;}');
  modify(both,'const a=x+s*span,b=x+s*(span-1.65);','const a=x+s*span*(id===8?.65:.76),b=x+s*(span-1.65);');
  modify(both,'prism(x-span-.7,y-8.1,z,span*2+1.4,9,2.47,0x231823);',
    'prism(x-span*.64,y-5.7,z,span*1.28,6.1,2.47,0x231823);');
  modify(both,'prism(x-span,y-7.53,z+1,span*2,.79,2.1,0x966748);',
    'prism(x-span*.66,y-5.2,z+1,span*1.32,.79,2.1,0x5c4539);');
  modify(both,'rivet3(a,y-6.22,z+3,1.7,0x9d6d3e,3);','rivet3(a,y-4.54,z+3,1.37,0x75422d,3);');
  modify(both,'[a,y-6.3,z+3,1.45]','[a,y-4.6,z+3,1.25]');
  modify(both,'[a,y-6.9,z+3,.62]','[a,y-4.9,z+3,.53]');
  modify(both,'0xb7894e,3);','0x955d31,3);');
  modify(both,'0x724331,3);','0x4d342b,3);');
  modify(both,"'0e1419','182029'", "'15202b','293840','425459','71827a','98b2a2','c5dbbb','0e1419','182029'");
  insert('battle','return {render,lengths,cutaway};',silversmith);
  modify('battle','return {render,lengths,cutaway};','return {render,lengths,cutaway,silversmith};');
}
function forge(x,y,id,f){
  const lip=[-5.5,-7,-8.1,-16.1,-7.7,-8.45,0,0,-8.3][id];
  const mouth=[6.8,7.45,10.35,10.1,7.7,10,0,0,22.6][id];
  const deep=[5.5,6,7.8,7.4,6.4,7,0,0,7.45][id];
  const basinX=id===0?-2:0,heel=id===3?23.12:11.68;
  const foot=[4.6,4.3,4,6.5,5,7,0,0,14.1][id];
  const baseX=[-1.37,0,.66,.3,0,0,0,0,.55][id];
  stand(x,y+heel,0,id);
  // y, horizontal radius, depth radius, lateral lean. Bowls are open at the top.
  const profile=[
   [[-4.9,6.8,5.4,-2],[-3.8,7.8,6.8,-2],[-.8,8.7,7.8,-1],
    [2,6.9,6.53,-1.1],[4,4.8,4.2,-1.2],[6,2.95,3,-2.46],[8.9,1.18,1.3,-2]],
   [[-6.67,7,6],[-5.61,7.5,6],[ -3.91,9.7,7.8],[-2.6,10.55,8.16],
    [-.4,10.66,8.1],[1.22,8.67,6.48],[2.8,5.42,4.35],[3.7,1.37,1.6],[9.63,1.18,1.48]],
   [[-7.63,9.7,7.6],[-6.5,10.26,8.24],[-4,9.57,8.55],[-.15,8.45,7.87],
    [2.31,6.92,6.37],[5.6,2.91,2.8,.5],[6,1.8,1.7,.6],[9.55,1.06,1.34,.7]],
   [[-15.8,10,7.33],[-14,9.43,7.9,.29],[-9.9,6.42,5.96,1],[-7.4,6.19,5.71,1.48],
    [-3.71,7.9,7.4,1.57],[.4,10.07,8.72,1.61],[6,10.7,9.12,1.4],
    [10,9.91,8.9,.97],[14,8.86,8,.1],[17.1,6.32,5.7,-.37],[19.6,3.47,4,-.34],[21.8,5,4]],
   [[-7.1,7.44,6.4],[-5.43,9.43,8.08],[-2.23,10.96,9.31],[.84,11.42,9.77],
    [4.63,10.05,8.75],[7.5,6.43,6.48],[9.27,3.26,3.5]],
   [[-8.04,9.88,6.98],[-6.89,10.29,7.21],[-4.23,9.52,7.65],[.36,9.43,7.51],
    [4.73,8.5,7.34],[7.41,5.88,6.62],[9.66,5.76,5.34]],
   null,null,
   [[-7.84,22.47,7.69],[-6.19,21.3,7.5],[-4.49,18.68,6.73],[-2.37,18.18,7.72],
    [.54,20.03,9.1],[3.33,19.1,8.97],[6.7,15.84,7.06],[8.98,11.6,6.23],[10.3,11.3,6.5]]
  ][id];
  const metal=0xb97342,patina=0x533136;
  const sides=[16,20,18,22,18,18,0,0,28][id];
  const dry=[0x283647,0x522d3b,0x4d1326,0x581e36,0x331d35,0x273344,0,0,0x4a1b2e][id];
  const wanted=[0xb6142f,0xbb1f2f,0xcb162a,0xac1830,0x991730,0xab1530,0,0,0xa61929][id];
  const tube=(nodes,r,c,n=7)=>cable(nodes.map(([i,j,k,w])=>[x+i,y+j,k,w]),r,c,4,n);
  const pin=(i,j,k,w,c)=>rivet3(x+i,y+j,k,w,c,4);
  const spin=(u,z,rows,n=20)=>hoops(x+u,z,rows.map(([a,...p])=>[a+y,...p]),4,n);
  // Directional enamel, bevelled facets and a narrow opposite rim.
  function wall(i,j){
    const [v,rx,rz,dx=0]=profile[j],a=TAU*i/sides;
    const s=sin(a),c=cos(a);
    const shine=clamp((s*A-c*B)*.69+(c*A+s*B)*.532);
    const groove=(j%3===2?.905:1);
    const f0=clamp((v-lip)/(heel-lip));
    const light=.36+.59*shine+.44*hilite(s,.62,.16)+.44*hilite(s,-.93,.18);
    const k=light*groove*(1.14-.37*f0)*(enemy?.93:1);
    return project(x+dx+rx*s,y+v,rz*c,0,0,k);
  }
  let prev;
  for(let j=0;j<profile.length;j++){
    const row=Array.from({length:sides+1},(_,i)=>wall(i,j));
    if(prev)link(prev,row,f?wanted:dry,4);
    prev=row;
  }
  // The rim lines up with the original spouts and the simulated meniscus.
  spin(basinX,0,[
    [lip+1.63,mouth-.23,deep,0],
    [lip+1.03,mouth+.42,deep+.16,0x160b16],
    [lip+.52,mouth+.65,deep+.52,0x915338],
    [lip-.31,mouth+.49,deep+.33,id===2?0xb5352b:metal],
    [lip-.77,mouth,deep,0xffcf78],
    [lip-.63,mouth-1.14,deep-.83,0x804337],
    [lip+.49,mouth-1.2,deep-1.06,0x170813],
    [lip+.53,.01,.01,f?0xc10d26:0x0c0913]
  ],sides+4);
  spin(baseX,0,[
    [heel-2.55,foot-.86,3.33,0],[heel-2,foot+.4,4.44,patina],
    [heel-1.56,foot+.69,4.6,metal],[heel-.72,foot+.63,4.48,0x281522],
    [heel-.42,foot,4.25,0x80402d]
  ],16);
  adorn(id,tube,pin,spin,x,y);
}
function adorn(id,tube,pin,spin,x,y){
  const gold=0xe5a64e,rust=0x844531,dark=0x150c19,pearl=0xffe2a9,iron=0x452b35;
  const rib=(pts,col,t=1,segments=7)=>tube(pts.map(([a,b,c,r])=>[a,b,c,r*t]),1,col,segments);
  if(id===0){
    // A raven beak folded from two different alloys. The aperture stays on the left.
    rib([[-1,4,5,.36],[3,.6,6,1.87],[6,-3.2,5,2.36],[11,-7.16,4,1.56],[13.22,-7.32,3,.21]],0xc38036);
    rib([[2,1.8,6,.74],[5,-1.4,6,1.06],[8.7,-3.43,5,1.21],[13.26,-7.3,3.07,.05]],0x37202e);
    rib([[3.8,-2,7,.37],[6.46,-4.25,6.65,.77],[11.25,-7.24,5,.66],[13,-7.44,4,.04]],0xffdf87);
    for(let j=0;j<3;j++){
      const h=3.3*j;
      rib([[-2,4-h*.36,6,.31],[-7,2-h,6,1.38],[-10.8,1-h,3.3,1.57],[-11.7+.82*j,-3-h,2.8,.1]],0x47516a);
      rib([[-8,2.4-h,6,.25],[-11,1-h,4,.49],[-11.8+.8*j,-3-h,3,.03]],0xae8a6b);
    }
    rib([[-9,-4,4,.55],[-3,-2,7.5,1.21],[3.5,-3.7,7.2,1.81],[6,-5.4,5,.2]],dark);
    pin(2.8,-2.05,7.4,1.84,0x4f837e);pin(3,-2.7,8.66,.63,0xc0f6df);
    rib([[-5,9.5,0,.64],[1,5.6,4,.9],[5,1.5,5.1,.36]],gold);
  }
  if(id===1){
    spin(0,0,[[-2,10.72,8.24,0],[-1.2,11.08,8.7,gold],[.2,11,8.58,0x5d2f2c],[.72,10.4,8.21,0xc3803e]]);
    for(const s of [-1,1]){
      rib([[s*9.7,0,1,1.11],[s*10.7,-5,2,1.41],[s*10.26,-8.7,3,.93],[s*9.24,-10.77,4,.06]],0xae6f49);
    }
    for(let j=-2;j<=2;j++){
      const u=j*4.91,h=4.13-1.96*abs(j),d=9.62-j*j*.53;
      const w=j===0?1.13:abs(j)===1?.89:.76;
      pin(u,-1.45,d,1.16,j%2?rust:gold);
      rib([[u,-.74,d,.47],[u+.13,h-.44,d+.6,.4],[u,h+.58,d+.9,.59]],0x995529);
      spin(u,d+1,[[h,1*w,1,0],[h+.85,1.62*w,1.6,0xd89545],[h+2.59,1.57*w,1.62,0xa15b24],
        [h+3.76,2.11*w,2,0xd58a3d],[h+4.18,2.09*w,2.04,0xffcf69],[h+4.89,1.68*w,1.56,0x311824]],12);
      rib([[u-.87*w,h+3.8,d+2.69,.28],[u-.33*w,h+2.54,d+2.4,.33],[u-.78*w,h+1.15,d+2.48,.08]],dark);
      pin(u,h+5.21,d+1.1,.82*w,gold);
    }
  }
  if(id===2){
    // Mismatched fangs in front of the dark well. A curled tube returns to the foot.
    for(const s of [-1,1]){
      const h=s>0?3.62:1.34;
      rib([[s*1.2,5.88,3,.5],[s*8.2,1.2,4,1.24],[s*10,-4,4,1.4],[s*12.67,-9,1.7,1.33],[s*12.24,-11.79,1,.06]],0x9e272d);
      rib([[s*12,-8,1.1,.1],[s*7.38,-6.7,6,2.35],[s*5,-5.74,7.95,2.55],[0,-4.37,9,.86]],dark);
      rib([[s*12,-9.7,2,.21],[s*7.38,-7.69,7.1,1.32],[s*4,-7.28,8.84,1.06],[0,-5.1,10.09,.25]],0x922427);
      rib([[s*6.41,-6.49,8.6,2.4],[s*5.42,-3.8,9.8,2.21],[s*4.4,-.75,9.54,1.51],[s*2.52,h,8.41,.05]],dark);
      rib([[s*6.4,-6.35,9.08,1.91],[s*5.51,-3.81,10.58,1.74],[s*4.39,-.95,10.41,1.14],[s*2.7,h-.31,9.32,.06]],pearl,1,6);
    }
    pin(0,-5.56,10.14,1.52,gold);
    rib([[2,4.43,3,1.04],[-2.5,6.17,3,1.11],[-6.94,5.87,3.18,1.22],[-8.4,7.41,4,.97],
      [-7.7,9.8,4.12,.86],[-4.81,9.8,4,.66],[-5,8.02,4,.04]],0x993b3a);
  }
  if(id===3){
    // A crooked, open thorn. The negative space between the two upper barbs is the mouth.
    spin(.79,0,[[-12.9,8.98,7.81,0],[-11.6,8.31,7.58,0xa16940],[-10.63,7.74,6.86,0x291524],[-9.87,7.34,6.1,gold]]);
    rib([[-11.6,-22.64,4,.08],[-10.7,-17,5,1.94],[-7.12,-12.8,6,2.29],[-4.6,-9.61,6.3,1.42],[3.21,-10.55,6.79,.04]],0x2d1221);
    rib([[-11.6,-22.18,4.64,.18],[-10.36,-17,7,.88],[-7.56,-13.18,8,.68],[-3.47,-10.83,7.4,.11]],0xca6741);
    rib([[3,-8,6,.27],[8,-12,4,1.61],[10.4,-19.3,3,.11]],0xb05f3b);
    rib([[3,18,6,.24],[-5,16.5,7,2.04],[-9.28,12.2,6,2.78],[-9.63,6,5.4,2.16],[-6.89,-2.77,5,2.73],[-6.38,-9.64,4.1,.07]],dark);
    for(let j=0;j<3;j++){
      const y=11.83-j*6.28,k=j<2?0:1;
      rib([[-12.36,y-7.16,4.22,.04],[-10.9+k,y-2.72,6.4,1.45],[-7.3+k,y,7.26,2.07],[-3.2+k,y+1.4,9.49,1.83],
        [1.2,y-.64,10.24,.92],[4-j,y-3.37,9.9,.08]],0x2f0c20);
      rib([[-12.5,y-7,5,.09],[-10,y-2.4,8.3,.76],[-6.7,y,9.12,.62],[-2.7,y+.8,11,.03]],0xae2b35);
    }
    rib([[-5.6,17,7,.52],[.17,18.11,6.8,1.88],[7.9,14.74,5.74,1.04],[10.5,8,6,1.64],[10.7,1.3,5,.18]],0xc27641);
    rib([[4.64,16.45,7,.2],[7.61,11.64,8.2,.93],[7.78,4.11,8.31,1.05],[6.51,.26,7.83,.06]],0xf7ac59);
    rib([[7.52,14.33,6,.14],[11.36,9.03,3,1.98],[12.7,5.01,3,.03]],0x8f3139);
    pin(1,17.97,7.83,1.85,rust);
  }
  if(id===4){
    for(const s of [-1,1]){
      rib([[s*3,8.43,6,.8],[s*9,5.1,6,1.61],[s*11.71,-.68,4,1.23],[s*9,-5,3,.02]],0x663839);
    }
    // Two foremost phalanges read against deliberate black gaps.
    const digits=[
      [[-6,7,5,.3],[-9,2,7,1.5],[-8,-3.68,7,1.42],[-5,-5.54,7,.17]],
      [[-2,7.68,7,.26],[-4.82,1.58,9.43,1.91],[-3.31,-3.15,9.72,1.57],[.76,-5.35,8.86,.18]],
      [[2.11,6,9,.24],[.78,1.4,10.19,1.79],[3.17,-1.71,10.4,1.53],[6.6,-1.41,9.68,.07]],
      [[4,6.9,7.1,.2],[7,4,8,1.34],[6,1.8,7.92,.19]]
    ];
    for(const [j,path] of digits.entries()){
      rib(path,dark,1.53);
      rib(path.map(([i,v,d,r])=>[i,v,d+.88,r]),j<1||j>2?0xc19b7d:pearl,.94,5);
      for(const [i,v,d] of path.slice(1,-1)){
        rib([[i-.96,v+.5,d+2,.22],[i,v,d+2.63,.38],[i+1.23,v-.1,d+1.81,.1]],0x673536);
      }
    }
  }
  if(id===5){
    for(const s of [-1,1]){
      rib([[s*8.8,-6.5,4,.56],[s*10.5,-4.77,5,.82],[s*10.55,2,4,.67],[s*6.97,7.8,4,.3]],0xb88447);
      pin(s*9,3.5,5.64,1.47,gold);
    }
    // The guard sits in front of the liquid. Its broad facets share a single keel.
    const band=[[-6,-4.7,7.7],[-1.2,-5,9.4],[0,-6,9.4],[1.2,-5,9.4],[6,-4.7,7.7],
      [5.65,1.84,8.8],[3.98,4.21,9],[0,7.5,8.97],[-3.98,4.21,9],[-5.65,1.84,8.8],[-6,-4.7,7.7]];
    tube(band,1.26,dark,7);tube(band.map(([i,j,k])=>[i,j,k+.44]),.88,gold,6);
    // Triangles use the same camera as the bowl via a local plate.
    const center=project(x,y+.02,11.27);
    const point=([a,b,c])=>project(x+a,y+b,c+.36);
    for(let j=1;j<band.length;j++){
      const a=band[j-1],b=band[j];
      const colour=j<=2||j>=8?0x77908d:j<5?0xf2edbf:0xc3d5b6;
      tri(point(a),point(b),center,colour,4);
    }
    rib([[0,-5.4,10,.4],[0,.21,11.98,.52],[0,7.15,9.49,.19]],0xf4e5ae);
  }
  if(id===8){
    // The wide urn has turned-under rams' horns, a folded skin and a high centre clasp.
    for(const s of [-1,1]){
      rib([[s*9,8,5,.13],[s*17.5,6,5,1.64],[s*22.4,1.5,4,2.6],[s*21,-3.1,5,1.9],[s*17,-4,6,1.15],[s*16,0,7,.05]],0xbf7441);
      rib([[s*19.65,5.2,6,.38],[s*21.2,1.28,6,1.12],[s*19,-2.65,7,.97],[s*17.92,-.11,7,.09]],dark);
      rib([[s*15,-3.5,7,.65],[s*18,-7.67,5,2.46],[s*23,-10.4,4,1.64],[s*25.46,-12.71,4,.06]],0x682039);
      rib([[s*14.6,-2,8,.39],[s*17.55,-5.1,7,1.12],[s*20.5,-7.7,7,.26]],0xd19156);
      for(let j=0;j<3;j++){
        const pos=3.82*j;
        rib([[s*(1+pos),7.1,8.65,.24],[s*(3.3+pos),5.4,9.53,1.74],[s*(5+pos),2.3,9.6,1.37],[s*(4.05+pos),-.58,9.16,.02]],j===0?iron:dark);
        rib([[s*(2.14+pos),6.71,10.19,.26],[s*(4+pos),4.22,11,.54],[s*(4.94+pos),1.8,11.2,.17]],0x93504a);
      }
      rib([[s*17.8,-4.66,5.86,.51],[s*10.31,-4,8.81,1.23],[s*2.48,-5.4,9.65,1.51],[0,-3.23,10.12,.82]],rust);
    }
    pin(0,-3.41,10.1,2.18,gold);
    pin(0,-3.41,11.85,1.12,0x6c2536);
  }
}
function silversmith(){
  // Six selected solids from the combat scene, depicted with their real taps and patina.
  if(canvas.height!==576)canvas.height=576;
  geometry();
  setup(inkG);rect('#08060a',0,0,512,288);
  const yaw=state.yaw;
  try{
    for(let row=0;row<3;row++){
      state.yaw=row===1?39:10.8;geometry();enemy=false;
      for(let id=0;id<6;id++){
        const x=42+85.6*id,y=47.5+row*96;
        near.fill(-10000);depth.fill(-10000);tag.fill(0);opaque.fill(0);
        forge(0,0,id,row===1?0:1);
        const crop=tileG.createImageData(144,216);
        for(let j=0;j<216;j++)for(let a=0;a<144;a++){
          const n=(j+TY*S-105)*W+TX*S-72+a,q=(a+j*144)*4;
          if(tag[n]!==4)continue;
          if(row===2)crop.data.set([12,7,14,255],q);
          else crop.data.set(opaque.subarray(4*n,4*n+4),q);
        }
        tileG.putImageData(crop,0,0);
        if(row===2)rect('#C59B74',x-42.95,y-47.65,85.96,48*2);
        else glow(x,y,48,47,row===0?'#351F29':'#232032',.84);
        const m=row===2?1.82:id===3?1.79:2.89;
        g.imageSmoothingEnabled=false;
        g.drawImage(tile,0,0,144,216,x-18*m,y-26*m,36*m,54*m);
      }
    }
    impression();ctx.drawImage(study,0,0);
  }finally{state.yaw=yaw;geometry()}
}
