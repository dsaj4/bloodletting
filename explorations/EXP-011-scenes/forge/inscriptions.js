// Engravings cut into the mantle. Each mark has a dark bevel, hot walls
// and an incandescent hairline. Coordinates here are local to the pen.
const Inscriptions=(()=>{
  const cuts=[
    'M-5 -6L0 -1L5 -6 M0 -1V7L-4 3 M0 -7v2',
    'M-6 -4L0 -7L5 -3L-2 2V7 M3 2V5',
    'M-4 6L0 -7L4 6 M-5 1H5 M0 4V7',
    'M-5 -6V1L0 6L5 1V-6 M-1 -7V1L2 -1',
    'M-4 -6L3 -2L-4 3V7 M1 3L5 6 M4 -6v1',
    'M0 -7V7 M-5 -1L0 -5L5 -1L0 3Z M-5 5v2',
    'M-6 1L-1 -5V6L5 -1 M4 -7V-4',
    'M-5 -5L4 -7L-4 0L4 5L-5 7 M2 -1h3',
    'M0 7V-7L5 -3L0 1 M-5 -5V1L0 5',
    'M-5 6L-3 -6L3 6L5 -6 M-5 2H5',
    'M-5 -6L0 -2L5 -6 M-5 0L0 4L5 0 M0 -2V7',
    'M-5 -4L0 -7L5 -4V1L-3 7V1L1 -2',
    'M-6 -6L0 -4L6 -6 M-2 -3L0 7L3 -4 M-6 1H6',
    'M-5 -7L-2 -4V6L-6 2 M-2 -4L5 -7L2 -2L5 4L2 6',
    'M-4 -7L0 -3V7L4 3 M-5 -1L0 3L5 -2 M4 -6v2',
    'M-5 -6V5L4 -2V7 M-5 -6L3 -3 M-6 7h3',
    'M-5 7L-1 -7L5 7L0 4Z M-5 -4H4',
    'M-5 -4L0 -7L5 -4L0 5Z M0 -3V7 M-6 2v2 M6 2v2',
    'M-5 -3L-1 -6V6L5 1L1 -3 M3 -7V-5',
    'M-4 -7L4 -4L-4 1L4 6 M-4 7V4 M0 -7V7',
    // Tall ligatures on the median ridge.
    'M0 -8L4 2L0 7L-4 2Z M0 -3V4 M-6 -4L-5 2 M6 -4L5 2',
    'M0 -8V7 M-5 -6L0 -1L5 -6 M-6 -1L0 4L6 -1 M-5 3L0 7L5 3',
    'M-6 -2L0 -6L6 -2L0 4Z M0 -8V8 M-5 -6V3L0 6L5 3V-6'
  ];
  const dry=['#852535','#be3622','#ff601b','#ff9630','#ffcd66','#fff1a8'];
  const atlas=document.createElement('canvas'),unit=60;
  atlas.width=unit*cuts.length;atlas.height=unit*dry.length;
  const pen=atlas.getContext('2d');
  pen.lineJoin='bevel';pen.lineCap='square';
  cuts.forEach((d,i)=>{
    const path=new Path2D(d);
    dry.forEach((col,k)=>{
      pen.setTransform(2.5,0,0,2.5,unit*(i+.5),unit*(k+.5));
      for(const [w,fill] of [[6.8,'#ea200e29'],[3.5,k<2?'#580b13':'#bc260ef2'],[1.65,col]]){
        pen.strokeStyle=fill;pen.lineWidth=w;pen.stroke(path)
      }
    })
  });
  const tile=document.createElement('canvas');tile.width=720;tile.height=474;
  const ctx=tile.getContext('2d');
  ctx.setTransform(.75,0,0,.75,360,0);
  let p,rise,count;
  function begin(pose,up){
    p=pose.p;rise=up;count=0;
    ctx.clearRect(-480,0,960,632)
  }
  function mark(x,y,angle,w,h,seed,dist,level,cut=floor(noise(seed)*20)){
    // A front runs out from the swallow, then falls back to the mouth.
    const d=clamp(dist*.90+noise(seed+82)*.10);
    const wake=p-(.351+d*.107);
    const on=ease(wake/.035)*ease((.692-d*.083-p)/.051);
    const power=on*(1-.41*ease((abs(x)-135)/157));
    if(power<.005)return;
    const flash=exp(-((wake-.04)**2)/.00046);
    const grade=clamp(level+flash*.55+.31*noise(seed+14)+.14*sin(y*.034+p*56+abs(x)*.017));
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=power;
    ctx.drawImage(atlas,unit*cut,unit*round(grade*5),unit,unit,-12*w,-12*h,24*w,24*h);
    ctx.restore();count++
  }
  function mantle(){
    for(const s of [-1,1]){
      for(let j=1;j<=9;j++){
        const big=j%3===1,k=j/9;
        const step=(big?23:18)*(1-k*.17);
        const start=64+31*k+10*noise(j*s);
        for(let n=0;n<24;n++){
          const y=start+n*step;
          if(y>377-29*k)break;
          // Fan the columns across the rounded cowl and gather at the chin.
          const theta=(y-71)/312*PI;
          const half=109+43*sin(theta)-17*ease((y-255)/110);
          const x=(12+(half-12)*sin(k*1.20))*s-13*(1-sin(theta))*(1-ease((y-115)/95));
          if(abs(y-322)<9&&abs(x)<70)continue;
          const scale=(big?1.08:.82)*(1-.48*k*k);
          const seed=(j*77+n*11)*s+42;
          const strength=(big?.45:.15)-.28*k*k;
          mark(x,y+rise,-s*k*cos(theta)*.48,scale,step/21,seed,
            Math.hypot(x,319-y)/370,strength)
        }
      }
    }
    for(let i=0;i<9;i++){
      if(i===7)continue;
      const y=i*36+71;
      mark(-13*(1-ease((y-67)/113)),y+rise,-.10*(1-ease((y-67)/100)),1.78,1.85,81+i,(319-y)/370,.75,20+i%3)
    }
  }
  function arm(pts,s,phase){
    // Sample at fixed material positions along each animated spline.
    for(let i=2;i<pts.length-1;i++){
      const [u,y,r]=pts[i],x=u*s;
      if(r<7||i%2||u<150&&y<358||u<111&&y<383)continue;
      const [a,b]=pts[i-1],[d,e]=pts[i+1];
      const pitch=Math.hypot(d-a,e-b);
      if(pitch<9)continue;
      const angle=Math.atan2(e-b,(d-a)*s)-PI/2;
      const w=Math.min(r/12,1.2),h=Math.min(pitch/21,1.23);
      const seed=phase*192+s*i;
      const dist=(Math.hypot(x,y-319)+i*.75)/467;
      mark(x,y,angle,w,h,seed,dist,.29);
      if(r>24&&u>194)for(const side of [-1,1]){
        const dx=side*(r-7);
        mark(x+cos(angle)*dx,y+sin(angle)*dx,angle,.63,h*.72,seed+side*73,dist,.02)
      }
    }
  }
  function finish(shade,seat){
    mantle();
    // Only the original silhouette can receive light. The front grate and
    // tongues of fire are painted after the engraving pass.
    ctx.save();ctx.globalCompositeOperation='destination-in';
    ctx.drawImage(shade,-seat,0,1600,632.5);
    ctx.restore();
    const pulse=ease((p-.365)/.09)*ease((.657-p)/.066);
    flash(seat,217+rise,214,'#c71003',.31*pulse,1.26);
    c.drawImage(tile,seat-480,0,960,632)
  }
  return {begin,arm,finish,get count(){return count}}
})();
