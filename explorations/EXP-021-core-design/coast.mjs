// Stress just one combat per route. All arms use the same entry to the full elite.
// Repeat changes which attempts exist. Never count an absent action as a recovery.
import assert from 'node:assert/strict';
import { B,fmt,makeRunner,operate,routes,seedAt } from './r1.mjs';
import { packageAt } from './ceiling.mjs';
import { control } from './pairs.mjs';

export const methods={normal:{},upper65:{upperCue:.65},upper60:{upperCue:.60},all60:{cue:.60},
  repeat:{repeatTop:true},earlyRepeat:{upperCue:.60,repeatTop:true}};
const misses=[0,'upper1','upper4','lower1','lower2'];
const print=o=>console.log(JSON.stringify(o));
function test(spec,enemy,cfg) {
  const g=operate(B.fight(spec,enemy),cfg);
  const drop=g.manual.find(a=>a.miss);
  assert(g.manual.filter(a=>a.miss).length<=1);
  return [Number(g.win),fmt(g.me.hp),fmt(g.foe.hp),Number(!!drop),g.manual.length,
    g.events.filter(e=>e.type==='fire'&&e.side===1&&e.uid===4).length];
}

function coast(n,stream){
  const play=makeRunner(32000);
  const branches=routes.flatMap((r,i)=>r.includes('6B')?[i]:[]);
  const arms=['thin-free','bell-free','thin-pivot','bell-pivot'];
  const delay={...control,lag:600,gap:500};
  const seen=new Set();
  let total=0,arrive=0;
  print({n,stream,branches,arms,delay});
  for(let i=0;i<n;i++)for(const path of branches)for(const tag of arms) {
    const seed=seedAt(stream,i);
    const q=packageAt(play,seed,path,tag);
    total++;
    const f=q.fights.find(a=>a.id==='6B');
    if(!f) continue;
    arrive++;
    // Collapse truly identical entries, not whole build families or whole seeds.
    const {spec,enemy}=f;
    const active=spec.items.filter(p=>p.x);
    const fingerprint=JSON.stringify([{...spec,items:active},enemy]);
    if(seen.has(fingerprint)) continue;
    seen.add(fingerprint);
    const tests={};
    const ref=test(spec,enemy,control);
    assert.deepEqual(ref.slice(0,3),[Number(f.battle.win),f.battle.hp,f.battle.enemy]);
    for(const [key,cfg] of Object.entries(methods))for(const miss of misses) {
      const name=key+'-'+(miss||'ok');
      const entry=test(spec,enemy,{...delay,...cfg,miss});
      if(!entry[3]&&miss)assert.deepEqual(entry,tests[key+'-ok']);
      tests[name]=entry;
    }
    print({seed,path,tag,ref,tests});
  }
  print({total,arrive,unique:seen.size});
}

if(import.meta.main)coast(Number(process.argv[2]||48),process.argv[3]||'coast-1');
