// The same fracture, drawn on the upright combat surface and on the turning
// body. Coordinates are on the viewer-facing pane of the *opposing* flask.
// No random calls touch the run or its drop table.
const Fracture=(()=>{
  const splint='#120E17',bone='#FFF0CD';
  const pane=(x,y)=>[x,y,39.3-9*(abs(x)/81)**7-2.5*(abs(y-98)/77)**8];
  const seed=[-11,94],scar=[-56,64];
  const random=k=>noise(k*1.383+618.37);
  const between=([x,y],[X,Y],f)=>[mix(x,X,f),mix(y,Y,f)];
  const segments=[],splits=[];
  // Branches have a finite propagation speed. Each fork starts when the
  // previous tip reaches its junction, and narrows as it loses energy.
  function branch(into,path,start,pace,width,k){
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],dx=b[0]-a[0],dy=b[1]-a[1];
      const d=Math.hypot(dx,dy);
      const m=between(a,b,.36+.32*random(k)),wobble=(random(k+4)-.5)*.23;
      m[0]+=dy*wobble;m[1]-=dx*wobble;
      for(const [from,to] of [[a,m],[m,b]]){
        const span=pace*d*.5;
        into.push({a:pane(...from),b:pane(...to),start,span,width,k});
        start+=span;width*=.967;k++
      }
    }
    return start
  }
  const rays=[
    [[-21,84],[-23,78],[-33,78],[-42,70],scar,[-67,54],[-71,39]],
    [[-15,96],[-24,101],[-34,98],[-48,108],[-58,107],[-73,117]],
    [[-9,101],[-19,115],[-19,125],[-29,144],[-24,153],[-29,171]],
    [[-1,106],[11,111],[20,123],[36,125],[47,133],[64,132],[74,144]],
    [[-1,93],[8,87],[22,89],[41,72],[56,67],[67,52]],
    [[-4,84],[2,66],[1,51],[9,39],[22,32]],
    [[-11,83],[-17,75],[-16,65],[-22,53],[-22,41]]
  ];
  rays.forEach((a,i)=>branch(segments,[seed,...a],[.026,.18,.058,.26,.072,.19,.39][i],.0056,1.05+random(i)*.36,22+i*16));
  const twigs=[
    [[-42,70],[-49,77],[-67,80],[-78,94]],
    [[-29,144],[-38,145],[-56,158],[-70,158]],
    [[20,123],[19,135],[6,150],[9,162],[2,173]],
    [[11,111],[20,107],[22,89],[28,93],[47,86],[57,91]],
    [[41,72],[35,64],[36,51],[28,40]],
    [[-19,125],[-34,120],[-48,108]],
    [[-1,106],[0,96],[-1,93],[-4,84],[-11,83],[-21,84],[-24,101],[-19,115]],
    [[-23,78],[-17,75],[-2,77],[2,66],[17,60],[18,47]],
    [[-34,98],[-37,89],[-33,78]],
    [[47,133],[48,148],[62,165]]
  ];
  twigs.forEach((a,i)=>{
    const link=segments.find(({b})=>a[0][0]===b[0]&&a[0][1]===b[1]);
    branch(segments,a,link.start+link.span,.0047,.53+random(158+i)*.26,126+i*14)
  });
  const shock=[
    [[-39,56],[-30,43],[-21,41]],
    [[-35,70],[-23,78]],
    [[-50,81],[-56,92],[-48,108]],
    [[-66,75],[-75,82],[-78,94]],
    [[-63,48],[-62,37],[-51,29]],
    [[-44,50],[-46,43],[-38,32]],
    [[-74,59],[-79,64]]
  ];
  shock.forEach((a,i)=>branch(splits,[scar,...a],.002*random(i+52),.0022,1.62,378+i*16));
  function lines(P,list,t,factor){
    for(const {a,b,start,span,width,k} of list){
      if(t<=start)continue;
      const [x,y]=P(...a),[X,Y]=P(...b),kink=clamp((t-start)/span);
      const u=mix(x,X,kink),v=mix(y,Y,kink);
      const flash=clamp(1-(t-start)/.147);
      const w=width*factor;
      const offset=k%3===0?-1:1;
      const l=Math.hypot(u-x,v-y)||1,dx=(y-v)/l*offset*w*.94,dy=(u-x)/l*offset*w*.94;
      stroke([x,y,u,v],'#08050BDE',w*2.61);
      stroke([x+dx,y+dy,u+dx,v+dy],flash>.4?bone:['#E9C79796','#8A7991B8','#CFBBA79A','#B5ABB7A9'][k%4],w*1.03);
      if(flash>.05){
        fade(flash,()=>stroke([x,y,u,v],'#FFAE7B',w*1.85));
        if(k%5===0)flashPoint(u,v,flash,w)
      }
    }
  }
  function flashPoint(x,y,k,w){
    flash(x,y,w*18,'#FFC486',.33*k);
    stroke([x-w*3*k,y,x+w*3*k,y],bone,w)
  }
  function stress(P,t){
    if(t<=0)return;
    const [x,y]=P(...pane(...seed));
    const pulse=exp(-t*8.8)+.28*exp(-abs(t-.26)*14);
    flash(x,y,252,'#FA2C1A',.42*pulse,.78);
    lines(P,segments,t,1.39);
    if(t>.044){
      const square=a=>a.map(v=>P(...pane(...v))).flat();
      shape(square([seed,[-13,90],[-9,93],[-6,94],[-10,96],[-13,98]]),'#120913CC','#877074',1.7);
      shape(square([[-13,90],[-6,94],[-9,93],[-10,96]]),'#E0CBBAAA',null);
      flash(x,y,71,'#FFCE93',.89*pulse);
      flash(x,y,17,'#FFFFCE',pulse)
    }
  }
  function win(ctx,P,t,terminal){
    const old=c;
    try{
      c=ctx;
      stress(P,t);
      const [x,y]=P(...pane(...seed));
      for(let i=0;i<(terminal?62:18);i++){
        const u=t-.069-random(i+380)*.16;
        if(u<0||u>.84)continue;
        const dir=random(i+28)*PI*2,speed=(terminal?337:92)*(1+random(i*7));
        const a=x+cos(dir)*u*speed,b=y+sin(dir)*u*speed+675*u*u;
        const r=2+random(i+19)*(terminal?12:4);
        fade(1-ease((u-.31)/.52),()=>at(a,b,()=>{
          shape([-r,0,.6*r,-r*.48,r*.24,r*.74],'#BBB2BA84',splint,1.45);
          stroke([-r,0,r*.6,-r*.48],bone,1.65)
        },1,.62+.38*sin(i+u*22),dir+u*14))
      }
    }finally{c=old}
  }
  // A chipped-out pane, rather than independent confetti. Clip a polygon
  // against the bisectors of fixed sites. The pieces tile the actual wound.
  const cut=[[-77,60],[-72,47],[-64,41],[-49,43],[-36,52],[-33,62],
    [-39,78],[-56,88],[-68,84],[-77,74]];
  const sites=Array.from({length:31},(_,i)=>{
    const a=i*2.4+.29*random(142+i);
    const r=21*(i/31)**.83*(.86+.35*random(i+720));
    return [scar[0]+r*cos(a),scar[1]+r*sin(a)]
  });
  const cells=sites.map(([x,y],i)=>{
    let hull=cut;
    for(let j=0;j<sites.length;j++){
      if(i===j)continue;
      const [X,Y]=sites[j],dx=X-x,dy=Y-y;
      const clip=([u,v])=>(u-(x+X)/2)*dx+(v-(y+Y)/2)*dy;
      const edges=[];
      for(let k=0;k<hull.length;k++){
        const a=hull[k],b=hull[(k+1)%hull.length],d=clip(a),e=clip(b);
        if(d<=0)edges.push(a);
        if(d*e<0)edges.push(between(a,b,d/(d-e)))
      }
      hull=edges
    }
    return hull.map(p=>pane(...p))
  }).filter(cell=>cell.length>2);
  // Retain some of the perimeter cells. Cancel the internal edges of the
  // loose ones so that the jagged outline is exactly what the flight opens.
  const loose=cells.filter((_,j)=>![22,24,25,27,30].includes(j));
  const rim=(()=>{
    const boundary=new Map();
    const key=([x,y])=>round(x*1e5)+'/'+round(y*1e5);
    for(const cell of loose)for(let i=0;i<cell.length;i++){
      const a=cell[i],b=cell[(i+1)%cell.length];
      const direct=key(a)+'>'+key(b),reverse=key(b)+'>'+key(a);
      if(!boundary.delete(reverse))boundary.set(direct,[a,b])
    }
    const next=new Map([...boundary.values()].map(([a,b])=>[key(a),b]));
    const path=[];
    let p=next.values().next().value;
    while(next.has(key(p))){
      const id=key(p);
      path.push(p);p=next.get(id);next.delete(id)
    }
    return path
  })();
  function panel(P,t,u){
    // Combat already played the first blow. The separate scene explorer can
    // also start on this shot, in which case the first cracks open here.
    stress(P,window.Voyage?.paneBreak?1.08+t:t);
    if(u<-.006)return;
    const [ax,ay]=P(...pane(...scar)),heat=exp(-Math.max(0,u)*13);
    lines(P,splits,u,1.47);
    const path=rim.map(p=>P(...p));
    const lower=path.map(([x,y])=>[x-3,y-5]);
    // Deep transmitted colour below the broken edge. Angular internal
    // reflections and three remaining slivers, still attached to the lead.
    shape(path.flat(),'#280B18DE',splint,5.2);
    const liquid=c.createLinearGradient(ax,ay-55,ax,ay+42);
    liquid.addColorStop(0,'#260616');liquid.addColorStop(.44,'#52051A');liquid.addColorStop(1,'#800A21');
    shape(lower.flat(),liquid,'#8A3C41',1.75);
    const corner=(i,tip,col)=>{
      const a=path[i],b=path[(i+1)%path.length],v=between(b,[ax,ay],tip);
      shape([...a,...b,...v],col,'#241521',1.5);
      stroke([...a,...v],'#E5CBB89E',2)
    };
    for(let i=0;i<path.length;i++){
      const a=path[i],b=path[(i+1)%path.length],m=between(a,b,.4);
      stroke([...a,...m,...b],i%2?'#BA8376':'#D1BBAB',2.6);
      if(i%3===0)corner(i,i===12?.68:.42,'#867073AD');
      if(i%2===1)stroke([...m,...b],'#FFF4CF',1.12)
    }
    flash(ax,ay,192,'#FF8E45',heat*.72,.81);
    flash(ax,ay,63,bone,heat)
  }
  const fragments=new Map();
  const gravity=2630;
  function launch(cell,j){
    const n=cell.length;
    const centre=[0,1,2].map(axis=>cell.reduce((v,p)=>v+p[axis],0)/n);
    const vertices=cell.map(([X,H,Z])=>[X-centre[0],H-centre[1],Z-centre[2]]);
    const r=Math.max(...vertices.map(([x,h])=>Math.hypot(x,h)));
    const mass=clamp(r/25);
    const rand=n=>random(1637+j*115+n);
    let [x,h,z]=centre;
    let vx=(j%7===0?-.34:.94)*(.52+rand(1))*(590+710*rand(3))*(1.21-.35*mass);
    let vz=(97+rand(5)*594)*(1.04-mass*.24);
    let vy=101+619*rand(6)*(1.2-mass*.47);
    let spin=(j%2?1:-1)*(9+rand(7)*14)*(1.3-mass*.5);
    const bounce=.24+.16*rand(2);
    const hops=[];
    let start=0,angle=0;
    // Analytic flight to the next contact plane. Tangential velocity and
    // angular velocity lose energy independently at each impact.
    for(let pass=0;pass<3;pass++){
      const span=(vy+sqrt(vy**2+2*gravity*(h-2)))/gravity;
      hops.push({x,h,z,vx,vy,vz,start,span,angle,spin});
      x+=vx*span;h=2;z+=vz*span;start+=span;
      vy=(gravity*span-vy)*bounce;
      vx*=.51;vz*=.54;angle+=spin*span;spin*=-.47
    }
    const slide=.135+.19*rand(9),twist=(rand(11)-.5)*1.57;
    // Approach the nearest flat face at first contact, without flipping
    // to the opposite face in a single frame. Later bounces rock off it.
    const phase=hops[0].spin*hops[0].span*(.84+twist*.23);
    const flat=PI/2+round((phase-PI/2)/PI)*PI;
    return {j,vertices,r,hops,slide,x,z,vx,vz,start,angle,spin,
      twist,flat,small:j>=loose.length}
  }
  function material(elite){
    if(fragments.has(elite))return fragments.get(elite);
    const r=BottleLens.radius(elite),q=PI/2,h=BottleLens.support(q,elite);
    const project=BottleLens.placement((x,y,z)=>[r+y,r-x+h,z],Infinity,false,q,elite).project;
    const cloud=loose.map((cell,j)=>launch(cell.map(p=>project(...p)),j));
    for(let i=0;i<44;i++){
      const site=sites[i%22],p=project(...pane(...site));
      const r=1.4+5*random(1938+i);
      cloud.push(launch([[p[0]-r,p[1],p[2]],[p[0]+r,p[1]+r*.6,p[2]],[p[0],p[1]-r*.73,p[2]]],cells.length+i))
    }
    fragments.set(elite,cloud);
    return cloud
  }
  function location(v,t){
    const {hops,twist,flat}=v;
    for(let i=0;i<hops.length;i++){
      const a=hops[i],u=t-a.start;
      if(u>=a.span)continue;
      const angle=a.angle+a.spin*u,progress=u/a.span;
      const tilt=i===0?mix(angle*(.84+twist*.23),flat,ease((progress-.72)/.28)):
        flat+sin(PI*progress)*twist*(i===1?.87:-.39);
      return {x:a.x+u*a.vx,h:a.h+u*(a.vy-.5*gravity*u),z:a.z+u*a.vz,
        angle,tilt,impact:i>0?exp(-u*30):0}
    }
    const delay=t-v.start,p=clamp(delay/v.slide);
    const glide=v.slide*p*(1-.5*p);
    return {x:v.x+v.vx*glide,h:2,z:v.z+v.vz*glide,angle:v.angle+v.spin*glide,
      tilt:flat,impact:p>=1?0:.45*exp(-delay*49),still:p>=1}
  }
  function glass(cam,piece,v,dim){
    const {P,scale}=cam;
    const {x,h,z,angle,tilt,impact,still}=v;
    const {r,j,vertices,small}=piece;
    const ca=cos(angle),sa=sin(angle),ct=cos(tilt),st=sin(tilt);
    const points=vertices.map(([dx,dh,dz])=>{
      const a=dx*ca-dh*sa,b=dh*ca+dx*sa;
      return P(x+a,Math.max(1,h+b*ct-dz*st),z+b*st+dz*ct)
    });
    const [u,y]=P(x,h,z);
    if(u<-r*2||u>1600+r*2||y>900+2*r||y<-2*r)return;
    const height=clamp(1-h/328),edge=abs(ct*cos(cam.tilt)*cos(cam.phi)-st*sin(cam.tilt));
    const fleck=still?0:Math.max(0,cos(tilt*2-1.7+angle*.67+j))**18;
    const shade=['#756F848E','#9A8A91A1','#482A419A','#8A818F66','#52303D99'][j%5];
    const left=points[0],right=points[1],end=points.at(-1);
    const shine=clamp(.19+.64*edge+fleck*.42);
    if(!small&&height>0&&!still){
      const [sx,sy]=P(x,0,z);
      oval(sx,sy,r*scale*.9,r*scale*.28,'rgba(10,4,12,'+(.54*height)+')')
    }
    fade(dim,()=>{
      if(!small){
        const d=1.7+clamp(r/25)*2.5;
        const far=points.map(([a,b])=>[a+d*st,b+d*ct+.96]);
        shape(far.flat(),'#170F1BCC','#07050AA0',2.1);
        shape([...far[0],...far[1],...right,...left],'#584450','#160F18',1);
        shape([...end,...left,...far[0],...far.at(-1)],'#9C7469','#392731',1.4)
      }
      shape(points.flat(),shade,small?'#7E7580':'#D3BDAA97',small?1.25:2.08);
      if(!small){
        shape([...left,...between(left,right,.79),...between(end,[u,y],.63)],'#DDD2CB3F',null);
        stroke([...end,...left],'#635257',1.93)
      }
      fade(shine,()=>stroke([...left,...right],fleck>.48?bone:'#EBD6BC',small?1.56:2.55));
      if(!small&&fleck>.48)flashPoint(...left,fleck,1.13+clamp(r/25)*.81);
      if(impact>.21)flashPoint(u,y,impact,1.67)
    })
  }
  // As the flask rocks back, a small jet leaves the new opening. The initial
  // drops retain their release position. The tapered root follows the glass.
  function leak(cam,P,t,wide){
    if(t>=1.21)return;
    const q=PI/2,r=BottleLens.radius(wide);
    const aim=BottleLens.placement(P,Infinity,false,q,wide).project;
    const start=BottleLens.placement((x,h,z)=>[r+h,r-x,z],Infinity,false,q,wide).project;
    const [ax,ay,az]=start(...pane(-59,65)),[sx,sy]=aim(...pane(-59,65));
    const [fx,fy]=cam.P(ax,ay,az),spread=clamp((1.15-t)/.8);
    for(let i=0;i<24;i++){
      const born=.496*random(i+423)**1.81,u=t-born;
      if(u<=0)continue;
      const vx=-150+431*random(i+328),vy=28+211*random(i+337),vz=249+439*random(i+967);
      const land=(vy+sqrt(vy*vy+2*gravity*ay))/gravity;
      const p=Math.min(land,u);
      const drops=(a)=>cam.P(ax+vx*a,Math.max(0,ay+vy*a-gravity*a*a/2),az+vz*a);
      const [x,y]=drops(p),d=2.1+4.96*random(i+117);
      if(u<land){
        const [X,Y]=drops(Math.max(0,p-.023));
        stroke([X,Y,x,y],'#53071A',d*1.22);
        oval(x,y,d*.71,d,'#B51426','#590814',1.54);
        oval(x-d*.25,y-d*.35,d*.21,d*.28,'#FFA05F')
      }else{
        const b=ease((u-land)/.118);
        fade(spread,()=>oval(x,y,d*(1+b*1.05),d*.71,'#730D22','#2F0617',1.6))
      }
    }
    for(let j=0;j<2;j++){
      const vx=-83+j*162,vy=48+j*69,vz=456+j*123;
      const max=(vy+sqrt(vy*vy+2*gravity*ay))/gravity,span=.642-.229*j;
      const flank=[],edge=[],streak=[];
      for(let i=0;i<=26;i++){
        const u=i/26*max,release=t-u;
        if(release<0||release>span)continue;
        const dv=1-ease(u/max);
        const pressure=.22+.78*exp(-release*3.5)+.049*sin(release*22+j);
        const [a,b]=cam.P(ax+vx*u*pressure,ay+vy*u-.5*gravity*u*u,az+vz*u*pressure);
        const x=a+(sx-fx)*dv,y=b+(sy-fy)*dv;
        const r=(10.5-4*j)*(1-.69*u/max)*(.84+.2*cos(release*58-j*4))*
          (1-ease((release-span+.23)/.23))*(.64+pressure*.46);
        flank.push([x+r,y]);edge.unshift([x-r,y-r*.24]);
        if(r>2&&sin(release*34)>-.48)streak.push(x-r*.7,y)
      }
      if(flank.length>1){
        shape(flank.concat(edge).flat(),j?'#9F0C20':'#870B1E','#430719',1.8);
        stroke(flank.flat(),'#C52326',1.55);
        if(streak.length>=4)stroke(streak,'#F53D31AC',1.4);
        const [a,b]=flank.at(-1),v=clamp((t-max)/.17);
        if(t>max&&t<max+span){
          oval(a,b,12+10*v,5+4*v,'#700A1A','#2F0616',1.7);
          oval(a+2,b,9,3,null,'#F3432C99',1.55)
        }
      }
    }
  }
  function scatter(cam,t,elite,P){
    if(t<0)return;
    leak(cam,P,t,elite);
    const items=material(elite),toDraw=[];
    for(const piece of items){
      const v=location(piece,t);
      // The deck edge is fixed in table space. Pieces which slide beyond it
      // drop out of view. Distant flecks sink under the advancing pool.
      const range=.768*v.x+.64*v.z;
      const edge=1-ease((range-1260)/170);
      const slow=ease((t-piece.start+.07)/.61);
      const dim=edge*(1-slow*(piece.small?.98:.70));
      if(dim>.06)toDraw.push({v,piece,dim,order:v.z*cos(cam.phi)+v.x*sin(cam.phi)})
    }
    toDraw.sort((a,b)=>a.order-b.order);
    for(const o of toDraw)glass(cam,o.piece,o.v,o.dim)
  }
  function sound(a,b,hit){
    if(a<hit&&b>=hit)Foley.play('shatter',657,.82);
    if(a<hit+.31&&b>=hit+.31)Foley.play('ring',911,.73,1.14);
    if(a<hit+.59&&b>=hit+.59)Foley.play('ring',1199,.54,.87)
  }
  const chip=terminal=>Foley.play(terminal?'shatter':'chip',1167,terminal?.8:.83);
  return {win,panel,scatter,sound,chip}
})();
