/* A tiny orthographic software rasterizer. Model space is y down, z toward
   the viewer. Projecting y along z reveals the mouth of each vessel. */
const Cast = (() => {
  const metal = {
    ink: '05040a 0e0914 130e19 1a131e 221a21 362638',
    iron: '0a0811 191320 352c39 564858 877476 c2aaa1 f1dfc4',
    glass:'090610 160f22 281a31 3c2a41 6b4e61 987885 e4cbc1',
    rim:  '120b16 301c24 6d3a29 a86035 db9451 f8ce85 fff2bc',
    brass:'0d0810 25141a 472328 81452b bc7138 df9a53 ffdb8a',
    hide: '0b0610 240c18 501423 841f27 b43727 e66342',
    bone: '180f1c 372531 704e49 a37d67 cfae8d f5e1ad fff7dc',
    silver:'0c0a14 29212e 574450 84737a b0a29f e8d8c7 fffce0',
    red:  '110511 2d0916 610d21 981326 ca2230 f03934 ff8560',
    vein: '0c0510 1f0a19 3b0e21 691325 8e1f32 b22631',
    amber:'220f14 5d2519 9d3b16 d1691d f7992b ffc552 ffe899',
    blue: '060916 132234 144055 227388 6dd9db d5f6fb'
  };
  for(const k in metal) metal[k]=metal[k].split(' ').map(h=>parseInt(h,16));
  const {sin,cos,hypot,max,min,floor,ceil,round,PI}=Math, tau=PI*2;
  const norm=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)};
  const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i];
  const diff=(a,b)=>a.map((v,i)=>v-b[i]);
  // Surfaces of revolution, bent tubes and bevelled raised inlays.
  function mold(draw){
    const points=[],faces=[];
    const add=p=>points.push(p)-1;
    const tri=(a,b,c,m)=>faces.push([a,b,c,m]);
    function bridge(a,b,m){
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        tri(a[i],a[j],b[i],m);tri(a[j],b[j],b[i],m)
      }
    }
    function spin(x,y,z,profile,m,N=18,wide=1,phase=0){
      let prev;
      for(const [yy,r,mat=m,offset=0] of profile){
        const row=Array.from({length:N},(_,i)=>{
          const a=i*tau/N+phase;
          return add([x+offset+sin(a)*r*wide,y+yy,z+cos(a)*r]);
        });
        if(prev)bridge(prev,row,mat);
        prev=row;
      }
    }
    function sphere(x,y,z,rx,ry,rz,m,N=12,lean=0){
      const rows=[];
      for(let i=0;i<=8;i++){
        let a=i*PI/8;
        rows.push([-cos(a)*ry,sin(a)*rz,m,lean*cos(a)]);
      }
      spin(x,y,z,rows,m,N,rx/rz);
    }
    function tube(path,m,N=7){
      let prev,u;
      for(let i=0;i<path.length;i++){
        const [x,y,z,r]=path[i];
        const v=norm(diff(path[min(i+1,path.length-1)].slice(0,3),path[max(0,i-1)]));
        const w=norm(cross(v,u||(Math.abs(v[2])<.92?[0,0,1]:[1,0,0])));
        u=cross(w,v);
        const ring=Array.from({length:N},(_,j)=>add([x,y,z].map((t,k)=>t+r*(cos(tau*j/N)*u[k]+sin(tau*j/N)*w[k]))));
        if(prev)bridge(prev,ring,m);prev=ring;
      }
    }
    function gem(x,y,z,r,h,d,m,n=6,angle=0){
      const a=add([x,y,z+d]),b=add([x,y,z-d]);
      const row=Array.from({length:n},(_,i)=>add([x+r*sin(angle+tau*i/n),y-h*cos(angle+tau*i/n),z]));
      for(let i=0;i<n;i++){
        tri(a,row[i],row[(i+1)%n],m);tri(b,row[i],row[(i+1)%n],m)
      }
    }
    function relief(shape,z,depth,m,fx=0,fy=0){
      const row=shape.map(([x,y])=>add([x,y,z]));
      const back=shape.map(([x,y])=>add([x,y,z-depth]));
      const cx=shape.reduce((a,p)=>a+p[0],0)/shape.length;
      const cy=shape.reduce((a,p)=>a+p[1],0)/shape.length;
      const tip=add([cx+fx,cy+fy,z+depth*.52]);
      bridge(row,back,m);
      for(let i=0;i<row.length;i++){tri(tip,row[i],row[(i+1)%row.length],m);if(i>1)tri(back[0],back[i-1],back[i],m)}
    }
    draw({sphere,tube,spin,gem,relief});
    return {points,faces};
  }
  function render(model,{size=124,yaw=0,pitch=.255,width=120,pulse=0}={}){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
    const g=canvas.getContext('2d'),data=g.createImageData(size,size),pix=data.data,
      D=new Float32Array(size*size).fill(-1e5),C=new Uint32Array(size*size),
      scale=size/width,cp=cos(pitch),sp=sin(pitch),cy=cos(yaw),sy=sin(yaw);
    const pos=model.points.map(([x,y,z])=>{
      const b=(1+pulse*max(0,1-Math.abs(y)/46));x*=b;z*=b;
      const t=(z*cy-x*sy);
      return [size/2+(x*cy+z*sy)*scale,size/2+(y*cp+t*sp)*scale,(t*cp-y*sp)*scale]
    });
    for(let [a,b,c,m] of model.faces){
      const t=pos[a],u=pos[b],v=pos[c], [x,y,z]=t,
        [p,q,r]=diff(u,t),[l,h,k]=diff(v,t);
      const area=p*h-l*q;
      if(Math.abs(area)<.001)continue;
      const [nx,ny,nz]=norm(cross([p,q,r],[l,h,k])).map(s=>s*Math.sign(area));
      const shine=max(0,.5*nx-.69*ny+.52*nz);
      const pal=metal[m];
      const level=(.12+.62*shine+max(0,-nx-.4*ny)*.31+.37*Math.pow(max(0,.46*nx-.34*ny+.82*nz),15)
                 +.29*Math.pow(max(0,-.82*nx-.35*ny+.45*nz),12))*(pal.length-1);
      const x1=max(0,ceil(min(x,u[0],v[0]))),x2=min(size-1,floor(max(x,u[0],v[0]))),
        y1=max(0,ceil(min(y,u[1],v[1]))),y2=min(size-1,floor(max(y,u[1],v[1])));
      for(let j=y1;j<=y2;j++)for(let i=x1;i<=x2;i++){
        const s=((i-x)*h-(j-y)*l)/area, w=(p*(j-y)-q*(i-x))/area;
        if(s<-.0001||w<-.0001||s+w>1.0001)continue;
        const f=i+size*j,d=z+s*r+w*k;
        if(d<D[f])continue;
        D[f]=d;
        const tooth=((i*13^j*7^i*j*9)&31)/31;
        const shade=level+tooth*.6-(((i+j)%5===0&&tooth<.7)?.66:0);
        C[f]=pal[min(pal.length-1,max(0,floor(shade)))];
      }
    }
    for(let i=0;i<C.length;i++){
      const a=i*4, near=max(D[i-1],D[i+1],D[i-size],D[i+size]);
      if(!C[i] && !(near>-1e4)) continue;
      let n=C[i]||0x08050c;
      if(near-D[i]>width*scale*.054 && C[i])n=(n>>>1&0x7f7f7f);
      pix[a]=n>>16;pix[a+1]=(n>>8)&255;pix[a+2]=n&255;pix[a+3]=255;
    }
    g.putImageData(data,0,0);return canvas;
  }
  return {mold,render};
})();
