 // Draw one continuous contour. The flexor side is padded and the
 // extensor side breaks at the knuckles. All marks follow joint space.
 const path=(s)=>{
  const join=(i)=>edge(i,0,s*r[i]*(foe?1.08:1.02));
  let d='M'+st(0,-.68,.74*s)+' Q'+st(0,-.2,s)+' '+st(0,.38,s);
  for(let i=1;i<=3;i++){
   const a=theta[i-1],b=theta[i]??a;
   const prev=(u,v)=>edge(i-1,u*r[i-1],s*v*r[i-1],a);
   const end=(u,v)=>edge(i,u*r[i],s*v*r[i],a);
   const pad=s>0&&i===3?1.19:1.01;
   d+=' C'+prev(.97,pad)+' '+end(-1.18,pad)+' '+end(-.54,.91);
   if(i<3)d+=' Q'+join(i)+' '+edge(i,.43*r[i],s*.94*r[i],b);
   else d+=' Q'+end(.56,.96)+' '+end(.85,.46);
  }
  return d
 };
 // Stroke each long edge separately so the root melts into the palm.
 const upper=path(-1),lower=path(1);
 const cap='M'+st(3,.85,-.46)+' Q'+st(3,1.16,.04)+' '+st(3,.85,.46);
 const shell=poly([st(0,-.72,-.78),st(0,0,-1),st(1,0,-1),st(2,0,-1),st(3,0,-1),st(3,.99,0),st(3,0,1),st(2,0,1),st(1,0,1),st(0,0,1),st(0,-.72,.78)]);
 // Fill each phalanx as a curved plane with a continuous under-shadow.
 line(p.under,2.35,upper);line(p.under,2.45,lower);line(p.under,2.4,cap);
 fill(p.shade,shell);
 for(let i=0;i<3;i++){
  const j=i+1,a=theta[i],u=(x,y)=>edge(i,x*r[i],y*r[i],a),v=(x,y)=>edge(j,x*r[j],y*r[j],a);
  const back=inner?p.half:p.body,lit=inner?p.body:p.light;
  const end=i===2?.76:.21;
  fill(inner?p.shade:p.half,'M'+u(-.29,-.73)+' Q'+u(.64,-1.1)+' '+v(0,-.9)+' L'+v(end,.48)+' Q'+v(-.41,1.19)+' '+u(-.3,.75)+'Z');
  fill(back,'M'+u(-.34,-.67)+' Q'+u(.67,-1.09)+' '+v(-.12,-.87)+' L'+v(end,.04)+' Q'+v(-.7,-.09)+' '+v(-1,.21)+' Q'+u(.75,.43)+' '+u(-.2,.14)+'Z');
  fill(p.deep,'M'+u(.08,.81)+' Q'+v(-1.18,.78)+' '+v(-.33,.5)+' L'+v(.21,.86)+' Q'+v(-1,1.07)+' '+u(.08,.88)+'Z');
  fill(lit,'M'+u(.02,-.78)+' Q'+u(.73,-.96)+' '+v(-.46,-.76)+' L'+v(-.86,-.58)+' Q'+u(.71,-.68)+' '+u(.28,-.37)+'Z');
  if(!inner)line(p.rim,.59,'M'+u(.22,-.87)+' Q'+u(.67,-.94)+' '+v(-.76,-.82));
  for(let k=0;k<(foe?4:2);k++){
   const t=-.61-k*.24;
   line(p.shade,.49,'M'+v(t,.33)+'l-1.35 1.86');
  }
 }
 fill(inner?p.half:p.body,'M'+st(3,-.75,-.72)+' Q'+st(3,1.26,-.95)+' '+st(3,.86,.38)+' Q'+st(3,.58,.86)+' '+st(3,-.7,.55)+'Z');
 if(inner){
  line(p.light,.66,'M'+st(3,-.51,-.78)+'Q'+st(3,.27,-1)+' '+st(3,.71,-.41));
  line(p.deep,.69,'M'+st(3,-.91,.74)+'Q'+st(3,-.58,.35)+' '+st(3,-.74,0));
 }
