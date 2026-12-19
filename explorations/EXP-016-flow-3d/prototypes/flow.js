// EXP-016. Local coordinates are the desk projection in createRitualTable.
// z points at the eye, with exactly the units of the original cast collar.
// Only visible liquid fragments go through the shader. The reference table
// does the final glass / item / heart compositing and ink quantization.
function createLiquid(firstSeen) {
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
  let stats;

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
    ({S,W,H,A,B,C,D,TX,TY,collar,g}=projection);
    if(!canvas) allocate();
    side=s.side; rack=b; time=t;
    axis=(side?-1:1)/b.stretch;
    x0=b.x-TX; y0=72-TY;
    arrivals.length=0;
    stats=audit[side]={jets:[],rim:0,open:0,behind:0,contacts:0};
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
    const gain=behind?.95-.26*bell((y-86)/6):1;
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
    const continuous=!from||q>1.36;
    const dist=active-lip, span=lip-oy;
    const points=[];
    const record={from,col,q,end,ox,oy,x,y,active,drops:[],contact:false};
    stats.jets.push(record);
    const phase=t*(.72+.23*q);
    const contract=pressure(s,col,t);
    function sample(X,Y,v) {
      const d=Y-oy, u=d/(y-oy), fall=max(0,Y-lip);
      const p=pressure(s,col,t-d/328);
      const wave=phase*15+col*1.85-.58*d;
      const ripple=sin(wave)+.46*sin(wave*1.73+v);
      const path=smooth(u*5)*smooth((1-u)*7);
      const wander=(.238*sin(.27*d-12*t+col)+.076*ripple)*path;
      const Z=(1-u)*1.15+path*(.5*sin(wave*.64)+p*.68);
      let radius;
      if(!from) {
        const neck=1/(1+.46*u)**.75;
        const flare=.20*bell(d/4)+.39*bell((y-Y)/3.25);
        const swell=.126*ripple+.13*sin(d*.29-t*13)+.293*p;
        radius=rad*(1.34*neck+flare+swell+.118*sin(.38*d-14*t+1.3*col));
        const base=rad*(.88+.065*p);
        radius=base+(radius-base)*smooth(d/4);
        if(active<y) {
          radius*=.82+.18*smooth((active-Y)/4);
          radius+=rad*.22*bell((active-Y-1.4)/2.5);
        }
      } else {
        radius=rad*(1.05+.115*ripple+.17*(1-v)+.11*contract);
        radius*=1-.21*smooth(v)-.25*smooth(fall/20);
      }
      points.push([X+wander,Y,depth(X,Y,Z),max(.21,radius),wave*.75+.7*v]);
    }
    const steps=Math.ceil((span+abs(x-ox))*1.7);
    for(let i=0;i<=steps;i++) {
      const v=i/steps,[X,Y]=curve(v);
      if(Y>active) { sample(...curve((active-oy)/span),(active-oy)/span); break; }
      sample(X,Y,v);
    }
    if(continuous&&dist>0) {
      const steps=Math.ceil(dist*1.8);
      for(let k=1;k<=steps;k++) sample(x,lip+dist*k/steps,1);
    }
    if(points.length>1) sweep(points,from?12:18);
    if(continuous) {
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
        contact(x,y-.52,force,age<.24?age:beat,col,false,age>=.24);
      }
      return;
    }
    if(dist<=0) return;

    // Same drop clock, phase and arrival as the original channel. The
    // pendant narrows before release. Its end becomes the free drop's head.
    const period=.31/sqrt(q), age=mod(t+col*.134,period), fall=sqrt(dist/400);
    const f=age/period, length=min(5,dist*.22), size=.71+.39*sqrt(q);
    const tail=1+length*f*f;
    const neck=[];
    for(let i=0;i<=10;i++) {
      const k=i/10, h=lip+k*tail;
      const pinch=1-.94*smooth((f-.46)*1.9)*bell((k-.53)/.48);
      const r=size*(.94-.38*k+.23*cos(k*6.28))*pinch;
      neck.push([x,h,depth(x,h,0),r,k+phase*7]);
    }
    sweep(neck,10);
    bead(x,lip+tail,depth(x,lip+tail,0),size*(.35+1.48*sqrt(f)),.82+.57*f);
    for(let u=age;u<fall;u+=period) {
      const landing=end?y:y-2+surface(x-b.x,t);
      const h=lip+1+length+(landing-lip-1-length)*(u/fall)**2;
      const r=size*(1.46+.18*exp(-21*u)*cos(52*u));
      const stretch=1.24+.36*sin(41*u)*exp(-5*u)+.70*u/fall;
      bead(x,h,depth(x,h,.36*sin(22*u)),r,stretch);
      record.drops.push(h);
    }
    const lag=mod(age-fall,period);
    // Only allow splashes made while the corresponding branch was open.
    if(lag>t-firstSeen(seg)+1e-7) return;
    record.contact=true;
    if(end) {
      contact(x,y-.6,(1-lag/period)**2,lag,col,false);
    } else if(s.pool) {
      arrivals.push({x,lag,col,q});
    }
  }

  // A short annular sheet rises at the impact. View-depth moves the near
  // wall down by D and the far wall up by D, as on the bottle itself.
  function contact(x,y,force,age,col,pool,echo=false) {
    if(force<.025) return;
    stats.contacts++;
    const z=depth(x,y,0), phase=col*3.2+time*11;
    const spread=pool?1.5:1;
    const power=min(1,force), open=smooth(age/.085);
    const outer=spread*(1.45+2.1*power+open*1.36);
    const high=(pool?5.7:3.8)*power;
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
    const kick=echo?.142:pool?.254:.212;
    for(let i=0;i<(echo?2:5);i++) {
      const a=(i*2.4+col*4.6), u=age/(kick*(.77+.23*sin(7*a)));
      if(u<0||u>=1) continue;
      const radius=(2+5.65*u)*spread;
      const back=sin(a)*radius;
      const h=(echo?4.5:7.2+3.3*sin(2.5*a))*4*u*(1-u);
      bead(x+cos(a)*radius,y-h*C+D*back,z+h*D+C*back,
        (.46+.41*sin(PI*u))*(pool?1.07:.92),1.28-.39*sin(PI*u),cos(a)*.31*(u*2-1));
    }
  }

  function surface(j,t) {
    return sin(t*3+j*.14)*.85+.57*sin(j*.32-t*4)+.29*cos(j*.71+t*5);
  }
  // Local displacement around the drop only. Both glass passes use the
  // same trough and outgoing crest. No changes to s.pool or its gauge.
  function wave(x) {
    let h=0;
    for(const {x:at,lag} of arrivals) {
      const d=abs(x-at), radius=2+lag*43;
      h+=smooth(1-lag/.38)*(1.9*bell(d/3)-1.78*bell((d-radius)/4)+.64*bell((d-radius-4)/3));
    }
    return h;
  }
  function front(s,b,t,context) {
    if(!s.pool||!arrivals.length) return;
    const water=b.base-b.h*s.pool/s.maxV;
    const w=77.5*b.stretch;
    context.save();context.beginPath();context.rect(b.x-w,water-18,2*w,16+max(231,b.base+3)-water);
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
    composite();
    context.restore();
  }
  return {start,jet,wave,finish:composite,front,audit};
}
