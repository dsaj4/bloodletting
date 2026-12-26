'use strict';
// Run with node from any directory. Only the first-playable in-memory model is used.
const assert = require('node:assert/strict');
const B = require('../../../prototypes/first-playable/src/cards.js');
const { paths, play } = require('../../../prototypes/first-playable/qa/routes.cjs');
const round = x => +x.toFixed(2);
assert.equal(B.config.recharge, 0.55);
assert.equal(paths.length, 35);

// Follow qa/routes.cjs except for the first reward, when to equip it, and an optional shop limit.
function simulate(path, policy, limit = Infinity) {
  const r = new B.Run(24);
  assert(r.arrange());
  for (const [uid, x] of [[1, 1], [3, 5]]) assert(r.move({ ...r.item(uid), x, y: 1 }));
  assert(r.confirm());
  for (const node of path) {
    assert(r.enter(node));
    if (r.stage === 'prep') {
      const bell = r.item(4);
      if (bell) {
        const off = (node === '6B' && policy !== 'always') ||
          (node === '8A' && policy === 'offAtBoth');
        assert(r.move({ ...bell, x: off ? 0 : 4, y: off ? 0 : 3 }));
      }
      assert(r.start());
      const f = r.game;
      for (let tick = 1; !f.done && tick <= 800; tick++) {
        f.advance(tick / 10);
        for (const g of f.me.groups) if (!f.done && B.full(g)) f.click(g.id);
      }
      assert(r.settle());
      r.after();
      if (!r.report.win) break;
      if (r.stage === 'loot') {
        const first = r.battles.length === 1;
        if (first) assert.deepEqual(r.loot, [3, 7, 4]);
        assert(r.reward(first && policy !== 'pass' ? 4 : 0));
      }
      if (r.stage === 'bonus') assert(r.improve(0));
    } else if (r.stage === 'shop') {
      if (!r.item(2).pierce) assert(r.refine(2, 'pierce'));
      while (r.can(6) && (r.item(2).hit || 0) < limit) assert(r.refine(2, 'hit'));
      assert(r.leave());
    } else if (r.stage === 'temple') {
      assert(r.replace(0, 2) && r.confirm() && r.leave());
    } else if (r.stage === 'rest') {
      if (!r.rest()) assert(r.refine(2, 'hit'));
    } else assert(r.leave());
  }
  if (policy === 'pass') {
    // Verify that the local driver reproduces every original QA route without the change.
    const battles = r.battles.map(b => ({
      node: b.node, hp: round(b.start), t: round(b.t), heart: round(b.me.heart),
      damage: round(b.me.damage), left: round(b.left), restore: round(b.restore)
    }));
    assert.deepEqual({ route: path.join('-'), result: r.report.win ? 'win' : r.report.node, battles },
      play(path, .55));
  }
  return r;
}

function pair(a, b, node) {
  const [on, off] = [a, b].map(r => r.battles.find(battle => battle.node === node));
  const withoutBell = spec => ({ ...spec, items: spec.items.filter(p => p.uid !== 4) });
  assert.deepEqual(withoutBell(on.spec), withoutBell(off.spec));
  assert.equal(on.start, off.start);
  const bell = spec => spec.items.find(p => p.uid === 4);
  assert.deepEqual(bell(on.spec), { ...bell(off.spec), x: 4, y: 3 });
  assert.equal(bell(off.spec).x, 0);
  return [on, off];
}

const elite = [], boss = [];
let victories = [0, 0, 0, 0];
for (const path of paths) {
  const runs = ['pass', 'always', 'offAtElite', 'offAtBoth'].map(p => simulate(path, p));
  const [, always, swap, off] = runs;
  victories = victories.map((v, i) => v + Number(runs[i].report.win));
  if (path.includes('6B')) elite.push(pair(always, swap, '6B'));
  if (!always.report.win) assert.equal(always.report.node, '6B');
  boss.push(pair(swap, off, '8A'));
}
const tally = pairs => [1, 0, -1].map(sign =>
  pairs.filter(([a, b]) => Math.sign(round(a.left) - round(b.left)) === sign).length);
assert.deepEqual(victories, [35, 29, 35, 35]);
assert.deepEqual(tally(elite), [0, 1, 19]);
assert.deepEqual(tally(boss), [33, 0, 2]);
console.log('Matched QA routes:', paths.length, 'Wins [pass, always, off at 6B, off at 6B & 8A]:', victories);
console.log('Ending HP with bell [higher, equal, lower] 6B:', tally(elite), '8A:', tally(boss));

function details([on, off]) {
  return [on, off].map(b => ({
    node: b.node, bell: b === on, start: round(b.start), left: round(b.left),
    hammer: b.spec.items.find(p => p.uid === 2).hit || 0, time: round(b.t),
    cannon: b.node === '8A' ? b.events.find(e => e.side === 1 && e.type === 'fire' && e.uid === 2)?.t ?? '-' : '-'
  }));
}
const route = n => ('1B-2C-3B-4A-5B-' + n + '-7A-8A').split('-');
const example = details(pair(simulate(route('6B'), 'always'), simulate(route('6B'), 'offAtElite'), '6B'));
assert.deepEqual(example.map(row => row.left), [0, 12.58]);
const rows = [];
for (const [level, left] of [[7, [43.92, 26.48]], [9, [43.92, 43.2]], [10, [43.92, 61.8]]]) {
  const trials = ['offAtElite', 'offAtBoth'].map(p => simulate(route('6C'), p, level));
  const result = details(pair(...trials, '8A'));
  assert(result.every(row => row.hammer === level && row.start === 78));
  assert.deepEqual(result.map(row => row.left), left);
  rows.push(...result);
}
console.table([...example, ...rows]);

// Reuse the same combat inputs. Change only when the bot checks for full vessels.
const snapshot = ['offAtElite', 'offAtBoth'].map(p => simulate(route('6C'), p, 9).report);
const sensitivity = [];
for (const [ms, expected] of [[100, [43.92, 43.2]], [150, [31.76, 43.2]], [200, [43.92, 43.2]]]) {
  const left = snapshot.map(({ spec, node }, index) => {
    const f = B.fight(structuredClone(spec), B.enemy(B.nodes[node].type));
    for (let i = 1; !f.done && i * ms <= 80000; i++) {
      f.advance(i * ms / 1000);
      for (const g of f.me.groups) if (!f.done && B.full(g)) f.click(g.id);
    }
    assert(f.done && f.win);
    const claws = f.events.filter(e => e.type === 'fire' && e.side === 1 && [4, 6].includes(e.uid));
    sensitivity.push({ ms, bell: index === 0, left: round(f.me.hp), time: round(f.t),
      clawTimes: claws.map(e => e.t).join(', ') || '-' });
    return round(f.me.hp);
  });
  assert.deepEqual(left, expected);
}
console.table(sensitivity);
