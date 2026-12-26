'use strict';
// T-037. The board used for scoring never goes to choices.cjs.
// From the repository root: node explorations/EXP-005-quality-calibration/prototypes/player.cjs
const assert=require('node:assert/strict');
const B=require('../../../prototypes/first-playable/src/cards.js');
require('../../../prototypes/first-playable/src/engine.js');
require('../../../prototypes/first-playable/src/run.js');
const {fight, setup, standard, plans}=require('./matrix.cjs');
const {boardKeys,pick}=require('./choices.cjs');
const round=x=>+x.toFixed(2);
const fixedA='32', fixedB='43';
const ids=['burst','fast','twice','split'];
const m=17.25; // prior public defeat report, T-036. Verified below.
function arrive(n) {
  const r=new B.Run(0);
  assert(r.enter('1B'));
  fight(r,setup('original'));
  assert(r.reward(0)&&r.enter('2C'));
  fight(r,setup('direct'));
  assert.deepEqual(r.loot,[9,5,8]);
  assert(r.reward(n)&&r.enter('3B'));
  assert.equal(round(r.hero.hp),38.5);
  assert.equal(r.opponent.type,'elite');
  return r;
}
function move(r,id,where) {
  assert(r.move({...r.item(id),x:+where[0],y:+where[1]}));
}
function observe(hero) {
  const p=B.preview(hero),g=p.byId[2],q=p.flow.incoming[g.id] || 0;
  return Object.freeze({
    joined:g===p.byId[4],hit:B.effects(p,g).hit,
    seconds:q ? +(g.cap/q).toFixed(1) : null
  });
}
function legalBoards(n){
  const r=arrive(n),cases=[];
  const cells=[];
  for(let x=1;x<=5;x++) for(let y=1;y<=5;y++){
    if(!['23','33','42'].includes(''+x+y))cells.push(''+x+y);
  }
  for(const item of cells) for(const blade of cells){
    if(item===blade)continue;
    move(r,1,blade);
    move(r,4,item);
    const spec=structuredClone(r.hero);
    const obs=observe(spec);
    cases.push({n,item,blade,spec,obs,keys:boardKeys(obs,m)});
    r.undo();
    r.undo();
  }
  assert.equal(cases.length,462);
  return cases;
}
function replay(spec,clock=standard,holdUntil=0) {
  const f=B.fight(spec,B.enemy('elite'));
  const p=B.preview(spec);
  const upstream=new Set(p.flow.paths.filter(e=>e.to===p.byId[2].id && e.parent)
    .map(e=>e.parent));
  for (const t of clock) {
    f.advance(t);
    if(f.done)break;
    const ready=f.me.groups.filter(g=>B.full(g) &&
      (!upstream.has(g.id)||f.me.byId[2].stat.used>=holdUntil))
      .sort((a,b)=>b.hit-a.hit||a.id-b.id);
    if(ready.length) assert(f.click(ready[0].id));
    if(f.done)break;
  }
  assert(f.done);
  const hammer=f.me.byId[2];
  const times=f.events.filter(e=>e.type==='fire' && e.side===0 && e.uid===hammer.id).map(e=>round(e.t));
  return {win:+f.win,hp:round(f.me.hp),time:round(f.t),times,heal:round(f.me.ledger.heal)};
}
function boards() {
  const all=[...legalBoards(8),...legalBoards(9)];
  // Compute all preference keys from pre-fight observations before any scoring.
  for(const b of all)b.result=replay(b.spec);
  const sample=all.find(b=>b.n===8 && b.item==='31' && b.blade===fixedA);
  assert.equal(sample.result.time,m);
  assert.deepEqual(sample.result.times,[10]);
  assert.equal(sample.result.win,0);
  const known=all.filter(b=>b.n===8&&[fixedA,fixedB].includes(b.blade));
  assert.equal(known.length,42);
  assert.equal(known.filter(b=>b.result.win).length,23);
  return all;
}
function* subsets(n,k,start=0,group=[]) {
  if(!k){yield group;return;}
  for(let i=start;i<=n-k;i++)yield*subsets(n,k-1,i+1,[...group,i]);
}
function budget(bs,k) {
  const groups=Object.values(Object.groupBy(bs,b=>b.item));
  assert.equal(groups.length,22);
  const counts=Object.fromEntries(ids.map(id=>[id,{min:0,mid:0,max:0}]));
  let seen=0,can=0;
  const sets=[...subsets(21,k)];
  for(const pool of groups){
    assert.equal(pool.length,21);
    for(const set of sets){
      seen++;
      can+=+set.some(i=>pool[i].result.win);
      for(const id of ids){
        let best=-Infinity,won=0,tied=0;
        for(const i of set){
          const value=pool[i].keys[id];
          if(value>best){best=value;won=tied=0;}
          if(value===best){won+=pool[i].result.win;tied++;}
        }
        counts[id].mid+=won/tied;
        counts[id].min+=+(won===tied);
        counts[id].max+=+(won>0);
      }
    }
  }
  assert.equal(seen,22*({1:21,2:210,4:5985,21:1})[k]);
  const out={k,seen,can};
  for(const [id,{min,mid,max}] of Object.entries(counts)){
    assert(min<=mid+1e-6 && mid<=max+1e-6 && max<=can);
    out[id]=[min,mid,max].map(x=>round(100*x/seen)).join('/');
  }
  return out;
}
const details=b=>({n:b.n,item:b.item,blade:b.blade,...b.obs,...b.result});
function scan(all) {
  const fangs=all.filter(b=>b.n===8);
  const nails=new Map(all.filter(b=>b.n===9).map(b=>[b.item+b.blade,b]));
  const pairs={opposite:[],flip:[],fastFail:[],below:[],above:[]};
  for(const rows of Object.values(Object.groupBy(fangs,b=>b.item))){
    for(const a of rows){
      if(a.obs.seconds!==null) {
        if(a.obs.seconds*2<=m && a.result.times.length<2) pairs.below.push([a]);
        if(a.obs.seconds*2>m && a.result.times.length>=2) pairs.above.push([a]);
      }
      if(!a.result.win)continue;
      for(const b of rows){
        if(b.result.win)continue;
        const sep=a.keys.split-b.keys.split,fast=a.keys.fast-b.keys.fast;
        if(sep*fast<0)pairs.opposite.push([a,b]);
        if(fast<0)pairs.fastFail.push([a,b]);
        const c=nails.get(a.item+a.blade),d=nails.get(b.item+b.blade);
        if(sep>0&&!c.result.win&&d.result.win)pairs.flip.push([a,b,c,d]);
      }
    }
  }
  return pairs;
}
function robustness(row) {
  return {...details(row),wins64:plans.filter(p=>replay(row.spec,p).win).length};
}
function holdStudy(all) {
  const fangs=all.filter(r=>r.n===8);
  const expected=fangs.filter(r=>r.obs.seconds!==null && r.obs.seconds*2<=m);
  const missed=expected.filter(r=>r.result.times.length<2);
  const sample=missed.find(r=>r.item==='11' && r.blade==='35');
  const summary=[0,1,2].map(k=>{
    const outcomes=missed.map(b=>replay(b.spec,standard,k));
    const witness=replay(sample.spec,standard,k);
    return {k,one:outcomes.filter(r=>r.times.length>0).length,
      two:outcomes.filter(r=>r.times.length>1).length,won:outcomes.filter(r=>r.win).length,
      first:witness.times[0],hp:witness.hp,
      wins64:plans.filter(p=>replay(sample.spec,p,k).win).length};
  });
  assert.equal(expected.length,422);
  assert.equal(missed.length,32);
  assert.deepEqual(summary.map(x=>[x.one,x.two,x.won,x.wins64]),[[0,0,0,0],[32,0,4,27],[32,12,0,3]]);
  console.log('2 x preview within previous loss:',expected.length,'shortfall:',missed.length);
  console.table(summary);
  return summary;
}
function main() {
  const all=boards();
  for(const n of [8,9]){
    const rows=all.filter(b=>b.n===n);
    console.log(n,'wins',rows.filter(b=>b.result.win).length,
      'unknown seconds',rows.filter(b=>b.obs.seconds===null).length);
    const tests=[1,2,4,21].map(k=>budget(rows,k));
    assert.deepEqual(tests.map(t=>t.can),n===8?[172,2488,90431,22]:[65,1140,53165,19]);
    assert.equal(tests[3].burst,n===8?'22.73/47.08/72.73':'0/9.09/27.27');
    assert.equal(tests[3].twice,n===8?'45.45/58.93/90.91':'0/19.27/45.45');
    console.table(tests);
  }
  const pairs=scan(all);
  assert.equal(pairs.opposite.length,5);
  assert.equal(pairs.flip.length,0);
  for(const [name,rows] of Object.entries(pairs)){
    console.log(name,rows.length);
    if(rows.length)console.table(rows[0].map(robustness));
  }
  holdStudy(all);
}
if(require.main===module)main();
module.exports={arrive,boards,budget,scan,details,robustness,replay,holdStudy};
