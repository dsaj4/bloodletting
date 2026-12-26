// T-066, standalone heart proof. Extend the approved table in memory. The
// battle rules, item meshes, prints, UI and recorded moves are pulled verbatim.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8').replace(/\r\n/g,'\n');
const prev=f=>read('../2026-12-17-in-glass/'+f);
const template=prev('index.html'),viewer=prev('review.js').trim();
const raw=template.match(/^const Sheet=(.+);$/m);
const a=template.indexOf('<script>'),b=template.indexOf(viewer);
if(!raw||a<0||b<=a)throw Error('Missing desk or viewer');
let desk=JSON.parse(raw[1]);
function sub(from,to){
  const i=desk.indexOf(from);
  if(i<0||i!==desk.lastIndexOf(from))throw Error('Missing or repeated anchor: '+from.slice(0,64));
  desk=desk.slice(0,i)+to+desk.slice(i+from.length)
}
function before(needle,code){sub(needle,code+'\n'+needle)}
// Extend the main heart only. The separate hand-off at the start of EXP-011 stays untouched.
const split=desk.indexOf('const arrival=(()=>{\nconst reliquary=(()=>{');
if(split<0)throw Error('Missing hand-off');
const rest=desk.slice(split);
desk=desk.slice(0,split);
before('function heartPass(x,side,t){',read('sculpt.js'));
sub('return {heart:heartPass,cast:castPass};','return {heart:heartPass,cast:castPass,specimen};');
before('    const s=palette[m][Math.max(0,Math.min(255,Math.round((q+grain*.0016)*5)*48))];',
  '    if(living)q=engrave(q,m,nx,ny,nz,i,j,z,edge,back,gloss,grain);');
sub('    const f=film[n],tag=facet[n],bump=tag%4;',
  '    const f=film[n],tag=facet[n],bump=tag%4;\n    if(living){[R,G,B,alpha]=vitreous(n,i,j,f,R,G,B,alpha,tag)}else{');
sub('   const p=n*4;rgba[p]=R;rgba[p+1]=G;rgba[p+2]=B;rgba[p+3]=alpha;',
  '   }\n   const p=n*4;rgba[p]=R;rgba[p+1]=G;rgba[p+2]=B;rgba[p+3]=alpha;');
desk+=rest;
before('const lifeSheets=new Map();',read('heart-pass.js'));
before('  // Cache actual 3D contractions by phase.',`  if(bridge.recut){
    newHeart(s,t,damage,x);
    surround(true);
  }else{`);
sub("  if(s.heart===2)for(const f of [-1,1])line('#a88765',1.1,'M'+(x+f*21)+' 25l'+f+' 12 '+(-f*6)+' 8');",
    "  if(s.heart===2)for(const f of [-1,1])line('#a88765',1.1,'M'+(x+f*21)+' 25l'+f+' 12 '+(-f*6)+' 8');\n  }");
// The physical outlet is pinned to its own route even at maximum contraction.
before('  const lip=from?Math.min(y-1,oy+b.b*.39):Math.min(y-1,oy+(s.heart===1?29:11));',
  '  if(bridge.recut&&!from){ox+=s.heart===1?sign*anatomy.fork:0;oy=anatomy.mouth}');
sub('  const speed=.72+.23*q,rad=Math.min(2.54,.43+Math.sqrt(q)*.72);',
`  const speed=.72+.23*q,rad=bridge.recut&&!from
    ?Math.min(3.1,.37+q*.592+(s.heart===2&&t%6>=4.5?.39:0))
    :Math.min(2.54,.43+Math.sqrt(q)*.72);`);
// The triptych only needs the region down to the near side of the lip.
before('  const sign=from?Math.sign(col-from):Math.sign(col-(s.w+1)/2);','  if(lipOnly&&from)return;');
before('      const v=k/(dist*3),wave=sin(phase*5-13*v);','      if(lipOnly&&lip+k/3>86)break;');
sub('  for(let i=0;i<wetCount;i++){\n    const n=visible[i];\n    if(n<lip.length){',
    '  for(let i=0;i<wetCount;i++){\n    const n=visible[i];\n    if(lipOnly&&n>W*(TY+14)*S)continue;\n    if(n<lip.length){');
before('return {atlasOld,layout,icons,duel,enter,intro,skip,get arriving(){return arriving},','temper();');
sub('function impression(){\n const [start,width]=printSpan(),marks=maskPixels(start,width),inks=localInks[bridge.finish];\n const a=inkG.getImageData(start,0,width,576),src=a.data,dst=new Uint32Array(src.buffer);\n for(let j=0,n=0;j<576;j++)for(let i=start;i<start+width;i++,n++){',
`function impression(upper=false){
 const [start,width]=upper?[168,216]:printSpan(),marks=upper?null:maskPixels(start,width),inks=localInks[bridge.finish];
 const height=upper?162:576;
 const a=inkG.getImageData(start,0,width,height),src=a.data,dst=new Uint32Array(src.buffer);
 for(let j=0,n=0;j<height;j++)for(let i=start;i<start+width;i++,n++){`);
sub(' inkG.putImageData(a,start,0);',' if(upper)return a;\n inkG.putImageData(a,start,0);');
sub('return {atlasOld,layout,icons,duel,enter,intro,skip,get arriving()', 'return {atlasOld,layout,icons,duel,enter,intro,skip,portrait,upperRack,get arriving()');
before('  host.connect({select,seek,toggle,version,prior:Art.atlasOld});',read('triptych.js'));
sub('host.connect({select,seek,toggle,version,prior:Art.atlasOld});','host.connect({select,seek,toggle,version,folio});');
for(const m of desk.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
const head=template.slice(a,b).replace(raw[0],()=> 'const Sheet='+JSON.stringify(desk).replace(/</g,'\\u003c')+';')+'</script>';
const output=read('review.html').replace('<!--GAME-->',()=>head).replace('<!--REVIEW-->',()=>'<script>\n'+read('review.js')+'\n</script>');
for(const m of output.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
fs.writeFileSync(path.join(__dirname,'index.html'),output);
console.log('Bloodletting · Three hearts + glass · '+Buffer.byteLength(output)+' bytes');
