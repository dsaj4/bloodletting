// Let the lower vessel finish its first submerged fill. This is a binary preset,
// fixed before the encounter. The controller cannot inspect the enemy or its clock.
import assert from 'node:assert/strict';
import { readFileSync,writeSync } from 'node:fs';
import { B,fmt,makeRunner,operate } from './r1.mjs';
import { packageAt } from './ceiling.mjs';
import { control } from './pairs.mjs';

export const repeat={...control,upperCue:.6,repeatTop:true};
export function finishLower(){
  const waiting=new WeakSet();
  return ({me,g})=>{
    if(g.top!==me.h||g.bottom===0||g.cap!==4) return true;
    const lower=me.groups.filter(a=>a.bottom===0);
    if(lower.length!==1) return true;
    const low=lower[0];
    if(low.stat.used||B.full(low)) return true;
    if(!waiting.has(g)&&low.sub&&B.route(me,true).paths.some(a=>a.parent===g.id&&a.to===low.id)) waiting.add(g);
    return !waiting.has(g);
  };
}

export function traits(s){
  const low=s.groups.filter(a=>a.bottom===0);
  const upper=s.groups.find(a=>a.top===s.h);
  if(low.length!==1||!upper)return null;
  const g=low[0];
  const connected=B.route(s,true).paths.some(a=>a.parent===upper.id&&a.to===g.id);
  return {cap:g.cap,top:upper.parts[0].n,ids:g.parts.map(p=>p.n),connected,
    water:!!(g.surge||g.claw),quake:!!g.quake,atk:g.hit};
}
export function cast(g) {
  const low=g.me.groups.find(a=>a.bottom===0);
  const shots=g.events.filter(e=>e.side===0&&e.type==='fire'&&e.uid===low?.id);
  return {w:g.win,h:fmt(g.me.hp),e:fmt(g.foe.hp),time:fmt(g.t),acts:g.manual.length,
    strikes:shots.map(e=>[fmt(e.t),+e.wet,e.hit,fmt(e.pool)]),
    stops:g.events.filter(e=>e.side===1&&e.type==='quake'&&e.cancel).length};
}
const show=o=>writeSync(1,JSON.stringify(o)+'\n');
const delays=[100,450,600,750];
function exact(f,g){
  const replay=B.fight(f.spec,f.enemy);
  for(const e of g.inputs){
    replay.advance(e.t);
    assert(replay.click(e.uid));
  }
  replay.advance(120);
  assert.deepEqual(replay.events,g.events);
}
export function compare(play,seed,path,tag,replay=false) {
  const f=packageAt(play,seed,path,tag).fights.find(v=>v.id==='6B');
  const setup=traits(B.preview(f.spec));
  const tests={};
  for(const lag of delays)for(const route of ['normal','water']) {
    const cfg={...repeat,lag,gap:lag>=600?500:250};
    const g=operate(B.fight(f.spec,f.enemy),cfg,route==='water'?finishLower():null);
    if(replay)exact(f,g);
    tests[route+lag]=cast(g);
  }
  return {seed,path,tag,setup,hp:f.hp,tests};
}
if(import.meta.main) {
  const play=makeRunner(25000);
  if(process.argv[2]==='show') {
    for(const [s,p] of [[793666415,5],[29848502,1]])show(compare(play,s,p,'thin-free',true));
  } else {
    const [meta,...rows]=readFileSync(process.argv[2]||'.tmp/t084-r1/coast.jsonl','utf8').trim().split(/\r?\n/).map(x=>JSON.parse(x));
    const summary=rows.pop();
    assert.equal(summary.unique,rows.length);
    show({...meta,...summary,delays,repeat});
    for(const [index,r] of rows.entries()) {
      const out=compare(play,r.seed,r.path,r.tag,index%20===0);
      const v=out.tests.normal600;
      assert.deepEqual([+v.w,v.h,v.e],r.tests['earlyRepeat-ok'].slice(0,3));
      show(out);
    }
  }
}
