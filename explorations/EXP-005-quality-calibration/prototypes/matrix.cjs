'use strict';
// T-035. Deterministic comparisons of legal choices. No estimates of human behavior.
const assert = require('node:assert/strict');
const B = require('../../../prototypes/first-playable/src/cards.js');
const {paths} = require('../../../prototypes/first-playable/qa/routes.cjs');
const round = n => +n.toFixed(2);
const route = '1B-2B-3C-4B-5B-6C-7A-8A'.split('-');
const opening = ['1B', '2C', '3B'];
const layouts = {
  original: [[3,5],[2,3],[4,2]],
  merged: [[3,5],[2,3],[4,3]],
  direct: [[1,5],[2,3],[4,2]],
  corners: [[1,1],[2,3],[5,1]]
};

// Each list is relative to combat start. The same list is reused on each battle.
function schedule(gap, phase = 0, varying = false) {
  let seed = 1 + phase + gap * 64;
  const times = [];
  for (let tick = gap - Math.floor(gap * phase / 4); tick < B.HZ * 80;) {
    times.push(tick / B.HZ);
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    tick += varying ? Math.round(gap * (0.7 + 0.6 * seed / 2 ** 32)) : gap;
  }
  return times;
}
const standard = schedule(24);
const plans = [12,18,24,30,36,48,60,72].flatMap(gap =>
  [0,1,2,3].flatMap(phase => [schedule(gap, phase), schedule(gap, phase, true)]));
const setup = (layout, policy = 'ready', times = standard) => ({layout, policy, times});

function fight(run, {layout, policy, times, edit}) {
  // All destinations here are unoccupied before the move, no temporary storage is needed.
  layouts[layout].forEach(([x,y], i) => {
    const p = run.item(i + 1);
    if (p.x !== x || p.y !== y) assert(run.move({...p, x, y}));
  });
  if (edit) {
    assert(run.move({...run.item(edit.uid), ...edit}));
  }
  assert(run.start());
  const f = run.game;
  if (policy === 'lag') {
    const lagTicks = times;
    let due;
    for (let tick = 1; !f.done && tick < B.HZ * 80; tick++) {
      f.advance(tick / B.HZ);
      if (f.done) break;
      if (!B.full(f.me.byId[1])) { due = undefined; continue; }
      if (due === undefined) due = tick + lagTicks;
      if (tick >= due) {
        assert(f.click(1));
        due = undefined;
      }
    }
  } else for (const t of times) {
    f.advance(t);
    if (f.done) break;
    const hammer = f.me.byId[2];
    const top = f.me.byId[1];
    const candidates = f.me.groups.filter(g => {
      if (!B.full(g) || policy === 'idle') return false;
      if (policy === 'upper') return g === top;
      if (policy === 'hold' && g === top && !hammer.stat.used) return false;
      return true;
    });
    // Only one release per inspection. Uses own shown hit values, no enemy state or future data.
    candidates.sort((a, b) => b.hit - a.hit || a.id - b.id);
    if (candidates.length) assert(f.click(candidates[0].id));
    if (f.done) break;
  }
  assert(f.done && run.settle());
  run.after();
}

function simulate(path, decide, {seed = 24, replace = false, reward = 0} = {}) {
  const r = new B.Run(seed);
  let mark;
  for (const node of path) {
    assert(r.enter(node));
    switch (r.stage) {
      case 'prep':
        fight(r, decide(node));
        if (!r.report.win) return {r, mark, win:false};
        if (r.stage === 'loot') {
          if (reward && node === '2C') assert.deepEqual(r.loot, [7,5,8]);
          assert(r.reward(node === '2C' ? reward : 0));
        }
        if (r.stage === 'bonus') assert(r.improve(0));
        break;
      case 'temple':
        mark = Number(r.mark[0] === 2);
        if (replace) assert(r.replace(0, 2) && r.confirm() && r.leave());
        else assert(r.improve(0));
        break;
      case 'rest':
        if (!r.rest()) assert(r.improve(0));
        break;
      case 'blade': case 'tide': case 'shop':
        assert(r.leave());
        break;
      default: assert.fail(r.stage);
    }
  }
  return {r, mark, win:true};
}

const ownFires = b => b.events.filter(e => e.side === 0 && e.type === 'fire');
const life = t => t.r.battles.map(b => round(b.left));
function testOpening() {
  const results = [];
  for (const [layout, policy] of [['original','ready'], ['original','hold'], ['merged','ready'],
      ['merged','hold'], ['direct','ready']]) {
    const tests = plans.map(times => simulate(opening, key =>
      key === '1B' ? setup(layout, policy, times) : setup('direct')));
    const pass = i => tests.filter(t => t.r.battles[i]?.win).length;
    const hammer = tests.filter(t => ownFires(t.r.battles[0]).some(e => e.uid === 2)).length;
    const sample = simulate(opening, key => key === '1B' ? setup(layout, policy) : setup('direct'));
    results.push({layout, policy, first:pass(0), hammer, second:pass(1), third:pass(2),
      sample:life(sample).join(' / ')});
  }
  console.table(results);
  assert.deepEqual(results.map(x => [x.first,x.hammer,x.second,x.third]), [
    [64,0,52,0], [64,64,64,37], [64,0,52,0], [64,64,64,56], [64,64,64,64]
  ]);
  const poorStart = key => key === '1B' ? setup('original') : setup('direct');
  const control = simulate(opening, poorStart);
  const redo = simulate(opening, key => key === '2C' ? setup('merged', 'hold') : poorStart(key));
  const item = recovery(8, {uid:4, x:3, y:1, r:0});
  assert.deepEqual(life(control), [14.17,5.5,0]);
  assert.deepEqual(life(redo), [14.17,9.77,2.77]);
  assert.deepEqual(life(item), [14.17,5.5,0.5]);
  assert.equal(item.r.battles[2].me.heal, 1);
  assert.equal(item.r.battles[2].start, control.r.battles[2].start);
  console.log('Recovery at 200 ms [control, changed battle 2, fang in battle 3]:',
    life(control), life(redo), life(item));
}

function recovery(reward, edit, plan = standard) {
  const trial = simulate(opening, node => {
    if (node === '1B') return setup('original');
    if (node === '2C') return setup('direct');
    return {...setup('direct', 'ready', plan), edit};
  }, {reward});
  assert.equal(round(trial.r.report.start), 38.5);
  return trial;
}

function testSubstitutes() {
  const base = recovery(0).r.report.spec;
  const box = B.bottles[base.bottle];
  const summary = [];
  for (const reward of [7,5,8,0]) {
    // Exactly one in-bottle edit: place the new piece OR move one old piece.
    const pieces = reward ? [B.piece(4, reward)] : base.items;
    let tried = 0;
    const wins = [];
    for (const p of pieces) for (const r of B.cards[p.n].wide ? [0,1] : [0]) {
      for (let y = 1; y <= box.h; y++) for (let x = 1; x <= box.w; x++) {
        if (x === p.x && y === p.y && r === p.r) continue;
        const edit = {uid:p.uid, x, y, r};
        if (!B.fits({...p, ...edit}, base.items, box)) continue;
        const t = recovery(reward, edit);
        tried++;
        if (t.win) wins.push([p.n,x,y,r]);
      }
    }
    summary.push({reward, tried, wins:wins.length, examples:JSON.stringify(wins)});
  }
  console.table(summary);
  assert.deepEqual(summary.map(o => [o.tried, o.wins]), [[27,0],[27,0],[21,7],[75,2]]);
  const results = [[0,undefined], [8,{uid:4,x:3,y:1,r:0}], [0,{uid:1,x:3,y:2,r:0}],
    [0,{uid:1,x:4,y:3,r:0}]].map(([n,edit]) => {
    const trial = recovery(n, edit);
    const wins = plans.filter(plan => recovery(n, edit, plan).win).length;
    return {n, edit:JSON.stringify(edit) || 'none', wins,
      hp:round(trial.r.report.left), releases:ownFires(trial.r.report).length};
  });
  console.table(results);
  assert.deepEqual(results.map(o => o.wins), [0,26,64,64]);
}

function testBypass() {
  const wins = [], scheduleTotals = plans.map(() => 0);
  for (const path of paths) {
    const count = plans.filter((times, i) => {
      const trial = simulate(path, () => setup('original', 'upper', times));
      if (trial.win) scheduleTotals[i]++;
      return trial.win;
    }).length;
    if (count) wins.push({path:path.join('-'), count});
  }
  console.table(wins);
  assert.equal(wins.length, 6);
  assert.deepEqual(wins.map(w => w.count), [56,35,56,35,52,29]);
  const idle = simulate(route, () => setup('original','idle'));
  assert(!idle.win && idle.r.report.node === '1B');
  const full = plans.filter(times => simulate(route, () => setup('original','ready', times)).win);
  assert.equal(full.length, 64);
  const single = simulate(route, () => setup('original','upper'));
  assert(single.win);
  console.log('Fixed route, upper only at 200 ms, HP and releases:', life(single),
    single.r.battles.map(b => ownFires(b).length));
  console.log('All ready on that route:', full.length, 'of', plans.length,
    'Upper only successes by timing across all paths:', scheduleTotals.reduce((a,b) => a + b));
}

// For the policies below, reward/stock random draws are ignored. Only the heart mark matters.
// Cover both possible marks with actual seeds on each legal path. Do not assign them probabilities.
function testCoverage() {
  const pairs = [];
  for (const path of paths) {
    const seeds = [];
    for (let seed = 0; seed < 64 && (seeds[0] == null || seeds[1] == null); seed++) {
      const result = simulate(path, () => setup('direct'), {seed, replace:true});
      assert.notEqual(result.mark, undefined);
      seeds[result.mark] ??= seed;
    }
    for (const mark of [0,1]) {
      assert(Number.isInteger(seeds[mark]));
      pairs.push({path, seed:seeds[mark], mark});
    }
  }
  assert.equal(pairs.length, 70);
  console.log('Witness seeds:', [...new Set(pairs.map(q => q.seed))]);
  const summary = [];
  for (const layout of ['direct', 'corners']) {
    for (const [gap, phase, varying] of [[24,0,false],[24,1,false],[24,0,true],[72,0,false]]) {
      const times = schedule(gap, phase, varying);
      const trials = pairs.map(({path, seed, mark}) => {
        const t = simulate(path, () => setup(layout, 'ready', times), {seed, replace:true});
        assert.equal(t.mark, mark);
        return t;
      });
      const failures = trials.filter(t => !t.win);
      const both = paths.filter((_,i) => trials[i*2].win && trials[i*2+1].win).length;
      const minHP = Math.min(...trials.flatMap(t => life(t)));
      if (layout === 'direct' && gap === 24 && !phase && !varying) {
        assert(failures.every(t => !t.mark && t.r.path.slice(0,3).join('-') === opening.join('-')));
      }
      summary.push({layout, gap, phase, varying, wins:70-failures.length, both, minHP});
    }
  }
  console.table(summary);
  assert.deepEqual(summary.map(q => q.wins), [63,63,63,61,70,63,63,61]);
}


function delayedClicks() {
  // React with a fixed delay after full. No periodic checks or pre-emptive clicks.
  const other = '1B-2C-3B-4B-5B-6C-7A-8A'.split('-');
  const rest = '1B-2C-3C-4B-5B-6C-7A-8A'.split('-');
  const results = [];
  for (const path of [route, rest, other]) {
    for (const ticks of [12,24,36,48,60,72]) {
      const t = simulate(path, () => setup('original','lag', ticks));
      results.push({route:path.slice(1,3).join('-'), ms:ticks / B.HZ * 1000, win:t.win,
        last:t.r.report.node, hp:life(t).join('/'), clicks:t.r.battles.map(b=>b.inputs.length).join('/')});
    }
  }
  console.table(results);
  assert.deepEqual(results.filter(q => q.win).map(q => [q.route, q.ms]),
    [['2B-3C',100],['2B-3C',200],['2C-3C',100],['2C-3C',200]]);
}

// Allow a later experiment to reuse this exact schedule and combat controller.
module.exports = {simulate, setup, fight, standard, plans};

if (require.main === module) {
  assert.equal(B.config.recharge, .55);
  assert.equal(B.HZ, 120);
  assert.equal(paths.length, 35);
  assert.equal(plans.length, 64);
  testOpening();
  testSubstitutes();
  testBypass();
  delayedClicks();
  testCoverage();
}
