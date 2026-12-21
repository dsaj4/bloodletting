'use strict';
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const assert=require('node:assert/strict');
const {ink,reduce,load,items:prior}=require('../../stamps.cjs');
const {mount,pack,code:original}=require('../build.cjs');
const {build}=require('../../demo/build.cjs');
const {carvings}=require('./relief.cjs');
const digest=data=>createHash('sha256').update(data).digest('hex');
const inputs=[
  ['index.html','docs/development/tasks/T-066-scene-art/records/2026-12-18-ebb-tide-items/demo.html',
   '793d49a5d4ecf1980084f0d9a5bbca7d740b9fa88ecd2f03db18e2f6ae2ccee6'],
  ['play.html','workspaces/audiovisual-interaction/ui/audio/ebb-tide.html',
   '2a816bddc04443e05eda43c75170355682a88c076672711591d4987d34c31d3e']
];
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8').replace(/\r\n/g,'\n');
function entries(html){
  const cards=JSON.parse(html.match(/for\(const v of (\[\{"id":"VSL-0015".*?\])\)cards.push/)[1]);
  assert.equal(cards.length,56);
  return cards;
}
const atlasIn=html=>JSON.parse(html.match(/InkRelics\.install\((\{.+\})\);/)[1]);
function inherited(){
  const previous=read('../index.html');
  assert.equal(digest(previous),'cef6c7bf320aa54358a0459682976c754c6d73fee9ec7ec12be7c9a824a4ac1f');
  return atlasIn(previous);
}
// A short swept elbow for a hook, open fork or diagonal handle. The inlet
// itself stays at the grid centre. Find a contact on the same column's item.
function elbow(g,x,y,socket,pixels,w){
  if(y<=14)return socket(g,x,y);
  let bx=x,by=y,cost=y;
  for(let v=7;v<y;v++)for(let u=x-20;u<=x+20;u++){
    const length=v+Math.abs(u-x)*.69;
    if(length<cost&&pixels[(v*w+u)*4+3]>185){bx=u;by=v;cost=length;}
  }
  if(bx===x)return socket(g,x,y);
  const neck=Math.min(by-1,8),d=Math.sign(bx-x);
  g.save();g.lineJoin='round';g.lineCap='round';
  for(const [size,col,offset] of [[6,'#100e14',0],[3.9,'#865032',0],[1.2,'#ffc671',-.86]]){
    g.lineWidth=size;g.strokeStyle=col;g.beginPath();
    g.moveTo(x,5);g.lineTo(x,neck+offset);
    g.bezierCurveTo(x,by+offset,bx-d*4,by+offset,bx+d,by+offset+1);g.stroke();
  }
  g.restore();
  socket(g,x,neck-2);
}
async function stamp({card,body,texture},orbit=true){
  const key=card.id,span=Math.max(card.w,card.h),side=54*span,n=side*7;
  global.InkModels[key]=body;
  try{
    const paint=ink.prepare(key,texture,'ink',0,n);
    const states=card.relic?[paint(0)]:[paint(0),paint(1)];
    const rack=[];
    for(const turn of card.wide?[false,true]:[false]){
      const w=54*(turn?card.h:card.w),h=54*(turn?card.w:card.h);
      const pair=[];
      for(const raw of states){
        const data=await (await reduce(key,raw,n,side,turn)).raw().toBuffer();
        pair.push(card.relic?data:mount(data,side,w,h,elbow));
      }
      if(card.relic)pair.push(pair[0]);
      rack.push(await pack(pair,w,h,true));
    }
    if(!orbit)return {rack};
    const width=[0,108,136,162][span],size=width*4,poses=[];
    for(let a=-27;a<=27;a+=3){
      const raw=ink.render(key,texture,'ink',a,0,size);
      poses.push(await (await reduce(key,raw,size,width)).raw().toBuffer());
    }
    return {rack,detail:await detail(key,texture,body),orbit:await pack(poses,width,width,false)};
  }finally{delete global.InkModels[key];}
}
// Only the inspected card decodes this larger pair. Combat and the original
// 19-frame rock use their existing small sheets. No extra socket on the casting.
async function detail(key,texture,body){
  const width=[0,216,300,360][Math.max(body.cols,body.rows)];
  const n=width*3,paint=ink.prepare(key,texture,'ink',0,n);
  const states=[];
  for(const q of body.relic?[0]:[0,1]){
    const pic=await reduce(key,paint(q),n,width);
    states.push(await pic.raw().toBuffer());
  }
  if(body.relic)states.push(states[0]);
  return pack(states,width,width,true);
}
async function plates(cards){
  const atlas=inherited(),models=require('../build.cjs').fitted();
  const originalModels=global.InkModels;
  global.InkModels=models;
  try{
    for(const [key,{id}] of Object.entries(require('../guide.json'))){
      const input=path.join(__dirname,prior[key]?'../../art':'../art',key+'.png');
      const {texture}=await load(key,models[key],input);
      atlas[id].detail=await detail(key,texture,models[key]);
    }
  }finally{global.InkModels=originalModels;}
  for await(const item of carvings(cards)){
    const {name,tide}=item.card;
    assert.ok(!atlas[tide],name);
    atlas[tide]=await stamp(item);
    console.log(tide,name,atlas[tide].rack.length,atlas[tide].orbit.length);
  }
  assert.deepEqual(Object.keys(atlas).map(Number),cards.map(c=>c.tide));
  return atlas;
}
function code(){
  const data={
    drops:require('./drops.json'),approved:Object.keys(inherited()).map(Number),
    folioStyle:read('folio.css'),folioMarkup:read('folio.html')
  };
  const insert=Object.entries(data).map(([k,v])=>'const '+k+'='+JSON.stringify(v)+';').join('\n');
  const gate=original();
  for(const anchor of ['function rewards(cover,ready){','const seeds=[4820','title(Promise.all(pending)','    }));\n  }\n  return {install}'])
    assert.ok(gate.includes(anchor),anchor);
  return gate.replace('function rewards(cover,ready){',
    ()=>insert+'\n'+read('gallery.js')+'\nfunction rewards(cover,ready){')
    .replace(/const seeds=\[4820,.*?\];/,'const seeds=drops.map(row=>row[0]);')
    .replace('title(Promise.all(pending)','title(gallery(Promise.all(pending)')
    .replace('    }));\n  }\n  return {install}','    }),art,atlas));\n  }\n  return {install}');
}
if(require.main===module){
  const root=process.argv[2];
  if(!root)throw Error('node build.cjs <source checkout> [--audio]');
  const cards=entries(fs.readFileSync(path.join(root,inputs[0][1]),'utf8'));
  build(root,process.argv.includes('--audio'),__dirname,()=>plates(cards),code,inputs)
    .catch(e=>{console.error(e);process.exitCode=1;});
}
module.exports={stamp,entries,read,atlasIn,inherited,code,inputs,digest};
