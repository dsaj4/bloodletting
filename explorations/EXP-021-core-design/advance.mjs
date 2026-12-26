// One offer, moved one room earlier. The source RNG is not advanced until the
// native reward call. Verify both draws and the entire post-reward inventory.
import assert from 'node:assert/strict';
import { writeSync } from 'node:fs';
import { B,drawLoot,makeRunner,place,position,seedAt } from './r1.mjs';
import { runBuild,plan,value } from './builds.mjs';
import { setting } from './threshold.mjs';
import { alter } from './assault.mjs';

export const trials=['full','full-early','disc','disc-early','disc-fifty','disc-light','disc-stash'];
export function advance(play,seed,path,tag,name) {
  const pol=setting(tag);
  const [gate,mode='base']=name.split('-');
  let offer,pick,before,after,draw,board,borrowed=false,cast=false,stored=[];
  const q=runBuild(play,seed,path,pol,{
    before(r,id) {
      if(id==='3B'||id==='3C') after={bag:structuredClone(r.hero.items),gold:r.gold,rng:r.random,uid:r.uid};
      if(id!=='2C') return;
      const probe={random:r.random,draw:B.Run.prototype.draw,node:B.nodes[id]};
      offer=drawLoot(probe);
      draw=probe.random;
      const v=n=>value(n,r.hero.items,pol);
      pick=offer.toSorted((a,b)=>v(b)-v(a))[0];
      before={items:structuredClone(r.hero.items),uid:r.uid};
      if(['early','light','stash'].includes(mode)) {
        r.receive(pick);
        const pins=plan(r.hero,'left',pol);
        const litres=pins.filter(p=>p[2]===1).reduce((s,p)=>s+B.cards[r.item(p[0]).n].cap,0);
        if(mode!=='stash'&&(mode!=='light'||litres<=12)) place(r,pins);
        borrowed=!!r.item(r.uid).x;
      }
      board=position(r.hero).map(([uid,x,y])=>[r.item(uid).n,x,y]);
      stored=r.hero.items.filter(p=>!p.x).map(p=>p.n);
    },
    prep(r,id) {
      if(id==='3B') alter(r.opponent,gate);
      if(id==='2C'&&mode==='fifty') r.opponent.hp=r.opponent.max=50;
    },
    pick(r,id,chosen) {
      if(id!=='2C') return chosen;
      assert.deepEqual(r.loot,offer);
      assert.equal(draw,r.random);
      if(r.uid!==before.uid) {
        assert.equal(r.uid,before.uid+1);
        assert.equal(r.item(r.uid).n,pick);
        r.hero.items=before.items;
        r.uid=before.uid;
      } else assert.equal(chosen,pick);
      return pick;
    }
  });
  const f=q.fights[1];
  assert.equal(f.id,'2C');
  if(f.battle.win) assert(after);
  cast=f.battle.used.includes(before.uid+1);
  assert(!cast||borrowed);
  return {after,offer,pick,win:q.win,arrived:f.battle.win,h:f.after,fire:cast,borrowed,board,stored,
    gate:q.fights[2]?.id==='3B'?q.fights[2].battle.win:null,
    end:q.fights.at(-1).id,first:q.fights[0].pick};
}
export function measure(play,seed,path,tag) {
  const all={};
  const ref=advance(play,seed,path,tag,'full');
  for(const name of trials) {
    const sample=name==='full'?ref:advance(play,seed,path,tag,name);
    const {after,offer,pick,first,...stats}=sample;
    assert.deepEqual(offer,ref.offer);
    assert.equal(pick,ref.pick);
    assert.equal(first,ref.first);
    if(sample.arrived&&ref.arrived) assert.deepEqual(after,ref.after);
    all[name]=stats;
  }
  // The only allowed difference in the storage control is the temporary card in stock.
  const {stored:a,...x}=all.disc, {stored:b,...y}=all['disc-stash'];
  assert.deepEqual(b,[...a,ref.pick]);
  assert.deepEqual(x,y);
  return {seed,path,tag,first:ref.first,pick:ref.pick,offer:ref.offer,all};
}
if(import.meta.main){
  const play=makeRunner(40000);
  const n=Number(process.argv[2]||96),stream=process.argv[3]||'advance-1';
  const tags=['thin-free','bell-free','thin-pivot','bell-pivot'];
  const paths=Array.from({length:10},(_,i)=>25+i);
  writeSync(1,JSON.stringify({n,stream,tags,paths,trials})+'\n');
  for(let i=0;i<n;i++)for(const path of paths)for(const tag of tags)
    writeSync(1,JSON.stringify(measure(play,seedAt(stream,i),path,tag))+'\n');
}
