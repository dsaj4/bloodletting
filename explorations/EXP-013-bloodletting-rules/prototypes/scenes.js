'use strict';
// Run the original game unchanged. The second diagram is separate arithmetic on a single interval.
((root, factory) => {
  if (typeof module === 'object') {
    const game = require('../../../prototypes/first-playable/src/cards.js');
    require('../../../prototypes/first-playable/src/engine.js');
    module.exports = factory(game);
  } else {
    root.scenes = factory(BL);
  }
})(globalThis, B => {
  function setup(row) {
    // Order and IDs match the first reward in seed 8.
    return B.loadout(0, 1, [[1, 6, 1], [5, 4, 1], [2, 7, 1], [5, 1, row]]);
  }

  function observe(game, interval = 30) {
    const frames = [];
    const me = game.me;
    for (let tick = interval; !game.done && tick <= 120 * 40; tick += interval) {
      game.advance(tick / 120);
      const selected = me.groups.find(B.full);
      let click = null;
      if (!game.done && selected && game.click(selected.id)) click = selected.id;
      frames.push({
        t: game.t, hp: me.hp, target: game.foe.hp, pool: me.pool, click,
        incoming: me.ledger.injected, shield: me.shield,
        cups: [1, 4].map(id => {
          const g = me.byId[id];
          return {water: g.v, cap: g.cap, sub: g.sub, fired: g.stat.used};
        })
      });
    }
    if (!game.done) throw new Error('对照未结束');
    return {frames, hp: me.hp, t: game.t, win: game.win, events: game.events};
  }

  function replay(kind, row, interval = 30) {
    const enemy = B.enemy(kind === 'rush' ? 'rush' : 'boss');
    // Only this local fixture loses the crystal's overflow effect. Never edit the card list.
    if (kind === 'dry') enemy.items.find(p => p.n === 10).spill = -.6;
    return observe(B.fight(setup(row), enemy), interval);
  }

  function pour({fromTop, release, hp, time = 1.5}) {
    // A continuous stream runs for 1.5 s. No other timers, charges or attacks in this diagram.
    // release is either null or a time inside [0, 1.5). The incoming transfer lands at 1.5.
    if (time < 0 || time > 1.5 || (release !== null && !(release >= 0 && release < 1.5))) {
      throw new RangeError('试验只覆盖预警和命中瞬间');
    }
    const clicked = release !== null && release <= time;
    const impact = time === 1.5;
    const initial = 4, rate = 2, shot = impact ? 5 : 0;
    const before = clicked ? release : time;
    const over = before * rate;
    const inflow = (time - before) * rate + (fromTop ? shot : 0);
    const held = (clicked ? 0 : initial) + inflow;
    const upper = Math.min(held, initial);
    const each = (over + Math.max(0, held - initial)) / 2;
    const base = 6 + (clicked ? initial : 0) + (fromTop ? 0 : shot);
    return {
      upper, each, base, clean: base < 10, clicked, impact,
      hp: Math.max(0, hp - time * rate - (impact && !clicked ? 7 : 0)),
      shield: clicked && !impact ? 7 : 0, incoming: shot
    };
  }
  // Put the proposed defender in the controllable slot. Only the shield policy is scripted.
  function lure(initialWater, raise) {
    const defender = B.loadout(0, 0, [[2,3,5],[5,2,1],[1,4,1]]);
    const game = B.fight(defender, B.loadout(0,0,[]));
    game.me.pool = initialWater;
    B.refresh(game.me);
    const frames = [];
    let readyAt = null;
    for (let tick = 24; tick <= 40; tick++) {
      game.advance(tick / 4);
      if (tick === 24 && raise && !game.click(1)) throw new Error('未能开盾');
      const upper = game.me.byId[1], lower = game.me.byId[2];
      if (B.full(lower) && readyAt === null) readyAt = game.t;
      frames.push({ t:game.t, upper:upper.v, lower:lower.v, base:game.me.pool,
        sub:lower.sub, shield:game.me.shield, readyAt });
      if (readyAt !== null) break;
    }
    return {frames, readyAt};
  }
  return {setup, observe, replay, pour, lure};
});
