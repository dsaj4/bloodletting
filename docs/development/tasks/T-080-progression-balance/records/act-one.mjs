import assert from 'node:assert/strict';
import {B, E, paths, begin, move, original, card, name, round, battle} from './battle-lab.mjs';

// 试验参数均为临时实例差异。不会回写 cards 或改变后续抽签。
export const versions={
  control:{width:4}, harbor:{width:4,opening:-10}, trial:{width:4,opening:-10,boss:10},
  tide78:{width:4,opening:-10,boss:12,edge:-1,capacity:1,rush:2},
  tide80:{width:4,opening:-10,boss:14,edge:-1,capacity:1,rush:2},
  base:{}, shore:{opening:-5}, fork:{opening:-5,fork:-1},
  short:{opening:-5,boss:6}, long:{opening:-5,boss:12},
  wave:{opening:-5,claw:3}, heavy:{opening:-5,cannon:5},
  safe:{opening:-10}, local:{opening:-10,fork:-1}, first:{opening:-10,cannon:6},
  second:{opening:-10,claw:3}, plus6:{opening:-10,boss:6}, plus10:{opening:-10,boss:10},
  plus14:{opening:-10,boss:14}, plus18:{opening:-10,boss:18},
};
export function opponent(id, cfg) {
  const e=B.enemy(B.nodes[id].type);
  e.hp=e.max+=id[0]==='1'?cfg.opening||0:e.type==='boss'?cfg.boss||0:0;
  if(e.type==='boss') {
    for(const p of e.items) {
      if(p.n===5&&cfg.capacity) p.cap=cfg.capacity;
      if(p.n===5) p.hit=cfg.cannon||0;
      if(p.n===12) p.hit=cfg.claw||0;
    }
  }
  if(id==='6A'&&cfg.rush) e.hp=e.max+=cfg.rush;
  return e;
}

function tuneFork(spec,cfg) {
  for(const p of spec.items) if(p.n===25) {
    if(cfg.fork) p.shield=cfg.fork;
    if(cfg.edge) p.hit=(p.hit||0)+cfg.edge;
  }
}

// 各数值是拿取/摆位偏好，非战力估算。只读当前货架、自有件和战前可见敌型。
const order={5:16,18:3,19:10,20:4,21:14,22:4,23:5,24:9,25:17,26:7,27:7,28:3,
  29:10,30:8,31:18,32:9,33:11,34:9,35:13,36:4,37:12,38:3,39:10,40:5,41:6,
  42:2,43:4,44:6,45:5,46:10,47:13,48:9,49:6,50:7,51:11,52:14,53:6,54:11,
  55:4,56:16,57:8,58:15};
export function value(n,items,plan,type) {
  const has=k=>items.some(p=>p.n===k);
  if(plan==='chase'&&[44,47].includes(n)&&!has(n)) return 30;
  if(n===47 && items.some(p=>card(p.n).hit>=8)) return 23;
  if(n===44 && has(42)) return 19;
  if(n===34 && type==='elite') return 20;
  if(n===46 && type==='boss') return 19;
  if(n===27 && type==='boss') return 14;
  return order[n]??(n>73?5:0);
}
const leadRank={25:24,37:16,51:17,54:13,35:14,58:19,31:18,5:18,19:8,48:9,57:8};
function lead(p) {return (leadRank[p.n]??(p.n===74||p.n===76?12:0))+(p.hit||0)*5}
export function equip(items,box,type,plan='zero',limit=5) {
  const pool=items.filter(p=>!card(p.n).relic);
  const top=pool.toSorted((a,b)=>lead(b)-lead(a))[0];
  const mid=(box.w+1)/2, placements=[[top.uid,mid,box.h,+(card(top.n).h>1)]];
  let x=1;
  const rank=p=>value(p.n,items,plan,type)+(p.hit||0)*2;
  for(const p of pool.filter(p=>p!==top).sort((a,b)=>rank(b)-rank(a))) {
    const r=+(card(p.n).h>1), w=B.dimensions({...p,r})[0];
    if(x+w-1>Math.min(box.w,limit)||rank(p)<5)continue;
    placements.push([p.uid,x,1,r]); x+=w;
  }
  return placements;
}
export function removeExcess(r,plan) {
  while(r.over) {
    const bag=r.stash.toSorted((a,b)=>value(a.n,r.hero.items,plan)-value(b.n,r.hero.items,plan));
    assert(r.recycle(bag[0].uid));
  }
}
function grow(r,plan) {
  const best=r.hero.items.filter(p=>!p.hit&&card(p.n).hit).sort((a,b)=>lead(b)-lead(a))[0];
  if(!best || (plan==='focus'&&r.hero.items.some(p=>p.hit))) return 0;
  return r.refine(best.uid,'hit')?best.uid:0;
}
export const active=plan=>['zero','mix','turn','chase','gear'].includes(plan);
export function play({seed,route,kit='bell',plan='zero',hand='base',version='base',detail=false,drop=0,late=0}) {
  const cfg=typeof version==='string'?versions[version]:version;
  assert(cfg);
  const r=begin(seed,kit), path=paths[route], steps=[], fights=[];
  let normal=0, later=false;
  for(const id of path) {
    assert(r.enter(id));
    const a=r.hero, type=r.node.type, items=()=>a.items;
    const s={id,type,hp:a.hp,max:a.max,gold:r.gold,random:r.random,action:'跳过'};
    steps.push(s);
    const use=plan==='turn'&&!later?'chase':plan;
    const score=n=>value(n,items(),use);
    if(r.stage==='prep') {
      const count=fights.length+1;
      s.no=count;
      s.normal=['boss','elite'].includes(type)?null:++normal;
      if(count>1) {
        const pool=items().filter(p=>!(count===late && p.uid===r.uid)&&!(drop===p.uid&&id==='8A'));
        const layout=equip(pool,r.box,type,use,cfg.width??5);
        // 合法整备，暂存溢出时先结算退仓。常规 35 线均不需额外生成库存。
        move(r,layout);
        removeExcess(r,use);
      }
      assert(!r.over);
      const spec=structuredClone(a);
      tuneFork(spec,cfg);
      const enemy=opponent(id,cfg);
      const f=battle(spec,enemy,hand,detail);
      s.spec=spec;
      s.enemy=detail?enemy:enemy.hp;
      s.action='战斗';
      s.f=f;
      s.loss=(s.hp-f.left)/s.max;
      // 同一输入只缓存战斗，结算、奖励和购买每条路线均调用 Run。
      r.stage='fight';
      r.game={...f,done:true,me:{hp:f.left,max:a.max,ledger:f.me},foe:{ledger:f.enemy}};
      assert(r.settle());
      s.restore=r.report.restore; s.after=a.hp;
      r.after();
      fights.push(s);
      if(!f.win||type==='boss') break;
      s.offer=[...r.loot];
      const best=s.offer.toSorted((a,b)=>score(b)-score(a))[0];
      let pick=(active(plan)||count===1&&['stop','dry','focus'].includes(plan))?best:0;
      if(plan==='misfit' && count===1) pick=s.offer.toSorted((a,b)=>score(a)-score(b))[0];
      if(plan==='misfit' && count>1) pick=best;
      if(pick && !score(pick) && plan!=='misfit') pick=0;
      assert(r.reward(pick));
      s.pick=pick;
      if(r.stage==='bonus') {
        if(active(plan)&&plan!=='gear') {assert(r.improve(0)); s.bonus='扩心'}
        else assert(r.leave());
      }
      if(plan==='turn' && count===1 && ![44,47].includes(pick)) later=true;
    } else if(type==='shop') {
      s.offer=[...r.shelf];
      s.can=s.offer.map((n,i)=>r.can(i===4?7:card(n).price,i===4));
      const buy=s.offer.map((n,i)=>({n,i})).filter(({i})=>i!==4&&s.can[i])
        .sort((a,b)=>score(b.n)-score(a.n))[0];
      if(active(plan)&&buy && score(buy.n)>=7 && !(plan==='mix'&&r.gold<14&&score(buy.n)<13)) {
        assert(r.buy(buy.i));
        s.pick=buy.n;
        s.action='购买';
      }
      if(['mix','focus'].includes(plan)) {
        s.up=grow(r,plan);
        if(s.up) s.action+=' 精修';
      }
      assert(r.leave());
    } else if(type==='rest') {
      if(['mix','focus'].includes(plan)&&a.hp/a.max>.89) s.up=grow(r,plan);
      if(s.up) s.action='精修';
      else if(plan!=='dry' && r.rest()) s.action='补血';
      else assert(r.leave());
    } else if(type==='temple' && active(plan)&&plan!=='gear') {
      assert(r.improve(0));s.action='扩心';
    } else assert(r.leave());
    if(r.over) {
      assert(r.arrange());removeExcess(r,plan);assert(r.confirm());
    }
    s.end=[a.hp,a.max,r.gold,r.random];
  }
  assert.equal(r.stage,'end');
  if(!['mix','focus'].includes(plan)) assert(!r.hero.items.some(p=>p.hit));
  assert(r.hero.items.every(p=>!p.hit||p.hit===1));
  return {seed,route,kit,plan,hand,version,steps,fights,win:r.report.win,at:r.node.id};
}

// 历史点法单列诊断。固定路线、同一真实首奖，逐站核对资源和点击。
export function regression(kit='bell',cfg={},swap=25,mode='stop',gap=2.15) {
  const r=begin(24,kit), rows=[];
  for(const id of paths[0]) {
    assert(r.enter(id));
    if(r.stage==='prep') {
      if(id!=='1A') {
        const top=kit==='old'?4:3;
        const low=kit==='old'?[[3,1,1]]:[[1,1,1],[2,2,1]];
        const alt=mode==='hook'&&id[0]>='6';
        move(r,[[top,3,5],...alt?[[top+1,1,1,1],[top+2,3,1]]:low]);
      }
      r.opponent=opponent(id,cfg);
      if(id==='3A') tuneFork(r.hero,cfg);
      assert(r.start());
      const f=r.game, old=kit==='old', start=id==='1A';
      const times=start&&old?original.battles[0].inputs.map(e=>[e.t,e.uid]):
        [...Array.from({length:30},(_,i)=>[gap*(i+1),start?1:old?4:3]),
         ...((!old&&['1A','3A'].includes(id))?[9.90,13.10]:[9.45,16.85]).map(t=>[t,start?2:mode==='hook'&&id[0]>='6'?(old?5:4):old?3:1])];
      for(const [t,uid] of times.sort((a,b)=>a[0]-b[0])) {
        f.advance(t);
        if(!f.done) f.click(uid);
      }
      f.advance(80);assert(r.settle());r.after();
      rows.push([id,round(f.t),round(f.me.hp),f.events.filter(e=>e.type==='knock').length]);
      if(!f.win||id==='8A') break;
      assert(r.reward(start?swap:id==='3A'&&mode==='hook'?21:0));
    } else if(id==='5A'&&mode==='hook') {
      assert(r.buy(r.shelf.indexOf(46)));assert(r.leave());
    } else if(id==='7A') {assert(r.rest()||r.leave())}
    else assert(r.leave());
  }
  return rows;
}
export function brief(z) {
  return z.steps.map(s=>[s.id,round(s.hp),s.max,s.gold,s.action,s.offer?.map(name),s.pick&&name(s.pick),s.up,
    s.spec?.items.map(p=>[p.uid,name(p.n),p.x,p.y,p.hit]),s.f&&[round(s.f.t),round(s.f.left),round(s.after),s.f.reason,s.f.used]]);
}
