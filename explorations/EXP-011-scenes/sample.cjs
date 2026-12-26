// T-066 交接用的只读操作样例。从原型运行结果取数，不接入游戏运行时。
// 在仓库根执行 node explorations/EXP-011-scenes/sample.cjs，标准输出为 JSON。
'use strict';
const assert = require('node:assert/strict');
const game = require('../../prototypes/first-playable/src/cards.js');
require('../../prototypes/first-playable/src/engine.js');
require('../../prototypes/first-playable/src/run.js');
const { Run, cards } = game;

function fork() {
  // 首战复现方法见 prototypes/first-playable/qa/run.test.cjs 的 first()。
  const run = new Run(17);
  assert.ok(run.enter('1A'));
  assert.ok(run.move({ ...run.item(1), x: 1, y: 1 }));
  assert.ok(run.start());
  for (const t of [4.1, 8.2]) run.game.advance(t).click(2);
  run.game.advance(80);
  assert.ok(run.game.win && run.settle());
  run.after();
  assert.ok(run.reward(run.loot[0]));
  assert.deepEqual(run.open, ['2A', '2B']);
  return run;
}

function view(r) {
  return {
    at: r.node.id, screen: r.stage, next: [...r.open],
    heartL: Number(r.hero.hp.toFixed(2)), gold: r.gold,
    stash: r.stash.map(p => cards[p.n].id),
  };
}

const shop = fork();
const start = view(shop);
assert.ok(shop.enter('2A'));
const shelf = shop.shelf.map((n, i) => {
  // 价格显示取自原型 game.js 的 shop()，实际支付由 Run.buy 复核。
  const blood = i === 4;
  const cost = blood ? 7 : cards[n].price;
  return { id: cards[n].id, name: cards[n].name, cost, unit: blood ? 'L' : '凝血', enabled: shop.can(cost, blood) };
});
const before = view(shop);
const expensive = shelf.findIndex(p => !p.enabled);
assert.notEqual(expensive, -1);
assert.equal(shop.buy(expensive), false);
assert.deepEqual(view(shop), before);
const bells = shelf.findIndex(p => p.id === 'VSL-0004');
assert.ok(bells >= 0 && shop.buy(bells));
const bought = view(shop);
assert.equal(bought.gold, start.gold - shelf[bells].cost);
assert.equal(bought.heartL, start.heartL);
assert.equal(bought.stash.at(-1), shelf[bells].id);
assert.equal(shop.buy(bells), false);
assert.ok(shop.leave());
assert.deepEqual(shop.open, ['3A', '3B']);

function event(pay) {
  const run = fork();
  assert.deepEqual(view(run), start);
  assert.ok(run.enter('2B'));
  assert.ok(pay ? run.pact() : run.leave());
  assert.deepEqual(run.open, ['3A', '3C']);
  assert.equal(run.gold, start.gold);
  if (pay) {
    assert.ok(run.hero.hp >= 1 && run.hero.hp < start.heartL);
    assert.equal(run.stash.length, start.stash.length + 1);
  } else {
    assert.equal(view(run).heartL, start.heartL);
    assert.deepEqual(view(run).stash, start.stash);
  }
  return view(run);
}

const low = fork();
assert.ok(low.enter('2B'));
// 单独构造临界值，仅用于验证置灰状态，不作路线可达性证据。
low.hero.hp = 6;
const blocked = view(low);
assert.equal(low.pact(), false);
assert.deepEqual(view(low), blocked);
assert.ok(low.leave());
assert.equal(low.hero.hp, blocked.heartL);

console.log(JSON.stringify({
  start, shop: { shelf, denied: shelf[expensive].id, bought, returned: view(shop) },
  pact: { paid: event(true), declined: event(false), syntheticLowBalance: blocked },
}, null, 2));
