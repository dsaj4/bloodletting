'use strict';
// Change only line size, preserving the actual 8A hero and the same
// opportunities. These marked/unmarked pairs are explanatory controls,
// not two offers available to the player on the same visit.
const J=require('./width-clock.cjs');
const {assert,B,play,eligible,first,test,clocks,count,round,dist}=J;
const edge=11.375;
function compare(i){
  const actual=play(i),b=actual.report,s=b.spec,ops=clocks(i)['8A'];
  const out=[0,1].map(extra=>{
    const t0=7+extra/2;
    const ts=ops.filter(t=>t>=t0);
    const f=B.fight({...s,extra},B.enemy('boss'));
    for(const t of ts){
      f.advance(t);
      if(f.done)break;
      const g=f.me.groups.find(B.full);
      if(g)assert(f.click(g.id));
      if(f.done)break;
    }
    assert(f.done&&f.win);
    if(s.extra===extra){
      assert.equal(round(f.me.hp),round(b.left));
      assert.equal(round(f.t),round(b.t));
    }
    const times=f.events.filter(e=>e.type==='fire'&&!e.side).map(e=>e.t);
    const ready=f.events.filter(e=>e.type==='ready'&&!e.side&&e.t>ts[0]).map(e=>e.t);
    const later=ts.filter(t=>t>=ts[0]+3-1e-8);
    const claws=f.events.filter(e=>e.type==='fire'&&e.side&&[4,6].includes(e.uid));
    assert.equal(times.length,3);
    assert.equal(ready.length,2);
    assert(ready.every(t=>Math.abs(t-ts[0]-3)<1e-7));
    assert.deepEqual(times.map(round),[ts[0],...later.slice(0,2)].map(round));
    assert.equal(claws.length===0,later[1]<edge);
    return {extra,beat:claws.length===0,ts:times.map(round),margin:round(edge-later[1])};
  });
  return {i,tag:s.extra,out,actual:out[s.extra],pair:out.map(x=>x.beat?1:0).join('')};
}
function run(arr){
  const v=eligible(arr).map(compare);
  const log=x=>console.log(JSON.stringify(x));
  log({pairs:count(v.map(x=>x.pair)),first:v.find(x=>x.pair==='10'),margin:[0,1].map(j=>dist(v.map(x=>x.out[j]),'margin'))});
  log({tag:count(v.map(x=>x.tag+'-'+x.pair)),near:v.filter(r=>Math.abs(r.actual.margin)<=.1).map(x=>[x.i,x.actual.margin])});
}
if(require.main===module)run(process.argv.includes('--test')?test:first);
module.exports={compare,run};
