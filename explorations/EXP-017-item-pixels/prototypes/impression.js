// Tiny orthographic software rasterizer. Both finishes start with exactly the same visible surface.
'use strict';
const Impression = (() => {
  const ink = {
    void:    '0a0710',
    ink:     '0e0a15 130f1b 181420 211b29 302636 49394a 746070',
    iron:    '100d19 211c2c 2c293b 3e3b51 5d596d 878196 b8b5c3',
    steel:   '16131f 262536 3e4155 555e77 7f8799 b3b4b9 ebe2cd',
    silver:  '241d2b 393748 585d77 7c8da8 bbc7cf e8e6d8 fff9dd',
    bronze:  '21121d 3c2130 613335 895040 b67545 df9b51 f7d28b',
    gold:    '2a1725 502737 854036 b66531 df9740 f9cd68 fff3bf',
    wood:    '1e1120 3a202a 5e2f2e 844431 a66039 c8864c f2b970',
    leather: '110d16 22101f 401d2c 54263a 753541 975042 c28155',
    bone:    '291824 51313a 896052 b18564 d7af7d f7dca3 fff5d6',
    china:   '171526 292d47 47506c 7d879d b8b9bb ece1c8 fff9de',
    glass:   '26071b 53091f 7e0c24 a30e29 d11c30 f23c3b ffa476',
    neck:    '1a0818 350923 560d24 761029 9f1429 d33336 f8ab76',
    ruby:    '30091c 630825 960e2a d81c39 ff3e42 ff9461 ffe9bc',
    empty:   '120d1c 211927 302536 453547 5c4853 836664 ccb38d'
  };
  const names=Object.keys(ink);
  const palette=Object.values(ink).map(row=>row.split(' ').map(hex=>parseInt(hex,16)));
  const number=Object.fromEntries(names.map((name,i)=>[name,i]));
  const {min,max,abs,floor,ceil,sin,cos} = Math;

  // The pixel centres are sampled once. Store front depth, material and the facing normal.
  function project(item,width,height,cell,yaw,pitch,turntable=false) {
    const {points,faces,top,bottom}=item.mesh;
    const a=yaw*Math.PI/180, b=pitch*Math.PI/180;
    const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
    const cx=(width-1)/2, cy=(height-1)/2;
    let scale=cell/100;
    const projected = points.map(([x,y,z]) => {
      const u=ca*x+sa*z, r=ca*z-sa*x, v=y*cb+r*sb;
      if(turntable) {
        // Reserve a whole revolution at this pitch so long pieces don't zoom on the end view.
        const radius=Math.hypot(x,z);
        scale=min(scale,(cx-2)/radius,(cy-2)/(abs(y*cb)+radius*abs(sb)));
      } else {
        scale=min(scale,(cx-2)/abs(u),(cy-2)/abs(v));
      }
      return [u,v,r*cb-y*sb];
    });
    for (const p of projected) { p[0]=cx+p[0]*scale; p[1]=cy+p[1]*scale; }
    const count=width*height;
    const depth=new Float32Array(count).fill(-Infinity), mat=new Uint8Array(count);
    const nx=new Float32Array(count),ny=new Float32Array(count),nz=new Float32Array(count);
    for(const [i0,i1,i2,m,s,t,n] of faces) {
      const [x,y,z]=projected[i0], [x1,y1,z1]=projected[i1], [x2,y2,z2]=projected[i2];
      const l=ceil(min(x,x1,x2)), r=floor(max(x,x1,x2));
      const lo=ceil(min(y,y1,y2)), hi=floor(max(y,y1,y2));
      if(l>r || lo>hi) continue;
      const u=x1-x,v=y1-y, f=x2-x,g=y2-y, det=u*g-f*v;
      if(abs(det)<1e-6) continue;
      const w=n*ca-s*sa, normal=w*cb-t*sb, sign=normal<0?-1:1;
      const horizontal=sign*(s*ca+n*sa), vertical=sign*(t*cb+w*sb);
      for(let j=lo; j<=hi; j++) for(let i=l; i<=r; i++) {
        const k=j*width+i, a=((i-x)*g-(j-y)*f)/det, b=((j-y)*u-(i-x)*v)/det;
        if (a<-.00001 || b<-.00001 || a+b>1.00001) continue;
        const d=z+(z1-z)*a+(z2-z)*b;
        if(d<=depth[k]) continue;
        depth[k]=d; mat[k]=number[m]; nx[k]=horizontal; ny[k]=vertical; nz[k]=abs(normal);
      }
    }
    return {width,height,cx,cy,scale,sa,ca,sb,cb,depth,mat,nx,ny,nz,top,bottom};
  }

  function print(canvas,projection,finish,fill) {
    const {width,height,cx,cy,scale,sa,ca,sb,cb,depth,mat,nx,ny,nz,top,bottom}=projection;
    if(canvas.width!==width) canvas.width=width;
    if(canvas.height!==height) canvas.height=height;
    const ctx=canvas.getContext('2d'), img=ctx.createImageData(width,height);
    const pixels=img.data, fine=finish==='carved', level=bottom-(bottom-top)*fill;
    const step=1/scale, neighbours=[-width,-1,1,width];
    const thick=max(1,Math.round(scale*1.6));
    for(let k=width+1;k<mat.length-width-1;k++) {
      let m=mat[k], tone=0;
      if(!m) {
        if(!fine || !(mat[k-width]||mat[k-1]||mat[k+width]||mat[k+1])) continue;
      } else {
        const x=nx[k],y=ny[k],z=nz[k],d=depth[k];
        // Inverse projection anchors carved marks and the static liquid plane to model coordinates.
        const u=(k%width-cx)*step,v=(floor(k/width)-cy)*step;
        const h=v*cb-d*sb, r=v*sb+d*cb, p=u*ca-r*sa, q=r*ca+u*sa;
        if ((m===number.glass || m===number.neck) && (fill===0 || (fill<1 && h<level))) m=number.empty;
        const light=-.51*x-.71*y+.48*z;
        const spec=-.295*x-.416*y+.86*z;
        tone=light<-.36?1:light<.02?2:light<.39?3:light<.76?4:5;
        if(fine) {
          const glossy=m===number.steel || m===number.silver || m===number.gold || m===number.bronze;
          const glass=m===number.glass || m===number.neck || m===number.ruby;
          let lip=false, seam=false, cut=false, silhouette=false;
          for(const offset of neighbours) {
            const j=k+offset;
            if(!mat[j]) silhouette=true;
            if(depth[j]>d+step*4.2) cut=true;
            if(mat[j]!==mat[k] && depth[j]>=d-.3) seam=true;
            if(offset<0 && (d>depth[j]+step*3 || nx[j]*x+ny[j]*y+nz[j]*z<.62)) lip=true;
          }
          // Wide faces read first. Short strokes only break up the shadow and the light boundary.
          const tooth=sin(p*1.26+h*.63+q*.84)+sin(h*.36-p*.26+q*.56)*.48;
          const stripe=sin(.26*p+.12*q+.09*h);
          if(glossy || glass || m===number.china) {
            if(spec>.94 || (spec>.83 && stripe>.61)) tone++;
            else if ((spec<.75 && spec>.56 && stripe<-.15) || (glossy && stripe<-.66)) tone--;
            if(glass && z>.75) tone=max(3,tone);
            if(m===number.neck && z>.7 && x<-.2 && sin(.25*h+q*.26)>.32) tone++;
            if(m===number.glass && z>.8 && x<-.27 && y<-.08 && stripe>.35) tone++;
          } else if(m===number.bone) {
            if(light>.57) tone=5;
            if(spec>.972 || light>.935) tone++;
          }
          if(!glass && scale>.65 && tooth>1.09 && tone>1 && tone<5) tone--;
          if(m===number.bone && scale>.8 && tooth>1.32 && stripe<-.15) tone--;
          if(!glass && stripe<-.87 && spec>.74 && tooth<-.92) tone--;
          if(depth[k-thick*(width+1)]>d+step*thick*2.6) tone--;
          if(depth[k-thick*(width*2+1)]>d+step*thick*4) tone--;
          if(lip && !cut && (light>-.05 || z>.68)) tone+=glossy?2:1;
          if(seam && !lip && !glass) tone--;
          if(silhouette && !lip && light<.2) tone--;
          if(cut) tone=glass?max(1,tone-2):min(tone,1);
          if(m===number.glass && fill===.5 && h-level<step && !cut) tone=5;
        }
      }
      const color=palette[m][max(0,min(6,tone))];
      pixels[k*4]=color>>16;
      pixels[k*4+1]=(color>>8)&255;
      pixels[k*4+2]=color&255;
      pixels[k*4+3]=255;
    }
    ctx.putImageData(img,0,0);
    return canvas;
  }
  return {project,print};
})();
