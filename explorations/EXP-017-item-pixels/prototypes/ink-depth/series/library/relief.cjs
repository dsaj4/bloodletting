'use strict';
const path=require('node:path');
const sharp=require('sharp');
const assert=require('node:assert/strict');
const patterns=require('./patterns.cjs');
const {min,max,hypot,round,floor,ceil}=Math;

// Find the tight bounds inside the painted gutters. In G the parchment
// between motifs is translucent, so do not trace that as part of the object.
function bounds(image,letter,index){
  const {width:w,height:h,data}=image;
  const [cols,rows]=letter==='I'?[2,1]:letter==='F'?[2,2]:letter==='E'?[2,3]:[3,2];
  const alpha=letter==='G'?174:125;
  const x0=round(index%cols*w/cols),y0=floor(index/cols)*h/rows;
  let l=w,r=0,t=h,b=0;
  const bottom=letter==='F'&&index<2?731:y0+h/rows;
  for(let y=ceil(y0);y<bottom;y++)for(let x=x0;x<x0+w/cols;x++){
    if(data[(y*w+x)*4+3]<alpha)continue;
    l=min(x,l);r=max(x,r);t=min(y,t);b=max(y,b);
  }
  assert.ok(r-l>200&&b-t>180,letter+index);
  return {l,t,w:r-l+1,h:b-t+1,alpha};
}

// Clip every triangle to the contour. Share intersections between neighbours
// and bridge only the cut edges, including interior holes such as finger rings.
// Both surfaces follow the same local arc. Depth is in hundredths of a cell.
function solid(name,edge,nx,ny,point){
  const faces=[],nodes=[],pairs=new Map();
  const at=(x,y)=>point(x/nx,y/ny);
  for(let y=-1;y<=ny+1;y++)for(let x=-1;x<=nx+1;x++){
    const item=at(x,y);nodes.push({...item,x,y,id:nodes.length});
  }
  function cut(a,b){
    if(!a.on)return cut(b,a);
    const k=a.id*nodes.length+b.id;
    if(!pairs.has(k)){
      let low=0,high=1,tip=a;
      for(let j=0;j<4;j++){
        const u=(low+high)/2;
        const p=at(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u);
        if(p.on){low=u;tip=p;}else high=u;
      }
      // A nonzero distance from the node also preserves very thin edges.
      if(low===0)tip=at(a.x+(b.x-a.x)*.025,a.y+(b.y-a.y)*.025);
      pairs.set(k,tip);
    }
    return pairs.get(k);
  }
  function wall(a,b){
    const length=hypot(b.f[0]-a.f[0],b.f[1]-a.f[1])*3;
    const side=(p,u,v)=>[p[0],p[1],p[2],u,v];
    const u=a.f[0]+a.f[1]*2;
    const p=side(a.f,u,1),q=side(b.f,u+length,1),r=side(b.b,u+length,0),s=side(a.b,u,0);
    faces.push([q,p,s,edge],[q,s,r,edge]);
  }
  function tri(a,b,c){
    if(!(a.on||b.on||c.on))return;
    const poly=[];
    function emit(p,q){
      if(p.on)poly.push(p);
      if(p.on!==q.on)poly.push(cut(p,q));
    }
    emit(a,b);emit(b,c);emit(c,a);
    for(let i=1;i<poly.length-1;i++){
      const p=poly[0],q=poly[i],r=poly[i+1];
      faces.push([p.f,q.f,r.f,'ink'],[p.b,r.b,q.b,'back']);
    }
    if(a.on&&b.on&&c.on)return;
    for(let i=0;i<poly.length;i++){
      const p=poly[i],q=poly[(i+1)%poly.length];
      if(p.id==null&&q.id==null)wall(p,q);
    }
  }
  for(let y=0;y<ny+2;y++)for(let x=0;x<nx+2;x++){
    const j=y*(nx+3)+x;
    const a=nodes[j],b=nodes[j+1],c=nodes[j+nx+4],d=nodes[j+nx+3];
    tri(a,b,c);tri(a,c,d);
  }
  assert.ok(faces.length>12,name);
  return {name,faces};
}

// These silhouettes use a little more of their short axis in the bottle.
// The two terminal teeth, rope openings and spur should survive at 54 px.
const shape={
  16:[.77,.99],22:[.84,.99],23:[1.04,.99],24:[.98,1.02],26:[1.04,.80],
  27:[.99,.99],30:[1.04,.94],32:[.94,.99],36:[1.03,.96],40:[1.04,.89],
  41:[.86,1.02],43:[1.03,1.02],44:[.77,1.01],45:[.9,1.02],46:[1.04,1.02],
  48:[1.02,1.03],49:[1.04,.9],51:[1.01,.99],104:[1.02,.92],117:[.94,.98]
};
// Local exposure compensation for black iron, old wood and pale ivory.
// The painted reflections should survive the glass at battle resolution.
const gain={
  15:1.16,19:1.21,20:1.23,29:1.18,31:1.23,32:1.06,36:1.4,38:1.2,
  41:1.12,44:1.08,46:1.07,49:1.19,51:1.07,114:.91,115:.89,117:1.1
};
function model(card,image,rect,[id,edge,depth,yaw,pitch,...details]){
  const {w:cols,h:rows,relic}=card,width=100*cols,height=100*rows;
  const {l,t,w,h,alpha}=rect,aspect=w*height/(h*width);
  const [sx,sy]=shape[id]||[min(1,.49+aspect*.51),min(.99,.49+.5/aspect)];
  const nx=32*cols,ny=32*rows;
  const {width:tw,height:th,data}=image;
  function ink(x,y){
    if(x<0||x>=1||y<0||y>=1)return false;
    const i=(floor(t+y*h)*tw+floor(l+x*w))*4;
    return data[i+3]>=alpha;
  }
  function sample(x,y,detail){
    const [,cx,cy,rx,ry,lift]=detail||[null,50,50,50,50,0];
    // Extra sampling around a slender stem keeps the chain connected.
    const du=.006/cols,dv=.006/rows;
    const radius=hypot((100*x-cx)/rx,(100*y-cy)/ry);
    const on=(!detail||radius<1)&&(ink(x,y)||ink(x-du,y)||ink(x+du,y)||ink(x,y+dv)||ink(x,y-dv));
    const crown=max(0,1-((x-.5)*1.55)**2-((y-.5)*1.55)**2);
    const bevel=(+ink(x-.04/cols,y)+ink(x+.04/cols,y)+ink(x,y-.04/rows)+ink(x,y+.04/rows))/4;
    const z=depth*(.19+.19*crown+.22*bevel);
    // Give the hook's eye and the scorpion's chest a little more area.
    // Expand the casting and its socket together, leaving the outer tips fixed.
    let ax=x,ay=y;
    if(id===41||id===46){
      const cx=id===41?.54:.5,cy=id===41?.84:.54;
      const weight=.38*max(0,1-((x-cx)/.44)**2-((y-cy)/.44)**2);
      ax+=(x-cx)*weight;ay+=(y-cy)*weight;
    }
    const px=width*(.5+sx*(ax-.5)),py=height*(.5+sy*(ay-.5));
    const u=(l+max(.5,min(w-.5,x*w)))*width/tw,v=(t+max(.5,min(h-.5,y*h)))*height/th;
    const top=detail?z+lift*(1-.58*min(1,radius**2)):z;
    return {on,f:[px,py,top,u,v],b:[px,py,detail?z-2:-depth*.42,u,v]};
  }
  const parts=[solid(card.name,edge,nx,ny,sample)];
  for(const detail of details){
    parts.push(solid(detail[0],edge,nx,ny,(x,y)=>sample(x,y,detail)));
  }
  return {width,height,cols,rows,relic,amber:id===118,gain:gain[id],yaw,pitch,stretch:[1,1,1],parts};
}

async function* carvings(cards){
  const known=new Map(cards.map(c=>[c.tide,c]));
  for(const [letter,specs] of Object.entries(patterns)){
    const {info,data}=await sharp(path.join(__dirname,'art',letter+'.png'))
      .ensureAlpha().raw().toBuffer({resolveWithObject:true});
    const texture={...info,data};
    for(const [index,spec] of specs.entries()){
      const card=known.get(spec[0]),rect=bounds(texture,letter,index);
      assert.ok(card&&card.relic===(card.cap===0));
      yield {letter,card,texture,body:model(card,texture,rect,spec)};
    }
  }
}
module.exports={carvings,solid};
