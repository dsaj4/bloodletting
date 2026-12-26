// Diagnostic branches over the frozen r1 engine. No card files, drop tables or UI are changed.
import assert from 'node:assert/strict';
import { B, routes, position, place, fmt } from './r1.mjs';
import { options, grow, smith } from './sail.mjs';

const card = p => B.cards[p.n];
function sample(name, values) {
  const n=B.cards.length;
  B.cards.push({n,name,id:'T084-'+n,tide:n+200,w:1,h:1,cap:4,price:0,...values});
  return n;
}
assert.equal(B.cards.length,74);
export const kits = {
  bell: [sample('短刀',{hit:3,shield:1}),sample('铜铃',{hit:3,bells:1})],
  guard: [sample('采血针',{hit:3,mend:1}),sample('木盾',{hit:2,shield:3})],
  old: [18,19,5]
};
export function begin(seed,kit='bell') {
  const r=new B.Run(seed);
  if (kit!=='old') {
    const [first, second] = kits[kit];
    r.hero=B.loadout(0,0,[[first,3,5],[second,1,1]]);
    r.uid=2;
  }
  return r;
}
export const a2 = {first:44, rush:56, boss:78, delay:1, fork:-1};
export function tune(enemy, id, c) {
  const hp=id[0]==='1'?c.first:id==='6A'?c.rush:id==='8A'?c.boss:
    enemy.type==='elite'?(id==='3B'?c.early:null)??c.elite:null;
  if (hp) enemy.max=enemy.hp=hp;
  if (id==='8A' && c.delay) enemy.items.find(p=>p.n===5).cap=c.delay;
  if (enemy.type==='elite' && c.dam) enemy.items.find(p=>p.n===6).cap=c.dam;
}

// A fixed heuristic adapted from the old study. Ranks express preferences, not combat strength.
// All changes of plan read only held pieces, the current offer and the visible node type.
const rank = [0,0,0,0,0,16,0,0,0,8,0,0,6,0,0,0,0,5,
  3,10,4,14,4,5,9,17,7,7,3,10,8,18,9,11,9,13,4,12,4,10,5,6,2,4,6,5,10,13,9,
  6,7,11,14,6,11,4,16,8,15,2,3,3,8,3,4,3,4,4,4,3,4,4,10,2,5,5,5,5];
assert.equal(rank.length,B.cards.length);
const upper = {5:18,19:8,25:24,31:18,35:14,37:16,48:9,51:17,54:13,57:8,58:19,74:12,76:12};
const schools = {
  chime:[27,37,38,39,40,41,52,58,64,65], deep:[5,21,31,33,47,48,56],
  shell:[25,26,30,32,46,49,50,51,52], drain:[42,43,44,45,69],
};
export function preference(n,items,style='free',type='') {
  const has=(...ns)=>items.some(p=>ns.includes(p.n));
  const carries = items.some(p=>B.cards[p.n].hit>=8);
  let v=rank[n];
  assert(Number.isFinite(v));
  if (n===47 && carries) v=23;
  if (n===44 && has(42,43)) v=19;
  if (n===34 && type==='elite') v=20;
  if (n===46 && type==='boss') v=19;
  if (n===27 && type==='boss') v=14;
  if (schools[style]?.includes(n)) v+=9;
  return v;
}
function order(pool, weight) {
  return pool.toSorted((a,b)=>weight(b)-weight(a)||a.uid-b.uid);
}
const hit = p => (p.hit||0)+(card(p).hit||0);
const lead = p => (upper[p.n]||0)+(p.hit||0)*5;
export function grid(hero,type,pol) {
  const {layout='bank',style='free',width=4}=pol;
  const items=hero.items, box=B.bottles[hero.bottle], mid=(box.w+1)/2;
  const score=p=>preference(p.n,items,style,type)+(p.hit||0)*2;
  const active=items.filter(p=>!card(p).relic);
  assert(active.length);
  const rows=[];
  function add(p,x,y,r=0) {
    if (!p||rows.some(a=>a.uid===p.uid)) return false;
    let a=p;
    for (let i=0;i<4&&a.r!==r;i++) a=B.turn(a);
    a={...a,x,y};
    if (a.r!==r || !B.fits(a,rows,box)) return false;
    rows.push(a);
    return true;
  }
  const free=p=>!rows.some(a=>a.uid===p.uid);
  const turn=p=>+(card(p).h>1);
  const w=p=>B.dimensions({...p,r:turn(p)})[0];
  const ranked=order(active,score);
  let top=order(active,lead)[0];
  if (layout==='short') top=order(active.filter(p=>card(p).cap===4),lead)[0]||top;
  if (layout==='sweep') top=active[0];
  if (layout==='swap') top=ranked.find(p=>p.uid===2)||top;
  if (layout==='front') top=order(active,hit)[0];
  if (layout==='floor') {
    for (const p of ranked) {
      if (!rows.length) add(p,mid,1,turn(p));
      else if (!add(p,1,1,turn(p))) add(p,box.w+1-w(p),1,turn(p));
    }
    return position({items:rows});
  }
  if (layout==='single') return [[top.uid,mid,box.h,turn(top)]];
  if (hero.heart===1) {
    const bridge=ranked.find(p=>w(p)===3);
    if (bridge) add(bridge,mid-1,box.h,turn(bridge));
    else {
      add(top,mid-1,box.h,turn(top));
      const right=ranked.find(p=>free(p)&&w(p)===1);
      if (right) add(right,mid+1,box.h,turn(right));
    }
  } else assert(add(top,Math.min(mid,box.w-w(top)+1),box.h,turn(top)));
  if (layout==='sweep') {
    for (const p of items.filter(free)) {
      for (let y=1;y<=box.h && free(p);y++)
        for (let x=1;x<=box.w && free(p);x++) add(p,x,y,turn(p));
    }
    return position({items:rows});
  }
  const pool=ranked.filter(p=>free(p)&&score(p)>=5);
  if (layout==='split') {
    if (pool.length) add(pool[0],1,1,turn(pool[0]));
    const right=pool.find(p=>free(p)&&w(p)+w(pool[0])<box.w);
    if (right) add(right,box.w+1-w(right),1,turn(right));
  } else {
    let x=1;
    for (const p of pool) {
      if (x+w(p)-1>Math.min(box.w,width)) continue;
      assert(add(p,x,1,turn(p)));
      x+=w(p);
    }
  }
  if (pol.relic) for (const p of order(items.filter(p=>card(p).relic),score)) {
    const wet=[17,64,66,67,68,69,70].includes(p.n);
    for (const y of wet ? [1,2] : [box.h,box.h-1])
      for (const x of [mid-1,mid+1,1,box.w]) if (free(p)) add(p,x,y);
  }
  return position({items:rows});
}

export function arrange(r,id,pol,hooks) {
  const items=r.hero.items;
  const plan=pol.fixed??hooks.grid?.(r.hero,B.nodes[id].type,pol)??grid(r.hero,B.nodes[id].type,pol);
  const stash=order(items.filter(p=>!plan.some(([uid])=>p.uid===uid)),
    p=>preference(p.n,items,pol.style)+(p.hit||0)*2);
  place(r,plan,stash.slice(B.config.stock).map(p=>p.uid));
}
function best(r,pol) {
  const list=options(r).filter(o=>r.stage!=='shop'||r.can(o.cost));
  if (pol.mode==='one'&&r.hero.items.some(p=>p.hit||p.shield)) return;
  return list.sort((a,b)=>+(b.key==='hit')-+(a.key==='hit')||
    lead(r.item(b.uid))-lead(r.item(a.uid)))[0];
}
function purchase(r,pol,v,hooks) {
  const value=n=>hooks.value?.(n,r.hero.items,pol)??preference(n,r.hero.items,pol.style);
  const store=r.shelf.map((n,i)=>({n,i})).filter(a=>a.i!==4&&r.can(B.cards[a.n].price));
  const chosen=pol.mode==='grab'?store[0]:store.sort((a,b)=>value(b.n)-value(a.n))[0];
  v.offer=[...r.shelf];
  if (chosen && pol.mode!=='one' && (pol.mode==='grab'||value(chosen.n)>=7)
    && !(pol.mode==='mixed'&&r.gold<14&&value(chosen.n)<13)) {
    v.bought=chosen.n;
    assert(r.buy(chosen.i));
  }
  if (['mixed','one'].includes(pol.mode)) {
    const up=best(r,pol);
    if (up) { smith(r,up); v.up=up; }
  }
  assert(r.leave());
}
// Store the base attributes so a normal run can undo the experimental combat values after settlement.
export function combatValues(hero,cfg) {
  const patches=[];
  for (const p of hero.items) {
    const extra=p.n===25&&cfg.fork?{hit:cfg.fork}:cfg.kitDelta?.[p.n];
    if (!extra) continue;
    for (const [key,amount] of Object.entries(extra)) {
      assert(['hit','shield'].includes(key));
      patches.push([p,key,p[key]]);
      p[key]=(p[key]||0)+amount;
    }
  }
  return patches;
}
export function travel(play,seed,index,pol={},hooks={}) {
  const {kit='bell',mode='zero',tune:cfg={},control={},temple='expand'}=pol;
  const r=begin(seed,kit), visits=[],fights=[];
  const keep=['zero','mixed','gear','grab'].includes(mode);
  const finish=()=>({r,visits,fights,win:fights.at(-1)?.id==='8A'&&fights.at(-1).battle.win});
  for (const id of routes[index]) {
    assert.equal(r.stage,'map');
    arrange(r,id,pol,hooks);
    if (hooks.before?.(r,id,visits)===false) return finish();
    assert(r.enter(id));
    const v={id,hp:fmt(r.hero.hp),max:r.hero.max,gold:r.gold};
    visits.push(v);
    if (r.stage==='prep') {
      tune(r.opponent,id,cfg);
      const patches=combatValues(r.hero,cfg);
      hooks.prep?.(r,id,v);
      if (hooks.trace) {
        v.spec=structuredClone(r.hero);
        v.enemy=structuredClone(r.opponent);
      }
      v.battle=play(r,hooks.control?.(r,id)??control);
      for (const [p,key,old] of patches) {
        if (old===undefined) delete p[key];
        else p[key]=old;
      }
      v.after=fmt(r.hero.hp);
      fights.push(v);
      if (r.stage==='end') break;
      v.offer=[...r.loot];
      assert(v.offer.every(n=>n<74));
      const value=n=>hooks.value?.(n,r.hero.items,pol)??preference(n,r.hero.items,pol.style);
      const take=keep||fights.length===1&&['stop','one'].includes(mode);
      const pick=take?(mode==='grab'?r.loot[0]:r.loot.toSorted((a,b)=>value(b)-value(a))[0]):0;
      v.pick=hooks.pick?.(r,id,pick)??pick;
      assert(r.reward(v.pick));
      if (r.stage==='bonus') {
        v.expand=keep&&mode!=='gear';
        assert(v.expand?r.improve(0):r.leave());
      }
    } else if (r.stage==='shop' && (keep||mode==='one')) purchase(r,pol,v,hooks);
    else if (r.stage==='rest') {
      if (mode==='gear'&&temple==='skip'&&r.hero.max-r.hero.hp<=1e-7) {
        v.rest='skip';
        assert(r.leave());
        continue;
      }
      const up=['mixed','one'].includes(mode) && r.hero.max-r.hero.hp<8 ? best(r,pol) : null;
      v.rest=hooks.rest?.(r,id)??up??(r.hero.max-r.hero.hp>1e-7?'heal':'grow');
      grow(r,v.rest);
    } else if (r.stage==='temple') {
      v.temple=temple;
      if (temple==='expand') assert(r.improve(0));
      else if (temple==='skip') assert(r.leave());
      else {
        const axis=+temple.startsWith('bottle');
        assert(r.replace(axis,Number(temple.at(-1))));
        // Refit may have put pieces in storage. Restore all legal placements before leaving.
        const plan=grid(r.hero,'',pol);
        for (const p of [...r.hero.items]) if (p.x) assert(r.move({...p,x:0,y:0}));
        for (const [uid,x,y,rot=0] of plan) assert(r.move({...r.item(uid),x,y,r:rot}));
        while (r.over) assert(r.recycle(r.stash.at(-1).uid));
        assert(r.confirm()&&r.leave());
      }
    } else if (keep&&pol.pact&&['blade','tide'].includes(r.stage)&&r.can(r.stage==='blade'?6:7,true)) {
      assert(r.pact());
      v.pact=true;
    } else assert(r.leave());
  }
  return finish();
}
