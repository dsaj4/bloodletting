'use strict';
// Optional authoring step after render.py. Packs already rendered poses for offline viewing.
const sharp = require('sharp');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = process.argv[2];
if (!source) throw Error('Pass the render output folder');
const dest = path.join(__dirname, 'plates');
const dim = 480;
async function pack(item, state) {
  const name = item + '-' + state;
  const layers = [];
  for (let n=0; n<36; n++) {
    const input = path.join(source,name+'-'+String(n).padStart(2,'0')+'.png');
    const {data,info} = await sharp(input).extractChannel('alpha').raw().toBuffer({resolveWithObject:true});
    assert.equal(info.width,dim);
    assert.equal(info.height,dim);
    assert.ok(data.some(p => p === 255),input+' empty');
    for(let i=0;i<dim;i++) {
      assert.ok(!(data[i] || data[dim*(dim-1)+i] || data[dim*i] || data[dim*i+dim-1]), input+' clipped');
    }
    layers.push({input,left:(n%6)*dim,top:Math.floor(n/6)*dim});
  }
  const target=path.join(dest,name);
  await sharp({create:{width:dim*6,height:dim*6,channels:4,background:'#00000000'}})
    .composite(layers).webp({quality:85,alphaQuality:86,effort:5}).toFile(target+'-orbit.webp');
  fs.copyFileSync(path.join(source,name+'.webp'),target+'.webp');
  fs.copyFileSync(path.join(source,name+'-icon.webp'),target+'-icon.webp');
  console.log(name, fs.statSync(target+'-orbit.webp').size);
}
(async()=>{
  fs.mkdirSync(dest,{recursive:true});
  const selected=process.argv.slice(3);
  for(const item of ['lamp','crab','axe','bell','whale']) {
    if(selected.length&&!selected.includes(item))continue;
    for(const state of ['half','full','empty']) await pack(item,state);
    fs.copyFileSync(path.join(source,item+'.blend'),path.join(__dirname,item+'.blend'));
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
