// The study and the live demo share the same paint, mesh and downsampling.
'use strict';
const path=require('node:path');
const sharp=require('sharp');
const assert=require('node:assert/strict');
const models=global.InkModels=require('./mesh.js');
const ink=require('./render.js');
const file=n=>path.join(__dirname,n);
const items={bell:34,crab:47,axe:28,lamp:18,whale:53};

async function load(key,model=models[key],image=file('art/'+key+'.png')){
  const art=await sharp(image).webp({quality:94,alphaQuality:100}).toBuffer();
  const {data,info}=await sharp(art).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  assert.ok(Math.abs(info.width/info.height-model.width/model.height)<.01);
  return {art,texture:{data,...info},span:Math.max(model.cols,model.rows)};
}

async function reduce(key,pixels,n,width,quarter=false){
  const small=await sharp(Buffer.from(pixels),{raw:{width:n,height:n,channels:4}})
    .resize(width,width).sharpen({sigma:.7,m1:1.1,m2:1.6}).raw().toBuffer();
  // Keep the blood flash and metal edge after quantisation through glass.
  // Do this only on the small plates, identically for both treatments.
  const iconData=new Uint8ClampedArray(small);
  for(let j=0;j<small.length;j+=4){
    const [r,g,b]=[small[j],small[j+1],small[j+2]];
    const gain=key==='bell'?1.24:key==='axe'?1.21:1.09;
    const blood=r>70&&r>1.85*g&&r>b*1.5;
    iconData[j]=r*gain+(blood?30:5);
    iconData[j+1]=g*gain+(blood?3:6);
    iconData[j+2]=b*gain+(blood?3:8);
  }
  const icon=sharp(Buffer.from(iconData),{raw:{width,height:width,channels:4}});
  return quarter?icon.rotate(90):icon;
}

module.exports={load,reduce,items,ink};
