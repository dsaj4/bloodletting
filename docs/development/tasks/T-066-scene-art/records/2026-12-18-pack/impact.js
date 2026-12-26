// Reuse the exact casts of both racks, before the combat frame is removed.
// These are isolated textures inside the moving mesh, without the HUD or
// hover rings. The next opponent may already be preloading when we pour.
function settled(){
  const old=g,{zoom,offset,heartY,centre}=bridge.view,unit=pxScale*zoom;
  try{
    return liveSides.map(s=>{
      const b=rack(s),d=s.side?-1:1;
      const tray=plate(336,336);
      g=tray.getContext('2d');
      g.setTransform(2*d,0,0,2,168-2*d*b.x,168-2*161);
      if(s.bottle!==0)backGrid(b);
      if(!s.side)channels(s,b,false,now);
      // Let the glass renderer supply its own shading. A second projected
      // shadow would bake an opaque black disc under every tiny relief.
      const mount=(m,q,sub)=>{
        const {x,y}=placeOf(m,b);
        at(x,y,1,1,()=>ware(m,Math.min(b.a,b.b)/27,q,sub,s.side))
      };
      for(const obj of s.groups)for(const m of obj.parts)mount(m,obj.v/obj.cap,!!obj.sub);
      for(const r of s.relics)mount(r.p,0,!!r.sub);
      const texture={w:336,h:336,d:g.getImageData(0,0,336,336).data};
      const wound=liveAnim.fx.findLast(e=>e.type==='fire'&&e.side!==s.side&&e.damage>0);
      const image=pressing(posture(s,now,wound?now-wound.start:10),0,false);
      return {texture,unit,stretch:b.stretch,x:800+(b.x-256)*unit,y:offset+72*unit,
        outlet:offset+unit*heartY(anatomy.mouth),fork:s.heart===1?anatomy.fork*bridge.view.factor*unit:0,
        top:offset+unit*heartY(0),centre:offset+unit*heartY(centre),pixel:pxScale/2,
        heart:image.getContext('2d').getImageData(0,0,image.width,image.height),
        pool:s.pool,max:s.maxV,level:s.pool?b.base-b.h*s.pool/s.maxV-72:null}
    })
  }finally{g=old}
}
// Continue on the frozen combat image during the existing 1080 ms handoff.
// Reproject the same model-space cracks through the active table camera.
function breach(muted){
  const original=plate(canvas.width,canvas.height);
  original.getContext('2d').drawImage(canvas,0,0);
  const at=performance.now(),terminal=bridge.run.node.type==='boss';
  const {zoom,offset}=bridge.view;
  const P=(x,y,z)=>{
    const [u,v]=world(right,x,y,z);
    return [800+(u-256)*zoom*pxScale,v*zoom*pxScale+offset]
  };
  if(!muted)bridge.paneBreak.chip(terminal);
  function after(ms){
    const t=(ms-at)/1000;
    if(t>1.08||!canvas.isConnected)return;
    ctx.save();
    ctx.resetTransform();
    ctx.drawImage(original,0,0);
    ctx.scale(canvas.width/1600,canvas.height/900);
    ctx.lineJoin='round';
    bridge.paneBreak.win(ctx,P,t,terminal);
    ctx.restore();
    requestAnimationFrame(after)
  }
  requestAnimationFrame(after)
}
