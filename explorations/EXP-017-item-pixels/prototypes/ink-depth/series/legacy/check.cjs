'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const {view,decode}=require('../library/proof.cjs');
const {cards,digest}=require('./build.cjs');

async function image(data,w,h){
  const bytes=Buffer.from(data,'base64');
  assert.equal(bytes.toString('base64'),data);
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  const img=await decode(data);
  assert.deepEqual([img.width,img.height],[w,h]);
  return img;
}
function red(a,b,label){
  let value=0;
  for(let j=0;j<a.length;j+=4){
    if(a[j+3]!==b[j+3])throw Error(label+' shifted silhouette');
    value+=b[j]-a[j]-(b[j+1]+b[j+2]-a[j+1]-a[j+2])*.5;
  }
  return value;
}
async function frames(data,k){
  const img=await image(data,k,k*19);
  const ctx=createCanvas(k,k*19).getContext('2d');
  ctx.drawImage(img,0,0);
  const poses=Array.from({length:19},(_,i)=>ctx.getImageData(0,i*k,k,k).data);
  assert.equal(new Set(poses.map(digest)).size,19);
  return poses;
}
function testFill(card,img,w,h,wet){
  const plate=view(img,card.w,54,null);
  const pixels=t=>plate.paint(t/54,wet).getContext('2d').getImageData((plate.w-w)/2,(plate.w-h)/2,w,h).data;
  const base=pixels(0),label=[card.id,w,h,wet].join('/');
  if(!card.relic)for(let x=27;x<w;x+=54){
    const i=4*(w+x);
    assert.ok(base[i+3]>150&&base[i]>base[i+4*w]+35,label+' socket');
    for(let y=2;y<7;y++)assert.ok(base[(w*y+x)*4+3]>96,label+' neck');
  }
  const levels=[0];
  for(let t=1;t<=54;t++){
    const data=pixels(t);
    if(card.relic){assert.deepEqual(base,data,label+' false charge');continue;}
    const v=red(base,data,label);
    assert.ok(v>levels[t-1],label+' level '+t);
    levels.push(v);
  }
  assert.deepEqual(pixels(0),base,label+' reset');
  if(card.relic)return {base:digest(base)};
  const half=levels[27]/levels[54],near=levels[49]/levels[54];
  assert.ok(half>.42&&half<.58&&near>.83&&near<.97,label+' scale');
  return {base:digest(base),half,near};
}
async function check(file){
  const data=fs.readFileSync(file),atlas=JSON.parse(data);
  assert.deepEqual(Object.keys(atlas).sort(),cards.map(c=>c.id).sort());
  const half=[],near=[],paidDelta=[];
  let bytes=0,racks=0,turns=0,relics=0;
  for(const card of cards){
    const {id,wide,n,relic}=card,value=atlas[id];
    assert.deepEqual(Object.keys(value).sort(),n===9?['full','orbit','rack']:['orbit','rack'],id);
    const {rack,orbit,full}=value,k=wide?136:108;
    const poses=await frames(orbit,k);
    if(n===9){
      const paid=await frames(full,k);
      for(const [i,base] of poses.entries()){
        const delta=red(base,paid[i],id+' '+i);
        assert.ok(delta>0);paidDelta.push(delta);
      }
    }
    turns+=n===9?2:1;
    bytes+=4*k*k*19*(n===9?2:1);
    assert.ok(Array.isArray(rack)&&rack.length===(wide?2:1),id);
    for(const [turn,src] of rack.entries()){
      const w=54*(turn?1:card.w),h=54*(turn?card.w:1),img=await image(src,w,2*h);
      racks++;bytes+=8*w*h;
      const dry=testFill(card,img,w,h,false),wet=testFill(card,img,w,h,true);
      assert.notEqual(dry.base,wet.base,id+' wet edge');
      if(relic){relics++;continue;}
      for(const p of [dry,wet]){half.push(p.half);near.push(p.near);}
    }
  }
  const range=v=>[Math.min(...v),Math.max(...v)].map(n=>+n.toFixed(4));
  console.log({sha256:digest(data),size:data.length,racks,turns,relics,orientations:half.length/2,
    half:range(half),near:range(near),paidDelta:range(paidDelta),rgba:bytes});
}
if(require.main===module)check(process.argv[2]||path.join(__dirname,'legacy-plates.json'))
  .catch(e=>{console.error(e);process.exitCode=1;});
