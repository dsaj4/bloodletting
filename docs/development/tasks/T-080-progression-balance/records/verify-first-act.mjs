// T-080 固定试玩的只读对照。只接受已核对的归档，不重建试玩或加载场景。
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';

const folder = process.argv[2] ?? 'D:/bloodletting/docs/development/tasks/T-076-demo-coordination/records';
function archive(suffix, sha256) {
  const file = join(folder, '2026-12-19-1234' + suffix);
  const bytes = readFileSync(file);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256, '归档版本不符 ' + file);
  return bytes.toString('utf8').replace(/^\uFEFF/, '');
}
const html = archive('.html', '7bea36b97d487c83d530ea57fac7a4965a3ff58855a5bcf283e7a8793f4b66ad');
const log = JSON.parse(archive('-battle.json', '8a5f20f6033cb5f7e22b8bf044934784c145e154bda37975421ceda78a6ee211'));
const trace = JSON.parse(archive('-route.json', '841fcd90f3baded90b15c84e8d2bfd44cf3a1dd211341639c67b38059e7f8cb7'));
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const BL = runInNewContext(scripts.slice(1, 4).join('\n') + '\nBL',
  { location: { search: '?seed=24' }, URLSearchParams, structuredClone }, { timeout: 5000 });

// 逐战按存档整备与点击重放。不能据此断言到达该整备的交易都合法。
assert.equal(log.seed, 24);
assert.deepEqual(trace.find(row => row[0] === 'won').slice(1), [log.path]);
assert.deepEqual(trace.filter(row => row[0] === 'battle').map(row => row[1]), log.battles.map(b => b.node));
const replay = log.battles.map(b => {
  const f = BL.fight(structuredClone(b.spec), BL.enemy(BL.nodes[b.node].type));
  for (const { t, uid } of b.inputs) {
    f.advance(t);
    assert(f.click(uid), '无效输入 ' + b.node);
  }
  f.advance(80);
  assert.equal(f.win, b.win);
  assert.equal(f.t, b.t);
  assert.equal(f.me.hp, b.left);
  assert.deepEqual(JSON.parse(JSON.stringify(f.events)), b.events);
  return { node: b.node, events: f.events.length, endSeconds: f.t, remainingL: f.me.hp };
});

// 只数节点机会。此处不假设买得起、一定能打赢或玩家会使用这些机会。
const paths = [];
function visit(path) {
  const id = path.at(-1);
  if (id === '8A') {
    assert.equal(BL.nodes[id].type, 'boss');
    paths.push(path);
    return;
  }
  for (const next of BL.nodes[id].next) {
    assert(!path.includes(next), '路线成环');
    visit([...path, next]);
  }
}
for (const start of new BL.Run(24).open) visit([start]);
const type = id => BL.nodes[id].type;
const routes = paths.map(path => {
  const fights = path.filter(id => BL.enemyInfo[type(id)]);
  const shops = path.filter(id => type(id) === 'shop');
  const rests = path.filter(id => type(id) === 'rest');
  const beforeThird = path.slice(0, path.indexOf(fights[2]));
  const opportunities = beforeThird.filter(id => shops.includes(id) || rests.includes(id));
  return { path, fights, shops, rests, opportunities };
});
function counts(key) {
  const result = {};
  for (const r of routes) {
    const value = key(r);
    result[value] = (result[value] ?? 0) + 1;
  }
  return result;
}
const summary = {
  paths: routes.length,
  secondFight: counts(r => r.fights[1]),
  thirdFight: counts(r => r.fights[2]),
  opportunitiesBeforeThird: counts(r => r.opportunities.length),
  opportunitiesTotal: counts(r => r.shops.length + r.rests.length)
};
assert.equal(summary.paths, 35);
assert.deepEqual(summary.secondFight, { '3A': 12, '2C': 10, '5B': 4, '3B': 7, '6B': 2 });
assert.deepEqual(summary.thirdFight, { '3B': 7, '5B': 12, '6A': 4, '6B': 8, '8A': 4 });
assert.deepEqual(summary.opportunitiesBeforeThird, { 0: 11, 1: 16, 2: 6, 3: 2 });
assert.deepEqual(summary.opportunitiesTotal, { 1: 5, 2: 20, 3: 10 });
console.log(JSON.stringify({ seed: log.seed, replay, summary, routes }, null, 2));
