// IV. A punched, arched plate and removable forks, built in the original camera space.
// Each stamped cell is 28 units square. The stand's feet originate at the rear plate.
export default function edit({both,modify,replace,insert}){
  replace(both,backboard,stand,relic);
  modify(both,'else {\n        r=g1=b=(r+g1+b)/3*(.72+.09*fleck+.13*bite)+.7;',
    'else if(k===2){r*=.82;g1*=.80;b*=.84;}else {\n        r=g1=b=(r+g1+b)/3*(.72+.09*fleck+.13*bite)+.7;');
  modify(both,'if(k===3){r*=.72;g1*=.72;b*=.72}', 'if(k===3){r*=.91;g1*=.88;b*=.84}');
  modify(both,'const protect=k===3?.49:1;', 'const protect=k===3?.34:1;');
  modify('battle','const key=[state.yaw,settings.pitch,foe]', 'const key=[state.yaw,settings.pitch,foe,state.bare]');
  modify('battle','inner.fill(-10000);shellMesh();shellMesh(true);rear();',
    'inner.fill(-10000);if(!state.bare){shellMesh();shellMesh(true);rear()}');
  modify('battle','neck();ironwork();glassPass();','if(!state.bare){neck();ironwork();}glassPass();');
  insert('battle','return {render,lengths};',cutaway);
  modify('battle','return {render,lengths};','return {render,lengths,cutaway};');
}
function backboard(pieces,foe){
  const z=-half+5;
  const rack=tex('apse'+foe,150,150,4,()=>{
    rect(gradient(5,3,111,155,'#16151B','#332327','#130F18','#2E2223','#110E14'),0,0,150,150);
    glow(69,82,76,81,'#623C24',.32);
    for(let row=0;row<5;row++)for(let col=0;col<5;col++){
      at(19+28*col,19+28*row,1,1,()=>{
        // The opener and pass-throughs share this rear plane, but no guide line spans open cells.
        const socket='M-13.5 -11L-10 -13.6H10L13.4 -10.7V11L10 13.7H-10L-13.6 10Z';
        const bow='M-12 11L-11.2 -4Q-10 -9 0 -12Q10 -9 11 -4L12 11Z';
        fill('#0C0910',socket);
        line('#3F3435',.91,'M-12.7 -10V9L-9 12.6H9.8L13 10');
        fill(gradient(-11,-9,7,15,'#241F23','#19161D','#100D14','#1D151C'),bow);
        line('#493A35',.58,'M-11 4V-3Q-10 -9 -1 -11M2 -11Q9 -8 10 -5');
        for(const s of [-1,1])at(0,0,s,1,()=>{
          fill('#241C23','M-13 -11H-6L-10 -8L-12 -5Z');
          fill('#0D0A11','M-11 9L-7 5L-6 9H-4V11H-12Z');
          line('#514039',.55,'M-11 10L-7 7L-8 10L-5 11');
        });
        for(let j=0;j<13;j++){
          const x=-10+rnd()*17,y=-9+rnd()*15;
          line(j%2?'#5943444B':'#08050B8B',rnd()*.32+.2,'M'+x+' '+y+'l'+(-rnd()*2)+' '+(2+rnd()*3));
        }
        // Socket for the fork's pivot. Open cells stay low-contrast behind the blood.
        fill('#07060A','M-4 7L-2 5H2L4 7H2V9H-2V7Z');
        line('#403036',.61,'M-3.7 7L-1 9H2L3 8');
      });
    }
    for(let i=0;i<76;i++){
      const x=rnd()*149,y=rnd()*143;
      hatchRun(x,y,-3.5,6,3,1.23,.26,'#07050975',.55);
    }
    for(const [x,y,id] of pieces){
      const a=x+72,b=y-13,h=id===3?31:17,w=id===8?34:16;
      glow(a-2,b+1,w*1.54,h*1.36,'#040207',.87);
      glow(a,b+1,w,h,'#050307',.93);
      glow(a+9,b-11,w*.67,h*.8,'#832321',.15);
    }
    rect(gradient(0,0,149,0,'#0605097C','#05030700','#05040700','#05040980'),0,0,150,150);
  });
  billboard(-75,18,z,150,150,rack,2);
  for(let col=0;col<=5;col++){
    const x=-70+28*col,edge=col===0||col===5;
    prism(x-.61,22,z,.96,143,1.4,edge?0x645049:0x322936,2);
    for(let row=0;row<=5;row++){
      const y=23+28*row;
      const c=(edge||row===5)?0x634535:0x4e3833;
      const point=(u,v,h,k)=>project(x+u,y+v,z+h,0,0,k);
      for(let d of [-1,1]){
        quad(point(0,-2.4,1.3,.97),point(d*1.72,0,.5,d===1?.98:.42),
             point(0,2.4,1.36,.25),point(0,0,2.41,1.21),c,2);
      }
      rivet3(x,y,z+2.11,.62,0x694f39,2);
    }
  }
  for(const sign of [-1,1]){
    const x=74*sign;
    prism(x-1.2,21,z-1,2.52,142,4.1,0x514446,2);
    for(let j=0;j<5;j++){
      const y=37+28*j;
      prism(x-2,y-.78,z,4,1.92,3.6,0x654732,2);
      cable([[x-sign*1.2,y+5,z+3,.52],[x,y,z+4,1.3],[x+sign*1.6,y-6,z+3,.04]],1,0x9a6b41,2);
    }
  }
  prism(-72,166,z,144,2.6,half+18,0x211d22,2);
  for(let i=0;i<6;i++){
    const x=-70+28*i;
    prism(x-.64,165.71,z,1.22,.39,half+17,0x453637,2);
    prism(x-.51,165.71,4,.93,.42,7,0x765338,2);
  }
  for(const [y,h,col] of [[166,.51,0x8c6544],[166.61,.71,0x271c22],[167.49,.42,0x684030]]){
    prism(-70,y,19,140,h,1.4,col,2);
  }
}
function stand(x,bottom,w,id){
  const z=5-half,y=bottom;
  const flat=id===6||id===7;
  const span=flat?6:id===8?15.4:id===3?8.46:7.43;
  prism(x-span-.7,y-8.1,z,span*2+1.4,9,2.47,0x231823);
  prism(x-span,y-7.53,z+1,span*2,.79,2.1,0x966748);
  const width=span+.8;
  for(const s of [-1,1]){
    const a=x+s*span,b=x+s*(span-1.65);
    // A wedge in the plate, a cantilever and the claw that returns over the foot.
    rivet3(a,y-6.22,z+3,1.7,0x9d6d3e,3);
    cable([[a,y-6.3,z+3,1.45],[a+s*1.18,y-4,z+5,.96],[a+s*1.2,y-2,z+12,1.11],
      [a,y-1.4,z+21,.76],[b,y-.53,-2,.95],[b,y-.43,5,.74]],1,0x724331,3);
    cable([[a,y-6.9,z+3,.62],[a+s*1.17,y-5,z+6,.45],[a+s*1.2,y-3.01,z+12,.37],
      [a,y-2.19,z+21,.18]],.3,0xb7894e,3);
    prism(a-1.04,y,z+2,2.05,1.14,half+1,0x59362e,3);
    cable([[a,y+1.4,.3,1.4],[a+s*1.05,y-.6,3,1.11],[a+s*.61,y-3.74,4.7,.87],
      [a-s*.67,y-5.1,5.55,.03]],1,0xa46e3e,3);
    rivet3(a,y+.22,5.7,1.28,0xb97d44,3);
    cable([[a,y+1.36,5.4,.9],[b,y+1.94,7.14,.7],[x+s*1.17,y+2.27,7.78,.22]],1,0x765034,3);
  }
  prism(x-width,y-1.19,-5.96,2*width,1.09,12.84,0x160e19,3);
  prism(x-width+.3,y-.15,5.94,2*width-.6,1.16,1.34,0x815136,3);
  prism(x-width+.77,y-.23,7,2*width-1.54,.38,.47,0xc48a50,3);
  rivet3(x,y+1.29,7.27,1.43,0x7a4a36,3);
  prism(x-.43,y+.14,8.45,.86,2.05,.31,0xdaa468,3);
}
function relic(x,y,type,wet){
  at(x,y,1,1,()=>{
    if(type==='cross'){
      fill('#0b080f','M0 -10L4 -7 3 -3 8 -4 10 0 7 2 3 2 2 7 0 8 -3 6 -3 2 -7 3 -10 0 -8 -4 -3 -3 -4 -7Z');
      ring('#76503C',.94,0,-1,6.85,6.7);
      ring('#2C1C28',.67,0,-1,5.75,5.6);
      for(let j=0;j<4;j++)scope(()=>{
        g.rotate(j*PI/2);
        fill('#825338','M0 -9L2.15 -6L.94 -2L0 -1L-1.34 -2L-2.72 -6Z');
        fill(j===0?'#E3C189':'#AE825B','M0 -8L1.63 -6L0 -3L-2 -6Z');
        line('#553434',.64,'M0 -8V-4');
      });
      fill('#573036','M0 -4L3 0 0 3 -3 0Z');
      fill('#C1955A','M0 -3L1.6 0 0 1.87 -1.82 0Z');
    }else{
      fill('#09070F','M-7 7L-6 -3L0 -10L6 -3L7 7Z');
      line('#82605A',.91,'M-7 7L-6 -3L0 -10L6 -3L7 7Z');
      line('#3D2C34',.69,'M-5 6V-3L0 -8L5 -3V6M-6 7H6');
      line(wet?'#FFBE64':'#8b5442',1.08,'M0 6V-5 M-3 -3L0 0 3 -3M-3 4L0 1 3 4');
      rect('#93664D',-7,7,14,.72);
    }
  });
}
function cutaway(foe=false){
  // A fixed inspection sheet. No camera movement or rack dimensions are added to combat.
  const yaw=state.yaw,view=state.bare;
  if(canvas.height!==576)canvas.height=576;
  try{
    setup(inkG);g.fillStyle='#09060C';g.fillRect(0,0,512,288);
    for(const [x,bare] of [[127,false],[385,true]]){
      state.yaw=35;state.bare=bare;geometry();
      const art=model(foe);
      tileG.putImageData(new ImageData(art.base,W,H),0,0);
      glow(x,155,134,162,'#513133',.4);
      at(x,37,foe?-1.20:1.20,1.20,()=>g.drawImage(tile,-TX,-TY,W/S,H/S));
    }
    impression();ctx.drawImage(study,0,0);
  }finally{state.yaw=yaw;state.bare=view;geometry()}
}
