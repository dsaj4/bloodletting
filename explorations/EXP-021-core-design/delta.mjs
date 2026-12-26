// Confirm an observable capacity split in fresh full runs. Choosing at 6B only,
// choosing at all fights, and automatically delaying every vessel are different policies.
import assert from 'node:assert/strict';
import { writeSync } from 'node:fs';
import { B,makeRunner,routes,seedAt } from './r1.mjs';
import { runBuild } from './builds.mjs';
import { setting } from './threshold.mjs';
import { alter } from './assault.mjs';
import { finishLower,repeat,traits } from './sluice.mjs';
import { check } from './ceiling.mjs';

const methods={
  regular:['off',450,250],elite:['elite',450,250],all16:['all16',450,250],all:['all',450,250],
  quick:['elite',100,250],slow:['elite',750,500],
};
function details(g){
  const gun=g.foe.max===78?check(g).fires.length:null;
  const lower=g.me.groups.find(a=>a.bottom===0);
  const shots=g.events.filter(e=>e.side===0&&e.type==='fire'&&e.uid===lower?.id);
  return {gun,shots:shots.length,wet:shots[0]?Number(shots[0].wet):null};
}
export function runner(){
  const finished=finishLower();
  // 'method' participates in the combat cache key.
  return makeRunner(42000,details,state=>state.method!=='supply'||finished(state));
}
export function test(play,seed,path,tag,profile,policy) {
  const pol=setting(tag);
  if(profile==='stop')pol.mode='stop';
  const [kind,lag,gap]=methods[policy];
  const decisions=[];
  const q=runBuild(play,seed,path,pol,{
    prep(r,id){if(id==='3B')alter(r.opponent,'disc')},
    control(r,id){
      const layout=traits(B.preview(r.hero));
      const chosen=kind==='all'||(layout?.cap===16&&(kind==='all16'||(kind==='elite'&&id==='6B')));
      decisions.push([layout?.cap||0,chosen]);
      return {...repeat,method:chosen?'supply':'tap',lag,gap};
    },
  });
  const legs=q.fights.map(({id,hp,battle:b,max},i)=>[id,...decisions[i],hp,+b.win,b.hp,b.detail.gun,b.detail.shots,b.detail.wet,b.attempts,max]);
  return {win:q.win,legs};
}
const profiles=['thin','bell'].flatMap(kit=>['stop','free','pivot'].map(goal=>[kit+'-'+(goal==='pivot'?goal:'free'),goal]));
const out=o=>writeSync(1,JSON.stringify(o)+'\n');
if(import.meta.main) {
  const play=runner();
  const n=Number(process.argv[2]||48),stream=process.argv[3]||'delta-1';
  out({n,stream,profiles,methods});
  for(let i=0;i<n;i++)for(let path=0;path<routes.length;path++)for(const [tag,profile] of profiles){
    const seed=seedAt(stream,i),tests={};
    for(const policy of Object.keys(methods))tests[policy]=test(play,seed,path,tag,profile,policy);
    const gate=tests.regular.legs.findIndex(a=>a[0]==='6B'&&a[1]===16);
    if(gate<0)assert.deepEqual(tests.elite,tests.regular);
    else {
      assert.deepEqual(tests.elite.legs.slice(0,gate),tests.regular.legs.slice(0,gate));
      assert.equal(tests.elite.legs[gate][3],tests.regular.legs[gate][3]);
      assert(tests.elite.legs[gate][2]);
    }
    out({seed,path,tag,profile,tests});
  }
}
