// Rebuild only the two local previews beside this file. No shared build steps.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const sharp=require('sharp');
const root=process.argv[2];
if(!root)throw Error('node build.cjs <source worktree> [--audio]');
const source=[
  ['index.html','docs/development/tasks/T-066-scene-art/records/2026-12-18-ebb-tide-items/demo.html',
   'c24a8b8455a3f8dd719ed665eeaf7c906350c146900abc6d7e50e09316cef28f'],
  ['play.html','workspaces/audiovisual-interaction/ui/audio/ebb-tide.html',
   '4d67269aadb45a226438c1da64e5c86a3daab3870d941fa6786cfaa7bb692bc9']
];
const read=(...p)=>fs.readFileSync(path.join(...p));
const hash=b=>createHash('sha256').update(b).digest('hex');
function pinned([name,file,id]){
  const b=read(root,file);
  if(hash(b)!==id)throw Error(file+' does not match the reviewed input '+id);
  return [name,b.toString('utf8')];
}
async function plates(){
  const rows={};
  for(const [tide,id] of [[18,'lamp'],[28,'axe'],[34,'bell'],[47,'crab'],[53,'whale']]){
    const image=key=>read(__dirname,'../foundry/plates',id+'-'+key+'.webp');
    // A single smaller, 36-view sheet for rotation in the game's item inspector.
    const orbit=await sharp(image('empty-orbit')).resize(864,864).webp({quality:85}).toBuffer();
    rows[tide]=[image('empty-icon'),image('full-icon'),orbit].map(b=>b.toString('base64'));
  }
  return JSON.stringify(rows);
}
function insert(s,anchor,before){
  const i=s.indexOf(anchor);
  if(i<0||s.lastIndexOf(anchor)!==i)throw Error('Ambiguous integration point '+anchor);
  return s.slice(0,i)+before+s.slice(i);
}
(async()=>{
  const originals=source.slice(0,process.argv.includes('--audio')?2:1).map(pinned);
  const art=await plates();
  const code=read(__dirname,'five.js').toString('utf8').replace(/\r\n/g,'\n');
  for(const [name,html] of originals){
    // Two insertions leave the original cards, simulation, campaign and duel iframe intact.
    const before='<script>\n'+code+'\n</script>\n';
    let target=insert(html,'<script>\n/* All navigation',before);
    target=insert(target,'Voyage.prime();\n// A separate choose-your-start drawer.',
      'FiveRelics.install('+art+');\n');
    const output=target.replace(/^ +$/gm,'');
    fs.writeFileSync(path.join(__dirname,name),output);
    console.log(name,Buffer.byteLength(output),hash(output));
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
