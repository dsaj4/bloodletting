// Load only the approved r1 engine, never arbitrary HTML or development files.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const page = readFileSync(process.env.BLOODLETTING_R1 || '.tmp/t084-r1/out/plain.html', 'utf8');
const digest = createHash('sha256').update(page).digest('hex');
assert.equal(digest, '04e291ada07c6f33d7626123693f2f120c3d87d92ee7ff7c572558219c77ad5b');
const start = page.indexOf('const BL =');
const end = page.indexOf('</script>', page.indexOf('Object.assign(B,{Run'));
assert(start > 0 && end > start);
export const source = page.slice(start, end).replace(/<\/script>\s*<script>/g, '');
export const [B,drawLoot] = Function('module', 'location', "'use strict';\n" + source + '\nreturn [BL,EbbItems.loot];')(undefined, {search: ''});
assert.equal(B.HZ, 120);
export const fmt = n => Math.round(1000 * n) / 1000;
export const label = n => B.cards[n].name;
export const starter = () => new B.Run(24).hero;
export const routes = [];
function walk(prefix, open) {
  if (!open.length) routes.push(prefix);
  for (const id of open) walk([...prefix, id], B.nodes[id].next);
}
walk([], new B.Run(24).open);
assert.equal(routes.length, 35);
export const mainRoute = ids => {
  const index = routes.findIndex(p => p.join(' ') === ids);
  assert(index >= 0);
  return index;
};

// Deterministic random seeds cover the uint32 range, unlike neighboring low LCG seeds.
export function seedAt(series, index) {
  const bytes = createHash('sha256').update('T-084/' + series + '/' + index).digest();
  return bytes.readUInt32LE();
}

export function place(run, layout, recycle = []) {
  // The shared bag UI clears the board before applying the chosen layout, too.
  assert.equal(run.stage, 'map');
  assert(run.arrange());
  for (const p of [...run.hero.items]) if (p.x) assert(run.move({...p, x: 0, y: 0}));
  const used = new Set();
  for (const [uid, x, y, rotation = 0] of layout) {
    assert(!used.has(uid));
    used.add(uid);
    let p = run.item(uid);
    assert(p && x > 0 && y > 0);
    for (let i = 0; i < 4 && p.r !== rotation; i++) p = B.turn(p);
    assert.equal(p.r, rotation);
    assert(run.move({...p, x, y}));
  }
  for (const uid of recycle) assert(run.recycle(uid));
  assert(run.confirm());
}

export const position = hero => hero.items.filter(p => p.x).map(p => [p.uid, p.x, p.y, p.r]);
export const planKey = hero => JSON.stringify([hero.heart, hero.bottle, hero.extra || 0,
  hero.max, hero.hp, hero.items.filter(p => p.x).map(p => [p.n,p.uid,p.x,p.y,p.r,p.hit||0,p.shield||0,p.spout||0,p.pierce||0,p.cap||0])]);

// Reaction begins on the first tick where the cue is visible. Single input queue.
// "miss" is a lost input, followed by a fresh reaction, not an instantaneous retry.
export function operate(game, {lag=300, gap=250, method='tap', miss=0, jitter=0, rng=0, cue=1, wind=0,
  upperCue=cue, repeatTop=false}={}, signal=null) {
  const hz = B.HZ, interval = Math.ceil(gap * hz / 1000);
  const timers = new Map();
  const {me, foe} = game;
  const armed = new Set();
  const fullAt = new Map();
  const waitTicks = Math.ceil(wind * hz / 1000);
  game.manual=[];
  assert(cue>0 && cue<=1 && upperCue>0 && upperCue<=1);
  const tops=me.groups.filter(a=>a.top===me.h&&a.bottom>0&&a.cap===4);
  const upper=tops.length===1?tops[0]:null;
  let last = -Infinity, attempts = 0, released = false;
  const lamp = me.groups.find(g => g.parts.some(p => p.n === 18));
  const tooth = me.groups.find(g => g.parts.some(p => p.n === 19));
  const connected = lamp && tooth && lamp !== tooth &&
    B.route(me, true).paths.some(a => a.parent === lamp.id && a.to === tooth.id);
  const randomLag = () => {
    rng = (Math.imul(1664525, rng) + 1013904223) >>> 0;
    return Math.ceil(Math.max(0, lag + (rng / 2**31 - 1) * jitter) * hz / 1000);
  };
  const limit = 120 * hz;
  for (let tick = 1; tick <= limit && !game.done; tick++) {
    game.advance(tick / hz);
    if (game.done) break;
    if (waitTicks) for (const g of me.groups) {
      if (!B.full(g)) fullAt.delete(g);
      else if (!fullAt.has(g)) fullAt.set(g,tick);
    }
    const ready=g=>B.full(g)&&(!waitTicks||tick-fullAt.get(g)>=waitTicks);
    // Optional experiment: after the first successful ordinary action on the
    // single 4 L upper channel, only that vessel may repeat. No extra click.
    if(repeatTop&&upper&&upper.stat.used&&ready(upper)&&(!signal||signal({me,foe,g:upper,method}))){
      assert(!armed.has(upper));
      assert(game.click(upper.id));
      if(game.done) break;
    }
    // Exploratory one-shot reservation. A prior tap commits to the next full vessel.
    // Only the scheduler changes. All discharges still call the native click on a full group.
    for (const g of armed) if (ready(g)) {
      armed.delete(g);
      assert(game.click(g.id));
      if (game.done) break;
    }
    if (game.done) break;
    const warning = method === 'warn' && foe.groups.some(g => g.at > game.t);
    if (connected && !released && method === 'half' && tooth.v >= tooth.cap / 2 - 1e-8) released = true;
    let next = null, earliest = Infinity;
    for (const g of me.groups) {
      if (armed.has(g)) continue;
      if(repeatTop&&g===upper&&g.stat.used) continue;
      const threshold=g===upper?upperCue:cue;
      let act = threshold===1 ? B.full(g) : g.v>=threshold*g.cap-1e-8;
      const held = method==='wait' || (method==='lower'&&g.bottom===0);
      if (held && foe.shield>0 && g.hit>0 && !g.pierce) act=false;
      if (act&&signal&&!signal({me,foe,g,method})) act=false;
      if (act && connected) {
        if (method === 'half' && g === lamp && !released) act = false;
        if (method === 'pass' && g === lamp && !B.full(tooth) && !tooth.sub) act = false;
        if (method === 'pass' && g === tooth && B.full(lamp)) act = false;
      }
      if (act && method === 'warn' && !warning && g.parts.some(p => [27,30,46,52].includes(p.n))) act = false;
      if (!act) {
        timers.delete(g.id);
        continue;
      }
      if (!timers.has(g.id)) timers.set(g.id, tick + randomLag());
      const due = timers.get(g.id);
      if (due <= tick && due < earliest) {
        next = g;
        earliest = due;
      }
    }
    if (next && tick - last >= interval) {
      timers.delete(next.id);
      last = tick;
      const ordinal=++attempts;
      let dropped=ordinal===miss;
      if(typeof miss==='string') {
        assert(['upper1','upper4','lower1','lower2'].includes(miss));
        const order=1+game.manual.filter(a=>a.uid===next.id).length;
        const match=miss.startsWith('upper')?next===upper:next.bottom===0;
        dropped=match&&order===Number(miss.at(-1))&&!game.manual.some(a=>a.miss);
      }
      game.manual.push({t:game.t,uid:next.id,miss:dropped,ready:B.full(next)});
      if (!dropped) {
        if (ready(next)) assert(game.click(next.id));
        else armed.add(next);
      }
    }
  }
  assert(game.done, 'combat did not finish in 120 seconds');
  return game;
}

export function describe(game) {
  const {me, foe, events, inputs} = game;
  const first = (type, side) => events.find(e => e.type === type && e.side === side)?.t ?? null;
  const timestamps = (game.manual||inputs).map(i => i.t);
  const peak = Math.max(0, ...timestamps.map(t => timestamps.filter(w => w > t-1+1e-8 && w <= t).length));
  const fired = me.groups.filter(g => g.stat.used > 0);
  return {
    win: game.win, time: fmt(game.t), hp: fmt(me.hp), enemy: fmt(foe.hp),
    reason: game.reason, actions: inputs.length, attempts: timestamps.length, peak,
    ready: first('ready',0), hit: first('fire',0), threat: first('fire',1), warning: first('warn',1),
    firstDamage: events.find(e => e.type === 'fire' && e.side === 1 && e.damage > 0)?.t ?? null,
    used: fired.flatMap(g => g.parts.map(p => p.uid)), nFired: fired.length,
    usedKinds: fired.flatMap(g => g.parts.map(p => p.n)),
    damage: fmt(me.ledger.damage), shield: fmt(me.ledger.absorbed), heal: fmt(me.ledger.heal),
    spill: fmt(me.ledger.overflow), self: fmt(me.ledger.heart),
  };
}

// Repeated identical fights across routes are computed once. Restore original
// values at full precision before Run.settle, without carrying any new decisions.
export function makeRunner(max = 8000, measure = null, signal = null, experiment = null) {
  const cache = new Map();
  function play(run, control={}, alter=null) {
    assert.equal(run.stage, 'prep');
    assert.equal(run.over, 0);
    if (alter) alter(run);
    const key = JSON.stringify([planKey(run.hero), run.opponent, control]);
    let entry = cache.get(key);
    if (!entry) {
      assert(run.start());
      if (experiment) run.game=experiment(run.hero,run.opponent,run.game);
      const game = operate(run.game, control, signal);
      const result = describe(game);
      if (measure) result.detail=measure(game);
      entry = {result, game: {
        done:true, win:game.win, t:game.t, reason:game.reason,
        me:{hp:game.me.hp,max:game.me.max,ledger:game.me.ledger},
        foe:{hp:game.foe.hp,ledger:game.foe.ledger},
      }};
      if (cache.size >= max) cache.delete(cache.keys().next().value);
      if (max) cache.set(key, entry);
    } else {
      run.stage = 'fight';
      run.game = entry.game;
    }
    assert(run.settle());
    run.after();
    return entry.result;
  }
  play.size = () => cache.size;
  return play;
}
