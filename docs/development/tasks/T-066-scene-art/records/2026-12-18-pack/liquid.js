// Keep the same vertical projection as the ritual table. The bag centres the
// bottle under its own suspension point and uses square cells for dragging.
function packFrame(s){
  const view=bridge.view,unit=pxScale*view.zoom;
  const jarY=y=>view.offset+y*unit;
  const heartY=y=>jarY(view.heartY(y));
  const d=Math.round([29.3,26.2,21.1][s.bottle]*unit);
  const inlet=heartY(anatomy.mouth),fork=anatomy.fork*view.factor*unit;
  const start=heartY(0),top=start+7,bottom=inlet+5;
  return {
    d,unit,y:jarY(161),lip:jarY(72),
    glassWidth:Math.max(unit*.795,d*BL.bottles[s.bottle].w/146),
    // Same cast, density and placement as newHeart() in the fight.
    heartY:heartY(view.centre),start,pixel:unit/(2*view.zoom),inlet,fork,
    coreY:(top+bottom)/2,coreH:bottom-top,coreW:[51,57,63][s.heart]*view.factor*unit
  }
}
// The jet, falling droplets, glass occlusion and pool use the same frame.
function packLiquid(ctx,s,board,marks,front){
  const previous=g;
  const {unit}=board,cell=board.d/unit,w=cell*s.w,h=cell*s.h;
  const b={
    x:TX,a:cell,b:cell,w,h,left:TX-w/2,top:161-h/2,base:161+h/2,
    stretch:board.glassWidth/unit,
    X:i=>TX+(i-(s.w+1)*.5)*cell,
    Y:j=>161+((s.h+1)*.5-j)*cell,
    inlet:161+(board.inlet-board.y)/unit,
    fork:board.fork/unit,
    age:seg=>s.t-(seg.parent?marks.find(e=>e.uid===seg.parent&&e.t<=s.t)?.t||0:0)
  };
  // The wide rack floats above a deeper curved bottom. Start the surface
  // there, then meet the exact grid line as soon as a complete row fills.
  b.base+=Math.max(0,230-b.base)*Math.max(0,1-s.pool/s.row);
  ctx.save();
  try{
    g=ctx;
    g.translate(board.x-TX*unit,board.y-161*unit);g.scale(unit,unit);
    g.imageSmoothingEnabled=true;
    if(front)reservoir(s,b,s.t,true);
    else{
      reservoir(s,b,s.t,false);
      channels(s,b,false,s.t)
    }
  }finally{ctx.restore();g=previous}
}
