// Small CPU z-buffer for file:// viewing and for the 54 px battle stamps.
// No local fetch, GPU or browser flags required.
'use strict';
const Ink = (() => {
  const {PI,sin,cos,min,max,floor,ceil,abs,hypot}=Math;
  const tau=PI/180,clamp=x=>min(1,max(0,x));
  const palettes={
    brass:[241,177,85],bronze:[161,92,52],iron:[115,101,83],inside:[77,40,26],
    back:[41,32,32],steel:[158,172,178],wood:[138,81,42],jade:[63,109,103],
    shell:[215,185,149],slate:[100,109,121]
  };
  function plane({width:w,height:h}){
    const a=[0,0,0,0,0],b=[w,0,0,w,0],c=[w,h,0,w,h],d=[0,h,0,0,h];
    return [[a,b,c,'ink'],[a,c,d,'ink']];
  }
  // Triangle spans in pixel-centre coordinates, used for light and camera.
  function raster(faces,size,depth,ids,uv,light){
    for(let fi=0;fi<faces.length;fi++){
      const [a,b,c]=faces[fi];
      const x=a[0],y=a[1],z=a[2],dx=b[0]-x,dy=b[1]-y,dz=b[2]-z,
        ex=c[0]-x,ey=c[1]-y,ez=c[2]-z;
      const det=dx*ey-dy*ex;
      if(abs(det)<.00001)continue;
      const xs=max(0,ceil(min(x,b[0],c[0]))),xe=min(size-1,floor(max(x,b[0],c[0]))),
        ys=max(0,ceil(min(y,b[1],c[1]))),ye=min(size-1,floor(max(y,b[1],c[1])));
      const bx=ey/det,by=-ex/det,cx=-dy/det,cy=dx/det;
      if(light){
        const nx=dy*ez-dz*ey,ny=dz*ex-dx*ez;
        light[fi]=Math.sign(det)*(-.54*nx-.60*ny+.59*det)/hypot(nx,ny,det);
      }
      for(let j=ys;j<=ye;j++){
        let u=(xs-x)*bx+(j-y)*by,v=(xs-x)*cx+(j-y)*cy;
        for(let i=xs,k=j*size+i;i<=xe;i++,u+=bx,v+=cx,k++){
          if(u<-.00001||v<-.00001||u+v>1.00001)continue;
          const d=z+dz*u+ez*v;
          if(depth[k]>=d)continue;
          depth[k]=d;
          if(!ids)continue;
          ids[k]=fi;
          uv[2*k]=a[3]+(b[3]-a[3])*u+(c[3]-a[3])*v;
          uv[2*k+1]=a[4]+(b[4]-a[4])*u+(c[4]-a[4])*v;
        }
      }
    }
  }
  function project(key,mode,turn,n){
    const model=InkModels[key],{width:w,height:h}=model,flat=mode==='flat';
    const yaw=(turn+(flat?0:model.yaw))*tau,pitch=(flat?0:model.pitch)*tau;
    const [sx,sy,sz]=model.stretch;
    const c=cos(yaw),s=sin(yaw),p=cos(pitch),q=sin(pitch),k=.91*n/max(w,h);
    const vertices=new Map();
    function move(v){
      if(vertices.has(v))return vertices.get(v);
      const x=(v[0]-w/2)*sx,y=(v[1]-h/2)*sy,z=v[2]*sz,z1=c*z-s*x;
      const pt=[(c*x+s*z)*k,(p*y+q*z1)*k,(p*z1-q*y)*k,v[3],v[4]];
      vertices.set(v,pt);
      return pt;
    }
    const src=flat?plane(model):model.parts.flatMap(a=>a.faces);
    const faces=src.map(([a,b,c,m])=>[move(a),move(b),move(c),m]);
    // Centre the mounted silhouette once. Do not refit on every turn.
    const dx=!flat&&(key==='axe'||key==='crab')?-.006*n:0;
    for(const v of vertices.values()){
      v[0]+=n*.5+dx-.5;v[1]+=n*(key==='axe'&&!flat?.524:.5)-.5;
    }
    return faces;
  }

  function shadowMap(faces,n){
    const width=432,scale=width/(n*1.6),offset=width*.19;
    const depth=new Float32Array(width*width).fill(-1e4);
    const sun=([x,y,z])=>[(x+z*.91)*scale+offset,(y+z)*scale+offset,z];
    raster(faces.map(([a,b,c])=>[sun(a),sun(b),sun(c)]),width,depth);
    // A short contact penumbra, lit from upper left. Soften self-shadow acne.
    return (x,y,z)=>{
      const u=floor((x+z*.91)*scale+offset),v=floor((y+z)*scale+offset);
      let hits=0;
      for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)
        if(depth[(v+j)*width+u+i]>z+n*.013)hits++;
      return hits/9;
    };
  }

  // Only the authored blood glass changes. Reflections, the brass bezel and
  // the black key lines stay in the paint at all levels.
  function glass(key,u,v,r,g,b){
    if(key==='axe'&&(u<85||u>424||v<53||v>463))return 0;
    if(key==='bell'&&(v<253||v>570))return 0;
    if(key==='crab'&&(u<213||v>494||v<91))return 0;
    if(key==='lamp'&&(u<99||u>484||v<247||v>730))return 0;
    if(key==='whale'&&(u<404||u>1159||v<185||v>387))return 0;
    if(key==='buoy'&&(v<375||v>803||u<271||u>979))return 0;
    if(key==='medic'&&!((u>241&&u<994&&v>632&&v<892)||(u>494&&u<750&&v>376&&v<1128)))return 0;
    if(key==='pelican'&&(u<316||v<863||v>1380))return 0;
    return clamp((r-g*1.73-6)/32)*clamp((r-b*1.24)/28);
  }
  // Project the vessel once for an entire charge sequence. When the rack
  // turns it clockwise, its local x coordinate becomes screen height.
  function prepare(key,texture,mode,turn,n,quarter=false){
    const {width:w,height:h}=InkModels[key],flat=mode==='flat',clay=mode==='clay';
    const faces=project(key,mode,turn,n),size=n*n;
    const z=new Float32Array(size).fill(-1e4),id=new Int32Array(size).fill(-1),
      uv=new Float32Array(size*2),light=new Float32Array(faces.length);
    raster(faces,n,z,id,uv,light);
    const shade=flat?null:shadowMap(faces,n),out=new Uint8ClampedArray(size*4);
    const mask=new Uint8ClampedArray(size),density=new Float32Array(n);
    const paint=texture.data,tw=texture.width,th=texture.height;
    for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k++){
      const f=id[k];
      if(f<0)continue;
      const m=faces[f][3],u=uv[2*k],v=uv[2*k+1],idx=4*k;
      const x=max(0,min(tw-1,floor(u/w*tw))),y=max(0,min(th-1,floor(v/h*th)));
      const t=(y*tw+x)*4,L=light[f],occ=flat?0:shade(i,j,z[k]);
      let r=paint[t],g=paint[t+1],b=paint[t+2],a=paint[t+3];
      if(clay){
        const value=(.24+.76*max(0,L))*(1-.52*occ)*(m==='inside'?.45:1);
        r=242*value;g=214*value+4;b=180*value+12;a=255;
      }else if(m!=='ink'&&m!=='tongue'&&m!=='enamel'){
        const rgb=palettes[m];
        // The side of a bevel has its own UV set (length, depth).
        // Stagger the ink cuts across the thickness and break up the rim light.
        const bevel=v>=0&&v<=1&&m!=='back';
        const grain=sin(u*2.13+v*5.3)+sin(u*.43-v*14)+sin(u*6.3-v*91);
        const slashes=sin(u*.77-v*23+sin(u*.59)*.5);
        const cuts=bevel && slashes>.64 && sin(u*.08-v*3)+.2*grain>.23;
        const lip=bevel && ((v>.79+grain*.035&&v<.95) || (v<.09&&sin(u*.07)>.3));
        const value=(L<-.15?.11:L<.19?.19:L<.55?.36:L<.83?.58:.88)*
          (cuts?.27:lip?1.6:1+grain*.067)*(1-.6*occ);
        const warm=key==='bell'?.19:0;
        r=rgb[0]*(value+warm);g=rgb[1]*(value+warm);b=rgb[2]*(value+warm)+4;a=255;
        if(m==='inside'){
          // Bronze hatching comes from the shadowed interior of the same drawing.
          const tx=floor((130+(u*.79)%186)*tw/w),ty=floor((725+(v*.65)%30)*th/h);
          const patina=paint[4*(ty*tw+tx)]*.64;
          r+=patina;g+=patina*.57;b+=patina*.37;
        }
      }else{
        if(!flat&&a<255){
          // The black underprint closes subpixel gaps at the cut edges.
          r*=a/255;g*=a/255;b*=a/255;a=255;
        }
        const strength=InkModels[key].relic?0:glass(key,u,v,r,g,b);
        if(strength>.02){
          // The channels hold a shallow film. The deep eye dominates the
          // apparent capacity and should read close to half at 50 percent.
          const film=key==='axe'&&hypot(u-260,v-128)>83;
          mask[k]=strength*255;density[quarter?i:j]+=strength*(film?.24:1);
        }
        const eye=key==='crab'&&v>510&&v<595&&r>119&&g>b*2;
        const value=flat?1:eye?1.13:m==='tongue'?1.15:(.88+.21*L)*(1-.47*occ);
        const exposure=InkModels[key].gain||1;
        if(InkModels[key].amber&&r>g*1.45)g+=.22*r;
        r*=value*exposure;g*=value*exposure;b*=value*exposure;
      }
      out[idx]=r;out[idx+1]=g;out[idx+2]=b;out[idx+3]=a;
    }
    return level=>fill(level,n,quarter,mask,density,out.slice(),id,z,faces,flat,clay);
  }
  function fill(level,n,quarter,mask,density,out,id,z,faces,flat,clay){
    // Use cumulative projected glass area. At half charge the axe socket
    // must show liquid as well as its three narrow capillaries.
    let left=density.reduce((a,b)=>a+b,0)*level,line=n;
    while(left>0&&line>0)left-=density[--line];
    if(density[line])line-=left/density[line];
    for(let y=1,i=n;y<n-1;y++)for(let x=0;x<n;x++,i++){
      if(id[i]<0)continue;
      const off=i*4;
      if(mask[i]){
        const f=mask[i]/255,d=(quarter?x:y)-line+1;
        const wet=level===1?1:clamp(d);
        const edge=level!==1&&level!==0?clamp(1-abs(d-n*.003)/(n*.006)):0;
        const value=out[off],base=out[off+1],blue=out[off+2];
        const empty=(.36*value+base*.37);
        out[off]+=f*((1-wet)*(empty*.42-value)+wet*(value*.24+10)+edge*166);
        out[off+1]+=f*((1-wet)*(empty*.83-base)+wet*5+edge*97);
        out[off+2]+=f*((1-wet)*(empty*1.05-blue)+wet*10+edge*60);
      }
      if(flat)continue;
      const step=max(1,floor(n/300)),h=i+step,v=i+step*n;
      const near=max(z[h],z[v],z[i-step],z[i-step*n]);
      const far=min(z[h],z[v],z[i-step],z[i-step*n]);
      if(far<-9000||near-z[i]>.048*n){
        // On a three-cell silhouette an unscaled outline swallows the fine teeth.
        const factor=clay?.65:faces[id[i]][3]==='enamel'?.53:.26;
        out[off]*=factor;out[off+1]*=factor;out[off+2]*=factor;
      }
    }
    return out;
  }
  function render(key,texture,mode,turn,level,n){
    return prepare(key,texture,mode,turn,n)(level);
  }
  return {render,prepare,project,palettes};
})();
if(typeof module!=='undefined')module.exports=Ink;
