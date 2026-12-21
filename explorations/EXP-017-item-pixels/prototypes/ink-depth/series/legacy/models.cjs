'use strict';
// Blender receives the same meshes and painted atlases used for the WebP strips.
const {cards,sculpt}=require('./build.cjs');
const path=require('node:path'),sharp=require('sharp');
(async()=>{
  for(const card of cards){
    const {body,texture}=await sculpt(card);
    const {width,height,data}=texture;
    await sharp(data,{raw:{width,height,channels:4}}).png()
      .toFile(path.join(process.argv[2],card.id+'.png'));
    body.atlas=card.id;
    body.title=card.id+' · '+card.name;
    console.log(JSON.stringify([card.id,body]));
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
