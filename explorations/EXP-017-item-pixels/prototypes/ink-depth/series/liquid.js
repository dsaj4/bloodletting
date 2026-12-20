// A lossless, registered pair bounds the entire dynamic region. Accumulate
// the visible red contrast bottom-up, after rotation, occlusion and filtering.
function chamber(sheet,side){
  const w=sheet.naturalWidth,h=sheet.naturalHeight/2;
  const src=document.createElement('canvas');
  src.width=w;src.height=2*h;
  const g=src.getContext('2d',{willReadFrequently:true});
  g.drawImage(sheet,0,0);
  const base=g.getImageData(0,0,w,h),a=base.data,b=g.getImageData(0,h,w,h).data;
  const rows=Array.from({length:h},()=>({weight:0,points:[]}));
  let total=0;
  for(let i=0;i<a.length;i+=4){
    const delta=b[i]-a[i]-(b[i+1]-a[i+1]+b[i+2]-a[i+2])/2;
    if(delta<5||a[i+3]<32)continue;
    const row=rows[Math.floor(i/(4*w))],weight=Math.min(160,delta)*a[i+3]/255;
    row.points.push([i,a[i],a[i+1],a[i+2],Math.min(1,weight/100)]);
    row.weight+=weight;total+=weight;
  }
  return function draw(ctx,step){
    // Leave a cap of air until the last few drops. The glint disappears
    // exactly on fill. The engine alone owns the gold readiness frame.
    const f=step/54;
    let left=total*(f<.5||f===1?f:f-.036*Math.sin(Math.PI*(f-.5)));
    for(let y=h-1;y>=0;y--){
      const row=rows[y];
      if(!row.weight)continue;
      const q=Math.min(1,Math.max(0,left/row.weight));
      const edge=step&&step<54?Math.max(0,1-Math.abs(left/row.weight-.74)):0;
      left-=row.weight;
      for(const [i,r,g,b0,d] of row.points){
        const shine=d*edge;
        a[i]=r+(b[i]-r)*q+98*shine;
        a[i+1]=g+(b[i+1]-g)*q+79*shine;
        a[i+2]=b0+(b[i+2]-b0)*q+56*shine;
      }
    }
    g.putImageData(base,0,0);
    const scale=side/Math.max(w,h);
    ctx.drawImage(src,0,0,w,h,4+(side-w*scale)/2,4+(side-h*scale)/2,w*scale,h*scale);
  };
}
  function view(sheet,span,cell,frame){
    const canvas=document.createElement('canvas'),side=span*cell,w=side+8;
    canvas.width=canvas.height=w;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingQuality='high';
    const src=sheet.naturalWidth;
    const draw=frame==null?chamber(sheet,side):null;
    let previous=-1,immersed=false;
    function paint(fill=0,wet=false){
      const charge=fill>=1?54:Math.min(53,Math.max(0,Math.round(54*fill)));
      const step=frame??charge;
      if(previous===step&&immersed===wet)return canvas;
      previous=step;immersed=wet;
      ctx.clearRect(0,0,w,w);
      if(draw)draw(ctx,step);
      else ctx.drawImage(sheet,0,step*src,src,src,4,4,side,side);
      if(wet){
        const image=ctx.getImageData(0,0,w,w),a=image.data;
        for(let j=0;j<a.length;j+=4){
          if(a[j+3]>97&&Math.min(a[j-1],a[j+7],a[j-4*w+3],a[j+4*w+3])<80){
            a[j]=a[j]*.56+35;a[j+1]=a[j+1]*.61+72;a[j+2]=a[j+2]*.57+76;
          }
        }
        ctx.putImageData(image,0,0);
      }
      return canvas;
    }
    return {paint,cell,w,ink:true};
  }
