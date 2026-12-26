// Shared desk units. Drawing, hover and actual cell selection use the same
// transform. The two racks face the viewer, even when the glass is mirrored.
const bridge=parent.Voyage, pxScale=1600/512;
const modelCache=new Map(), shells=new Map(), collars=new Map();
const known=new Map([[2,5],[3,0],[4,1],[6,8],[7,3],[8,2],[12,4],[15,6],[17,7]]);
function rack(s,i=s.side){
  const x=i?right.x:left.x, a=[27.5,21.6,29.5][s.bottle],b=[27,30,19.6][s.bottle];
  const w=a*s.w,h=b*s.h,base=161+h*.5;
  return {x,w,h,a,b,left:x-w/2,top:base-h,base,stretch:[1,1.064,.795][s.bottle],
    X:n=>x+(n-(s.w+1)/2)*a,Y:n=>base-(n-.5)*b}
}
function layout(s,i=s.side){
  const b=rack(s,i),k=pxScale;
  return {side:i,x:b.x*k,left:b.left*k,top:b.top*k,bottom:b.base*k,tile:b.a*k,tileY:b.b*k,
    w:b.w*k,h:b.h*k,X:j=>k*b.X(j),Y:j=>k*b.Y(j)}
}
function bellJar(i){
  if(shells.has(i))return shells.get(i);
  enemy=!!i;seed=3726;
  near.fill(-10000);far.fill(10000);depth.fill(-10000);tag.fill(0);opaque.fill(0);
  shellMesh();rear();backboard([],enemy);neck();ironwork();glassPass();
  // Preserve the depth of the cast lip before rendering any other mesh.
  collars.set(i,depth.slice(0,W*(TY+19)*S));
  const blank=plate(W,H);
  blank.getContext('2d').putImageData(frame,0,0);
  shells.set(i,blank);
  return blank
}
// Render each engraved cup with its original depth, ink texture and foot
// once, then crop along the projected mounting axis. Never rasterize the
// entire loadout into the bottle: pieces remain independently movable.
function vesselModel(n,filled=false){
  const index=known.get(n),key=n*2+Number(filled);
  if(modelCache.has(key))return modelCache.get(key);
  const v=BL.cards[n];
  let el,x,y,w,h;
  if(index!=null){
    depth.fill(-10000);tag.fill(0);opaque.fill(0);enemy=false;seed=3726;
    const origin=index===3?81:93;
    sculpt(0,origin,index,Number(filled));
    const [cx,cy]=project(0,93,0);
    tileG.putImageData(new ImageData(opaque,W,H),0,0);
    w=index===8?66:42;h=index===3?62:42;
    el=plate(w*S,h*S);
    el.getContext('2d').drawImage(tile,Math.round(w*S/2-cx),Math.round(h*S/2-cy));
    x=-w/2;y=-h/2
  }else{
    el=bridge.cast(v.id,.13,.255);
    w=h=v.wide?55:31;x=-w/2;y=-h/2
  }
  const stamp={el,x,y,w,h};
  modelCache.set(key,stamp);return stamp
}
function icons(){
  for(const el of document.querySelectorAll('canvas[data-art]')){
    if(el.dataset.ink)continue;
    const k=el.dataset.art,d=el.width,h=el.height,pen=el.getContext('2d');
    pen.imageSmoothingEnabled=false;
    let img,w=Math.min(d,h);
    if(/^\d+$/.test(k)&&BL.cards[k]){
      const m=vesselModel(+k);
      const scale=w/(BL.cards[k].wide?51:31);
      pen.drawImage(m.el,d/2+m.x*scale,h/2+m.y*scale,m.w*scale,m.h*scale)
    }else{
      if(k[0]==='b')img=bellJar(0);
      if(k[0]==='h')img=bridge.cast(+k[1]?'HRT-000'+(+k[1]+1):'heart',0,.18);
      if(k[0]==='p')img=bridge.mark(['rush','elite','boss'][+k[1]]);
      if(img){
        const a=k==='b2'?.74:k==='b1'?1.12:1;
        pen.drawImage(img,(d-w*a)/2,(h-w)/2,w*a,w)
      }
    }
    el.dataset.ink='1'
  }
}
function placeOf(m,b){
  const [w,h]=BL.dimensions(m);
  return {x:b.X(m.x+(w-1)/2),y:b.Y(m.y+(h-1)/2),w,h}
}
function ware(m,scale,q,wet,foe){
  const sideways=!!(m.r%2&&BL.cards[m.n].wide);
  const angle=BL.cards[m.n].wide&&(m.n===7?!sideways:sideways)?PI/2:0;
  const dir=BL.direction(m)||(foe?-1:1);
  const drawModel=full=>{
    const a=vesselModel(m.n,full);
    turn(0,0,angle,()=>at(0,0,dir*scale,scale,()=>g.drawImage(a.el,a.x,a.y,a.w,a.h)))
  };
  drawModel(false);
  if(q>0){
    const radius=scale*(BL.cards[m.n].wide&&!sideways?18:8);
    const h=scale*(sideways?38:16),y=h*(.52-q);
    // The model's own liquid pigment rises inside the cup. Non-study
    // vessels use their bowl opening plus a gauge on the mounting rail.
    if(known.has(m.n))scope(()=>{
      g.beginPath();g.rect(-34,y,68,44);g.clip();drawModel(true)
    });
    if(!known.has(m.n)&&!sideways&&q>.05){
      // The small split cup and the broad hammer have visible inner rims.
      const basin=m.n===1||m.n===5;
      const ry=h*(basin?-.34:-.39)+.7,hue=wet?'#407978':'#a21124';
      const r=radius*(.41+.52*Math.sqrt(q));
      oval('#210712',0,ry,r+.53,1.14);
      oval(hue,0,ry-.63,r,1.06);
      rect(wet?'#95d5d6':'#e5443d',-r*.83,ry-1.29,r*.83,.6)
    }
    if(q>.88){
      oval('#390918',0,-h*.428,radius,1.65);
      oval(wet?'#49d7d3':'#c50b24',0,-h*.48,radius*.94,1.18);
      rect(wet?'#e1fff0':'#ff7651',-radius*.57,-h*.493,radius*.75,.65)
    }
  }
  if(m.spout&&m.n!==3){
    const x=dir*10*scale;
    line('#100b12',3.1,'M'+x+' -3l'+dir*4+' -3 0 4');
    line('#deb776',1.3,'M'+x+' -3l'+dir*4+' -3 0 4')
  }
  if(m.pierce)line('#f7d293',1.12,'M-3 5L3 -2M0 -2H3V1')
}
function backGrid(b){
  const x=b.left,y=b.top;
  for(let u=0;u<=b.w+.1;u+=b.a){
    rect('#0605079b',x+u-.6,y,1.5,b.h);rect('#7b756c3c',x+u+.9,y,.47,b.h)
  }
  for(let v=0;v<=b.h+.1;v+=b.b){
    rect('#05040a8a',x,y+v-.8,b.w,1.25);rect('#85797041',x,y+v+.51,b.w,.55);
    for(let u=0;u<=b.w+.1;u+=b.a){
      rect('#161216',x+u-1,y+v-1,2.4,2);
      rect('#594f46',x+u-.6,y+v-1.1,1.2,.79)
    }
  }
}
function standLive(p,b,w,h){
  const x=p.x,y=p.y+h*.5-1.5;
  const r=Math.min(w*.4,16);
  oval('#08040aa3',x,y,r+4,2.9);
  fill('#211520','M'+(x-r)+' '+(y-2)+'h'+2*r+'l-3 3h-'+(2*r-6)+'Z');
  rect('#744334',x-r,y-1,2*r,1.2);rect('#c3874d',x-r+1,y-1.4,r*.59,.72)
}
function drawPiece(s,m,obj,b,prepared,raised){
  const p=placeOf(m,b),relic=!!obj.p,sub=!!obj.sub;
  const hover=liveAnim.hover?.side===s.side&&liveAnim.hover.uid===m.uid;
  const active=hover&&(prepared||!s.side&&BL.full(obj));
  const z=liveAnim.drop?.uid===m.uid&&!s.side?(now-liveAnim.drop.start):3;
  const sink=prepared&&z<.27?2.6*Math.exp(-12*z)*sin(z*35):0;
  const scale=Math.min(b.a,b.b)/27*(active?1.09:1);
  const q=relic?0:obj.v/obj.cap;
  glow(p.x-2,p.y+4,p.w*b.a*.73,p.h*b.b*.72,'#030205',.93);
  if(!known.has(m.n)||m.r%2)standLive(p,b,p.w*b.a,p.h*b.b);
  if(active||raised)glow(p.x,p.y,24,24,'#ffbb60',.39);
  if(relic&&obj.active)glow(p.x,p.y,19,19,m.n===17?'#ce1434':'#f1c479',.50);
  if(relic&&!obj.active)g.globalAlpha*=.53;
  at(p.x,p.y+sink-(active?1.7:0),1,1,()=>ware(m,scale,q,sub,s.side));
  if(relic&&!obj.active)g.globalAlpha/=.53;
  if(relic){
    const warn=prepared&&obj.wet&&m.n!==17;
    if(warn)line('#ff483f',1.5,'M'+(p.x-8)+' '+(p.y+8)+'l16 -16');
    if(obj.active||warn)oval(warn?'#ff4b39':'#ffe6a8',p.x,p.y-b.b*.43,1.7,1.7)
  }
}
geometry();backdrop();
