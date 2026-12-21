'use strict';
const fs=require('node:fs'),path=require('node:path');
const sharp=require('sharp');
const assert=require('node:assert/strict');
const {createCanvas,ImageData}=require('@napi-rs/canvas');
const {load,reduce,items:prior,ink}=require('../stamps.cjs');
const guide=require('./guide.json');
const items=Object.fromEntries(Object.entries(guide).map(([key,v])=>[key,v.id]));
const {build}=require('../demo/build.cjs');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8').replace(/\r\n/g,'\n');
function code(){
  const live=read('../demo/live.js');
  const gate=live.slice(0,live.indexOf('  // Match the four-pixel'));
  return require('./start.cjs').inject(gate)+read('rewards.js')+read('liquid.js')+
    live.slice(live.indexOf('  function install('));
}

// The editable source and the study page keep their original pivots and artwork.
// Move the painted bevel, glass and three studs together without stretching the edge.
function fitted(){
  const models=JSON.parse(JSON.stringify(require('../mesh.js')));
  for(const part of models.axe.parts.filter(p=>/^(Porthole|Rivet )/.test(p.name))){
    for(const face of part.faces)for(const v of face.slice(0,3)){
      v[0]=260+1.55*(v[0]-260);
      v[1]=168+1.55*(v[1]-128);
    }
  }
  models.whale.parts=models.whale.parts.filter(p=>p.name!=='Stopper');
  return Object.assign(models,require('./sculpt.cjs')());
}

// Top lip sits on the grid, never on a rotating UV. A dark ferrule runs behind
// the plate to its first solid pixel. Leave the mouth open for the flow overlay.
function socket(g,x,contact){
  g.save();g.translate(x,0);
  function face(colour,...points){
    g.fillStyle=colour;g.beginPath();
    for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
    g.closePath();g.fill();
  }
  const end=contact+3;
  face('#120e13',-7,1,6,1,6,4,3,7,3,end,-3,end,-3,7,-7,4);
  face('#7c4830',-5,3,5,3,2,6,2,end,-2,end,-2,6);
  face('#df9f52',-5,3,1,4,-1,6,-1,end,-2,end,-2,6);
  face('#f2c680',-6,1,5,1,5,3,1,5,-4,4,-6,3);
  face('#8f5638',2,1,5,1,5,3,1,5,0,4);
  face('#181216',-4,2,4,2,2,3.5,-3,3.5);
  face('#fff2b7',-6,1,-2,1,-3,2.5,-6,3);
  if(end>10){
    face('#dea455',-2,7,2,7,2,8,-2,8);
    face('#211419',-3,end-6,3,end-6,4,end,-4,end);
    face('#965131',-2,end-5,2,end-5,3,end,-3,end);
    face('#f9ce81',-2,end-5,1,end-5,-1,end-4,-2,end-2);
  }
  g.restore();
}
function mount(data,side,w,h,connector){
  const art=createCanvas(side,side),dst=createCanvas(w,h),g=dst.getContext('2d');
  art.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data),side,side),0,0);
  const sx=(side-w)/2,sy=(side-h)/2;
  let first=h;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(data[((sy+y)*side+sx+x)*4+3]>80)first=Math.min(y,first);
  }
  const inset=Math.max(0,6-first),bottom=h;
  g.imageSmoothingQuality='high';
  g.drawImage(art,sx,sy,w,h,0,inset,w,bottom-inset);
  const pixels=g.getImageData(0,0,w,h).data;
  g.globalCompositeOperation='destination-over';
  const ports=createCanvas(w*3,h*3),p=ports.getContext('2d');p.scale(3,3);
  for(let x=27;x<w;x+=54){
    let y=0;
    while(y<h&&pixels[(y*w+x)*4+3]<128)y++;
    assert.ok(y<h,'unconnected mouth at '+x);
    if(connector)connector(p,x,y,socket,pixels,w);
    else socket(p,x,y);
  }
  g.drawImage(ports,0,0,w,h);
  return Buffer.from(g.getImageData(0,0,w,h).data);
}
async function pack(frames,width,height,lossless){
  const raw={width,height:frames.length*height,channels:4};
  const bytes=await sharp(Buffer.concat(frames),{raw}).webp({lossless,quality:91,alphaQuality:100}).toBuffer();
  return bytes.toString('base64');
}
async function plates(){
  const atlas={},previous=global.InkModels;
  const models=global.InkModels=fitted();
  try{
    for(const [key,tide] of Object.entries(items)){
      const image=path.join(__dirname,prior[key]?'../art':'art',key+'.png');
      const {texture,span}=await load(key,models[key],image),side=54*span,n=side*7;
      const rack=[],model=models[key];
      const paint=ink.prepare(key,texture,'ink',0,n);
      const pair=[paint(0),paint(1)];
      for(const turn of span===1?[false]:[false,true]){
        const w=54*(turn?model.rows:model.cols),h=54*(turn?model.cols:model.rows);
        const images=[];
        for(const raw of pair){
          const icon=await reduce(key,raw,n,side,turn);
          images.push(mount(await icon.raw().toBuffer(),side,w,h));
        }
        rack.push(await pack(images,w,h,true));
      }
      const width=[0,108,136,162][span],poses=[];
      for(let angle=-27;angle<=27;angle+=3){
        const size=width*4;
        const raw=ink.render(key,texture,'ink',angle,0,size);
        poses.push(await (await reduce(key,raw,size,width)).raw().toBuffer());
      }
      atlas[tide]={rack,orbit:await pack(poses,width,width,false)};
      console.log(key,rack.length,'mounts × 2 endpoints, 19 views,',JSON.stringify(atlas[tide]).length,'bytes');
    }
    return atlas;
  }finally{global.InkModels=previous;}
}
if(require.main===module){
  if(!process.argv[2])throw Error('node build.cjs <source worktree> [--audio]');
  build(process.argv[2],process.argv.includes('--audio'),__dirname,plates,code)
    .catch(e=>{console.error(e);process.exitCode=1;});
}
module.exports={code,plates,fitted,mount,pack};
