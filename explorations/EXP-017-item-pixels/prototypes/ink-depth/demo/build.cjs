// Offline export. The source checkout is read-only. Output stays beside this file.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const sharp=require('sharp');
const {load,reduce,items,ink}=require('../stamps.cjs');
const digest=b=>createHash('sha256').update(b).digest('hex');
const sources=[
  ['index.html','docs/development/tasks/T-066-scene-art/records/2026-12-18-ebb-tide-items/demo.html',
   '0a07f4c877026fe16386352c5bbd3f9239b852d276f8d00fbc9f8f2311e2adb5'],
  ['play.html','workspaces/audiovisual-interaction/ui/audio/ebb-tide.html',
   '1e83a553c8850489a76a495a3894984a6fa821831473f30735ac2c6e1c809143']
];

async function sheet(frames,width,lossless){
  const raw={width,height:frames.length*width,channels:4};
  const bytes=await sharp(Buffer.concat(frames),{raw}).webp({lossless,quality:91,alphaQuality:100}).toBuffer();
  return bytes.toString('base64');
}

async function plates(){
  const atlas={};
  for(const [key,tide] of Object.entries(items)){
    const {texture,span}=await load(key),side=54*span,n=side*7;
    const rack=[];
    // Render the exact study pose once per orientation. Cache all fill heights
    // at native resolution so the game thread never has to draw a mesh.
    for(const turn of span===1?[false]:[false,true]){
      const paint=ink.prepare(key,texture,'ink',0,n,turn);
      const frames=[];
      for(let i=0;i<=54;i++){
        const icon=await reduce(key,paint(i/54),n,side,turn);
        frames.push(await icon.raw().toBuffer());
      }
      rack.push(await sheet(frames,side,true));
    }
    // The large inventory inspection turns only through the painted arc.
    const width=span===1?108:span===2?136:162,poses=[];
    for(let angle=-27;angle<=27;angle+=3){
      const size=width*4;
      const raw=ink.render(key,texture,'ink',angle,0,size);
      poses.push(await (await reduce(key,raw,size,width)).raw().toBuffer());
    }
    atlas[tide]={rack,orbit:await sheet(poses,width,false)};
    console.log(key,rack.length,'mounts × 55 fills, 19 views,',JSON.stringify(atlas[tide]).length,'bytes');
  }
  return atlas;
}

function insert(text,anchor,chunk){
  const pos=text.indexOf(anchor);
  if(pos<0||text.lastIndexOf(anchor)!==pos)throw Error('Missing or repeated anchor '+anchor);
  return text.slice(0,pos)+chunk+text.slice(pos);
}
async function build(root,audio,folder=__dirname,makeArt=plates,makeCode,inputs=sources){
  const pages=inputs.slice(0,audio?2:1).map(([name,file,id])=>{
    const source=fs.readFileSync(path.join(root,file));
    if(digest(source)!==id)throw Error('Changed input '+file);
    return [name,source.toString('utf8')];
  });
  const code=makeCode?makeCode():fs.readFileSync(path.join(__dirname,'live.js'),'utf8').replace(/\r\n/g,'\n');
  const art=JSON.stringify(await makeArt());
  for(const [name,html] of pages){
    let target=insert(html,'<script>\n/* All navigation','<script>\n'+code+'\n</script>\n');
    target=insert(target,'Voyage.prime();\n// A separate choose-your-start drawer.',
      'InkRelics.install('+art+');\n');
    const data=target.replace(/^ +$/gm,'');
    fs.writeFileSync(path.join(folder,name),data);
    console.log(name,Buffer.byteLength(data),digest(data));
  }
}
if(require.main===module){
  if(!process.argv[2])throw Error('node build.cjs <source worktree> [--audio]');
  build(process.argv[2],process.argv.includes('--audio')).catch(e=>{console.error(e);process.exitCode=1;});
}
module.exports={plates,build};
