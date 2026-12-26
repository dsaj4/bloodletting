// Build a self-contained comparison. Use the reviewed desk, input controller,
// meshes, poses, ink overlay and test recordings verbatim where possible.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8').replace(/\r\n/g,'\n');
const prev=p=>read('../2026-12-17-vessels/'+p);
const patch=(s,a,b)=>{
  const i=s.indexOf(a);
  if(i<0||i!==s.lastIndexOf(a))throw Error('Missing or ambiguous anchor '+a);
  return s.slice(0,i)+b+s.slice(i+a.length)
};
const script=s=>'<script>\n'+s.replace(/<\/script/gi,'<\\/script')+'\n</script>';
const source=prev('index.html');
const input=source.match(/^const Sheet=(.+);$/m);
let sheet=JSON.parse(input[1]);
sheet=patch(sheet,'const stamp=view.paint(q),size=','const stamp=view.paint(q,wet),size=');
// All plates draw from ONE state. Redraw the table, never seek, between finishes.
sheet=patch(sheet,'    Art.duel(matrices(),false,{fx,hover,ended:false});\n    if(window.spare)drawInk(layer);\n    else battleHud();',
  "    drawInk(layer);\n    host.exhibit(document.getElementById('scene'),layer,()=>Art.duel(matrices(),false,{fx,hover,ended:false}));");
sheet=patch(sheet,'  at(0,0,scale*dir,scale,()=>g.drawImage(stamp,-size/2,-size/2,size,size));',
  "  at(0,0,scale*dir,scale,()=>{g.drawImage(stamp,-size/2,-size/2,size,size);spot(stamp,size)});");
sheet=patch(sheet,'function impression(){',read('print.js')+'\nfunction impression(){\n const [start,width]=printSpan(),marks=maskPixels(start,width),inks=localInks[bridge.finish];');
sheet=patch(sheet,'inkG.getImageData(0,0,1024,576)','inkG.getImageData(start,0,width,576)');
sheet=patch(sheet,'for(let j=0,n=0;j<576;j++)for(let i=0;i<1024;i++,n++){',
  'for(let j=0,n=0;j<576;j++)for(let i=start;i<start+width;i++,n++){');
sheet=patch(sheet,'inkG.putImageData(a,0,0);','inkG.putImageData(a,start,0);');
sheet=patch(sheet,'dst[n]=atlas[(u<<10)|(v<<5)|w];','dst[n]=(marks&&marks[k+3]>80?inks:atlas)[(u<<10)|(v<<5)|w];');
sheet=patch(sheet,'function begin(){','function begin(){\n  clearMask();');
// Commit the translucent surface before another rack can batch into the
// same draw. Otherwise small glints at the waterline round differently.
sheet=patch(sheet,'if(!prep)reservoir(s,b,t,true);','if(!prep){reservoir(s,b,t,true);if(s.pool)inkG.getImageData(0,0,1,1)}');
// In close-ups, paint the selected side only. Keep both casters' projectiles
// and effects. Reuse the background up to the exact point just before mounting.
sheet=patch(sheet,'  for(const obj of s.groups)for(const m of obj.parts){\n    const hot=',
  '  if(bridge.slice!=null)saveRack();\n  mountRack(s,b,prep,carried,t,i,foe)\n}\n'+
  'function mountRack(s,b,prep,carried,t,i,foe){\n  for(const obj of s.groups)for(const m of obj.parts){\n    const hot=');
sheet=patch(sheet,'  begin();waitingHand(0);handOnTable(0);\n  for(const s of sides)paintRack(s,prep);',[
  '  const visibleSides=bridge.slice==null?sides:[sides[bridge.slice]];',
  '  if(bridge.reuse){',
  '    const s=visibleSides[0];restoreRack();',
  '    mountRack(s,rack(s),prep,false,t,s.side,!!s.side);',
  '  }else{',
  '    begin();waitingHand(0);handOnTable(0);',
  '    for(const s of visibleSides)paintRack(s,prep);',
  '  }'].join('\n'));
for(const m of sheet.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
// Extend the approved depth pass, keeping the unmodified print as the control.
let depth=prev('surface.js');
depth=patch(depth,'function prepare(mesh,pitch,yaw,cell,wide){','function prepare(mesh,pitch,yaw,cell,wide,style,nr){');
depth=patch(depth,'const Y=new Float32Array(N);',
  'const Y=new Float32Array(N),U=new Float32Array(N),V=new Float32Array(N),Z=new Float32Array(N);');
depth=patch(depth,'D[i]=d;idx[i]=id;tint[i]=l','D[i]=d;idx[i]=id;tint[i]=l;U[i]=nx;V[i]=ny;Z[i]=nz;');
depth=patch(depth,'    const liquid=[];',[
  '    if(style)return Finishes.light({style,nr,board,ctx,data,write,D,idx,tint,Y,U,V,Z,mats,cell,scale,top,bottom,w,h,mid});',
  '    const liquid=[];'].join('\n'));
let forms=prev('forms.js');
forms=patch(forms,'function render(n,cell=100,yaw=.05,turn=false,pitch=.21,age=0){',
  'function render(n,cell=100,yaw=.05,turn=false,pitch=.21,age=0,style=0){');
forms=patch(forms,'n,cell,yaw,turn,pitch,step','n,cell,yaw,turn,pitch,step,style');
forms=patch(forms,'const view=Engraving.prepare(wide&&turn?upright(n):mesh(n,step),pitch,yaw,cell,wide);',
  'const base=wide&&turn?upright(n):mesh(n,step);\n      const view=Engraving.prepare(Ornaments.fit(style,n,base,turn),pitch,yaw,cell,wide,style,n);');
forms=patch(forms,'views.size>84','views.size>272');
const desk=source.indexOf('<script>'),end=source.indexOf('const Sheet=');
if(desk<0||end<=desk)throw Error('Missing engine');
const base=source.slice(desk,end)+'const Sheet='+JSON.stringify(sheet).replace(/</g,'\\u003c')+';\n</script>';
const combined=[read('metalwork.js'),read('finish.js'),depth,forms,read('review.js')].join('\n');
new Function(combined);
let out=patch(read('review.html'),'<!--GAME-->',base+'\n'+script(combined));
const tones=read('../2026-12-17-combat-ui/ink.css').replaceAll('#ink','.stageInk');
out=patch(out,'/*INK*/',tones);
fs.writeFileSync(path.join(__dirname,'index.html'),out);
console.log('T-066 / Four finishes + control · '+Buffer.byteLength(out)+' bytes');
