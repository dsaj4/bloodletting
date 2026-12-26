// Camera anchored on the centreline of the table. Scale is relative to
// the bottle. One projection maps the desk, effects and pointer targets.
function frameFor(percent){
  const factor=percent/100,growth=factor-1;
  const zoom=1-.15*growth;
  const mouth=58.5,centre=35.2;
  // Keep the chains extending into the dark above the camera at every size.
  const dy=mouth*growth;
  const heartY=v=>mouth+(v-mouth)*factor;
  const px=1600/512,offset=dy*px*zoom;
  const readY=((dy+heartY(centre))*zoom-centre)*px;
  return {percent,factor,zoom,dy,offset,mouth,centre,heartY,readY,
     readX:Math.round(153*(factor*zoom-1)-368.75*(1-zoom)),
     // The deflected shard travels toward the centre. Stack its two numbers
     // over the shoulder, clear of the shard, the chains and the centre clock.
     hitX:Math.round(135*(factor*zoom-1)+368.75*(1-zoom)-39*Math.min(1,growth*5)),
     lift:Math.min(1,growth*5),
     strip:Math.min(92,Math.floor(900-(161+19.6*7/2)*px*zoom-offset-8))}
}
