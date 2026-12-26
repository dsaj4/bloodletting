// Match a missed attempt by vessel and within-vessel order. Report whether it
// actually occurred; a repeated upper furnace has no fourth manual request.
import assert from 'node:assert/strict';
import { writeSync,readFileSync } from 'node:fs';
import { B,makeRunner,seedAt,operate,fmt,routes } from './r1.mjs';
import { packageAt,check } from './ceiling.mjs';
import { control } from './pairs.mjs';
import { setting } from './threshold.mjs';
import { runBuild } from './builds.mjs';
import { alter } from './assault.mjs';

const variants={regular:{},upper65:{upperCue:.65},upper60:{upperCue:.60},upper50:{upperCue:.50},
  all60:{cue:.6},repeat:{repeatTop:true}};
const targets=[0,'upper1','upper4','lower1','lower2'];
const label=(variant,miss)=>variant+'-'+(miss||'normal');

function eventCheck(spec,enemy,game) {
  const reference=B.fight(spec,enemy);
  for(const action of game.inputs) {
    reference.advance(action.t);
    assert(reference.click(action.uid));
  }
  reference.advance(120);
  assert.deepEqual(reference.events,game.events);
  assert.equal(game.win,reference.win);
}
function observation(g) {
  const m=check(g);
  const t=g.manual.filter(a=>a.miss);
  assert(t.length<=1);
  return [Number(g.win),fmt(g.me.hp),m.fires.length,g.manual.length,t.length,m.prevent.length];
}
function selected(file) {
  const entries=readFileSync(file,'utf8').trim().split(/\r?\n/).slice(1).map(s=>JSON.parse(s)).filter(r=>r.comparisons);
  const play=makeRunner(24000);
  for(const r of entries) {
    const f=packageAt(play,r.seed,r.path,r.tag).fights.at(-1);
    assert.equal(f.id,'8A');
    const tests={};
    for(const [key,cfg] of Object.entries(variants))for(const miss of targets) {
      const g=operate(B.fight(f.spec,f.enemy),{...control,...cfg,miss});
      const score=observation(g);
      if (!r.fires.length) eventCheck(f.spec,f.enemy,g);
      if(!miss&&key==='regular') assert.deepEqual(score.slice(0,3),[1,r.h,r.fires.length]);
      tests[label(key,miss)]=score;
    }
    writeSync(1,JSON.stringify({seed:r.seed,path:r.path,tag:r.tag,cap:r.max,tests})+'\n');
  }
}
function fleet(n,stream) {
  const play=makeRunner(46000,g=>({miss:g.manual.some(m=>m.miss)}));
  const names=['regular','upper60','repeat'];
  const cases=names.flatMap(k=>[0,'upper4','lower1'].map(miss=>[label(k,miss),{...control,...variants[k],miss}]));
  const tags=['thin-free','bell-free'];
  writeSync(1,JSON.stringify({n,stream,tags,cases})+'\n');
  for(let i=0;i<n;i++)for(let path=0;path<routes.length;path++)for(const tag of tags) {
    const seed=seedAt(stream,i),tests={};
    for(const [key,cfg] of cases) {
      const q=runBuild(play,seed,path,{...setting(tag),control:cfg},{
        prep(r,id){if(id==='3B') alter(r.opponent,'disc')}
      });
      const b=q.fights.map(f=>f.battle);
      const sum=k=>b.reduce((s,f)=>s+f[k],0);
      tests[key]=[Number(q.win),sum('attempts'),b.length,b.filter(v=>v.detail.miss).length,b.at(-1).hp,q.fights.at(-1).id];
    }
    writeSync(1,JSON.stringify({seed,path,tag,tests})+'\n');
  }
}
if(import.meta.main) {
  if(process.argv[2]==='select') selected(process.argv[3]||'.tmp/t084-r1/ceiling.jsonl');
  else fleet(Number(process.argv[2]||40),process.argv[3]||'resilience-1');
}
