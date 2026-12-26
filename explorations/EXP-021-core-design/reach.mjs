// Starting at departure. The intervention is one reserved press, or an alternative
// placement using deployed cards only. No new loot, healing, time travel or forced entry.
import assert from 'node:assert/strict';
import { writeSync } from 'node:fs';
import { B,routes,seedAt,makeRunner,place,planKey,position,fmt } from './r1.mjs';
import { identify,runBuild } from './builds.mjs';
import { setting,reachable } from './threshold.mjs';
import { round } from './trial/round.mjs';

export const forks=routes.map((r,i)=>r[4]==='5A'&&r[5]==='6A'?i:-1).filter(i=>i>=0);
assert.deepEqual(forks,[0,4,11,18,25]);
for(const i of forks) assert.deepEqual(routes[i].slice(0,5),routes[i+1].slice(0,5));
export const policies=['thin-shell','thin-pivot','thin-free','guard-shell','guard-pivot','bell-shell','bell-pivot'];
export const lags=[0,100,300,450,600,750];
const on=p=>p.x>0;
const active=s=>s.items.filter(on);
const low=s=>active(s).filter(p=>p.y===1).sort((a,b)=>a.x-b.x);
const top=s=>s.items.find(p=>p.y===5);
const target=s=>reachable(s)&&low(s).some(p=>p.n===49);
const order=s=>[top(s),...low(s)];
const keyOf=s=>JSON.stringify([planKey(s),s.items.length]);
function outcome(g) {
  const result=g.win?fmt(g.me.hp):-fmt(g.foe.hp);
  assert.equal(result>0,g.win);
  if(result===0) assert(g.me.hp===0&&g.foe.hp===0);
  return result;
}

// No knowledge of the future. Do not start a conditional press until the preparation
// period has ended. A disappearing cue cancels that reaction. Release after two upper
// activations if the condition never arrives. Later actions are identical to the trial.
export function timed(spec,foe,lag=null) {
  const manual=lag!==null;
  const test=round(B,spec,foe,manual);
  const {game:g,upper,lower}=test;
  let count=null,due=null;
  while (!g.done) {
    test.step();
    if (!manual||!test.available()) continue;
    if (count===null&&B.full(lower)) count=upper.stat.used;
    if (test.releaseIn(lower)!==0) continue;
    if (upper.stat.used<count+2&&(g.me.shield<6||g.foe.shield>0)) { due=null;continue; }
    if (due===null) due=test.tick+Math.ceil(lag*B.HZ/1000);
    if (test.tick>=due) assert(test.commit());
  }
  return [outcome(g),test.first?.frame??null];
}

// A single straight supply at the top, a merged lower group at the bottom.
// Keep the relative order of the remaining pieces. At most one additional slot in storage.
export function* layouts(spec) {
  const pieces=order(spec);
  assert.equal(pieces.length,active(spec).length);
  const canStore=spec.items.length-pieces.length<B.config.stock&&pieces.length>2;
  const r=new B.Run(1);
  for (const upper of pieces) {
    const rest=pieces.filter(p=>p!==upper);
    for (const away of canStore?[null,...rest]:[null]) {
      const row=[[upper.uid,3,5,upper.r]];
      let x=1;
      for(const p of rest) if(p!==away) {
        row.push([p.uid,x,1,p.r]);
        x+=B.dimensions(p)[0];
      }
      if (x>B.bottles[0].w+1||B.dimensions(upper)[0]>3) continue;
      r.hero=structuredClone(spec);
      place(r,row);
      assert(!r.over);
      yield {spec:r.hero,upper:upper.uid,away:away?.uid||0};
    }
  }
}
function access(q,tag) {
  const visits=q.visits.slice(0,5);
  const got=visits.some(v=>v.pick===49||v.bought===49);
  const offered=visits.some(v=>v.offer?.includes(49));
  assert(!got||offered,tag);
  return {offered,got};
}
const crew=s=>s.items.map(({x,y,r,...p})=>p);
export function branch(seed,path,tag,play) {
  const trace=i=>runBuild(play,seed,i,setting(tag),{trace:true,before:(_,id)=>id!=='7A'});
  const q=trace(path);
  const fast=q.fights.find(f=>f.id==='6A');
  const row={seed,path,tag,...access(q,tag)};
  if (!fast) return {...row,stopped:q.fights.at(-1).id};
  const dam=trace(path+1).fights.find(f=>f.id==='6B');
  assert(dam);
  assert.equal(fast.spec.hp,dam.spec.hp);
  assert.deepEqual(crew(fast.spec),crew(dam.spec));
  const spec=fast.spec,enemies=[fast.enemy,dam.enemy];
  const same=planKey(spec)===planKey(dam.spec);
  const owned=spec.items.some(p=>p.n===49);
  const deployed=active(spec).some(p=>p.n===49);
  const eligible=target(spec);
  assert((!owned||row.got)&&(!deployed||owned)&&(!eligible||deployed));
  return {...row,same,owned,deployed,eligible,spec,enemies,
    natural:[fast.battle.win,dam.battle.win],hp:fast.hp,max:fast.max};
}
export function analyzer() {
  const cache=new Map(),answers=new Map();
  const solve=(spec,pair)=>{
    const key=planKey(spec);
    if(!cache.has(key)) cache.set(key,pair.map(e=>timed(spec,e)[0]));
    return cache.get(key);
  };
  let opponents;
  return row=>{
    const {spec,enemies,...out}=row;
    if(!spec) return out;
    // The same two opponent objects (including their exact tuning) are required throughout.
    if(!opponents) opponents=enemies;
    assert.deepEqual(enemies,opponents);
    const key=keyOf(spec);
    if(!answers.has(key)) {
      const board=order(spec).map(p=>[p.uid,p.n,p.hit||0,p.shield||0,p.r]);
      const early=solve(spec,enemies);
      const locked=position(spec);
      const tries=[];
      for(const alt of layouts(spec)) {
        const score=solve(alt.spec,enemies);
        if(alt.upper===board[0][0]&&!alt.away) {
          assert.deepEqual(position(alt.spec),locked);
          assert.deepEqual(score,early);
        }
        tries.push([alt.upper,alt.away,...score]);
      }
      assert(tries.length);
      const hold=row.eligible?lags.map(ms=>enemies.map(foe=>timed(spec,foe,ms))):[];
      answers.set(key,{group:answers.size,board,early,hold,tries});
    }
    return {...out,...answers.get(key)};
  };
}
export function survey(n=128,start=0,stream='fork-reach-1') {
  const play=makeRunner(30000,identify),evaluate=analyzer();
  writeSync(1,JSON.stringify({stream,n,start,policies,forks,lags})+'\n');
  for(let i=start;i<start+n;i++)for(const path of forks)for(const tag of policies) {
    const row=evaluate(branch(seedAt(stream,i),path,tag,play));
    writeSync(1,JSON.stringify(row)+'\n');
  }
}
if(import.meta.main) survey(...process.argv.slice(2).map((s,i)=>i<2?Number(s):s));
