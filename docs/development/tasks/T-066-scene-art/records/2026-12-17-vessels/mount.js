// Within the approved desk painter. Change only the mounted meshes and the
// short connections to their ports. Links, destinations and rates belong to BL.
function revised(n){return bridge.equipment&&bridge.forms.has(n)}
function ware(m,scale,q,wet,foe){
  if(!revised(m.n))return priorWare(m,scale,q,wet,foe);
  const turn=!!(BL.cards[m.n].wide&&m.r%2),dir=BL.direction(m)||(foe?-1:1);
  const side=liveSides[+foe];
  const fire=(m.n===4||m.n===12)&&liveAnim.fx.findLast(e=>
    e.type==='fire'&&e.side===foe&&side.byId[e.uid]===side.byId[m.uid]);
  const view=bridge.forms.render(m.n,54,.05,turn,.21,fire?now-fire.start:0);
  const stamp=view.paint(q),size=stamp.width*.5;
  at(0,0,scale*dir,scale,()=>g.drawImage(stamp,-size/2,-size/2,size,size));
  if(m.spout&&m.n!==3){
    const x=dir*10*scale;
    line('#100b12',3.1,'M'+x+' -3l'+dir*4+' -3 0 4');
    line('#deb776',1.3,'M'+x+' -3l'+dir*4+' -3 0 4')
  }
  if(m.pierce)line('#f7d293',1.12,'M-3 5L3 -2M0 -2H3V1')
}
// A separate canvas samples the previous three-dimensional molds, before the
// labels, flow, hovering and gold outlines. The battle's canvas is never cropped.
function atlasOld(n,q,rot){
  const a=BL.cards[n],px=a.wide?220:112,old=g,c=plate(px,px);
  try{
    g=c.getContext('2d');g.setTransform(4,0,0,4,px/2,px/2);
    priorWare(BL.piece(0,n,1,1,rot?1:0),1,q,false,0);
  }finally{g=old}
  return c
}
function connection(s,b,col,row,side){
  const obj=s.byCell[[col,row]];
  const m=obj?.parts?.find(m=>BL.cells(m).some(([x,y])=>col===x&&row===y));
  if(!m||!revised(m.n))return;
  const n=m.n,p=placeOf(m,b),k=Math.min(b.a,b.b)/100;
  const dir=BL.direction(m)||(s.side?-1:1);
  // The intake sits on the actual mounting row. A horizontal double has
  // two mouths, a vertical one uses the slot in the exposed end.
  const widths={1:44,2:12,3:45,4:30,8:34,12:15};
  const inlets={1:22,2:33,3:29,4:41,8:34,12:17};
  const outlets={1:31,2:30,3:30,4:16,8:25,12:14};
  let x=b.X(col),y=b.Y(row);
  if(p.h===2){
    y=p.y+(row>m.y?(side?-77:-94):28)*k;
    if(side)x+=side*18*k
  }else if(p.w===2){
    const left=dir*(x-p.x)<0;
    x=p.x+dir*(left?(n===5?-50:-59):49)*k;
    const lift=n===5?(left?(side?30:40):20):34;
    y-=lift*k;
    if(side)x+=side*(left?21:13)*k;
  }else{
    if(side)x+=side*widths[n]*k;
    else if(n===12)x+=4*dir*k;
    y-=(side?outlets:inlets)[n]*k
  }
  return [x,y]
}
