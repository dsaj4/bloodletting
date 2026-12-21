'use strict';
// Stream one body at a time to the shared Blender authoring script.
const {read,entries}=require('./build.cjs');
const {carvings}=require('./relief.cjs');
(async()=>{
  for await(const {letter,card,body} of carvings(entries(read('index.html')))){
    body.atlas=letter;
    body.title=card.id+' · '+card.name;
    console.log(JSON.stringify([card.id,body]));
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
