// Load the same unit conversion, contact mesh, cells and integrator as the game.
// Only this isolated closure exports the geometry. No test hooks enter the Demo.
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../../../../../explorations/EXP-011-scenes');
const read=file=>fs.readFileSync(path.join(root,file),'utf8').replace(/\r\n/g,'\n');
const ink=read('src/ink.js'),body=read('loot/combat-body.js'),mesh=read('loot/mesh-shot.js');
const code=read('loot/fracture.js').replace('return {win,panel,scatter,sound,chip}',
    'return {cells,cut,loose,rim,location,material,segments,splits}');
const {F,B}=Function('location',[
    ink.slice(ink.indexOf('const {cos,'),ink.indexOf('function stroke(')),
    body.match(/^const combatContact=.*$/m)[0],mesh,code,
    'return {F:Fracture,B:BottleLens}'
].join('\n'))({search:''});
const area=polygon=>Math.abs(polygon.reduce((sum,[x,y],i)=>{
  const [X,Y]=polygon[(i+1)%polygon.length];return sum+x*Y-y*X
},0))/2;
const sum=cells=>cells.reduce((n,hull)=>n+area(hull),0);
assert.equal(F.cells.length,31);
assert.ok(F.rim.length>15);
assert.ok(Math.abs(sum(F.cells)-area(F.cut))<1e-6);
assert.ok(Math.abs(sum(F.loose)-area(F.rim))<1e-6);
assert.ok(F.segments.every(s=>s.start>=0&&s.span>0));
assert.ok(F.splits.every(s=>s.start>=0&&s.span>0));
console.log('Full pane and loose-cell areas match their boundaries.',F.rim.length,'exposed edges.');
for(const wide of [false,true]){
  const figures=F.material(wide),r=B.radius(wide),q=Math.PI/2;
  const P=B.placement((x,h,z)=>[r+h,r-x+B.support(q,wide),z],2.46,false,q,wide).project;
  assert.equal(figures.length,70);
  let deviation=0,maxJerk=0,rest=0;
  for(const v of figures){
    const frame=t=>F.location(v,t);
    const initial=frame(0);
    if(!v.small){
      const src=F.loose[v.j].map(p=>P(...p));
      for(const [i,pt] of src.entries()){
        const delta=pt.map((n,k)=>n-v.vertices[i][k]-[initial.x,initial.h,initial.z][k]);
        deviation=Math.max(deviation,Math.hypot(...delta))
      }
    }
    assert.equal(v.hops.length,3);
    for(const hop of v.hops){
      const hit=hop.start+hop.span;
      const before=frame(hit-1e-8),after=frame(hit+1e-8);
      for(const key of ['x','h','z','angle','tilt']){
        const delta=Math.abs(before[key]-after[key]);
        maxJerk=Math.max(maxJerk,delta);assert.ok(delta<.0001,[delta,key,hit,v.j].join(' '))
      }
      assert.ok(Math.abs(2-before.h)<.0001&&Math.abs(2-after.h)<.0001);
      assert.ok(Math.abs(Math.cos(before.tilt))<.001)
    }
    for(let i=0;i<=600;i++){
      const a=frame(i/240);
      assert.ok(a.h>=1.999999&&[a.x,a.h,a.z,a.angle,a.tilt].every(Number.isFinite))
    }
    rest=Math.max(rest,v.start+v.slide);
    assert.deepEqual(frame(2.5),frame(6));
    assert.ok(frame(2.5).still)
  }
  assert.ok(deviation<1e-8&&rest<2.5);
  console.log({wide,panes:figures.filter(v=>!v.small).length,particles:figures.filter(v=>v.small).length,
    samples:figures.length*601,lastRest:rest,initialProjectionError:deviation,maxContactDelta:maxJerk})
}
