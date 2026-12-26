// The eclipse is already painted in Night.vault. Only the inside of its
// innermost disk changes. Its centre and radii are on the same 640×360 grid.
const Umbra=(()=>{
  const W=198,H=202;
  const tile=document.createElement('canvas');
  tile.width=W;tile.height=H;
  const ctx=tile.getContext('2d');
  const ramp=(v,a,b)=>ease((v-a)/(b-a));
  let actor,stamp=0,rise=0,clock=0;
  function pose(s,t,action){
    const lifted=s.armed&&action?.kind!=='leave';
    const dt=t-stamp;
    if(actor!==s||t===0||dt<0){
      actor=s;rise=lifted?1.5:0;clock=lifted?1.88:0
    }else{
      if(lifted||rise>0)clock+=dt;
      rise=Math.max(0,Math.min(1.5,rise+dt*(lifted?1:-2.05)));
      if(rise===0)clock=0
    }
    stamp=t;
    const p=action?.kind==='oath'?action.p:0;
    const lift=ramp(rise,0,.61);
    // The light lags the chains. It gutters as the vessel fills.
    const dim=ramp(p,.39,.63);
    const light=ramp(rise,.19,1.36)*(1-dim);
    return {lift,light,clock,p}
  }
  function lead(){return Math.max(0,.535-rise)}
  // Smoothly advected pigment, rendered at the native scale of the vault.
  const grid=Float32Array.from({length:16384},(_,i)=>noise(i*7+411));
  function cloud(x,y){
    const a=floor(x),b=floor(y),u=ease(x-a),v=ease(y-b);
    const i=a&127,j=(a+1)&127,o=(b&127)*128,p=((b+1)&127)*128;
    return mix(mix(grid[o+i],grid[o+j],u),mix(grid[p+i],grid[p+j],u),v)
  }
  const frame=ctx.createImageData(W,H),pixels=frame.data;
  const field=[];
  function prepare(){
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const x=(i+.5)/99-1,y=(j+.5)/101-1;
      const d=sqrt(x*x+y*y);
      if(d>=1)continue;
      const n=j*W+i,grain=noise(n*113)-.5;
      const stains=cloud(x*9,y*9)+.48*cloud(x*23,y*23)-.74;
      field.push({i:n*4,x,y,d,stains,grain,edge:ramp(d,.994,.953)})
    }
  }
  // A few incomplete seams show through, then are lost in the fluid.
  // Their tips trail the motion of the opaque body, at different speeds.
  function folds(t){
    ctx.save();
    ctx.translate(99,101);
    ctx.beginPath();ctx.ellipse(0,0,96,98,0,0,2*PI);ctx.clip();
    const breath=.5+.5*sin(t*1.72-1.3+.32*sin(t*2));
    for(let i=0;i<8;i++){
      const n=60+i*157,s=i<5?-1:1;
      const u=t*(s===1?.71:.94)+.72*i;
      const r=(s===1?69:57)+9*sin(u)+13*noise(n);
      const start=s<0?3.02+.67*noise(n+7):-.54+.49*noise(n);
      const width=(s<0?.33:.23)+.28*noise(n+15);
      const end=(.46+.53*breath)*width;
      const drift=.5+.5*cos(1.19*t-1.72);
      const fade=(.13+.87*drift)*(.42+.58*breath)*(.52+.44*sin(i*3.4+t*.93+.45*sin(t+i)));
      let a,b;
      for(let j=0;j<=38;j++){
        const z=j/38,ang=start+s*end*(1-2*z);
        const dist=r-18*z+3.4*sin(z*9+u)+2.4*sin(z*5-t*1.83+i)+7*sin(3*z+t*2-i);
        const x=cos(ang)*dist,y=sin(ang)*dist;
        if(j){
          const k=sin(PI*z)*fade,twist=sin(PI*z*.89+.11)*1.9;
          ctx.globalAlpha=k*.86;
          ctx.strokeStyle='#0b0610';ctx.lineWidth=1+twist*2;
          ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.stroke();
          ctx.globalAlpha=k*(.31+.14*sin(i+z*10));
          ctx.strokeStyle='#cc5145';ctx.lineWidth=.78;
          ctx.beginPath();ctx.moveTo(a+s*twist,b);ctx.lineTo(x+s*twist,y);ctx.stroke();
          if((j+i)%9===1){
            ctx.globalAlpha=.54*k;ctx.fillStyle='#ff875c';ctx.fillRect(round(x+s*twist),round(y),1,1)
          }
        }
        a=x;b=y
      }
    }
    ctx.restore()
  }
  let last=-1;
  function develop(t){
    const step=floor(t*20);
    if(step===last)return;
    if(!field.length)prepare();
    last=step;t=step/20;
    const ex=.12*sin(t*.75)-.072,ey=.037*cos(t*1.8);
    const pulse=.86+.08*sin(1.91*t-.94)+.06*cos(t*3.17);
    // The same current bends the translucent rim and the darker strands.
    // Their roots and ends disappear under different parts of the pigment.
    const current=.18*sin(t*1.14-.24)+.036*sin(t*2.2);
    const reach=.54+.33*sin(t*.73+.74)+.09*sin(t*2.31);
    for(const {i,x,y,d,stains,grain,edge} of field){
      const shift=cloud(x*3.4+.12*t,y*2.8+.09*t)-.5;
      const wash=cloud(x*6.3+.4*shift,y*5.2+.24*t)-.5;
      const w=.092*shift+.085*stains+.028*wash;
      const r=d+w;
      const side=clamp(.48-.34*x+.13*y+.09*cos(t*.7));
      const fog=clamp(.89+stains*.41+wash*.61+grain*.29);
      const a=x-ex+shift*.19,b=y-ey+.21*wash;
      const arc=sqrt(a*a*.81+b*b*1.05);
      const back=clamp(.41+arc*.38-.08*x+.15*wash+.33*stains);
      const low=exp(-((r-.87)**2)/.006)*(.5+wash);
      const belly=arc+shift*.24+wash*.16+stains*.05;
      const base=ramp(belly,.16,.82);
      let v=(back*.82+.20*low)*(.65+.42*side)*(base+.07);
      const k=y-.12;
      const path=x+.57-current+(k+.25)*(k+.25)*.41+.073*sin(9*k+t*1.8)+w*.61;
      const stem=1-ramp(abs(path),.019,.104);
      const hook=1-ramp(abs(path-.15-.127*sin(5.2*k+t*.78)),.006,.038);
      const echo=1-ramp(abs(path+.14+.092*sin(7*k+t*1.2)),.002,.059);
      v*=1-.88*clamp(stem+hook*.74+echo*.82)*ramp(y,-.62,-.05)*ramp(y,1,.16)*reach;
      const crease=x-.51+current*.56+.105*sin(k*7-t*1.26)+.53*k*k+w*.51;
      v*=1-.64*(1-ramp(abs(crease),.01,.082))*ramp(y,-.8,-.32)*ramp(y,.57,-.14);
      const thread=exp(-((path+.102)**2)/.0006)*ramp(y,-.58,-.20)*ramp(y,.74,.26);
      v+=.29*thread*reach+.24*exp(-((crease+.045)**2)/.00034)*ramp(y,-.74,-.16)*ramp(y,.48,.09);
      v*=pulse*fog*edge;
      const depth=clamp(v);
      pixels[i]=88+round(43*depth);
      pixels[i+1]=15+round(16*depth);
      pixels[i+2]=31+round(18*depth);
      pixels[i+3]=round(201*depth)
    }
    ctx.putImageData(frame,0,0);
    folds(t)
  }
  function paint(v){
    if(v.light<.001)return;
    develop(v.clock);
    fade(v.light,()=>c.drawImage(tile,552.5,77.5,495,505))
  }
  return {pose,lead,paint}
})();
