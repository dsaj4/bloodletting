// Shared by Node verification and the standalone page. Always use r1 for combat and settlement conditions.
// Expose just the four pieces currently deployed in this controlled encounter.
export function formation(B,spec,upper=2,stored=0) {
  const order=spec.items.filter(p=>p.x).sort((a,b)=>a.y-b.y||a.x-b.x).map(p=>p.uid);
  if (!order.includes(upper)||stored===upper||stored&&!order.includes(stored)) throw Error('invalid placement');
  const hero=structuredClone(spec);
  let x=1;
  for (const id of order) {
    const p=hero.items.find(m=>m.uid===id);
    if (id===upper) Object.assign(p,{x:3,y:5});
    else if (id===stored) Object.assign(p,{x:0,y:0});
    else {
      Object.assign(p,{x,y:1});
      x+=B.dimensions(p)[0];
    }
  }
  for (const p of hero.items.filter(m=>m.x)) if (!B.fits(p,hero.items,B.bottles[0])) throw Error('invalid position');
  return hero;
}

export function round(B,spec,enemy,manual=true) {
  const game=B.fight(spec,enemy),groups=game.me.groups;
  const upper=groups.find(g=>g.top===5),lower=groups.find(g=>g.bottom===0);
  if (!upper||!lower||groups.length!==2) throw Error('expected two furnaces');
  const fullAt=new Map(),wind=Math.ceil(.3*B.HZ);
  let tick=0,offer=null,press=null,first=null;
  const stamps=[];
  const available=()=>!game.done&&manual&&!first&&!press&&lower.v>=lower.cap*.75-1e-8;
  function snapshot() {
    return {frame:tick,t:game.t,hp:game.me.hp,shield:game.me.shield,wall:game.foe.shield,
      warning:game.foe.groups.some(g=>g.at>game.t),fill:lower.v/lower.cap};
  }
  function fire(g) {
    if (game.done||!fullAt.has(g)||tick-fullAt.get(g)<wind||!B.full(g)) return;
    if (g===lower&&!first&&manual&&!press) return;
    const state=snapshot(),guard=g.stat.shield,bells=game.foe.bells;
    if (!game.click(g.id)) throw Error('full vessel rejected');
    fullAt.delete(g);
    const e=game.events.findLast(v=>v.side===0&&v.type==='fire'&&v.uid===g.id);
    const row={...state,low:g===lower,damage:e?.damage??0,blocked:e?.blocked??0,
      shell:!!e?.shell,added:g.stat.shield-guard,bells:Math.min(5-bells,e?.bells??0),
      leftBells:game.foe.bells};
    stamps.push(row);
    if (g===lower&&!first) first=row;
  }
  function commit() {
    if (!available()) return false;
    press=snapshot();
    fire(lower);
    return true;
  }
  function step() {
    if (game.done) return;
    if (++tick>B.HZ*120) throw Error('combat timed out');
    game.advance(tick/B.HZ);
    if (game.done) return;
    for (const g of groups) {
      if (!B.full(g)) fullAt.delete(g);
      else if (!fullAt.has(g)) fullAt.set(g,tick);
    }
    fire(upper);
    fire(lower);
    if (available()&&!offer) offer=snapshot();
  }
  function releaseIn(g) {
    if (!fullAt.has(g)) return null;
    return Math.max(0,fullAt.get(g)+wind-tick)/B.HZ;
  }
  return {game,upper,lower,stamps,available,step,commit,releaseIn,
    get tick(){return tick},get first(){return first},get press(){return press},get offer(){return offer}};
}
