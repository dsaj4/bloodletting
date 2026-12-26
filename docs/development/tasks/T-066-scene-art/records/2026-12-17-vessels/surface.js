// Original mesh study. Cast supplies the primitives; the depth buffer is local to
// each view. Chamber surfaces retain their visible pixel spans as the blood rises.
'use strict';
const Engraving=(()=>{
  const ramps={
    iron:'0a070e 15101a 241a25 372633 503848 725463 a2847e cda989 f9d69a',
    pitch:'060409 0b080f 110c14 19121d 241925 35212c 513540 755247 b97b5d',
    gold:'180c15 30171c 502423 703931 995332 c67e3c dfa04d f7c977 fff2bb',
    copper:'130812 28121a 461f23 652a22 833627 a5472b c96334 ed9953 ffd584',
    pewter:'0b0810 1b1321 342638 503d52 725865 907473 b79887 dabc9f fde9bd',
    steel:'0b0811 191421 2c2334 48374a 5d5164 84778b b7a4a2 d8c6b8 fff3ce',
    ivory:'190c15 391922 602e2a 834939 a57259 c89872 e7c393 f9dfac fff1c7',
    pearl:'221824 402b34 5c4548 957a72 c4ac90 edd9ac fff1d2 fff7d3 fffbe3',
    bone:'170c15 2a141f 4a2525 663830 8d5540 ad7853 c89872 e6c188 f7e1b6',
    sinew:'10070e 1d0a14 301021 491328 6e1929 902428 b93a30 e66440 f99652',
    ember:'200b12 4a0d17 731526 9b1421 b82825 e33e25 ff683b fca363 ffe3a3',
    fluid:'0a0711 150c19 221222 371829 502036 703544 8c5259 af8377 e9be9e',
    wet:'1e0511 3f0618 68081c 900e23 b41425 d82425 f44830 fa7545 ffc780',
    brass:'130912 27121a 452123 652f26 864326 ab6432 ce8e4b eeb76d f9e3a7',
    jade:'080b16 0f1522 142537 1d3d46 265b61 368284 51b7bb 81e0dc d5f6df'
  };
  for(const key in ramps)ramps[key]=ramps[key].split(' ').map(h=>parseInt(h,16));
  const {round,ceil,floor,sin,cos,min,max,hypot,abs}=Math;
  const clamp=x=>max(0,min(8,floor(x)));
  // Kept in model units until projection: roll is a change of mounting, so
  // the liquid remains level when a two-cell item is turned.
  function prepare(mesh,pitch,yaw,cell,wide){
    const n=cell*(wide?2:1),w=n+8,h=w,mid=w/2-.5,scale=cell/100;
    const cy=cos(yaw),sy=sin(yaw),ca=cos(pitch),sa=sin(pitch);
    const p=mesh.points.map(([x,y,z])=>{
      const t=z*cy-x*sy;
      return [mid+(x*cy+z*sy)*scale,mid+(ca*y+sa*t)*scale,(ca*t-sa*y)*scale,y]
    });
    const N=w*h,D=new Float32Array(N).fill(-1e5),idx=new Uint32Array(N),tint=new Float32Array(N);
    const Y=new Float32Array(N);
    let r=0,top=Infinity,bottom=-Infinity;const mats=[''],dict={};
    for(const [ia,ib,ic,m] of mesh.faces){
      const A=p[ia],B=p[ib],C=p[ic];
      if(m==='fluid'){
        top=min(top,A[3],B[3],C[3]);bottom=max(bottom,A[3],B[3],C[3])
      }
      const x=A[0],y=A[1],z=A[2],px=B[0]-x,py=B[1]-y,pz=B[2]-z,qx=C[0]-x,qy=C[1]-y,qz=C[2]-z;
      const det=px*qy-py*qx;
      if(abs(det)<.0001)continue;
      const a=py*qz-pz*qy,b=pz*qx-px*qz,k=Math.sign(det)/hypot(a,b,det);
      const nx=a*k,ny=b*k,nz=det*k;
      const glint=(x,y,z,pow)=>max(0,x*nx+y*ny+z*nz)**pow;
      // One candle high to the left and a thin broken rim from the right.
      const bright=m==='ivory'||m==='pearl'||m==='gold'||m==='jade'||m==='ember';
      const l=.65+max(0,-.55*nx-.72*ny+.425*nz)*4.8+max(0,.93*nx-.22*ny+.09*nz)*2.3+
        glint(-.38,-.46,.798,13)*3.7+glint(.80,-.26,.54,18)*4.05+(bright?1.06:.36);
      const id=dict[m]||(dict[m]=++r,mats.push(m),r);
      const x0=max(0,ceil(min(x,B[0],C[0]))),x1=min(w-1,floor(max(x,B[0],C[0]))),
        y0=max(0,ceil(min(y,B[1],C[1]))),y1=min(h-1,floor(max(y,B[1],C[1])));
      for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++){
        const v=((xx-x)*qy-(yy-y)*qx)/det,s=((yy-y)*px-(xx-x)*py)/det;
        if(v<-.0001||s<-.0001||s+v>1.0001)continue;
        const i=yy*w+xx,d=z+v*pz+s*qz;
        if(D[i]>d)continue;
        D[i]=d;idx[i]=id;tint[i]=l
        if(m==='fluid')Y[i]=A[3]+v*(B[3]-A[3])+s*(C[3]-A[3])
      }
    }
    const board=document.createElement('canvas');board.width=w;board.height=h;
    const ctx=board.getContext('2d'),data=ctx.createImageData(w,h),color=data.data;
    const write=(i,c)=>{const j=i*4;color[j]=c>>16;color[j+1]=(c>>8)&255;color[j+2]=c&255;color[j+3]=255};
    let lo=w,hi=0,up=h,down=0;
    const liquid=[];
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const i=y*w+x,t=idx[i],d=D[i],near=max(D[i-1],D[i+1],D[i-w],D[i+w]);
      if(!t){if(near>-1e4)write(i,0x0c0710);continue}
      lo=min(lo,x);hi=max(hi,x);up=min(up,y);down=max(down,y);
      const m=mats[t],pal=ramps[m];
      if(!pal)throw Error('Unknown material '+m);
      const noise=(((x*3163+y*1223)^((x+y)*y*79))&127)/127;
      const edge=D[i-w]<-1e4||D[i-1]<-1e4,chrome=near-d;
      let v=tint[i]+noise*.98-.29+(mid-y)/cell*.6;
      if(v<4.5&&(x*2+y*3)%13<2)v-=.78;
      if(edge&&v>4.8)v+=.55;
      if(chrome>5.8*scale)v*=.52;
      else if(chrome>2.4*scale)v-=.55;
      if(!edge&&D[i+w]<-1e4)v*=.57;
      const q=clamp(v);
      if(m==='fluid'){
        liquid.push([i,Y[i],q]);
      }
      write(i,pal[q])
    }
    let last=NaN;
    function paint(fill){
      const line=fill===0?bottom+1:bottom-(bottom-top)*round(fill*cell)/cell;
      if(line!==last){
        for(const [i,y,q] of liquid){
          const high=y-line<1.25/scale&&fill>0;
          write(i,y>=line?ramps.wet[high?min(8,q+3):min(8,q+1)]:ramps.fluid[q]);
        }
        ctx.putImageData(data,0,0);last=line
      }
      return board
    }
    return {paint,box:[lo,up,hi,down],n:liquid.length,cell,w}
  }
  return {prepare}
})();
