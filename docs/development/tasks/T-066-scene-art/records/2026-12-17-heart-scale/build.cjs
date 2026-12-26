// Read the accepted T-066 heart shapes and the T-041 desk from the last
// standalone proof. Reframe during projection. Do not resize finished art.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8').replace(/\r\n/g,'\n');
const prev=f=>read('../2026-12-17-heart-forms/'+f);
const template=prev('index.html'),viewer=prev('review.js').trim();
const raw=template.match(/^const Sheet=(.+);$/m);
const a=template.indexOf('<script>'),b=template.indexOf(viewer);
if(!raw||a<0||b<=a)throw Error('Previous review not found');
let d=JSON.parse(raw[1]);
function sub(from,to){
  const i=d.indexOf(from);
  if(i<0||d.lastIndexOf(from)!==i)throw Error('Ambiguous or missing anchor: '+from.slice(0,85));
  d=d.slice(0,i)+to+d.slice(i+from.length)
}
function section(first,end,value){
  const i=d.indexOf(first),j=d.indexOf(end,i);
  if(i<0||j<i)throw Error('Missing range '+first);
  sub(d.slice(i,j),value)
}
// Keep the three-dimensional renderer. Increase its sampling density with
// the footprint, so the final ink always breaks at the table's native pixel.
sub("  const key=pose.key+'/'+angle+'/'+large;",`  const density=large?3.5:2*bridge.view.factor*bridge.view.zoom;
  const key=pose.key+'/'+angle+'/'+density;`);
sub('  const img=large?plate(294,232):plate(176,148),old=g;\n  g=img.getContext(\'2d\');\n  const density=large?3.5:2;',
    "  const img=large?plate(294,232):plate(Math.ceil(44*density)*2,Math.ceil(74*density)),old=g;\n  g=img.getContext('2d');");
sub('  g.drawImage(pressing(pose,0,false),x-44,0,88,74)',`  const img=pressing(pose,0,false),ratio=bridge.view.factor*bridge.view.zoom*2;
  g.drawImage(img,x-img.width/(2*ratio),0,img.width/ratio,img.height/ratio)`);
// Remove the previous portrait inspection pass. Only full battle views are used.
section('function portrait(s,t,damage,angle){','const lifeSheets=new Map();','const lipOnly=false;\n');
section('  // Three advanceable, unmodified combats.', '    controls();requestAnimationFrame(tick)', '    host.connect({select,seek,toggle,version,fit});\n');
sub('temper();\nreturn {atlasOld,layout,icons,duel,enter,intro,skip,portrait,upperRack,get arriving()', 'return {atlasOld,layout,icons,duel,enter,intro,skip,get arriving()');
// The chains, the body, and both passes of every heart effect pivot around the
// same mouth. Blood still arrives at the actual cells on the existing planes.
sub('  for(const s of sides){core(s,t);info(s,prep)}',`  for(const s of sides){
    const {factor,mouth}=bridge.view,x=s.side?right.x:left.x;
    scope(()=>{
      g.translate(x,mouth);g.scale(factor,factor);g.translate(-x,-mouth);
      core(s,t)
    });
    info(s,prep)
  }`);
sub('sign*anatomy.fork:0;oy=anatomy.mouth','sign*anatomy.fork*bridge.view.factor:0;oy=anatomy.mouth');
sub('const endX=j.x-32*d,endY=mid?j.base-j.h*h.pool/h.maxV-3:37;',
    'const endX=j.x-32*d*(mid?1:bridge.view.factor),endY=mid?j.base-j.h*h.pool/h.maxV-3:bridge.view.heartY(37);');
// Re-ink the individual hexagons at their new radius. Keep the crisp outer stair.
sub('const hexDisk=plate(35,35),cellContext=hexDisk.getContext(\'2d\'),cellPixels=cellContext.createImageData(35,35);',
    "const hexDisk=plate(49,49),cellContext=hexDisk.getContext('2d'),cellPixels=cellContext.createImageData(49,49);");
sub(' const size=.68+.32*amount;', ' const size=(.68+.32*amount)*bridge.view.factor*bridge.view.zoom;');
sub('const px=((v+17)*35+17+u)*4,rgb=shieldTones[c];','const px=((v+24)*49+24+u)*4,rgb=shieldTones[c];');
sub('g.drawImage(hexDisk,Math.round(x*m.a+m.e)-17,Math.round(y*m.d+m.f)-17);',
    'g.drawImage(hexDisk,Math.round(x*m.a+m.e)-24,Math.round(y*m.d+m.f)-24);');
// Change the set at its source, preserving darkness above the tabletop.
sub(' const k=[settings.space,settings.wood,settings.ornament,settings.pitch,state.yaw].join(\'/\');',
    " const k=[settings.space,settings.wood,settings.ornament,settings.pitch,state.yaw,bridge.view.percent].join('/');");
sub(' grainWood();\n scratchCircle(right);scratchCircle(left);',
     ` const {zoom,dy}=bridge.view;
 g.save();g.translate(0,(left.foot+dy)*zoom-left.foot);grainWood();g.restore();
 g.save();g.translate(256*(1-zoom),dy*zoom);g.scale(zoom,zoom);
 scratchCircle(right);scratchCircle(left);g.restore();`);
sub('  setup(inkG);g.imageSmoothingEnabled=true;\n  g.drawImage(setplate,0,0,WIDTH,HEIGHT)\n}',
    '  backdrop();setup(inkG);g.imageSmoothingEnabled=true;\n  g.drawImage(setplate,0,0,WIDTH,HEIGHT);\n  const {zoom,dy}=bridge.view; g.translate(256*(1-zoom),dy*zoom);g.scale(zoom,zoom)\n}');
sub('function backdrop(){', 'const scenes=new Map();\nfunction backdrop(){');
sub(' if(k===sceneryKey)return;',` if(k===sceneryKey)return;
 if(scenes.has(k)){
   wood.resetTransform();wood.drawImage(scenes.get(k),0,0);sceneryKey=k;return
 }`);
sub(' g=prev;sceneryKey=k;',` g=prev;sceneryKey=k;
 if([100,120,140,160].includes(bridge.view.percent)){
   const bg=plate(setplate.width,setplate.height);
   bg.getContext('2d').drawImage(setplate,0,0);scenes.set(k,bg)
 }`);
// Plates and hits share the same projected layout. Event origins stay in
// table coordinates so changing scale in flight cannot translate a bolt twice.
sub('function layout(s,i=s.side){\n  const b=rack(s,i),k=pxScale;',`function layout(s,i=s.side,local=false){
  const zoom=local?1:bridge.view.zoom,dx=800*(1-zoom),dy=local?0:bridge.view.offset;
  const b=rack(s,i),k=pxScale*zoom;`);
sub('return {side:i,x:b.x*k,left:b.left*k,top:', 'return {side:i,x:b.x*k+dx,left:b.left*k+dx,top:');
sub('top:b.top*k,bottom:b.base*k,tile:b.a*k,tileY:b.b*k,\n    w:b.w*k,h:b.h*k,X:j=>k*b.X(j),Y:j=>k*b.Y(j)',
    'top:b.top*k+dy,bottom:b.base*k+dy,tile:b.a*k,tileY:b.b*k,\n    w:b.w*k,h:b.h*k,X:j=>k*b.X(j)+dx,Y:j=>k*b.Y(j)+dy');
sub('const s=e.side?f.foe:f.me, l=Art.layout(s),obj=s.byId[e.uid];',
    'const s=e.side?f.foe:f.me, l=Art.layout(s,s.side,true),obj=s.byId[e.uid];');
sub('const x=s.side?1340:260,hp=Math.max(0,s.hp),k=hp/s.max;',`const {readX,readY}=host.view;
    const x=s.side?1340+readX:260-readX,hp=Math.max(0,s.hp),k=hp/s.max;`);
sub("at(x,88,'heart'", "at(x,88+readY,'heart'");
sub("at(x,133,'rates'", "at(x,133+readY,'rates'");
sub('const x=s.side?1009:591,rows=new Map();','const x=s.side?1009-host.view.hitX:591+host.view.hitX,rows=new Map();');
sub('at(x,82-39*d+33*slot++','at(x,82-28*host.view.lift-(39-12*host.view.lift)*d+33*slot++');
sub('    if(checking)content+=inspect(hover);',`    if(checking)content+=inspect(hover);
    layer.style.setProperty('--strip',host.view.strip+'px');`);
sub('height:92px;width:100%;display:flex;align-items:center;justify-content:center;gap:31px;',
    'height:var(--strip,92px);width:100%;display:flex;align-items:center;justify-content:center;gap:31px;');
// Each synchronized tile reprojects one and the same simulation snapshot.
sub("    drawInk(layer);\n    host.exhibit(document.getElementById('scene'),layer,()=>Art.duel(matrices(),false,{fx,hover,ended:false}));",
    "    host.exhibit(document.getElementById('scene'),layer,()=>{drawInk(layer);Art.duel(matrices(),false,{fx,hover,ended:false})});");
for(const m of d.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
const ink=d.slice(d.indexOf('#ink{position:absolute'),d.indexOf('</style>',d.indexOf('#ink{position:absolute'))).replaceAll('#ink','.ink');
if(!ink.includes('.ink .plates'))throw Error('Missing UI');
const head=template.slice(a,b).replace(raw[0],()=> 'const Sheet='+JSON.stringify(d).replace(/</g,'\\u003c')+';')+'</script>';
const output=read('review.html').replace('/*INK*/',()=>ink).replace('<!--GAME-->',()=>head)
  .replace('<!--REVIEW-->',()=>'<script>\n'+read('stage.js')+'\n'+read('review.js')+'\n</script>');
for(const m of output.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
fs.writeFileSync(path.join(__dirname,'index.html'),output);
console.log('T-066 · Heart scale · '+Buffer.byteLength(output)+' bytes');
