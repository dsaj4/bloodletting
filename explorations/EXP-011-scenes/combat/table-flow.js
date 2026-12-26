// Work in desk coordinates until the last step. Invert the study's yaw
// and pitch to put liquid samples on the centre plane of the glass.
function glint(b,x,y,r,phase,mode=1,elongate=1){
  const u=(x-b.x)/A;
  drop(u,(y-72-u*B*D)/C,0,r,phase,mode,elongate)
}
function channel(s,b,seg,prep,t){
  const {col,from,end,start,q}=seg;
  const sign=from?Math.sign(col-from):Math.sign(col-(s.w+1)/2);
  const x=Math.min(b.left+b.w+4,Math.max(b.left-4,b.X(col)));
  const y=end?b.Y(end)-Math.min(8,b.b*.29):Math.min(b.base+4,b.base-b.h*s.pool/s.maxV+2);
  const ox=from?b.X(from)+sign*b.a*.24:b.x;
  const oy=from?b.Y(start+1)-Math.min(7,b.b*.28):58;
  const lip=from?Math.min(y-1,oy+b.b*.39):Math.min(y-1,oy+(s.heart===1?29:11));
  if(y<=oy+1)return;
  const curve=v=>{
    if(from)return [ox+(x-ox)*v,oy+(lip-oy)*v*v];
    // The two valves part below the tip, then fall behind the near rim.
    const f=sign?v*v*(3-2*v):v;
    return [ox+(x-ox)*f,oy+(lip-oy)*v]
  };
  if(prep){
    // Ghost pressure only. No blood runs through a closed heart.
    scope(()=>{
      g.setLineDash([1.45,2.5]);g.lineDashOffset=-t*4;
      g.beginPath();g.moveTo(ox,oy+1);
      for(let k=1;k<=10;k++)g.lineTo(...curve(k/10));
      g.lineTo(x,y);g.lineWidth=from?.65:.86;
      g.strokeStyle=s.side?'#ac988581':from?'#d8a164c4':'#ffbd78';g.stroke();
      g.setLineDash([]);line(s.side?'#b89772':'#efbf82',.68,'M'+(x-1.9)+' '+(y-3)+'l1.9 2 1.9 -2')
    });return
  }
  const active=Math.min(y,oy+s.t*328);
  const speed=.72+.23*q,rad=Math.min(2.54,.43+Math.sqrt(q)*.72);
  const tau=t*speed,phase=tau*2.4+col*.37;
  if(from&&!prep){
    // A short lip steadies the overflow before the trailing bead falls.
    scope(()=>{
      g.beginPath();g.moveTo(ox,oy+1);
      for(let j=1;j<=9;j++){
        const [a,b]=curve(j*.094);
        g.lineTo(a,b+1.24)
      }
      g.lineWidth=2.39;g.strokeStyle='#190d10';g.stroke();
      g.lineWidth=.86;g.strokeStyle='#8e4741';g.stroke()
    })
  }
  const steps=Math.ceil(3.3*(abs(ox-x)+lip-oy));
  for(let k=0;k<=steps;k++){
    const v=k/steps,[u,h]=curve(v);
    if(h>active)break;
    glint(b,u,h,rad*(1+.12*sin(phase*5-6*v)+.27*(1-v)),tau-v*.32)
  }
  const dist=active-lip;
  if(dist<=0)return;
  if(!from||q>1.36){
    for(let k=0;k<=Math.ceil(dist*3);k++){
      const v=k/(dist*3),wave=sin(phase*5-13*v);
      const neck=(1-.34*Math.sqrt(v))*(1+.18*wave+.08*cos(31*v+phase*3));
      glint(b,x+.16*wave,lip+v*dist,Math.max(.36,rad*neck),tau-.28*v)
    }
  }else{
    // A hanging bead stretches, pinches off and falls with acceleration.
    const period=.31/Math.sqrt(q),age=(t+col*.134)%period,fall=Math.sqrt(dist/400);
    const scale=age/period,length=1+Math.min(dist*.22,5)*scale*scale;
    for(let k=0;k<12;k++)glint(b,x,lip+k*length/12,.73*(1-.63*scale)+.14,tau+k*.01);
    glint(b,x,lip+length,1.57*Math.sqrt(scale),tau,1,1+.49*scale);
    for(let u=age;u<fall;u+=period)glint(b,x,lip+dist*(u/fall)**2,1.06,tau-u,3,1.65)
  }
  glint(b,x,active,1.35+.5*rad,tau,1,.61)
}
function channels(s,b,prep,t){
  for(const route of s.flow.visible)channel(s,b,route,prep,t);
  if(prep)return;
  buf.fill(0);
  const lip=collars.get(s.side),axis=(s.side?-1:1)/b.stretch;
  for(let i=0;i<wetCount;i++){
    const n=visible[i];
    if(n<lip.length){
      const x=n%W,ix=Math.floor(TX*S+(x+.5-TX*S)*axis);
      if(lip[n-x+ix]>waterZ[n])continue
    }
    surfaceLight(n,waterZ[n],depth)
  }
  for(let i=0;i<wetCount;i++)waterZ[visible[i]]=-6000;
  wetCount=0;
  tileG.putImageData(frame,0,0);
  g.drawImage(tile,b.x-TX,72-TY,W/S,H/S)
}
function reservoir(s,b,t,front){
  if(!s.pool)return;
  const y=b.base-b.h*s.pool/s.maxV;
  const w=77.5*b.stretch,high=s.over||s.pool>s.maxV*.88;
  const p=new Path2D();
  for(let j=-w;j<=w;j+=.93){
    const v=y+sin(t*3+j*.14)*.85+.57*sin(j*.32-t*4)+.29*cos(j*.71+t*5);
    p.lineTo(b.x+j,v)
  }
  g.strokeStyle=front?(high?'#ff9a64':'#f74c4c'):'#280412';g.lineWidth=front?.68:2.6;g.stroke(p);
  const bottom=Math.max(231,b.base+3);
  p.lineTo(b.x+w-1,bottom-6);
  p.quadraticCurveTo(b.x+w-1,bottom+2,b.x+w-12,bottom+2);
  p.quadraticCurveTo(b.x,bottom+6,b.x-w+13,bottom+1);
  p.quadraticCurveTo(b.x-w+2,bottom,b.x-w+1,bottom-7);
  p.closePath();
  g.fillStyle=front?gradient(0,y,0,235,'#c6142c4d','#55102258','#4a031548'):
    gradient(0,y,0,235,'#9c1327d9','#540a1cd9','#2d0618f0');
  g.fill(p);
  if(front){
    scope(()=>{
      g.clip(p);
      const side=s.side?-1:1;
      // Let the lit shoulders, scratches and palm print continue over
      // the submerged area without bleaching the centre of the liquid.
      g.globalCompositeOperation='screen';
      faded(.53,()=>at(b.x,72,side*b.stretch,1,()=>g.drawImage(bellJar(s.side),-TX,-TY,W/S,H/S)));
      g.globalCompositeOperation='source-over';
      for(const d of [-1,1]){
        const x=b.x+d*w;
        rect(gradient(x,y,x-d*18,y,'#1a0214bd','#3606176d','#57051a00'),x-(d>0?18:0),y-3,18,251-y)
      }
      const btm=Math.max(y+2,bottom+3);
      for(let j=0;j<8;j++){
        const x=b.x+Math.sin(j*23.1+t*.1)*w*.89;
        const v=y+1.2+sin(x*.14+t*3);
        rect(j%2?'#e43c4392':'#ff797444',x,v,2+3*sin(j*4),.48)
      }
      rect(gradient(b.x,btm-6,b.x,btm,'#1c030400','#110710ce'),b.x-w,btm-6,w*2,7)
    });
    for(let j=0;j<23;j++){
      const k=(t*.42+j*.0176)%1;
      const x=b.x+w*.91*sin(j*123.2);
      rect(j%4?'#e940465c':'#ff715787',x,229-k*(228-y),.63,1.14)
    }
    if(high)glow(b.x,y,w,12,'#e92e33',.31+.16*sin(12*t))
  }
}
// Outer edges only: two touching cells share a single activation outline.
function contour(s,b,o,colour,weight,pad=1.08){
  const p=new Path2D();
  for(const [x,y] of o.grid){
    const l=b.X(x)-b.a/2,r=l+b.a,u=b.Y(y)-b.b/2,d=u+b.b;
    const part=(a,b0,c,d0)=>{p.moveTo(a,b0);p.lineTo(c,d0)};
    if(s.byCell[[x-1,y]]!==o)part(l+pad,u+pad,l+pad,d-pad);
    if(s.byCell[[x+1,y]]!==o)part(r-pad,u+pad,r-pad,d-pad);
    if(s.byCell[[x,y+1]]!==o)part(l+pad,u+pad,r-pad,u+pad);
    if(s.byCell[[x,y-1]]!==o)part(l+pad,d-pad,r-pad,d-pad)
  }
  g.strokeStyle=colour;g.lineWidth=weight;g.stroke(p)
}
function traceRelics(s,b){
  const pick=liveAnim.hover?.side===s.side?liveAnim.hover.uid:null;
  for(const r of s.relics){
    if(pick!==r.p.uid&&(s.side||liveAnim.drag!==r.p.uid))continue;
    const {x,y}=placeOf(r.p,b),recipients=BL.recipients(r);
    for(const ray of r.rays){
      const endX=Math.max(b.left,Math.min(b.left+b.w,b.X(ray.x)));
      const endY=Math.max(b.top,Math.min(b.base,b.Y(ray.y)));
      const pass=recipients.includes(ray.g),col=pass?'#a5ddda':'#827465';
      scope(()=>{
        if(!r.active)g.setLineDash([2,2]);
        line(col,.91,'M'+x+' '+y+'L'+endX+' '+endY);
        rect(col,endX-1.3,endY-1.3,2.6,2.6);
        if(pass)contour(s,b,ray.g,col,1.23)
      })
    }
  }
}
function gauges(s,b,o,prep,t){
  const ready=BL.full(o),warn=o.at>s.t,wet=o.sub;
  const focus=liveAnim.hover?.side===s.side&&o.parts.some(m=>m.uid===liveAnim.hover.uid);
  const drag=!s.side&&o.parts.some(m=>m.uid===liveAnim.drag);
  const gold=ready&&!s.side;
  const col=warn?'#ff5637':gold?'#ffdf84':drag?'#ffc982':focus&&prep?'#eec788':
    o.parts.length>1?'#b79063a9':'#785c4561';
  if(gold||warn){
    const pulse=bridge.quiet?.62:.58+.32*sin(t*(warn?17:7));
    faded(pulse,()=>contour(s,b,o,warn?'#ff412b':'#ffb431',3.14,1.64))
  }
  if(gold||warn||focus||drag||o.grid.length>1)contour(s,b,o,col,gold||warn?1.17:.71);
  if(prep)return;
  for(const [x,y] of o.grid){
    if(s.byCell[[x,y-1]]===o)continue;
    const size=b.a-6.8,v=b.Y(y)+b.b*.5-3.1,u=b.X(x)-size/2;
    rect('#06030a',u-1,v-.71,size+2,2.87);
    rect('#543039',u,v,size,1.07);
    rect(wet?'#7ef6ea':ready?col:'#ff4d42',u,v,size*clamp(o.v/o.cap),1.23)
  }
  if(gold||warn){
    const x=b.X(o.left),y=b.Y(o.top)-b.b*.5;
    if(warn){
      glow(x,y,25,16,'#d21316',.63);
      oval('#300711',x,y,14,6.5);
      inkText('! '+(o.at-s.t).toFixed(1),x,y+.34,8.05,'#ffdfad')
    }else{
      fill('#ffdb8f','M'+(x-3.6)+' '+(y-3.8)+'h7.2l-3.6 4.2Z')
    }
  }
}
