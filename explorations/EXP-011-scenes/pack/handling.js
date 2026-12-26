// The hand holds one visible piece. The board owns a separate, discrete
// footprint. Neither the interpolated pose nor its sound changes game state.
const Handling=(()=>{
  const bell=[1525,63];
  const local=()=>typeof ActAudio==='undefined';
  function toggle(){
    if(!local())return;
    Front.toggleAudio();
    const node=ui.querySelector('[data-key="pack-bell"]');
    if(node)node.setAttribute('aria-label',label());
    draw()
  }
  const label=()=>Front.audible?'关闭声音，S':'开启声音，S';
  function control(){
    return local()?button('pack-bell',...bell,80,80,'',label()):''
  }
  function mark(h){
    if(!local())return;
    const hot=h==='pack-bell'||document.activeElement?.dataset?.key==='pack-bell';
    at(...bell,()=>{
      const gold=hot?'#fff0bc':Front.audible?'#db9c5a':'#a27756';
      if(hot)flash(1,0,50,'#e79044',.21);
      oval(0,-17,3.7,5,ink,gold,2.2);
      oval(0,13,3.5,4.2,gold,ink,1.4);
      shape([-17,10,-13,5,-10,-8,-7,-12,0,-15,7,-12,10,-8,13,5,17,10,10,12,-10,12],
        '#24101a',gold,2.2);
      shape([-11,5,-8,-6,-3,-10,-5,4],gold,null);
      stroke([-11,7,11,7],gold,1.9);
      if(Front.audible){
        for(const f of [-1,1])at(0,0,()=>stroke([17,-12,21,-6,22,1],gold,2.5),f,1)
      }else{
        stroke([-16,17,17,-18],ink,6.1);
        stroke([-16,17,17,-18],hot?iv:'#c28168',2.8)
      }
    })
  }
  const span=p=>Math.max(...Rite.size(p));
  const tone=p=>span(p)>1?.84:p.id.startsWith('RLC-')?1.18:1;
  function origin(p,b,selected){
    const [x,v]=b.where(p);
    const y=p.x?v:v-(selected?17:11)*b.slots[0][2]/195;
    return {x,y,angle:0,k:1}
  }
  function select(p,b){Foley.play('take',b.where(p)[0],.85,tone(p))}
  function follow(d,pt){
    const ms=performance.now();
    if(!d.grip){
      const piece=state.units.find(m=>m.id===d.key);
      const b=Refit.frame(state);
      d.grip={from:origin(piece,b,state.picked===d.key),lift:time,ms:ms-17,tilt:0,op:0};
      ItemText.mount(state);
      select(piece,b)
    }
    const g=d.grip,dt=Math.max(7,ms-g.ms),vx=pt.x-(d.x??d.start.x),vy=pt.y-(d.y??d.start.y);
    // A wrist lags the direction of travel. Let it settle while the pointer rests.
    const aim=Math.tanh(vx/dt*.77)*.122;
    g.tilt=mix(g.tilt*exp(-dt/142),aim,.6);
    g.ms=ms;
    if(!g.swept&&Math.hypot(pt.x-d.start.x,pt.y-d.start.y)>68&&Math.hypot(vx,vy)/dt>.27){
      g.swept=true;Foley.play('brush',pt.x,.73)
    }
  }
  function rotated(d){
    if(d.grip){d.grip.op=time;d.grip.turned=true}
    Foley.play('turn',d.x)
  }
  function pose(d,x=d.x,y=d.y){
    const g=d.grip;
    if(!g||quiet)return {x,y,angle:0,k:1};
    const dist=Math.hypot(x-d.start.x,y-d.start.y);
    const carry=1-ease(dist/94);
    const age=time-g.lift,u=ease(age/.115);
    const twist=g.turned?.08*exp(-Math.max(0,time-g.op)*17):0;
    return {
      x:x+(g.from.x-d.start.x)*carry,
      y:y+(g.from.y-d.start.y)*carry-u*14-3*sin(u*PI),
      angle:g.tilt*exp(-Math.max(0,performance.now()-g.ms)/91)+twist,
      k:1+.084*u+.024*sin(u*PI)
    }
  }
  function footprint(p,b,test){
    if(!test||test.x===0&&test.y===0)return;
    const ok=test.ok,[w,h]=Rite.size(p),d=b.d;
    const [x,y]=b.cell(test.x+(w-1)/2,test.y+(h-1)/2);
    const line=ok?'#efca81':'#ec6350',shade=ok?'#d2a85c32':'#b52b363d';
    if(test.x<1||test.x+w-1>b.w||test.y<1||test.y+h-1>b.h)return;
    const a=w*d/2-3,l=h*d/2-3;
    c.fillStyle=shade;c.fillRect(x-a,y-l,2*a,2*l);
    for(const f of [-1,1])for(const j of [-1,1])at(x+f*a,y+j*l,()=>{
      const edge=[-18,0,0,0,0,-18];
      stroke(edge,'#130b10',5.7);stroke(edge,line,3);
      stroke([-5,0,0,0,0,-5],ok?'#fff3cd':'#ffb493',2)
    },f,j)
  }
  function raised(p,b,v,draw,height=1){
    const [w,h]=Rite.size(p);
    const {x,y,k,angle}=v;
    oval(x+4,y+b.d*.28*h+18*height,w*b.d*.41,8+7*height,'#0805109f');
    at(x,y,()=>draw(p,0,0,b,true),k,k,angle)
  }
  function held(z,d,b,draw){
    const v=pose(d);
    raised(z.p,b,v,draw);
    if(!z.test.ok){
      const x=v.x+Rite.size(z.p)[0]*b.d*.42,y=v.y+Rite.size(z.p)[1]*b.d*.36;
      oval(x,y,14,14,'#37131c','#f17f66',2.3);
      for(const k of [-1,1])stroke([x-6,y-6*k,x+6,y+6*k],iv,2.6)
    }
  }
  function ring(p,x,ok,turn){
    if(!ok)Foley.play('miss',x,.83);
    else if(turn)Foley.play('turn',x,.92,tone(p));
    else Foley.play(p.x?'seat':'pad',x,p.x?1:.84,tone(p))
  }
  function transit(s,p,from,ok,dragged,turn,b){
    if(!p)return null;
    const end=origin(p,b,true),distance=Math.hypot(from.x-end.x,from.y-end.y);
    const drop=dragged&&ok;
    const duration=drop?.087+Math.min(.096,distance*.00073):
      .118+Math.min(.176,distance*.00029);
    if(quiet){ring(p,end.x,ok,turn);return null}
    return {id:p.id,from,time,kind:ok?'snap':'miss',duration,drop,distance,turn}
  }
  function moving(m,id){return !quiet&&m?.id===id&&time-m.time<m.duration}
  function animation(s,b,m,draw,d){
    if(!m?.from||quiet||d?.key===m.id&&d.moving)return;
    const p=s.units.find(p=>p.id===m.id);
    if(!p)return;
    const end=origin(p,b,s.picked===p.id);
    const {x,y}=end,dt=time-m.time-m.duration,ok=m.kind==='snap';
    if(dt<0){
      const u=clamp((time-m.time)/m.duration),q=m.drop?1-(1-u)**2:ease(u);
      const peak=m.drop?0:Math.min(54,m.distance*.145);
      const lift=sin(u*PI),a=m.from;
      const v={x:mix(a.x,x,q),y:mix(a.y,y,m.drop?u*u:q)-lift*peak,
        k:mix(a.k,1,q)+.047*lift*(m.drop?0:1),
        angle:mix(a.angle,0,q)+lift*(m.turn?.16:Math.tanh((x-a.x)/321)*.074)};
      raised(p,b,v,draw,m.drop?1-u:lift);
      return
    }
    if(!m.heard){
      m.heard=true;
      if(dt<.16)ring(p,x,ok,m.turn)
    }
    if(!ok||dt>.24)return;
    const t=dt/.24,f=1-t,[w,h]=Rite.size(p);
    const half=Math.min(b.d*w*.41,133),foot=y+b.d*.34*h;
    fade(f*f,()=>{
      flash(x,foot,half*1.36,'#eba75b',.56,.33);
      for(let i=0;i<6;i++){
        const k=i%2?-1:1,s=(.51+noise(22+i)*.39)*half;
        const dx=x+k*(s+t*(14+i*4)),dy=foot-3-4*t*(1-t)*(6+noise(i)*12);
        stroke([dx,dy,dx+k*(2+4*f),dy-2*f],i%3?straw:iv,2.1)
      }
    })
  }
  // The settled model and the slot stay legible while the weight comes to rest.
  function settle(p,m,x,y,draw){
    if(quiet||m?.id!==p.id)return draw();
    const t=time-m.time-m.duration;
    if(t<0||t>.25)return draw();
    const ok=m.kind==='snap',u=t/.25,k=(1-u)**2;
    const dx=ok?0:sin(u*15)*k*7,dy=ok?-sin(u*PI*2)*k*4.1:0;
    at(x+dx,y+dy,()=>{c.translate(-x,-y);draw()})
  }
  return {control,toggle,mark,origin,select,follow,rotated,pose,footprint,held,transit,moving,animation,settle}
})();
