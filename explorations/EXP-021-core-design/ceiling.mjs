// Strong effects have different signatures. Measure high health, short fights, and
// suppression separately. All lineup classes are determined before the boss fight.
import assert from 'node:assert/strict';
import { writeSync } from 'node:fs';
import { B,makeRunner,routes,seedAt,fmt,operate } from './r1.mjs';
import { runBuild,identify,families } from './builds.mjs';
import { control } from './pairs.mjs';
import { setting } from './threshold.mjs';
import { alter } from './assault.mjs';

const quiet=new Map();
function mute(n) {
  if(!quiet.has(n)){
    const k=B.cards.length,c=B.cards[n];
    B.cards.push({...c,n:k,id:'T084-muted-'+n,bells:0});
    quiet.set(n,k);
  }
  return quiet.get(n);
}
export function controlSpec(hero,noBell,noQuake) {
  const copy=structuredClone(hero);
  for(const p of copy.items.filter(p=>p.x)){
    const c=B.cards[p.n];
    if(noQuake&&c.quake) p.quake=-(c.quake||0);
    if(noBell&&c.bells) p.n=mute(p.n);
  }
  const base=s=>B.preview(s).groups.map(a=>[a.id,a.grid,a.hit,a.cap,a.shield,a.top,a.bottom]);
  assert.deepEqual(base(copy),base(hero));
  return copy;
}
export function check(g) {
  const gun=g.foe.groups.find(a=>a.parts.some(p=>p.n===5));
  const aimed=e=>e.uid===gun.id;
  const warns=g.events.filter(e=>e.side===1&&e.type==='warn'&&aimed(e)).map(e=>fmt(e.t));
  const fires=g.events.filter(e=>e.side===1&&e.type==='fire'&&aimed(e)).map(e=>fmt(e.t));
  // Quake is stamped on the target side, while bell damage is stamped on its owner.
  const prevent=g.events.filter(e=>e.side===1&&e.type==='quake'&&e.cancel&&aimed(e)).map(e=>fmt(e.t));
  const ring=g.events.filter(e=>e.side===0&&e.type==='bell');
  return {warns,fires,prevent,ring:fmt(ring.reduce((s,e)=>s+e.damage,0)),active:g.me.groups.filter(a=>a.stat.used).flatMap(a=>a.parts.map(p=>p.uid)).length};
}
function record(g) {
  const a=identify(g);
  if(g.foe.max===78) Object.assign(a,check(g));
  return a;
}
export function resolve(spec,enemy,cfg=control) {
  const g=operate(B.fight(spec,enemy),cfg);
  return {w:g.win,h:fmt(g.me.hp),e:fmt(g.foe.hp),t:fmt(g.t),...check(g)};
}
export function packageAt(play,seed,path,tag){
  return runBuild(play,seed,path,setting(tag),{trace:true,
    prep:(r,id)=>{if(id==='3B')alter(r.opponent,'disc')}});
}
export function stress(f,rng){
  const {spec,enemy}=f;
  const again=resolve(spec,enemy);
  const {w,h,e,t}=again;
  assert.deepEqual([w,h,e,t],[f.battle.win,f.battle.hp,f.battle.enemy,f.battle.time]);
  return {
    slow:resolve(spec,enemy,{...control,lag:600,gap:500}),
    jitter:resolve(spec,enemy,{...control,lag:450,jitter:200,gap:400,rng}),
    missed:resolve(spec,enemy,{...control,miss:4}),
    noBell:resolve(controlSpec(spec,true,false),enemy),
    noQuake:resolve(controlSpec(spec,false,true),enemy),
    neither:resolve(controlSpec(spec,true,true),enemy)
  };
}
export function measure(play,seed,path,tag){
  const q=packageAt(play,seed,path,tag);
  const f=q.fights.at(-1);
  if(f.id!=='8A') return {seed,path,tag,lost:f.id};
  const {spec,battle:b}=f;
  const d=b.detail;
  const lineup=spec.items.filter(p=>p.x).map(p=>[p.n,p.x,p.y,p.r]);
  // Structural complement on the final grid, plus evidence that this family was used
  // in an earlier fight. It need not have had exactly the same members back then.
  const seen=q.fights.slice(0,-1).flatMap(v=>v.battle.detail.did);
  const prior=d.ready.filter(k=>seen.includes(k));
  const row={seed,path,tag,lineup,start:f.hp,max:f.max,w:b.win,h:b.hp,e:b.enemy,t:b.time,
    ready:d.ready,prior,did:d.did,warns:d.warns,fires:d.fires,prevent:d.prevent,ring:d.ring,active:d.active};
  if(b.win&&(!d.fires.length||b.hp>=spec.max/2)) {
    row.comparisons=stress(f,seedAt('crest-'+seed,path));
  }
  return row;
}
export function exhibit() {
  const play=makeRunner(0,record);
  const row=measure(play,3998985140,4,'bell-pivot');
  assert(row.w&&row.fires.length===0&&row.prevent.length===2);
  console.log(JSON.stringify(row));
}
if(import.meta.main){
  if (process.argv[2]==='show') exhibit();
  else {
    const n=Number(process.argv[2]||48),stream=process.argv[3]||'summit-1';
    const tags=['thin','bell'].flatMap(kit=>['free','pivot',...Object.keys(families)].map(g=>kit+'-'+g));
    const play=makeRunner(45000,record);
    writeSync(1,JSON.stringify({n,stream,tags})+'\n');
    for(let i=0;i<n;i++)for(let path=0;path<routes.length;path++)for(const tag of tags) {
      const row=measure(play,seedAt(stream,i),path,tag);
      writeSync(1,JSON.stringify(row)+'\n');
    }
  }
}
