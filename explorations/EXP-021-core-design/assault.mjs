// Keep the 12 L warning and the full 6B fight unchanged. Isolate which supporting
// component could be introduced later without making the first reward sufficient?
import assert from 'node:assert/strict';
import { writeSync } from 'node:fs';
import { B,fmt,makeRunner,seedAt,routes } from './r1.mjs';
import { identify,runBuild } from './builds.mjs';
import { setting } from './threshold.mjs';
import { cannon } from './late.mjs';

export const approaches=routes.map((r,i)=>r[2]==='3B'?i:-1).filter(i=>i>=0);
assert.equal(approaches.length,14);
export const versions={full:0,short:'hp',crest:1,disc:2,pump:6,fang:7};
export function alter(foe,key) {
  assert.equal(foe.type,'elite');
  const change=versions[key];
  assert.notEqual(change,undefined);
  if(change==='hp') foe.hp=foe.max=66;
  else if(change) {
    assert(foe.items.some(p=>p.uid===change));
    foe.items=foe.items.filter(p=>p.uid!==change);
  }
  const g=B.preview(foe).groups;
  assert.equal(g.find(o=>o.id===4).cap,12);
  assert.equal(g.find(o=>o.id===4).delay,1.5);
}
export function trace(g) {
  const detail=identify(g);
  const dams=g.events.filter(e=>e.type==='fire'&&e.side===1&&e.uid===4);
  const tells=g.events.filter(e=>e.type==='warn'&&e.side===1&&e.uid===4);
  const primary=g.foe.groups.some(gr=>gr.parts.some(p=>p.n===6));
  const hits=id=>fmt(g.events.filter(e=>e.type==='fire'&&e.side===1&&e.uid===id).reduce((s,e)=>s+e.damage,0));
  return {ready:detail.ready,did:detail.did,n:g.me.groups.flatMap(o=>o.parts).length,
    dam:primary?[tells.length,dams.length,dams.length?fmt(dams[0].t):null,fmt(g.foe.ledger.heal),hits(3),hits(7)]:null,
    cannon:cannon(g)?.shots??null};
}
export function expedition(play,seed,path,tag,mode,version,extra={}) {
  const pol={...setting(tag),mode,...extra};
  return runBuild(play,seed,path,pol,{prep:(r,id)=>{if(id==='3B')alter(r.opponent,version)}});
}
export function leg(f){
  const b=f.battle;
  return {id:f.id,start:f.hp,max:f.max,w:b.win,h:b.hp,e:b.enemy,t:b.time,actions:b.actions,
    loss:fmt(f.hp-b.hp),after:f.after,...b.detail};
}
export function run(n,stream,paths,menus,designs) {
  const play=makeRunner(38000,trace);
  writeSync(1,JSON.stringify({stream,n,paths,menus,designs})+'\n');
  for(let i=0;i<n;i++)for(const path of paths)for(const [tag,mode,extra,arm=mode] of menus) {
    const seed=seedAt(stream,i),tests={};
    let early=null;
    for(const key of designs){
      const q=expedition(play,seed,path,tag,mode,key,extra);
      const fights=q.fights.map(leg);
      const cut=fights.findIndex(r=>r.id==='3B');
      if(cut>=0) {
        const prefix=[fights.slice(0,cut),fights[cut].start];
        if(early) assert.deepEqual(prefix,early);
        early=prefix;
      }
      tests[key]={win:q.win,fights};
    }
    writeSync(1,JSON.stringify({seed,path,tag,mode,arm,tests})+'\n');
  }
}
if(import.meta.main) {
  const menus=['thin-free','bell-free'].flatMap(tag=>['stop','zero'].map(mode=>[tag,mode,{}]));
  run(Number(process.argv[2]||32),process.argv[3]||'assault-1',approaches,menus,Object.keys(versions));
}
