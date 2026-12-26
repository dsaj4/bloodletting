// Compare the proposed supply preset with legal reconfiguration alone. The set of
// grids is fixed: one upper, merged floor, preserve relative order, store at most one.
import assert from 'node:assert/strict';
import { readFileSync,writeSync } from 'node:fs';
import { B,fmt,makeRunner,operate,planKey,position,routes } from './r1.mjs';
import { runBuild } from './builds.mjs';
import { setting } from './threshold.mjs';
import { alter } from './assault.mjs';
import { finishLower,repeat,traits } from './sluice.mjs';
import { layouts,forks } from './reach.mjs';

const say=o=>writeSync(1,JSON.stringify(o)+'\n');
const crew=s=>s.items.map(({x,y,r,...p})=>p);
export function gather(play,seed,path,tag) {
  const q=runBuild(play,seed,path,{...setting(tag),control:repeat},{
    prep(r,id){if(id==='3B')alter(r.opponent,'disc')},before:(_,id)=>id!=='7A',trace:true});
  return q.fights.at(-1);
}
function engine() {
  const play=makeRunner(35000),histories=new Map(),results=new Map(),foes=new Map();
  function evaluate(s,f,water=false){
    if(!foes.has(f.id))foes.set(f.id,f.enemy);
    assert.deepEqual(f.enemy,foes.get(f.id));
    const key=JSON.stringify([f.id,planKey(s),water]);
    if(!results.has(key)){
      const g=operate(B.fight(s,f.enemy),repeat,water?finishLower():null);
      results.set(key,[+g.win,fmt(g.me.hp),fmt(g.foe.hp),g.manual.length]);
    }
    return results.get(key);
  }
  return r=>{
    const {seed,path,tag,tests}=r;
    const index=tests.regular.legs.findIndex(a=>a[0]==='6B'&&a[1]===16);
    if(index<0) return;
    const f=gather(play,seed,path,tag);
    assert.equal(f.id,'6B');
    const s=f.spec;
    const top=s.items.find(p=>p.y===5);
    const dims=traits(B.preview(s));
    assert.equal(dims.cap,16);
    const base=evaluate(s,f),preset=evaluate(s,f,true);
    for(const [value,pol] of [[base,'regular'],[preset,'elite']]){
      const v=tests[pol].legs[index];
      assert.deepEqual([value[0],value[1],value[3]],[v[4],v[5],v[9]]);
    }
    const id=JSON.stringify([planKey(s),s.items.length]);
    if(!histories.has(id)){
      const lower=s.items.filter(p=>p.y===1).sort((a,b)=>a.x-b.x);
      const first=lower.toSorted((a,b)=>B.cards[b.n].cap-B.cards[a.n].cap||b.x-a.x)[0];
      const tries=[];
      for (const grid of layouts(s)){
        const outcome=evaluate(grid.spec,f);
        if(grid.upper===top.uid&&!grid.away){
          assert.deepEqual(position(grid.spec),position(s));
          assert.deepEqual(outcome,base);
        }
        tries.push([grid.upper,grid.away,...outcome]);
      }
      assert(tries.length);
      histories.set(id,{entry:histories.size,base,preset,upper:top.uid,large:first.uid,
        set:[top,...lower].map(p=>[p.uid,p.n]),tries});
    }
    const item=histories.get(id);
    let alt=null;
    if(forks.includes(path-1)) {
      assert.deepEqual(routes[path-1].slice(0,5),routes[path].slice(0,5));
      const fast=gather(play,seed,path-1,tag);
      assert.equal(fast.id,'6A');
      assert.equal(s.hp,fast.spec.hp);
      assert.deepEqual(crew(s),crew(fast.spec));
      alt={usual:planKey(s)===planKey(fast.spec),base:evaluate(s,fast),preset:evaluate(s,fast,true)};
    }
    return {seed,path,tag,...item,alt};
  };
}
if(import.meta.main) {
  const [meta,...rows]=readFileSync(process.argv[2]||'.tmp/t084-r1/delta.jsonl','utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s));
  assert.equal(rows.length,meta.n*meta.profiles.length*routes.length);
  const resolve=engine();
  say(meta);
  for (const r of rows){
    const v=resolve(r);
    if(v)say(v);
  }
}
