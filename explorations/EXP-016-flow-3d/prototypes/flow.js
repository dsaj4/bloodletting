// EXP-016. Local coordinates are the desk projection in createRitualTable.
// z points at the eye, with exactly the units of the original cast collar.
// Only visible liquid fragments go through the shader. The reference table
// does the final glass / item / heart compositing and ink quantization.
function createLiquid(firstSeen, forms, legacy) {
  const {sin, cos, sqrt, hypot, max, min, abs, exp, PI} = Math;
  const tau = 2*PI, clamp = x => max(0, min(1, x));
  const smooth = x => (x=clamp(x), x*x*(3-2*x));
  const bell = x => max(0, 1-x*x)**2;
  const frac = t => t-Math.floor(t);
  const mod = (t,p) => t-Math.floor(t/p)*p;

  let S, W, H, A, B, C, D, TX, TY, collar, g, side, rack, time, axis, x0, y0;
  let canvas, ctx, image, zBuffer, nx, ny, nz, wet, count=0;
  const arrivals = [];
  const audit = [];
  let stats, placeOf, water, unit;

  function allocate() {
    canvas=document.createElement('canvas');
    canvas.width=W; canvas.height=H;
    ctx=canvas.getContext('2d');
    image=ctx.createImageData(W,H);
    zBuffer=new Float32Array(W*H).fill(-Infinity);
    nx=new Float32Array(W*H); ny=new Float32Array(W*H); nz=new Float32Array(W*H);
    wet=new Uint32Array(W*H);
  }
  function start(s,b,t,projection) {
    ({S,W,H,A,B,C,D,TX,TY,collar,g,placeOf}=projection);
    if(!canvas) allocate();
    side=s.side; rack=b; time=t;
    unit=min(b.a,b.b)/27;
    axis=(side?-1:1)/b.stretch;
    x0=b.x-TX; y0=72-TY;
    arrivals.length=0; touches.length=0;
    stats=audit[side]={jets:[],rim:0,open:0,behind:0,contacts:0};
    release(s,b,projection.fx);
  }

  // Invert the study's orthographic yaw and pitch, allowing a real offset
  // from the centre plane without moving either attachment on the screen.
  function depth(x,y,z) {
    return ((x-rack.x)*axis*B/A+z/A-(y-72)*D)/C;
  }
  function vertex(x,y,z,u,v,w) {
    return [(x-x0)*S-.5, (y-y0)*S-.5, z, u, v, w];
  }
  function offer(i,z,u,v,w) {
    if(z<=zBuffer[i]) return;
    if(zBuffer[i]===-Infinity) wet[count++]=i;
    zBuffer[i]=z; nx[i]=u; ny[i]=v; nz[i]=w;
  }

  // Orthographic triangles, with interpolated surface normals and depth.
  function triangle(a,b,c) {
    const dx=b[0]-a[0], dy=b[1]-a[1], ex=c[0]-a[0], ey=c[1]-a[1];
    const det=dx*ey-dy*ex;
    if(abs(det)<1e-6) return;
    const l=max(0, Math.ceil(min(a[0],b[0],c[0]))), r=min(W-1, max(a[0],b[0],c[0]));
    const top=max(0, Math.ceil(min(a[1],b[1],c[1]))), bot=min(H-1, max(a[1],b[1],c[1]));
    for(let y=top;y<=bot;y++) {
      for(let x=l;x<=r;x++) {
        const u=((x-a[0])*ey-(y-a[1])*ex)/det;
        if(u<-.00001 || u>1.00001) continue;
        const v=((y-a[1])*dx-(x-a[0])*dy)/det, w=1-u-v;
        if(min(v,w)<-.00001) continue;
        offer(y*W+x, a[2]*w+b[2]*u+c[2]*v, a[3]*w+b[3]*u+c[3]*v,
          a[4]*w+b[4]*u+c[4]*v, a[5]*w+b[5]*u+c[5]*v);
      }
    }
  }
  function strip(a,b) {
    for(let i=0,j=a.length-1;i<a.length;j=i++) {
      triangle(a[j],a[i],b[i]); triangle(a[j],b[i],b[j]);
    }
  }

  // Sweep a changing, slightly oval section perpendicular to the 3D
  // centreline. The slope of its radius tilts the normal at the neck.
  function sweep(points,sides=14) {
    let previous;
    for(let j=0;j<points.length;j++) {
      const [x,y,z,r,roll]=points[j];
      const a=points[max(0,j-1)], b=points[min(points.length-1,j+1)];
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
      const plane=hypot(dx,dy)||1, length=hypot(plane,dz);
      const tx=dx/plane, ty=dy/plane, pitch=dz/length, tilt=plane/length;
      const slope=(b[3]-a[3])/length;
      const ring=[];
      for(let k=0;k<sides;k++) {
        const angle=k*tau/sides, u=cos(angle), v=sin(angle);
        const oval=.11*cos(2*angle+roll), twist=.22*sin(2*angle+roll);
        const radius=r*(1+oval);
        const e=-pitch*v, radialX=ty*u+tx*e, radialY=-tx*u+ty*e;
        const h=u-v*twist, m=v+u*twist, f=-pitch*m-tilt*slope;
        ring.push(vertex(x+radius*radialX,y+radius*radialY,z+radius*tilt*v,
          ty*h+tx*f,-tx*h+ty*f,tilt*m-pitch*slope));
      }
      if(previous) strip(previous,ring);
      previous=ring;
    }
  }

  // Analytic ray / ellipsoid intersection for detached beads and spray.
  function bead(x,y,z,r,stretch=1,lean=0) {
    if(r<.09) return;
    const cx=(x-x0)*S-.5, cy=(y-y0)*S-.5, rx=r*S, ry=rx*stretch;
    const span=rx+ry*abs(lean);
    for(let j=max(0,Math.ceil(cy-ry));j<=min(H-1,cy+ry);j++) {
      const v=(j-cy)/ry;
      const taper=1-.46*smooth((stretch-1.18)*2)*max(0,-v);
      for(let i=max(0,Math.ceil(cx-span));i<=min(W-1,cx+span);i++) {
        const u=(i-cx-(j-cy)*lean)/(rx*taper);
        const square=1-u*u-v*v;
        if(square>0) {
          const w=sqrt(square);
          offer(j*W+i,z+r*w*taper,u,v/stretch-u*lean,w);
        }
      }
    }
  }

  // Wine-dark terminator, transmitted crimson on thin edges, one broad
  // rectangular window above the table and a softer light on the right.
  function shade(pixel,x,y,behind) {
    const scale=(nz[pixel]<0?-1:1)/(hypot(nx[pixel],ny[pixel],nz[pixel])||1);
    const u=nx[pixel]*scale,v=ny[pixel]*scale,w=nz[pixel]*scale;
    const light=clamp(-.78*u-.34*v+.49*w);
    const edge=(1-w)**2;
    const thin=bell((u-.64)/.38)*(.54+.52*w);
    const fold=sin(.53*y-17*time+.046*x)+.58*sin(.91*y-23*time+.09*x);
    const softbox=bell((u+.43-.095*fold)/.32)*bell((v-.09)/.68);
    const slot=bell((u+.36-.041*fold)/.215)*bell((v-.11)/.37);
    const bounce=bell((u-.7)/.21)*bell((v+.03)/.74)*(.57-.29*fold);
    const skim=bell((v+.64)/.26)*clamp(w+.34);
    const breakUp=.82+.32*sin(.29*y-12*time+.31*x);
    const shine=clamp(breakUp*(softbox*(.44+.29*fold)+slot*(.33+.22*fold))+.49*bounce+.92*skim);
    const gain=(behind?.95-.26*bell((y-86)/6):1)*(.998-.14*clamp((nz[pixel]-1)/16));
    const i=pixel*4, rgba=image.data;
    rgba[i]=gain*(50+205*light+218*thin-82*edge+shine*200);
    rgba[i+1]=gain*(4+18*light+25*thin+shine*(105+121*shine));
    rgba[i+2]=gain*(16+17*light+9*edge+21*thin+shine*(54+92*shine));
    rgba[i+3]=255;
  }
  function composite() {
    let left=W,top=H,right=0,bottom=0;
    for(let i=0;i<count;i++) {
      const n=wet[i], px=n%W, py=(n-px)/W;
      const x=(px+.5)/S+x0, y=(py+.5)/S+y0;
      const z=zBuffer[n];
      zBuffer[n]=-Infinity;
      if(n<collar.length) {
        const ix=Math.floor(TX*S+(px+.5-TX*S)*axis);
        if(collar[n-px+ix]>z) { stats.rim++; continue; }
      }
      if(y>68&&y<75) stats.open++;
      if(y>88&&y<94) stats.behind++;
      shade(n,x,y,y>=82);
      left=min(left,px); right=max(right,px); top=min(top,py); bottom=max(bottom,py);
    }
    if(left<=right) {
      const width=right-left+1,height=bottom-top+1;
      ctx.putImageData(image,0,0,left,top,width,height);
      g.drawImage(canvas,left,top,width,height,x0+left/S,y0+top/S,width/S,height/S);
      for(let i=0;i<count;i++) image.data[wet[i]*4+3]=0;
    }
    count=0;
  }

  // Match posture()'s primary and secondary contractions. Delay the
  // disturbance down the jet at the reference head speed of 328 units/s.
  function pressure(s,col,t) {
    const fork=s.heart===1;
    const phase=frac(t*(fork?1.29:1.04)+(side?.17:0)-(fork&&col>s.w/2?.19:0));
    return fork ? bell((phase-.16)/.142)+.26*bell((phase-.425)/.123)
      : bell((phase-.225)/.176)+.38*bell((phase-.472)/.105);
  }
  function jet({s,b,seg,t,x,y,ox,oy,lip,curve,active,rad}) {
    const {from,col,q,end}=seg;
    const dist=active-lip, span=lip-oy;
    const points=[];
    const record={from,col,q,end,ox,oy,x,y,active,drops:[],contact:false};
    stats.jets.push(record);
    const phase=t*(.72+.23*q);
    if(from) return overflow(s,seg,t,record);
    function sample(X,Y,v) {
      const d=Y-oy, u=d/(y-oy);
      const p=pressure(s,col,t-d/328);
      const wave=phase*15+col*1.85-.58*d;
      const ripple=sin(wave)+.46*sin(wave*1.73+v);
      const path=smooth(u*5)*smooth((1-u)*7);
      const wander=(.238*sin(.27*d-12*t+col)+.076*ripple)*path;
      const Z=(1-u)*1.15+path*(.5*sin(wave*.64)+p*.68);
      const neck=1/(1+.46*u)**.75;
      const flare=.20*bell(d/4)+.39*bell((y-Y)/3.25);
      const swell=.126*ripple+.13*sin(d*.29-t*13)+.293*p;
      let radius=rad*(1.34*neck+flare+swell+.118*sin(.38*d-14*t+1.3*col));
      const base=rad*(.88+.065*p);
      radius=base+(radius-base)*smooth(d/4);
      if(active<y) {
        radius*=.82+.18*smooth((active-Y)/4);
        radius+=rad*.22*bell((active-Y-1.4)/2.5);
      }
      points.push([X+wander,Y,depth(X,Y,Z),max(.21,radius),wave*.75+.7*v]);
    }
    const steps=Math.ceil((span+abs(x-ox))*1.7);
    for(let i=0;i<=steps;i++) {
      const v=i/steps,[X,Y]=curve(v);
      if(Y>active) { sample(...curve((active-oy)/span),(active-oy)/span); break; }
      sample(X,Y,v);
    }
    if(dist>0) {
      const steps=Math.ceil(dist*1.8);
      for(let k=1;k<=steps;k++) sample(x,lip+dist*k/steps,1);
    }
    if(points.length>1) sweep(points,18);
    const [px,py,pz,r]=points.at(-1);
    bead(px,py,pz,r*1.05,active<y?1.23:.62);
    if(active>=y) {
      const age=t-(y-oy)/328;
      const push=pressure(s,col,age);
      const force=.26+.73*push+.96*bell((age-.045)/.12);
      record.contact=true;
      const period=s.heart===1?1/1.29:1/1.04;
      const shift=s.heart===1?(col>s.w/2?.19:0)-.17:0;
      const beat=mod(age-(.16+shift)*period,period);
      contact(x,y-.52,force,age<.24?age:beat,col,!end,age>=.24);
    }
  }

  // Normalize the existing 2x and 4x casts to half-unit samples. Cache
  // profiles in model space so a different rack can use the same cast.
  const outlines=new Map();
  function outline(m,sign) {
    const turn=!!(BL.cards[m.n].wide&&m.r%2);
    const dir=BL.cards[m.n].tide===23?1:BL.direction(m)||(side?-1:1);
    const revised=forms.has(m.n);
    const key=[m.n,turn,sign*dir,revised].join('/');
    if(outlines.has(key)) return outlines.get(key);
    const stamp=revised?forms.render(m.n,54,.05,turn,.21,0).paint(1,false):legacy(m.n,1,turn);
    const w=stamp.width, pixels=stamp.getContext('2d').getImageData(0,0,w,w).data;
    const rows=[], top=[], step=revised?1:2;
    for(let j=-w/2;j<w/2;j+=step) {
      let extent=0;
      for(let i=0;i<w/2;i+=step) {
        const column=w/2+(sign*dir>0?i:-1-i);
        if(pixels[((w/2+j)*w+column)*4+3]<150) continue;
        extent=(i/step+1)*.5;
        top[i/step]??=j*.5/step;
      }
      if(extent) rows.push([extent,j*.5/step]);
    }
    // Follow each shoulder until it bends in under the body. In particular,
    // the left end of the double-wide hammer drains from its bottom corner.
    const widest=max(...rows.map(([x])=>x));
    const contour=[];
    for(let i=1;i<rows.length-1;i++) {
      const [x,y]=rows[i];
      if(x<widest-2.7) {
        if(contour.length) break;
        continue;
      }
      contour.push([.25*(rows[i-1][0]+2*x+rows[i+1][0]),y]);
    }
    if(!contour.length) contour.push([widest,rows.find(([x])=>x===widest)[1]]);
    const shape={contour,top,widest};
    outlines.set(key,shape);
    return shape;
  }

  // A fused vessel may cover multiple rows and columns. Use the part
  // crossing the actual inlet / outlet, including irregular footprints.
  function part(group,col,row) {
    return group.parts.find(m=>BL.cells(m).some(([x,y])=>x===col&&y===row)) ||
      group.parts.find(m=>BL.cells(m).some(([x])=>x===col)) || group.parts[0];
  }

  // seg.to already names the receiver. Pick its near, upward-facing edge,
  // leaving room for the rounded drop to make contact before it slides.
  function receiver(s,seg,sign,ax) {
    const m=part(s.byId[seg.to],seg.col,seg.end), p=placeOf(m,rack);
    const near=outline(m,-sign), {widest}=near;
    let top=near.top;
    let i=max(0,Math.floor(2*(widest-2.25)));
    // A horizontal double can extend back underneath the source. Cross
    // the stamp's midpoint when necessary, never aim back up the handle.
    if((p.x-ax)*sign<(i+.5)*.5*unit) {
      const far=outline(m,sign).top;
      top=near.across??=far.slice().reverse().concat(top);
      const offset=Math.floor(2*((p.x-ax)*sign-2.25)/unit);
      i=max(0,far.length+offset);
      while(i>0&&top[i]==null)i--;
      while(i<top.length-1&&top[i]==null)i++;
      return {x:p.x-sign*(i-far.length+.5)*.5*unit,y:p.y+top[i]*unit,top,i};
    }
    while(top[i]==null&&i<top.length-1)i++;
    return {x:p.x-sign*(i+.5)*.5*unit,y:p.y+top[i]*unit,top,i};
  }

  // The two wet edges store and shed independently. Offset their clocks
  // by about half a period with bounded, replayable variation. Preserve
  // the original mean drip rate, including on seek and after reopening.
  function clock(seg,since,sign) {
    const period=.31/sqrt(seg.q);
    const delay=sign>0?.76:.26, seed=seg.parent*2.51+side*3;
    const emit=i=>period*(i+delay+.048*sin(i*1.87+seed+sign));
    let n=Math.floor(since/period-delay);
    if(emit(n)>since) n--;
    else if(emit(n+1)<=since) n++;
    const prev=emit(n), next=emit(n+1);
    return {n,period,phase:(since-prev)/(next-prev),age:i=>since-emit(i)};
  }

  function overflow(s,seg,t,record) {
    const {from,col,q,end}=seg, sign=Math.sign(col-from);
    const m=part(s.byId[seg.parent],from,seg.start+1), p=placeOf(m,rack);
    const {contour}=outline(m,sign);
    const since=rack.age?rack.age(seg):t-firstSeen(seg,s);
    const {n,period,phase:f,age}=clock(seg,since,sign);
    const size=.81+.43*sqrt(q), film=[];
    const gain=smooth(since/.061);
    for(const [dx,dy] of contour) {
      const h=p.y+dy*unit;
      const a=p.x+sign*(dx*unit+.27+.12*sin(dy-t*17));
      const r=size*(.69+.55*bell((dy-contour[0][1]-f*11)/3));
      film.push([a,h,depth(a,h,.12),r*gain,t*8+dy*.6]);
    }
    const [dx,dy]=contour.at(-1);
    const sx=p.x+sign*(dx*unit+.27), sy=p.y+dy*unit;
    const length=.44+3.3*f*f;
    for(let i=1;i<=9;i++) {
      const k=i/9, h=sy+k*length, a=sx+sign*k*(.15+f*f);
      const pinch=1-.94*smooth((f-.46)*1.9)*bell((k-.53)/.48);
      film.push([a,h,depth(a,h,.12),size*(.62+.21*cos(k*tau))*pinch*gain,k+t*8]);
    }
    if(gain) sweep(film,10);
    const [tip,h,z]=film.at(-1);
    bead(tip,h,z,gain*size*(.38+1.19*sqrt(f)),.94+.42*f,sign*.19);

    // At detachment the free head starts exactly at the pendant tip.
    // Constant sideways velocity, uniform gravity. No attraction to a cell
    // centre or mid-flight steering. Empty branches have only a small drift.
    const ax=sx+1.15*sign, ay=sy+3.74;
    const sink=end?receiver(s,seg,sign,ax):null;
    const flight=y=>(sqrt(18*18+4*485*max(0,y-ay))-18)/(2*485);
    // Two adjoining rims can touch or overlap in projection. Let the
    // hanging bead wet the lower rim directly, without a sideways jet.
    const vx=sink?(sink.x-ax)/max(.055,flight(sink.y)):sign*(3.8+.85*sin(seg.parent*4+sign));
    const guess=ax+vx*flight(water);
    const ground=sink?sink.y:water+surface(guess-rack.x,t);
    const fall=flight(ground), x=sink?sink.x:ax+vx*fall;
    record.edge=[sx,sy];
    record.launch=[ax,ay]; record.land=[x,ground];
    record.phase=f; record.drop=n;
    if(!sink&&ground<=ay) return;
    // The head stretches a thinning tail. Once the head has landed, the
    // remaining filament drains at the same place instead of blinking out.
    const duration=.039+.029*q;
    for(let i=n;i>=0;i--) {
      const u=age(i);
      if(u>=fall+duration) break;
      const head=min(u,fall), tail=max(0,u-duration);
      const trail=[], r=size*(1.56+.14*exp(-21*u)*cos(52*u));
      for(let j=0;j<=12;j++) {
        const d=tail+(head-tail)*j/12;
        const k=1-(u-d)/duration;
        const a=ax+vx*d, y=ay+18*d+485*d*d;
        trail.push([a,y,depth(a,y,.3*sin(17*d)),r*(.15+.26*k+.53*k**3),d*7+t]);
      }
      if(head>tail) sweep(trail,10);
      if(u<fall) {
        const [a,y,z]=trail.at(-1);
        bead(a,y,z,r,1.18+.23*u/fall,vx/(57+970*u));
        record.drops.push([a,y]);
      }
      if(tail>0) {
        const [a,y,z]=trail[0];
        bead(a,y,z,size*.52*smooth((fall-tail)/.056),1.22,vx/(62+970*tail));
      }
    }
    // A long fall can have two successive drops in flight at once.
    let last=n;
    while(last>=0 && age(last)<fall) last--;
    if(last<0) return;
    const lag=age(last)-fall;
    record.contact=true;
    record.lag=lag;
    if(sink) {
      contact(x,ground-.4,.7*smooth(1-lag/.13),lag,col,false,true);
      touches.push({sink,sign,lag,size,period});
    } else if(level) arrivals.push({x,lag,col,q});
  }

  // A second pass, in front of the stamp but under the glass and gauges.
  // The wet patch spreads on contact, beads up, then runs down the visible
  // face. Stay below the sampled upper boundary even on the toothed rim.
  const touches=[];
  function coat() {
    if(!touches.length) return;
    for(const {sink,sign,lag,size,period} of touches) {
      const {x,y,top,i}=sink;
      const life=min(.29,period*.91);
      if(lag>=life) continue;
      const phase=lag/life, progress=smooth(phase*1.43);
      const fade=smooth((1-phase)*2.36);
      const pool=(1+1.02*bell((phase-.15)/.25))*size*fade;
      bead(x,y+.16,depth(x,y,1),pool,.53);
      const front=progress*min(i,13);
      if(front<.01) continue;
      const film=[];
      let v=0;
      for(let j=0;j<=13;j++) {
        const k=j/13, d=k*front;
        const u=x+sign*d*.5*unit;
        v=max(v,(top[i-Math.round(d)]??top[i])-top[i]+.33,.15+2.1*d/13+3.5*(d/13)**2);
        const r=size*(.45+.31*k)*fade;
        film.push([u,y+v*unit,depth(u,y+v*unit,.86),r,k*4+time*8]);
      }
      sweep(film,10);
      const [a,b,z]=film.at(-1);
      bead(a,b,z,.98*size*fade,1.06,sign*.22);
    }
    g.save();g.globalAlpha*=.88;composite();g.restore();
  }

  // A short annular sheet rises at the impact. View-depth moves the near
  // wall down by D and the far wall up by D, as on the bottle itself.
  function contact(x,y,force,age,col,pool,echo=false,surge=0) {
    if(force<.025) return;
    stats.contacts++;
    const z=depth(x,y,0), phase=col*3.2+time*11;
    const spread=pool?1.5+2.76*surge:1;
    const power=min(1,force), open=smooth(age/.085);
    const outer=spread*(1.45+2.1*power+open*1.36);
    const high=(pool?5.7+6.5*surge:3.8)*power;
    let last;
    for(let i=0;i<=5;i++) {
      const u=i/5, ring=[];
      for(let k=0;k<36;k++) {
        const angle=k*tau/36;
        const lobe=.36*sin(5*angle+phase)+.18*sin(8*angle-phase);
        const r=.38+outer*u*(1+.14*lobe);
        const lift=high*(.39+(.6+lobe)*u**4+.22*cos(7*u));
        const dx=cos(angle),dz=sin(angle);
        const slope=high/outer*((.6+lobe)*4*u**3-1.54*sin(7*u));
        const facing=D-slope*dz*C<0?-1:1;
        ring.push(vertex(x+r*dx, y-lift*C+D*r*dz, z+lift*D+C*r*dz,
          -slope*dx*facing, (-C-slope*dz*D)*facing, (D-slope*dz*C)*facing));
      }
      if(last) strip(last,ring);
      last=ring;
    }
    // Ballistic ejecta are local to the hit, below the two necks.
    const kick=echo?.142:pool?.254+.19*surge:.212;
    for(let i=0;i<(echo?2:5+10*surge);i++) {
      const a=(i*2.4+col*4.6), u=age/(kick*(.77+.23*sin(7*a)));
      if(u<0||u>=1) continue;
      const radius=(2+5.65*u)*spread;
      const back=sin(a)*radius;
      const h=(echo?4.5:7.2+3.3*sin(2.5*a))*(1+1.45*surge)*4*u*(1-u);
      bead(x+cos(a)*radius,y-h*C+D*back,z+h*D+C*back,
        (.46+.36*surge+.41*sin(PI*u))*(pool?1.07:.92),1.28-.39*sin(PI*u),cos(a)*.31*(u*2-1));
    }
  }

  function surface(j,t) {
    return sin(t*3+j*.14)*.85+.57*sin(j*.32-t*4)+.29*cos(j*.71+t*5);
  }
  // Dry vessels credit the pool immediately. Intercepted blood goes to
  // the opponent in the item edition. Only delay the visible local volume.
  const spills=[];
  let level;
  function release(s,b,events) {
    spills.length=0;
    const units=b.h/s.maxV;
    for(const e of events) {
      if(e.type!=='fire'||e.side!==side||e.wet) continue;
      const obj=s.byId[e.uid], volume=obj.cap-(e.hook??0);
      if(volume<=0) continue;
      const p=placeOf(obj.parts[0],b);
      spills.push({x:p.x,y:p.y+3,id:e.uid,t:e.t,age:time-e.t,volume,
        base:max(0,e.pool+(e.drain||0)-volume),duration:.105+.05*sqrt(volume)});
    }
    // The lower pour reaches the water first, raising the impact height
    // for its neighbour. Solve the leading edge against that rising level.
    spills.sort((a,b)=>a.t-b.t||b.y-a.y);
    level=s.pool;
    for(const spill of spills) {
      const {age,volume,t,y,duration}=spill;
      const prior=min(...spills.filter(e=>e.t===t).map(e=>e.base));
      let low=0, high=.65;
      for(let i=0;i<13;i++) {
        const dt=(low+high)*.5;
        let pool=prior+dt*s.flow.floor;
        for(const e of spills) if(e.t===t&&e.y>y) pool+=e.volume*smooth((dt-e.fall)/e.duration);
        if(y+travel(dt)<b.base-units*pool) low=dt;
        else high=dt;
      }
      spill.fall=high;
      spill.hit=age-high;
      spill.power=sqrt(volume/4)*(.32+.77*sqrt(travel(high)/120));
      spill.pending=volume*(1-smooth(spill.hit/duration));
      level-=spill.pending;
    }
    level=max(0,level);
    water=b.base-units*level;
    stats.level=level;
    stats.spills=spills.map(({id,volume,pending,hit,power})=>({id,volume,pending,hit,power}));
    stats.crest=0;
    stats.body=0; stats.floor=0;
    for(const e of spills) if(e.pending) pour(e);
  }
  function travel(t) { return 77*t+485*t*t; }

  // Front surface of a union of 3D ellipsoids. On each camera ray phi
  // holds the squared half-depth around the same local median plane.
  // A smooth maximum rounds the seams while leaving detached drops free.
  let phi;
  function pour(e) {
    const {x,y,id,age,volume,duration}=e;
    const seed=id*5.8+side*1.7, scale=sqrt(volume/4);
    if(age<=0) return;
    phi??=new Float32Array(W*H);
    const left=max(0,Math.floor((x-x0-29)*S)), right=min(W,Math.ceil((x-x0+29)*S));
    const top=max(0,Math.floor((y-y0-8)*S)), bottom=min(H,Math.ceil((water-y0+5)*S));
    if(bottom<=top) return;
    for(let j=top;j<bottom;j++) phi.fill(-100,j*W+left,j*W+right);
    function lobe(a,h,rx,ry,rz) {
      if(rx<.1||h-ry>water+4) return;
      const cx=(a-x0)*S-.5, cy=(h-y0)*S-.5;
      const l=max(left,Math.floor(cx-rx*S-3)), r=min(right-1,Math.ceil(cx+rx*S+3));
      const t=max(top,Math.floor(cy-ry*S-3)), b=min(bottom-1,Math.ceil(cy+ry*S+3));
      const k=min(8,rz*rz*.88), dx=rz/(rx*S), dy=rz/(ry*S);
      for(let j=t;j<=b;j++) {
        const d=rz*rz-((j-cy)*dy)**2;
        for(let i=l;i<=r;i++) {
          const n=j*W+i, v=d-((i-cx)*dx)**2, old=phi[n];
          const join=max(0,k-abs(v-old));
          phi[n]=max(v,old)+join*join/(4*k);
        }
      }
    }

    // A heavy, wide front pulls out a few filaments of different lengths.
    // Only emitted sections move. The same acceleration stretches their
    // separation, so the last thin sections break apart in flight.
    for(let i=0;i<=17;i++) {
      const u=i/17, dt=age-u*duration;
      if(dt<=0) break;
      const f=smooth(dt/.047), span=scale*f;
      const a=x+sin(6*u+seed)*1.7+sin(14*u+age*7)*.92;
      const h=y+travel(dt);
      const front=bell((u-.12)/.32), pinch=bell((u-.61)/.19)*smooth(dt/.28);
      const r=(5.6+1.45*sin(16*u+seed)+4.85*front)*(1-.6*pinch-.84*u**4);
      const ry=span*(1.7+r*.45+dt*4)*(1-.48*pinch);
      lobe(a,h-ry*.76,span*r,ry,span*r*.62);
      if(u>.71) continue;
      for(const dir of [-1,1]) {
        const flow=dt-(dir<0?.017:.046)-.012*sin(u*13+dir);
        if(flow<=0) continue;
        const z=seed+dir*4+u*15;
        const width=span*(3.4+.91*sin(z)+.36*cos(25*u))*(1-.8*u);
        const at=a+dir*(5.6+2.3*front+1.42*sin(z*.64)+flow*6.7);
        lobe(at,y+travel(flow),width,width*(1.24+flow*1.93),width*.87);
      }
    }
    for(let i=0;i<14;i++) {
      const t=age-(.007+.197*frac(i*.618));
      if(t<=0) continue;
      const dir=i%2?1:-1, r=scale*(.54+1.24*frac(3.23*i+seed));
      const a=x+dir*(7.2+(.26+frac(i*.723))*t*30);
      const h=y+travel(t)*(.89+.19*sin(i+seed));
      lobe(a,h,r,r*(1.24+t*2.11),r);
    }

    // Intersect each column with the SAME displaced pool as the two glass
    // passes. Stop the falling mass on contact, even over a dry floor.
    for(let i=left+1;i<right-1;i++) {
      const a=(i+.5)/S+x0;
      const floor=min(rack.base+.8,water+surface(a-rack.x,time)+wave(a)+2);
      const last=min(bottom-2,Math.floor((floor-y0)*S-.5));
      for(let j=top+1;j<=last;j++) {
        const n=j*W+i;
        if(phi[n]<=0) continue;
        const z=sqrt(phi[n]), h=(j+.5)/S+y0;
        const dx=(phi[n-1]-phi[n+1])*S, dy=(phi[n-W]-phi[n+W])*S;
        stats.body++;
        stats.floor=max(stats.floor,h-rack.base);
        offer(n,depth(a,h,z),dx,dy,4*z);
      }
    }
  }

  // A short depression and an outgoing displaced crest. Mirror the
  // wave at the two walls, then let the whole surface rock and settle.
  function disturbance(x,e) {
    const {hit:t,power}=e;
    if(t<=0) return 0;
    const w=77.5*rack.stretch, j=x-rack.x, source=e.x-rack.x;
    const d=abs(j-source);
    const reach=5+142*t, width=7+8*t;
    function crest(distance) {
      const u=(distance-reach)/width;
      return -8.5*bell(u)+3.7*bell(u+1.16)-1.95*bell(u+2.4);
    }
    const reflection=crest(2*w-source-j)+crest(2*w+source+j);
    const trough=4.85*bell(d/10)*smooth(1-t/.32);
    const roll=3.7*sin(PI*(j+w)/(2*w)+PI/2)*sin(12*t+source*.08)*smooth(t/.35);
    return power*smooth(t/.055)*smooth((1.65-e.age)/.36)*
      (trough+exp(-1.62*t)*(crest(d)+.83*reflection+roll));
  }
  function wave(x) {
    let h=0;
    for(const {x:at,lag} of arrivals) {
      const d=abs(x-at), radius=2+lag*43;
      h+=smooth(1-lag/.38)*(1.9*bell(d/3)-1.78*bell((d-radius)/4)+.64*bell((d-radius-4)/3));
    }
    for(const e of spills) h+=disturbance(x,e);
    const v=min(rack.base+.4-water,h);
    stats.crest=max(stats.crest,-v);
    return v;
  }

  // Returning fans burst through the rim of the depressed liquid. Each
  // arc has its own break-up time. The tips fly free as the film retracts.
  function fan(e,y) {
    const {x,id,hit,power}=e;
    for(let i=0;i<10;i++) {
      const seed=i*2.399+id*3.5, sign=i%2?1:-1;
      const t=hit-.024-.071*frac(i*.618);
      const span=(.31+.11*cos(seed))*sqrt(power), u=t/span;
      if(u<=0||u>=1) continue;
      const high=power*(14+8*sin(seed+1.28));
      const reach=sign*(22+11*sin(seed))*power;
      const arc=k=>{
        const a=x+sign*6+reach*k;
        const v=y-4*k*((1-k)*high-1.5*sin(seed));
        return [a,v,depth(a,v,2+5*sin(seed))];
      };
      const stream=[];
      const tip=min(u,.33)*smooth((.56-u)/.32);
      if(tip>.015) {
        for(let j=0;j<=9;j++) {
          const k=j/9, r=power*(2.55-1.94*k)*smooth((.48-u)/.27);
          stream.push([...arc(k*tip),r,k+seed]);
        }
        sweep(stream,8);
      }
      const [a,h,z]=arc(u);
      if(h<water+1) bead(a,h,z,(.91+.35*sin(seed))*power,1.34-.43*sin(PI*u),sign*(2*u-1)*.45);
    }
  }

  function splash(e,w) {
    const {hit:t,power,x,id,duration}=e;
    if(t<0) return;
    const y=water+surface(x-rack.x,time);
    const energy=power*smooth(t/.048)*smooth(1-t/.51);
    if(t<.56) {
      const r=(7+53*t)*(.78+.28*power);
      g.save();
      g.translate(x,y+2.5);
      g.globalAlpha=.93*smooth(1-t/.56);
      for(const [offset,ink,width] of [[1,'#3b061c',2.5],[0,'#ff7245',1.13]]) {
        g.strokeStyle=ink;g.lineWidth=width;
        for(const start of [.1,1.25,2.47]) {
          g.beginPath();g.ellipse(0,offset,r,r*D*1.2,0,start,start+.5);g.stroke();
        }
      }
      g.restore();
      contact(x,y+.6,energy,t,id,true,false,power*.68);
      fan(e,y);
      // Secondary rebound follows the trailing weight of the sheet.
      if(t>duration) contact(x,y,.57*energy,t-duration,id+3,true,false,power*.43);
    }

    // Highlight just the moving crests, leaving the old glass visible.
    for(const sign of [-1,1]) {
      let j=x-rack.x+sign*(5+142*t);
      if(abs(j)>w) j=2*w*Math.sign(j)-j;
      if(abs(j)+6>w) continue;
      g.save();
      g.globalAlpha=min(1,.97*power*exp(-1.8*t)*smooth(t/.05)*smooth((1.65-e.age)/.36));
      g.lineWidth=1.3;
      g.strokeStyle='#ffcd87';
      g.beginPath();
      for(let dx=-5;dx<=5;dx++) {
        const a=rack.x+j+dx;
        g.lineTo(a,water+surface(a-rack.x,time)+wave(a)+.42);
      }
      g.stroke();
      g.restore();
    }
  }

  function front(s,b,t,context) {
    if(!level||(!arrivals.length&&!spills.length)) return;
    const w=77.5*b.stretch;
    context.save();context.beginPath();context.rect(b.x-w,water-36,2*w,34+max(231,b.base+3)-water);
    context.clip();
    for(const {x,lag,col,q} of arrivals) {
      const j=x-b.x;
      const y=water+surface(j,t);
      const age=lag/.39, energy=smooth(1-age)*min(1,sqrt(q)*1.37);
      if(!energy) continue;
      const r=2+lag*43;
      context.save();
      context.translate(x,y);
      context.globalAlpha=.96*energy;
      context.lineWidth=1.36;
      context.strokeStyle='#39071c';
      context.beginPath();context.ellipse(0,.47,r,r*D,0,0,tau);context.stroke();
      context.strokeStyle='#ffad70';
      context.lineWidth=.84;
      for(const start of [.37,1.34,3.59,5.2]) {
        context.beginPath();context.ellipse(0,0,r,r*D,0,start,start+.77);context.stroke();
      }
      context.restore();
      contact(x,y,energy*max(0,1-age*1.4),lag,col,true);
    }
    for(const e of spills) splash(e,w);
    composite();
    context.restore();
  }
  return {start,jet,wave,finish:composite,coat,front,audit,get level(){return level}};
}
