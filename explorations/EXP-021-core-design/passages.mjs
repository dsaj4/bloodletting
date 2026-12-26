// Separate 1A -> shop and 1B -> second fight. Exchange only entry health or the entire
// equipped board, keeping enemy configuration and input policy the same.
import assert from 'node:assert/strict';
import { writeSync } from 'node:fs';
import { B,makeRunner,seedAt,operate,fmt } from './r1.mjs';
import { runBuild } from './builds.mjs';
import { control } from './pairs.mjs';
import { setting } from './threshold.mjs';
import { alter } from './assault.mjs';

export function trip(play,seed,path,tag,change=null) {
  const pol=setting(tag);
  if (change===0) pol.mode='stop';
  const route=runBuild(play,seed,path,pol,{
    trace:true,before:(_,id)=>id!=='4A',
    pick:(_,id,selected)=>id==='2C'&&change!=null?change:selected
  });
  const visit=route.visits[1],gate=route.fights.at(-1);
  assert.equal(gate.id,'3B');
  return {spec:gate.spec,foe:gate.enemy,b:gate.battle,first:route.visits[0].pick,
    after:route.visits[0].after,take:visit.bought||visit.pick||0,offer:visit.offer||[]};
}
const board=x=>x.spec.items.filter(p=>p.x).map(p=>[p.n,p.x,p.y,p.r,p.hit||0,p.shield||0]);
export function compare(play,seed,tag) {
  const a=trip(play,seed,4,tag),b=trip(play,seed,25,tag);
  assert.equal(a.first,b.first);
  assert.deepEqual(a.foe,b.foe);
  const noShop=trip(play,seed,4,tag,0),noGift=trip(play,seed,25,tag,0);
  assert.deepEqual(board(noShop),board(noGift));
  const options=b.offer.map(n=>trip(play,seed,25,tag,n));
  const orig=board(a),other=board(b);
  const score={};
  for(const version of ['full','disc','short']){
    const foe=structuredClone(a.foe);
    alter(foe,version);
    function check(x,hp=x.spec.hp) {
      const g=operate(B.fight({...x.spec,hp},foe),control);
      if(version==='full'&&hp===x.spec.hp) {
        assert.equal(g.win,x.b.win);
        assert.equal(fmt(g.me.hp),x.b.hp);
      }
      return g.win;
    }
    score[version]={aa:check(a),bb:check(b),ab:check(a,b.spec.hp),ba:check(b,a.spec.hp),
      na:check(noShop),nb:check(noGift),other:options.map(o=>check(o))};
  }
  return {seed,tag,first:a.first,after:[a.after,b.after],hp:[fmt(a.spec.hp),fmt(b.spec.hp)],
    taken:[a.take,b.take],orig,other,offer:b.offer,score};
}
if(import.meta.main){
  const play=makeRunner(7000);
  for(let i=0;i<64;i++)for(const tag of ['thin-free','bell-free'])
    writeSync(1,JSON.stringify(compare(play,seedAt('ascent-1',i),tag))+'\n');
}
