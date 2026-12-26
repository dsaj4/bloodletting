'use strict';
// Remove just the big cannon's 60% on-hit spill in one private fight.
// Keep the shot, 17 damage, subsequent claws and their own spill.
// Never mutate the cards, the run or the original foe specification.
const C=require('./width-clock.cjs');
const {B,assert,clocks,plans,play,first,test,eligible,dist,round,count}=C;
function replay(spec,ts,noSpill){
  const f=B.fight(spec,B.enemy('boss'));
  const g=f.foe.byId[2];
  assert.equal(g.spill,.6);
  if(noSpill)g.spill=0;
  for(const t of ts){
    f.advance(t);
    if(f.done)break;
    const next=f.me.groups.find(B.full);
    if(next)assert(f.click(next.id));
    if(f.done)break;
  }
  assert(f.done);
  const shot=f.events.find(e=>e.side&&e.type==='fire'&&e.uid===2);
  assert.equal(shot.t,9.5);assert.equal(shot.damage,17);
  assert.equal(shot.flood,noSpill?0:10);
  const fires=f.events.filter(e=>!e.side&&e.type==='fire');
  const later=f.events.filter(e=>!e.side&&e.type==='ready'&&e.t>fires[0].t);
  const ready=later.find(e=>e.uid===4);
  const start=f.events.find(e=>!e.side&&e.type==='sub'&&e.on&&e.uid===4);
  return {win:f.win,time:round(f.t),left:round(f.me.hp),seq:fires.map(e=>round(e.t)),
    full:later.filter(e=>Math.abs(e.t-fires[0].t-3)<1e-7).length===2,
    sub:start&&round(start.t),ready:ready&&round(ready.t)};
}
function audit(batch){
  const ids=eligible(batch);
  for(const key of ['wide','fast']){
    const rows=ids.map(i=>{
      const r=play(i,plans[key]),b=r.report,s=b.spec;
      const ts=clocks(i)['8A'].filter(t=>key==='fast'||t>=7+s.extra/2);
      const a=replay(s,ts,false),z=replay(s,ts,true);
      assert.equal(a.win,b.win);assert.equal(a.time,round(b.t));assert.equal(a.left,round(b.left));
      if(key==='wide'){
        assert(a.full&&z.full);
        assert.deepEqual(z,a);
      }
      return {i,a,z};
    });
    const stats=k=>{
      const a=rows.map(r=>r[k]),won=a.filter(v=>v.win);
      return {win:won.length,time:dist(won,'time'),full:a.filter(v=>v.full).length,
        sub:count(a.map(v=>String(v.sub)).filter(s=>key==='fast')),
        ready:dist(a.filter(v=>v.ready!=null),'ready')};
    };
    console.log(JSON.stringify({key,n:rows.length,base:stats('a'),noSpill:stats('z'),example:rows[0]}));
  }
  // At exactly 14 L initial water and zero injection, 6 L more comes
  // from the heart in the next 3 s. The pool ends exactly empty.
  for(const extra of [0,1]){
    const spec=play(ids[0]).report.spec;
    const f=B.fight({...spec,extra},B.enemy('boss')),at=7+extra/2;
    f.foe.byId[2].spill=0;
    f.advance(at);assert(f.click(1));f.advance(at+3);
    assert(f.me.groups.every(B.full));assert(Math.abs(f.me.pool-extra)<1e-7);
    console.log(JSON.stringify({at,extra,volumes:f.me.groups.map(g=>g.v),pool:round(f.me.pool)}));
  }
}
if(require.main===module)audit(process.argv.includes('--test')?test:first);
module.exports={audit,replay};
