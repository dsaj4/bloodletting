'use strict';
// Only positions vary. Derive the real three pieces once from a full playthrough.
const {B,route,plans,assert,round,brief}=require('./path.cjs');
const {example}=require('./path-batch.cjs');
const c=example('early',8),spec=route(c,plans[41]).battles[2].spec;
const box=B.bottles[spec.bottle];
function positions(p){
  const list=[{...p,x:0,y:0,r:0}];
  for(let y=1;y<=box.h;y++)for(let x=1;x<=box.w;x++)for(let r=0;r<=(p.uid===2?1:0);r++){
    const q={...p,x,y,r};
    if(B.fits(q,[],box))list.push(q);
  }
  return list;
}
function simulate(items,times){
  const f=B.fight({...spec,items},B.enemy('rush'));
  for(const t of times){
    f.advance(t);if(f.done)break;
    const [g]=f.me.groups.filter(B.full).sort((a,b)=>b.hit-a.hit||a.id-b.id);
    if(g)assert(f.click(g.id));
    if(f.done)break;
  }
  assert(f.done);
  return f;
}
function scan(){
  let checked=0,won=0,three=0;
  const [blades,hammers,fangs]=spec.items.map(positions),records={};
  for(const a of blades)for(const b of hammers){
    if(b.x&&!B.fits(b,[a],box))continue;
    for(const d of fangs){
      if(d.x&&!B.fits(d,[a,b],box)||!a.x&&!b.x&&!d.x)continue;
      checked++;
      const f=simulate([a,b,d],plans[41]);
      if(!f.win)continue;
      won++;
      if(a.x&&b.x&&d.x)three++;
      const key=[round(f.t),round(f.me.hp)].join('/');
      const pos=Object.fromEntries([a,b,d].filter(p=>p.x).map(p=>[p.uid,[p.x,p.y,p.r]]));
      if(!records[key])records[key]={count:0,pos};
      records[key].count++;
    }
  }
  for(const [k,{pos}] of Object.entries(records)){
    const r=route({...c,rush:()=>pos},plans[41]);
    const t=brief(r)[2];assert.equal(t[3]+'/'+t[2],k);
  }
  return {checked,won,three,records};
}
if(require.main===module)console.log(JSON.stringify(scan()));
module.exports={scan,simulate};
