'use strict';
// Check battle data against the original engine before reporting any behavioral observations.
// This checks replay consistency, not provenance, legal acquisition or player intent.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const B = require('../../../prototypes/first-playable/src/cards.js');
require('../../../prototypes/first-playable/src/engine.js');
require('../../../prototypes/first-playable/src/run.js');

function inspect(data) {
  assert(Array.isArray(data.battles) && data.battles.length > 0, '缺少本局战斗记录');
  let previous = null;
  return data.battles.map(b => {
    const f = B.fight(b.spec, B.enemy(B.nodes[b.node].type));
    for (const action of b.inputs) f.advance(action.t).click(action.uid);
    f.advance(Math.ceil(b.t) + 1);
    assert(f.done);
    const actual = {win:f.win, t:f.t, left:f.me.hp, reason:f.reason, me:f.me.ledger,
      enemy:f.foe.ledger, inputs:f.inputs, events:f.events};
    for (const k of Object.keys(actual)) {
      assert.deepEqual(JSON.parse(JSON.stringify(actual[k])), b[k], b.node + ' 不匹配 ' + k);
    }
    assert.equal(b.start, b.spec.hp);
    const groups = f.me.groups;
    const own = b.events.filter(e => !e.side);
    const used = own.filter(e => e.type === 'fire');
    const hammer = f.me.byId[2];
    const blade = f.me.byId[1];
    const ready = g => g ? own.find(e => e.type === 'ready' && e.uid === g.id) : undefined;
    const fired = g => g ? used.find(e => e.uid === g.id) : undefined;
    const at = event => event ? +event.t.toFixed(3) : null;
    const first = at(fired(blade));
    const firstHammer = at(fired(hammer));
    const flow = B.preview(b.spec).flow.paths;
    const feeds = !!blade && !!hammer && blade !== hammer &&
      flow.some(s => s.parent === blade.id && s.to === hammer.id);
    const layout = b.spec.items.map(p => [p.uid,p.n,p.x,p.y,p.r]);
    const result = {
      node:b.node, won:b.win, end:b.reason, seconds:+b.t.toFixed(3), start:+b.start.toFixed(2),
      left:+b.left.toFixed(2), layoutChanged:previous === null ? null : previous !== JSON.stringify(layout),
      bladeToHammerInPreview:feeds, sameGroup:!!blade && blade === hammer,
      firstBladeReady:at(ready(blade)), firstBladeFire:first,
      firstHammerReady:at(ready(hammer)), firstHammerFire:firstHammer,
      inputs:b.inputs.length, knocks:own.filter(e => e.type === 'knock').length,
      releases:used.length, enemyWarnings:b.events.filter(e => e.side === 1 && e.type === 'warn').length,
      groups:groups.map(g => ({items:g.parts.map(p => B.cards[p.n].name),
        releases:g.stat.used, interrupts:g.stat.breaks, netHit:g.stat.hit,
        fireAt:used.filter(e => e.uid === g.id).map(at)}))
    };
    previous = JSON.stringify(layout);
    return result;
  });
}

if (require.main === module) {
  assert(process.argv.length >= 3, 'node inspect.cjs <原型导出的 JSON> ...');
  for (const file of process.argv.slice(2)) {
    const data = JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/, ''));
    const observations = inspect(data);
    console.log(JSON.stringify({seed:data.seed, path:data.path, observations,
      unobserved:['是否真人','未选的候选项','提示是否被注意','理解与意图','乐趣','自愿复用']}, null, 2));
  }
}
module.exports = {inspect};
