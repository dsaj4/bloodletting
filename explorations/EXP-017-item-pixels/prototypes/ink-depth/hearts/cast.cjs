'use strict';
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const assert=require('node:assert/strict');
const {solid}=require('../series/library/relief.cjs');
const {ink}=require('../stamps.cjs');
const plan=require('./plan.cjs');
const fit=[41,49,54],mouth=58.5,fork=13.3;
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const root=path.join(__dirname,'plates');
const units=64/.91;
function body(key,n,texture){
  const [[l,t,r,b],ports,eyes,front]=plan[key][n],w=r-l+1,h=b-t+1;
  const span=fit[n],yaw=[7,-5,6][n],angle=yaw*Math.PI/180;
  const mid=(ports[0]+ports.at(-1))/2,offset=fork/Math.cos(angle)-(mid-ports[0])*span/w;
  const edge={sinew:'bronze',ivory:'shell',iron:'slate'}[key];
  const {width:tw,height:th,data}=texture;
  function inside(x,y){
    return x>=0&&x<1&&y>=0&&y<1&&data[(Math.floor(t+y*h)*tw+Math.floor(l+x*w))*4+3]>135;
  }
  function point(x,y,piece){
    const [,cx,cy,rx,ry,lift,a]=piece||['',50,50,50,50,0,0];
    const dx=100*x-cx,dy=100*y-cy,c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);
    const radius=Math.hypot((dx*c+dy*s)/rx,(dy*c-dx*s)/ry);
    const on=(!piece||radius<=1)&&inside(x,y);
    // Keep the upper bridge intact. Separate the lobes only below it,
    // guiding the outlets back to the exact two world-space flow axes.
    const spread=ease((y-.29)/.58),cross=Math.max(-1,Math.min(1,(l+x*w-mid)/(.12*w)));
    const x0=(x-.5)*span;
    const X=32+x0+spread*((l+w/2-mid)*span/w+(n===1?offset*cross:0));
    const Y=mouth-(1-y)*[53,52,54][n];
    const insideRim=(+inside(x-.035,y)+inside(x+.035,y)+inside(x,y-.035)+inside(x,y+.035))/4;
    const arc=n===1?Math.abs(x-.5)*2-.50:x-.5;
    const bulge=Math.max(0,1-(arc*1.94)**2-((y-.48)*1.9)**2);
    const solidBody=1-ease((y-.78)/.14);
    const depth=solidBody*(.7+insideRim*1.8+bulge*[6.7,4.3,7.3][n]);
    const z=piece?depth+.08+lift*(1-Math.min(1,radius**2))**1.45:depth;
    const u=64*(l+x*w)/tw,v=64*(t+y*h)/th;
    return {on,f:[X,Y,z,u,v],b:[X,Y,piece?depth-.8:-1.1-3.4*solidBody,u,v]};
  }
  const parts=[solid('心室',edge,56,66,point)];
  for(const piece of front)parts.push(solid(piece[0],edge,56,66,(x,y)=>point(x,y,piece)));
  const projected=(u,v)=>{
    const [x,y,z]=point((u-l)/w,(v-t)/h).f;
    return [(x-32)*Math.cos(angle)+z*Math.sin(angle),y];
  };
  const drains=ports.map(x=>projected(x,b+1));
  drains.forEach(([x,y],i)=>{
    assert.ok(Math.abs(x-(n===1?(i?fork:-fork):0))<.01&&Math.abs(y-mouth)<.01);
  });
  return {width:64,height:64,cols:1,rows:1,yaw,pitch:0,stretch:[1,1,1],relic:true,
    parts,drains,links:eyes.map(e=>projected(...e))};
}
async function cast(){
  fs.mkdirSync(root,{recursive:true});
  const registry={units,rows:{}};
  for(const key of Object.keys(plan)){
    const {data,info}=await sharp(path.join(__dirname,'art',key+'.png')).raw().toBuffer({resolveWithObject:true});
    assert.equal(info.channels,4);
    const texture={data,...info};
    registry.rows[key]=[];
    for(let n=0;n<3;n++){
      const model=global.InkModels[key]=body(key,n,texture);
      const {links,drains,parts}=model;
      registry.rows[key].push({links,drains,parts:parts.map(p=>p.name)});
      const px=1152;
      for(const [name,turn,mode] of [['left',-22,'ink'],['face',0,'ink'],['right',22,'ink'],['clay',0,'clay']]){
        const raw=ink.render(key,texture,mode,turn,1,px);
        const plate=await sharp(Buffer.from(raw),{raw:{width:px,height:px,channels:4}}).resize(496)
          .sharpen({sigma:.65,m1:1,m2:1.3}).webp({quality:94,alphaQuality:100}).toBuffer();
        fs.writeFileSync(path.join(root,key+n+'-'+name+'.webp'),plate);
      }
      console.log(key,n,parts.length,'parts',drains.map(d=>d.map(x=>+x.toFixed(1))));
    }
  }
  fs.writeFileSync(path.join(root,'positions.json'),JSON.stringify(registry,null,2)+'\n');
}
if(require.main===module)cast().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={body};
