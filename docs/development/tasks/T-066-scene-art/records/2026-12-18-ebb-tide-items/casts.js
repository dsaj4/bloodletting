// Cabinet handles the offers, rotating inspection plates, merchant and hand-offs.
// Quantize yaw like the other casts. Use the exact battle solids and depth pass.
Voyage.engraved=(id,yaw=0,pitch=.21)=>{
  const v=specimen.contents[id];
  if(!v||!Voyage.forms.has(v.n))return;
  const cell=v.w===3?54:v.wide?68:108;
  const img=Voyage.forms.render(v.n,cell,Math.round(yaw*15)/15,false,Math.round(pitch*8)/8,0).paint(0);
  return img
};
Voyage.inRack=(ctx,p,x,y,size,player)=>{
  const live=player==null?null:(player?Voyage.run.game.me:Voyage.run.game.foe).byId[p.uid];
  const q=live?.parts?live.v/live.cap:0;
  const view=Voyage.forms.render(p.n,54,.05,!!(BL.cards[p.n].wide&&p.r%2),.21,0);
  const img=view.paint(q,!!live?.sub),w=size*img.width/54;
  ctx.save();ctx.translate(x,y);ctx.scale(BL.cards[p.n].tide===23?1:BL.direction(p)||1,1);
  if(live?.p&&!live.active)ctx.globalAlpha*=.58;
  ctx.drawImage(img,-w/2,-w/2,w,w);ctx.restore()
};
EbbItems.stats=v=>{
  if(v.relic)return [['pack','圣物']];
  const a=[['capacity',v.cap]];
  if(v.hit)a.push(['hit',v.hit]);
  if(v.shield)a.push(['ward',v.shield]);
  if(v.mend)a.push(['heal',v.mend]);
  if(v.flood)a.push(['wave',v.flood]);
  if(v.drain)a.push(['wave','−'+v.drain]);
  if(v.quake)a.push(['wave','震'+v.quake]);
  if(v.bells)a.push(['wave','钟'+v.bells]);
  return a.slice(0,3)
};
