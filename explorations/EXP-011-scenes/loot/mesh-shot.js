/* Fit the combat study's Y-down coordinate system to the post-victory table.
   The source builders and glass renderer are generated in combat-body.js.
   They are instantiated only for the optional ?bottle=3d shot. */
const BottleLens=(()=>{
  const enabled=new URLSearchParams(location.search).get('bottle')!=='flat';
  const foot=combatContact[0][1],lip=-2.82,unit=555/(foot-lip);
  const width=wide=>wide?1.155:1;
  const radius=wide=>combatContact.at(-1)[0]*unit*width(wide);
  let model=null,well=null;
  const resting=new Map(),trays=new Map();
  function support(q,wide){
    const dx=abs(sin(q))*width(wide),dy=cos(q);
    let h=-Infinity;
    for(const [x,y] of combatContact)h=Math.max(h,x*dx+(y-foot)*dy);
    return h*unit-radius(wide)*abs(sin(q))
  }
  // Rigid motion about the heel. The original handedness is reversed for
  // the opponent, as it is in the study's right-hand projection.
  function placement(P,t,player,q,wide,cast){
    const d=player?1:-1;
    const zoom=cast?mix(cast.stretch,width(wide),player?0:ease((t-.24)/.65)):width(wide);
    const psi=(d*10.8*PI/180-.027)*(1-ease((t-.24)/1.026));
    const atPoint=(x,h,z)=>P(x*cos(psi)-z*sin(psi),h,z*cos(psi)+x*sin(psi));
    const project=(x,y,z)=>atPoint(d*zoom*x*unit,(foot-y)*unit,z*unit);
    return {project,d,zoom}
  }
  // Resolve the rolled view into the original orthographic camera basis and
  // the two in-plane axes. Every vertex is projected with the new view.
  function axes({project,d}){
    const o=project(0,0,0),a=project(1,0,0),b=project(0,1,0),p=project(0,0,1);
    const [x,y,z]=[a[0]-o[0],b[0]-o[0],p[0]-o[0]];
    const [u,v,w]=[a[1]-o[1],b[1]-o[1],p[1]-o[1]];
    const nx=d*(y*w-z*v),ny=d*(z*u-x*w),nz=d*(x*v-y*u);
    const base=Math.hypot(nx,nz),len=Math.hypot(base,ny);
    const A=nz/base,B=nx/base,C=base/len,D=-ny/len;
    const transform=[x*A-z*B,u*A-w*B,y*C+(x*B+z*A)*D,v*C+(u*B+w*A)*D,...o];
    return {pose:[A,B,C,D],transform}
  }
  function inventory(layer,args){
    const {wide,player,t,racks,star,d,cast,zoom}=args;
    if(!wide&&(!cast||cast.stretch===1))layer.backboard([],!player);
    if(cast){
      const light=player?1:1-ease((t-.87)/.65);
      if(light>0)layer.billboard(-84/zoom,5,0,168/zoom,168,cast.texture,4,light);
      return
    }
    if(!player&&t>=1.52&&!wide)return;
    const id=player?'left':wide?'wide':'right';
    // The rack changes only during the brief loss of the enemy's contents.
    const key=player||t<=.87?id:t>=1.52?'empty':null;
    if(trays.has(key))return trays.get(key)(layer);
    if(!well){
      well=document.createElement('canvas');well.width=well.height=336
    }
    const old=c,r=wide?293:227;
    try{
      c=well.getContext('2d',{willReadFrequently:true});
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,336,336);
      c.translate(168,334);c.scale(2.18*d*70/(r-32),2.18*135/388);
      c.lineJoin='round';c.imageSmoothingEnabled=false;
      if(player){
        stroke([0,-430,0,-263],'#720e1d',10);
        stroke([0,-430,0,-263],'#ee3334',4);
        oval(0,-262,5,7,'#bd2430')
      }
      racks(player,wide,r,t,!wide);
      if(!wide&&t<1.52)fade(1-ease((t-.87)/.65),()=>star(d*156,-382,.77));
      const data=c.getImageData(0,0,336,336).data;
      const texture={w:336,h:336,d:data};
      const dim=player||wide?1:1-.88*ease((t-.87)/.54);
      const place=dst=>dst.billboard(-77,16,player?-10:-26,154,154,texture,4,.91*dim);
      if(key)trays.set(key,place);
      place(layer)
    }finally{c=old}
  }
  // Intersect each visible ray with the moving liquid inside the actual
  // front/back depth interval. The free surface stays level in world space.
  function level({cast,player,t,pose}){
    const normal=player?.137:.154+.257*ease((t-.46)/1.38)-.205*ease((t-2.64)/2.13);
    if(!cast)return normal;
    // The combat UI measures from the rack base in screen units. Match
    // its line in the new camera before rocking frees the liquid.
    const back=34*pose[3]; // the glass is 78 deep, with the backboard inset 5
    const measured=cast.level===null?0:Math.max(.01,clamp((166.5-(cast.level+back)/pose[2])/145));
    return player?measured:mix(measured,normal,ease((t-.89)/1.57))
  }
  function flood(layer,args){
    const {S,W,N,TX,TY,near,far,opaque,tag,depth}=layer;
    const {pose:[A,B,C,D],d,zoom,q,t,player}=args;
    const dx=sin(q)*d*zoom,dy=cos(q);
    const fill=level(args);
    if(!fill)return;
    const a=156*abs(dx),b=145*abs(dy),m=Math.max(a,b),h=Math.min(a,b);
    const line=(m+h)*.5-(fill<h/(2*m)?sqrt(2*m*h*fill):m*fill+h*.5);
    const rise=dx*B*C-dy*D;
    const surf=new Float32Array(W*2+1),churn=player?1.05:1.9+3.1*ease((t-1.12)/.93)*(1-ease((t-2.6)/1.5));
    for(let i=0;i<surf.length;i++){
      const x=(i-W)/S;
      surf[i]=line+churn*(sin(x*.062+t*6)+.32*sin(x*.193+13*t)+.18*cos(x*.291-9*t))
    }
    for(let n=0;n<N;n++){
      const front=near[n]-2.24,back=Math.max(far[n]+1.64,depth[n]);
      if(front<=back||front<-1000||back>1000)continue;
      const X=((n%W)+.5)/S-TX,Y=((n/W|0)+.5)/S-TY;
      const x=X*A+Y*D*B,y=Y*C;
      const tangent=(x*dy-(y-94)*dx);
      const k=dx*x+dy*(y-94)-surf[W+round(tangent*S)];
      const h0=k+rise*front,h1=k+rise*back;
      if(h0<=0&&h1<=0)continue;
      const q4=4*n;
      const through=clamp((front-back)/12);
      const gleam=h0<0?1:exp(-h0*.143);
      const boundary=abs(h0)<1.21||abs(h1)<.9;
      const swirl=sin(y*.82+x*1.84+t*9)+cos(x*.62+y*2.45-t*3);
      const band=.62+.38*through;
      const red=(104+86*gleam+swirl*7+25*exp(-abs(h0)*.055))*band;
      const strength=args.cast&&tag[n]===4?.52:tag[n]>=3?.77:.95;
      opaque[q4]=mix(opaque[q4],boundary?239:red,strength);
      opaque[q4+1]=mix(opaque[q4+1],boundary?54:5+gleam*17+swirl*3,strength);
      opaque[q4+2]=mix(opaque[q4+2],boundary?51:29+gleam*8+swirl*3,strength);
      tag[n]=3;opaque[q4+3]=255;
      depth[n]=h0<0?front-h0/rise:front
    }
  }
  function draw(P,t,player,q,wide,racks,star,cast){
    model??=createCombatBody(1);
    const loc=placement(P,t,player,q,wide,cast),basis=axes(loc);
    const args={...loc,...basis,player,t,q,wide,racks,star,cast};
    // Do not re-shade a settled body. For the retreating, upright player,
    // refresh the actual mesh once the view moves by about half a degree.
    const key=player?'left':t>=4.8?wide?'wide':'right':null;
    const still=resting.get(key);
    let plate=still?.image;
    if(!plate||basis.pose.some((v,i)=>abs(v-still.pose[i])>.009)){
      if(!player&&key)args.t=4.8;
      plate=model.draw(basis.pose,!player,layer=>{
        inventory(layer,args);flood(layer,args)
      });
      if(key){
        const image=plate.cloneNode();
        image.getContext('2d').drawImage(plate,0,0);
        resting.set(key,{image,pose:basis.pose})
      }
    }
    c.save();c.transform(...basis.transform);
    c.drawImage(plate,-model.TX,-model.TY,224,232);
    c.restore();
    return loc.project
  }
  // Keep the small wet crescent within the inner opening of the neck.
  function mouth(P,wide,pressure,strength,clock){
    const x=unit*39.5*width(wide),z=unit*20.6;
    const level=1-.83*strength+.015*sin(clock*23);
    const limit=Math.acos(clamp(level));
    const arc=[];
    for(let i=0;i<=32;i++){
      const theta=limit*(2*i/32-1);
      arc.push(...P(x*cos(theta),554.4,z*sin(theta)))
    }
    shape(arc,'#5a0719',null);
    if(pressure<1)stroke([...arc.slice(0,2),...P(x*level-4,554.4,0),...arc.slice(-2)],'#c02430',2.8*(1-pressure))
  }
  return {enabled,radius,support,draw,mouth,placement,axes,unit,foot,clear(){resting.clear();trays.clear()}}
})();
