'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto'),sharp=require('sharp');
const {solid}=require('../library/relief.cjs');
const {stamp}=require('../library/build.cjs');
const {pack}=require('../build.cjs');
const {ink,reduce}=require('../../stamps.cjs');
const {svg,scratch}=require('./ink.cjs');
const drawings={
  ...require('./encounters.cjs'),...require('./cabinet.cjs'),
  ...require('./wide.cjs'),...require('./relics.cjs')
};
const digest=b=>createHash('sha256').update(b).digest('hex');
const sha='def20e25cea007e59688a4a27918375c720ca52dc9b2d47a084963663747877e';
const cards=[
 '分流血刃杯','凝血护盾杯','斜嘴导流皿','震响碎铃杯','重击骨锤','圣坝壁垒缸','倾渊浊罐',
 '嗜血獠牙杯','破甲骨锥皿','漫溢血晶瓶','血壁琥珀杯','深渊骨爪','沉渊血锚','回心血泵',
 '洁净圣徽','干涸戒律盘','沉底血祭碑'
].map((name,i)=>{
  const n=i+1,relic=n>14,wide=[5,6,7,13,14].includes(n);
  const id=(relic?'RLC-':'VSL-')+String(relic?n-14:n).padStart(4,'0');
  return {id,n,relic,name,wide,w:wide?2:1,h:1};
});
function verify(file){
  const input=fs.readFileSync(file);
  assert.equal(digest(input),sha,'r2 baseline');
  const source=input.toString(),start=source.indexOf('const BL = (');
  const lines=source.slice(start,source.indexOf('for(const v of [{"id":"VSL-0015"',start));
  const parsed=[...lines.matchAll(/^\s*card\('([^']+)',(\d+),/gm)];
  assert.equal(parsed.length,17);
  for(const [i,[,name,cap]] of parsed.entries()){
    const c=cards[i];assert.deepEqual([name,+cap>4,+cap===0],[c.name,c.wide,c.relic]);
  }
}
async function sculpt(card){
  const {w,n}=card,width=w*100,layers=drawings[n]();
  const buf=Buffer.from(svg(width,layers));
  const {info,data}=await sharp(buf).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const tw=info.width,th=info.height,total=layers.length;
  // Inks on a separate pass, clipped by the material's opaque footprint.
  const strokes=await sharp(Buffer.from(svg(width,[{name:'刻线',art:scratch(729+n,width)}]))).ensureAlpha().raw().toBuffer();
  for(let i=0;i<data.length;i+=4){
    if(!data[i+3])continue;
    const j=i%strokes.length;
    if(strokes[j+3]&&data[i]<data[i+1]*1.8+15)for(let c=0;c<3;c++)
      data[i+c]=Math.round(data[i+c]+(strokes[j+c]-data[i+c])*strokes[j+3]/255);
  }
  const parts=layers.map(({name,edge,z,thick},j)=>{
    function inside(x,y){
      return x>=0&&x<1&&y>=0&&y<1&&data[(Math.floor((y+j)*500)*tw+Math.floor(x*tw))*4+3]>95;
    }
    return solid(name,edge,40*w,40,(x,y)=>{
      const on=inside(x,y)||inside(x+.004/w,y)||inside(x,y-.004);
      const bevel=(+inside(x-.029/w,y)+inside(x+.029/w,y)+inside(x,y-.029)+inside(x,y+.029))/4;
      const dome=Math.max(0,1-3.4*((x-.5)**2+(y-.5)**2));
      const u=width*x,v=100*(j+y)/total;
      return {on,f:[u,100*y,z+thick*(.21*bevel+.18*dome),u,v],
        b:[u,100*y,z-.68*thick,u,v]};
    });
  });
  const yaw=[0,12,-10,10,11,-10,11,10,-11,10,-11,12,-12,11,10,-12,10,11][n];
  const body={width,height:100,cols:w,rows:1,yaw,pitch:w===2?4:-5,stretch:[1,1,1],parts,relic:card.relic};
  return {card,body,texture:{width:tw,height:th,data},buf};
}
async function poses({card,body,texture}){
  const width=card.wide?136:108,size=width*4,frames=[],paid=[];
  global.InkModels[card.id]=body;
  try{
    for(let deg=-27;deg<=27;deg+=3){
      const paint=ink.prepare(card.id,texture,'ink',deg,size);
      for(const [q,strip] of card.n===9?[[0,frames],[1,paid]]:[[0,frames]]){
        const im=await reduce(card.id,paint(q),size,width);
        strip.push(await im.raw().toBuffer());
      }
    }
    const value={orbit:await pack(frames,width,width,false)};
    if(paid.length)value.full=await pack(paid,width,width,false);
    return value;
  }finally{delete global.InkModels[card.id];}
}
async function build(){
  if(process.argv[2])verify(process.argv[2]);
  const out=process.argv[3]?path.resolve(process.argv[3]):__dirname;
  const atlas={};
  fs.mkdirSync(out,{recursive:true});
  const list=process.argv[4]?process.argv[4].split(',').map(Number):[9,12,17,...cards.map(c=>c.n).filter(n=>![9,12,17].includes(n))];
  for(const n of list){
    const card=cards[n-1],item=await sculpt(card);
    const {rack}=await stamp(item,false);
    atlas[card.id]={rack,...await poses(item)};
    if(process.env.VECTORS){
      fs.mkdirSync(process.env.VECTORS,{recursive:true});
      fs.writeFileSync(path.join(process.env.VECTORS,card.id+'.svg'),item.buf);
    }
    console.log(card.id,card.name,item.body.parts.length,rack.length,!!atlas[card.id].full);
  }
  const bytes=JSON.stringify(atlas)+'\n';
  fs.writeFileSync(path.join(out,'legacy-plates.json'),bytes);
  console.log(bytes.length,digest(bytes));
}
if(require.main===module)build().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={cards,verify,sculpt,digest};
