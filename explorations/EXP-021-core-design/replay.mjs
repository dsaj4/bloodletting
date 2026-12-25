// Test the candidate lab without comparing a recommendation to itself.
// Replay actual discharges into the original engine and check the pilot's visible cues.
import assert from 'node:assert/strict';
import { B, routes, seedAt, makeRunner, operate, fmt } from './r1.mjs';
import { travel, a2, begin } from './tide.mjs';
import { sail, fixed } from './sail.mjs';
import { beat } from './validate.mjs';

const cold=makeRunner(0), memo=makeRunner(1000);
for (const i of routes.keys()) {
  const a=sail(cold,24,i,{fixed:'wet',mode:'none'});
  const b=travel(memo,24,i,{kit:'old',mode:'none',fixed:fixed.wet});
  assert.deepEqual(a.rows.map(v=>[v.id,v.hp,v.time,v.post]),b.fights.map(v=>[v.id,v.battle.hp,v.battle.time,v.after]));
  assert.equal(a.win,b.win);
}
for (let i=0;i<64;i++) {
  const seed=seedAt('tide-deck',i);
  const samples=['old','bell','guard'].map(kit=>{
    const r=begin(seed,kit);
    const items=[];
    // Identical requests independent of combat outcomes. Never used as playable trajectories.
    for (const id of ['1A','3B','5B','6B']) {
      r.node=B.nodes[id];
      r.report={win:true};
      r.stage='report';
      r.after();
      items.push([...r.loot]);
      r.stock();
      items.push([...r.shelf]);
    }
    assert(items.flat().every(n=>n<74));
    return items;
  });
  assert.deepEqual(samples[0],samples[1]);
  assert.deepEqual(samples[0],samples[2]);
}
let fights=0,actions=0,early=0;
for (const kit of ['bell','guard']) for (const [i,layout] of ['bank','split','short','swap','sweep'].entries()) {
  for (const [j,control] of [{},{...beat,lag:450,miss:2},{...beat,lag:450,method:'lower'},
    {...beat,lag:450,gap:400,jitter:200,rng:42}].entries()) {
    const seed=seedAt('tide-replay',i+j),path=[27,13,7,0,24][i];
    const pol={kit,mode:j===0?'gear':'mixed',layout,tune:a2,control};
    const full=travel(cold,seed,path,pol,{trace:true});
    for (let n=0;n<2;n++) {
      const simple=travel(memo,seed,path,pol,{trace:true});
      assert.deepEqual(simple.visits,full.visits);
      assert.deepEqual(simple.r.hero,full.r.hero);
      assert.equal(simple.win,full.win);
    }
    assert.equal(full.win,full.r.report.win&&full.r.node.id==='8A');
    for (const [fi,f] of full.fights.entries()) {
      const record=full.r.battles[fi];
      assert.deepEqual(f.spec,record.spec);
      const game=B.fight(f.spec,f.enemy);
      for (const press of record.inputs) {
        game.advance(press.t);
        assert(game.click(press.uid));
      }
      game.advance(120);
      assert.deepEqual(game.events,record.events);
      const scheduler=operate(B.fight(f.spec,f.enemy),control);
      assert.deepEqual(scheduler.inputs,record.inputs);
      assert.equal(fmt(scheduler.me.hp),f.battle.hp);
      assert.equal(scheduler.manual.filter(p=>p.miss).length,+(j===1 && scheduler.manual.length>=2));
      let previous=-Infinity;
      const ready=new Map(),armed=new Set();
      for (const press of scheduler.manual) {
        assert(press.t-previous>=(control.gap??250)/1000-1e-8);
        previous=press.t;
        if (!press.ready&&!press.miss) early++;
      }
      // Rebuild every charged interval and input from public state, checking the release queue.
      let m=0,d=0;
      const audit=B.fight(f.spec,f.enemy);
      for (let k=1;k<=B.HZ*120&&!audit.done;k++) {
        audit.advance(k/B.HZ);
        if (audit.done) break;
        for (const g of audit.me.groups) {
          if (!B.full(g)) ready.delete(g.id);
          else if (!ready.has(g.id)) ready.set(g.id,k);
        }
        const press=scheduler.manual[m];
        if (press?.t===audit.t) {
          const g=audit.me.byId[press.uid];
          assert(g.v>=(control.cue??1)*g.cap-1e-7);
          assert(!armed.has(g.id));
          if (!press.miss) armed.add(press.uid);
          m++;
        }
        while (scheduler.inputs[d]?.t===audit.t) {
          const {uid}=scheduler.inputs[d++];
          assert(armed.delete(uid));
          assert(k-ready.get(uid)>=Math.ceil((control.wind||0)*B.HZ/1000));
          assert(audit.click(uid));
        }
      }
      assert.equal(m,scheduler.manual.length);
      assert.equal(d,scheduler.inputs.length);
      assert.deepEqual(audit.events,record.events);
      fights++;
      actions+=record.inputs.length;
    }
  }
}
console.log({paths:routes.length,lootSeeds:64,fights,actions,early});
