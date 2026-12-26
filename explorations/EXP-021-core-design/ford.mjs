// The extra combat is a true choice of route. Before changing the elite, check whether
// a simple visible change of placement *one fight earlier* removes the pressure.
import assert from 'node:assert/strict';
import { writeSync } from 'node:fs';
import { B,makeRunner,seedAt,place,position } from './r1.mjs';
import { runBuild,plan } from './builds.mjs';
import { setting } from './threshold.mjs';
import { alter } from './assault.mjs';

const moves=['base','swap','split','stash','fifty','mid'];
export function adjust(r,pol,move) {
  let pins=position(r.hero);
  const lead=pins.find(v=>v[2]===5);
  assert(lead);
  if(move==='swap') {
    pins=plan(r.hero,'left',{...pol,top:pol.kit==='guard'?'first':'second'});
  } else if(move==='split') {
    const bottom=pins.filter(v=>v[2]===1).sort((a,b)=>a[1]-b[1]);
    if(bottom.length!==2) return;
    const right=bottom[1];
    right[1]=6-B.dimensions(r.item(right[0]))[0];
    assert(right[1]>1+B.dimensions(r.item(bottom[0][0]))[0]);
  } else if(move==='stash') {
    pins=pins.filter(v=>v[0]===1||v[0]===2);
    const bottom=pins.find(v=>v[2]===1);
    if(bottom) bottom[1]=1;
  } else return;
  place(r,pins);
}
export function ford(play,seed,path,tag,mode,move,gate) {
  const pol={...setting(tag),mode};
  return runBuild(play,seed,path,pol,{
    before(r,id){if(id==='2C')adjust(r,pol,move)},
    prep(r,id) {
      if(id==='2C'&&['fifty','mid'].includes(move)) r.opponent.hp=r.opponent.max=move==='mid'?48:50;
      if(id==='3B') alter(r.opponent,gate);
    }
  });
}
if(import.meta.main) {
  const play=makeRunner(30000);
  const n=Number(process.argv[2]||96),stream=process.argv[3]||'ford-1';
  const cases=['thin-free','bell-free'];
  const gates=['full','disc'];
  const paths=[25,26,27,28,29,30,31];
  writeSync(1,JSON.stringify({n,stream,moves,cases,gates,paths})+'\n');
  for(let i=0;i<n;i++) for(const tag of cases) for(const mode of ['stop','zero']) for(const path of paths) {
    const seed=seedAt(stream,i);
    const records={};
    for(const gate of gates)for(const move of moves) {
      const q=ford(play,seed,path,tag,mode,move,gate);
      assert.equal(q.fights[1].id,'2C');
      const second=q.fights[1],elite=q.fights[2];
      if(elite) assert.equal(elite.id,'3B');
      records[gate+'-'+move]=[q.win,second.battle.win,second.after,!!elite?.battle.win,elite?.battle.hp,
        q.fights.at(-1).id,second.battle.time,second.battle.actions];
    }
    writeSync(1,JSON.stringify({seed,path,tag,mode,records})+'\n');
  }
}
