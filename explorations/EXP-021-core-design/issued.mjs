// Revisit the earlier "opposite outcomes" sample. Did both alternatives actually fire the intended shot?
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeRunner } from './r1.mjs';
import { twin,bounded,outcome } from './twins.mjs';
import { delays } from './threshold.mjs';

const samples=readFileSync(process.argv[2]||'.tmp/t084-r1/twins.jsonl','utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s));
const prior=samples.filter(v=>Math.min(...v.rushTap,...v.damHold)>0&&Math.max(...v.rushHold,...v.damTap)<=0);
const play=makeRunner(8000);
const records=prior.map(v=>{
  const {fast,dam}=twin(v.seed,v.path,v.tag,play);
  const cast={};
  for(const [id,room] of [['rush',fast],['dam',dam]])for(const wait of [false,true]){
    const k=id+(wait?'Hold':'Tap');
    cast[k]=delays.map((lag,i)=>{
      const g=bounded(fast.spec,room.enemy,wait,{lag});
      assert.equal(outcome(g),v[k][i]);
      const lower=g.me.groups.find(a=>a.bottom===0);
      const shot=g.events.find(e=>e.side===0&&e.uid===lower.id&&e.type==='fire');
      return shot?.t??null;
    });
  }
  return {seed:v.seed,path:v.path,cast};
});
const real=(r,i)=>Object.values(r.cast).every(series=>series[i]!==null);
console.log('prior',prior.length,'all fired in each condition',delays.map((_,i)=>records.filter(r=>real(r,i)).length));
console.log('strict',records.filter(r=>delays.every((_,i)=>real(r,i))).map(r=>[r.seed,r.path]));
console.log('selected',records.find(v=>v.seed===2683311819));
