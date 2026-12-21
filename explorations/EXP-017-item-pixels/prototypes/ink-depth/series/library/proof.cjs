'use strict';
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const assert=require('node:assert/strict');
const {read,atlasIn,inherited,entries,digest}=require('./build.cjs');
const view=Function('document',read('../liquid.js')+'\nreturn view')({createElement:()=>createCanvas(1,1)});
const decode=s=>loadImage(Buffer.from(s,'base64'));

function tones(data){
  let count=0,dark=0,bright=0,falseRed=0;
  for(let i=0;i<data.length;i+=4){
    if(data[i+3]<100)continue;
    const r=data[i],g=data[i+1],b=data[i+2],light=.299*r+.587*g+.114*b;
    count++;
    if(light<64)dark++;
    if(light>=170)bright++;
    if(r>85&&r>g*2&&r>b*1.45)falseRed++;
  }
  return [count*4/data.length,dark/count,bright/count,falseRed/count];
}
function inspect(card,sheet,turn,wet){
  const {name,relic}=card,w=(turn?card.h:card.w)*54,h=(turn?card.w:card.h)*54;
  const span=Math.max(w,h)/54;
  assert.deepEqual([sheet.width,sheet.height],[w,h*2],name);
  const plate=view(sheet,span,54,null);
  const pixels=t=>plate.paint(t/54,wet).getContext('2d').getImageData((plate.w-w)/2,(plate.w-h)/2,w,h).data;
  const base=pixels(0);
  if(!turn&&!wet){
    const [area,dark,bright,red]=tones(base);
    if(!(area>.28&&area<.68&&dark>.28&&dark<.76&&bright>.045&&bright<.35&&red<.015))
      console.warn('Inspect',name,area,dark,bright,red);
  }
  if(!relic)for(let x=27;x<w;x+=54){
    const i=4*(w+x);
    assert.ok(base[i+3]>150&&base[i]>base[i+4*w]+35,name+' rim');
    for(let y=2;y<7;y++)assert.ok(base[(w*y+x)*4+3]>96,name+' bore');
  }
  let prev=0,half,near;
  for(let t=1;t<=54;t++){
    const data=pixels(t);
    if(relic){assert.deepEqual(data,base,name+' false charge');continue;}
    let sum=0;
    for(let i=0;i<data.length;i+=4){
      if(data[i+3]!==base[i+3])throw Error(name+' changing alpha');
      sum+=data[i]-base[i]-(data[i+1]+data[i+2]-base[i+1]-base[i+2])/2;
    }
    assert.ok(sum>prev,[name,turn,wet,t,sum,prev].join(' '));
    if(t===27)half=sum;
    if(t===49)near=sum;
    prev=sum;
  }
  assert.deepEqual(pixels(0),base,name+' did not reset');
  if(!relic)assert.ok(half/prev>.42&&half/prev<.58&&near/prev>.83&&near/prev<.97,name+' levels');
  return [digest(base),half/prev,near/prev];
}

async function proof(){
  const html=read('index.html'),atlas=atlasIn(html),cards=entries(html),old=inherited();
  assert.ok(html.includes(read('../liquid.js')));
  for(const [id,value] of Object.entries(old)){
    const {rack,orbit}=atlas[id];
    assert.deepEqual({rack,orbit},value,id+' approved plates');
  }
  assert.deepEqual(Object.keys(atlas).map(Number),cards.map(c=>c.tide));
  const halves=[],near=[];
  let relics=0,bytes=0;
  for(const card of cards){
    const {rack,orbit,detail}=atlas[card.tide];
    const zoom=await decode(detail);
    assert.ok(zoom.width>=216&&zoom.height===2*zoom.width,card.name+' detail');
    const film=await decode(orbit),side=film.width,canvas=createCanvas(side,side*19);
    assert.equal(film.height,19*side);
    const g=canvas.getContext('2d');g.drawImage(film,0,0);
    const poses=new Set();
    for(let i=0;i<19;i++)poses.add(digest(g.getImageData(0,i*side,side,side).data));
    assert.equal(poses.size,19,card.name+' orbit');
    bytes+=4*film.height*side;
    assert.equal(rack.length,card.wide?2:1,card.name);
    for(const [turn,data] of rack.entries()){
      const sheet=await decode(data);bytes+=sheet.width*sheet.height*4;
      const dry=inspect(card,sheet,turn,false),wet=inspect(card,sheet,turn,true);
      assert.notEqual(dry[0],wet[0],card.name+' wet edge');
      if(card.relic){relics++;continue;}
      for(const [,mid,n] of [dry,wet]){halves.push(mid);near.push(n);}
    }
  }
  const range=a=>[Math.min(...a),Math.max(...a)].map(n=>n.toFixed(4));
  console.log({unchanged:Object.keys(old).length,poses:halves.length/2,relics,half:range(halves),near:range(near),bytes});
}
if(require.main===module)proof().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={view,decode};
