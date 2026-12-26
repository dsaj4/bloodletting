/* Take the bottle builders directly from the reviewed combat study.
   node tools/bottle-snapshot.cjs        validates the portable source
   node tools/bottle-snapshot.cjs --write  refreshes only this study's copy */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto'),vm=require('node:vm');
const from='../EXP-008-ritual-table/battle-study.js';
const bytes=fs.readFileSync(path.resolve(__dirname,'..',from));
const sha256=createHash('sha256').update(bytes).digest('hex');
const source=bytes.toString('utf8').replaceAll('\r\n','\n');
const target=path.resolve(__dirname,'../loot/combat-body.js');
function section(a,b){
  const i=source.indexOf('\n'+a)+1,j=source.indexOf('\n'+b,i+1);
  assert(i>0&&j>i,'missing block '+a+' to '+b);
  return source.slice(i,j).trimEnd()
}
const lines=source.split('\n');
const line=key=>{
  const list=lines.filter(l=>l.trimStart().startsWith(key));
  assert.equal(list.length,1,'input '+key);return list[0].trim()
};
const viewport=section('const PI=Math.PI,TAU','let S=4,W=');
const vectors=section('function quad(a,b,c,d','function shellMesh()');
const glass=section('function shellMesh()','function rear()');
const fittings=section('function neck()','function patinaMap(foe)');
const coat=section('function patinaMap(foe)','const slabs=');
const audit=topology();
assert.equal(audit.geometry,'005a2df8b8404eb9ec39fee33816a8aeef0b89fecdbdff0204f3b546c3a0b830',
  'Geometry changed since the combat bottle was selected. Review the new mesh before refreshing.');
const code=[
  '// Generated inside EXP-011 by tools/bottle-snapshot.cjs. Source is read-only.',
  '// '+from+' SHA-256 '+sha256,
  'const combatContact='+JSON.stringify(audit.contact)+';',
  'function createCombatBody(samples){',
  "'use strict';",
  line('const state={yaw:'),line('const settings={amber:'),'let g;',
  section('let seed;','function broadUrn('),line('function dot(c,x,y,'),
  section('const carbon=', 'function lingering()'),viewport,
  'const S=samples,W=224*S,H=232*S,N=W*H;',
  line('const plate=(w,h)'),line('const tile=plate(W,H)'),
  'const frame=tileG.createImageData(W,H),buf=frame.data;',
  section('const opaque=new Uint8ClampedArray','function quad(a,b,c,d'),
  vectors,glass,section('function rear()','function items(foe)'),
  section('function backboard(pieces','function stand('),
  fittings,coat,
  'function draw(pose,foe,insideGlass){',
  '  [A,B,C,D]=pose;half=settings.width/2;enemy=foe;',
  '  near.fill(-10000);far.fill(10000);depth.fill(-10000);',
  '  tag.fill(0);opaque.fill(0);seed=3726;',
  '  shellMesh();rear();',
  '  insideGlass({billboard,backboard,prism,S,W,H,N,TX,TY,near,far,depth,opaque,tag});',
  '  neck();ironwork();glassPass();',
  '  return tile',
  '}',
  'return {draw,TX,TY,S,sha256:"'+sha256+'"}',
  '}', ''
].join('\n');
// Count triangles from the model's own emitters, before applying a camera.
// This pass also detects unintentional changes to geometry or materials.
function topology(){
  const begin='const {PI,cos,sin,abs,pow}=Math,TAU=2*PI,A=1,B=0,C=1,D=0,half=39;\n'+
    section('const clamp=x=>','function faded(')+'\n'+
    'let count=0;const project=(x,y,z)=>[x,y,z];function tri(a,b,c,m,k){collect(a,b,c,m,k);count++}\n';
  const hash=createHash('sha256'),bounds=[[Infinity,-Infinity],[Infinity,-Infinity],[Infinity,-Infinity]];
  const points=[];
  const collect=(a,b,c,m,k)=>{
    points.push(a,b,c);
    for(const p of [a,b,c])p.forEach((v,i)=>{
      assert(Number.isFinite(v));bounds[i][0]=Math.min(bounds[i][0],v);bounds[i][1]=Math.max(bounds[i][1],v)
    });
    hash.update(JSON.stringify([a,b,c,m,k]))
  };
  const cumulative=vm.runInNewContext([begin,vectors,glass,fittings,
    ';[shellMesh,neck,ironwork].map(f=>{f();return count})'].join('\n'),{collect},{timeout:5000});
  const extremes=new Set();
  for(let i=0;i<=180;i++){
    const t=i*Math.PI/360,sn=Math.sin(t),cs=Math.cos(t);
    let best=-Infinity,who;
    for(const [x,y] of points){
      const h=Math.abs(x)*sn+y*cs;
      if(h>best){best=h;who=[Math.abs(x),y]}
    }
    extremes.add(JSON.stringify(who))
  }
  const contact=Array.from(extremes,pt=>JSON.parse(pt));
  return {contact,shell:cumulative[0],neck:cumulative[1]-cumulative[0],iron:cumulative[2]-cumulative[1],
          total:cumulative[2],bounds,geometry:hash.digest('hex')}
}
new vm.Script(code);
if(process.argv.includes('--write'))fs.writeFileSync(target,code);
assert.equal(fs.readFileSync(target,'utf8').replaceAll('\r\n','\n')===code,true,'offline copy is stale');
console.log({sha256,...audit,contact:audit.contact.length})
