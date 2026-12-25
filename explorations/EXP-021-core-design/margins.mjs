import assert from 'node:assert/strict';
import {B, routes, seedAt, fmt, operate, describe, makeRunner, place} from './r1.mjs';
import {sail, fixed} from './sail.mjs';
import {restFork} from './forks.mjs';

const play=makeRunner(8000);
const policy={school:'feed',mode:'zero'};
const sample=seedAt('confirm-a',0);

function early(seed,i,lag,choice,remove) {
  const stage=sail(play,seed,i,policy,{
    rest:(run,id)=>id==='3C'?choice:null,
    before:(run,id)=>{if (id==='6B' && remove) place(run,fixed.wet);},
    control:(run,id)=>id==='6B'?{lag}:undefined, trace:true
  });
  return stage.rows.find(f=>f.id==='6B');
}

const cases=[];
for(let s=0;s<48;s++) {
  const seed=seedAt('confirm-a',s);
  for(const i of routes.keys()) {
    if(!routes[i].includes('3C')) continue;
    const f=restFork(play,seed,i,policy,'3C');
    if(f.full || f.branches[0].next || !f.branches.slice(2).some(b=>b.next)) continue;
    const winner=f.branches.find(b=>b.next);
    const neutral=early(seed,i,300,'heal',false);
    const empty=early(seed,i,300,'heal',true);
    cases.push([s,i,winner.action,winner.net,neutral.spec.items.find(p=>p.uid===4).n,empty.hp]);
  }
}
assert.equal(cases.length,26);
assert(cases.every(([,i,a,hp,,saved])=>[17,24].includes(i)&&a==='2-19-hit'&&hp===.045&&saved===19.25));
console.log('Early smith-only branches',JSON.stringify(cases));
for (const choice of ['heal','grow',{uid:2,key:'hit'},{uid:3,key:'hit'}]) {
  const result=[false,true].map(clear=>{
    const ticks=[];
    for (let frame=24;frame<=60;frame++) {
      const row=early(sample,17,frame*1000/120,choice,clear);
      ticks.push(row.win?'W':'-');
    }
    return ticks.join('');
  });
  console.log('Frames 24-60 with side / clear',choice,...result);
}

// Manipulate position only. Keep each piece and its uid in the same inventory.
const {run}=sail(play,24,0,{school:'split',mode:'zero'},{before:(_,id)=>id!=='6A'});
const boards={
  hammer:[[3,3,5],[4,1,1],[5,4,1,1],[6,2,3]],
  sleeve:[[4,3,5],[3,1,1],[5,4,1,1],[6,3,3]],
  together:[[3,3,5],[4,2,5],[5,3,1,1],[6,1,3]],
};
for (const [id,plan] of Object.entries(boards)) {
  place(run,plan);
  const results=[150,300,450].map(lag=>{
    const game=operate(B.fight(run.hero,B.enemy('rush')),{lag});
    const row=describe(game);
    const cast=game.inputs.map(a=>a.uid+'@'+fmt(a.t)).join(' ');
    return [lag,row.hp,row.enemy,row.time,cast];
  });
  console.log('Third fight 6A',id,JSON.stringify(results));
}
