// 只在进程里加载指纹匹配的离线引擎。绝不启动场景或向输入目录写文件。
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.env.T080_ARCHIVE ?? 'D:/bloodletting/docs/development/tasks/T-076-demo-coordination/records';
function read(end, sha) {
  const data = readFileSync(join(dir, '2026-12-19-1234' + end));
  assert.equal(createHash('sha256').update(data).digest('hex'), sha);
  return data.toString('utf8').replace(/^\uFEFF/, '');
}
const html = read('.html','7bea36b97d487c83d530ea57fac7a4965a3ff58855a5bcf283e7a8793f4b66ad');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
export const original = JSON.parse(read('-battle.json','8a5f20f6033cb5f7e22b8bf044934784c145e154bda37975421ceda78a6ee211'));
// 在当前 realm 跑固定代码，避免逐帧跨 vm 调用。只取数据、战斗和 Run 三段。
export const { BL:B, EbbItems:E } = Function('location','module', scripts.slice(1,4).join('\n')+
  '\nreturn {BL,EbbItems}')({search:'?seed=24'},undefined);
export const card = n => B.cards[n];
export const name = n => n ? card(n).name : '放弃';
export const round = x => Math.round(x*1000)/1000;
export const seedFor = (split, i) => createHash('sha256').update('T080/'+split+'/'+i).digest().readUInt32LE();
export const paths = [];
function extend(route) {
  const node = B.nodes[route.at(-1)];
  if (node.type === 'boss') paths.push(route);
  else for (const next of node.next) extend([...route,next]);
}
for (const start of new B.Run(24).open) extend([start]);
assert.equal(paths.length,35);
assert.deepEqual([E.n(22),E.n(43),E.n(44),E.n(33)],[25,46,47,36]);

// 独立开局编号，既不改 E.list 也不消费抽签。刃铃与旧样品同值。
function starter(label, values) {
  const n=B.cards.length;
  B.cards.push({n, name:label, id:'T080-'+n,tide:n+200,w:1,h:1,cap:4,price:0,...values});
  return n;
}
const knife=starter('短刀',{hit:3,shield:1}), bell=starter('铜铃',{hit:3,bells:1});
const awl=starter('采血针',{hit:3,mend:1}), buckler=starter('木盾',{hit:2,shield:3});
export const presets={bell:[knife,bell],guard:[awl,buckler],old:[18,19,5]};
export function begin(seed,kit) {
  const run=new B.Run(seed);
  if (kit!=='old') {
    const [top,low]=presets[kit];
    run.hero=B.loadout(0,0,[[top,3,5],[low,1,1]]);
    run.uid=2;
  }
  return run;
}
export function move(run, placements) {
  for(const p of run.hero.items) if(p.x) assert(run.move({...p,x:0,y:0}));
  for(const [uid,x,y,r=0] of placements) assert(run.move({...run.item(uid),x,y,r}));
}

// 公开信息点法。每 50 ms 看一次满炉，多个满炉每次只点一个，点后重新观察。
export const hands={fast:1,base:3,slow:6,miss:3,hold:3,prime:3,primeSlow:6,primeReact:3,primeReactSlow:6};
export function drive(f, hand) {
  const delay=hands[hand], ready=new Map();
  assert(delay);
  const hook=hand.startsWith('prime')&&f.me.groups.find(g=>g.many[43]&&g.parts.length===1);
  let wait=0,missed=0,clicks=0,alarm=null;
  for(let clock=1;clock<=1600&&!f.done;clock++) {
    f.advance(clock/20);
    if(f.done) break;
    const warning=f.foe.groups.some(g=>g.at>f.t);
    alarm=warning?(alarm??clock):null;
    for (const g of f.me.groups) {
      if(!B.full(g)) ready.delete(g.id);
      else if(!ready.has(g.id)) ready.set(g.id,clock);
    }
    if(clock<wait) continue;
    const available=f.me.groups.filter(g=>clock-ready.get(g.id)>=delay)
      .sort((a,b)=>b.top-a.top||a.left-b.left);
    for(const g of available) {
      if(hook&&!hook.stat.used) {
        if(g===hook&&!warning) continue;
        // 原 prime 假定预先盯住警报。React 另从首次可见的预警计反应时。
        if(g===hook&&hand.startsWith('primeReact')&&clock-alarm<delay) continue;
        if(g!==hook&&!B.full(hook)&&g.top>hook.top) continue;
      }
      if(hand==='hold') {
        // 敌方存在大炉时待警，最多留满 1.2 秒。避免向尚有厚盾的敌人白打。
        if(!warning && (g.many[43]||g.quake) && f.foe.groups.some(o=>o.cap>4)
          && clock-ready.get(g.id)<24) continue;
        if(f.foe.shield>=g.hit&&g.hit&&!g.pierce&&!g.shield&&f.foe.until-f.t<=1.15) continue;
      }
      if(hand==='miss'&&clicks===2&&!missed) {
        missed++; wait=clock+16; break;
      }
      assert(f.click(g.id));
      ready.delete(g.id);
      clicks++; wait=clock+3;
      break;
    }
  }
  assert(f.done);
  return missed;
}

// 整个战斗状态相同才复用。详细回放一律重算，不让缓存影响随机数和收支。
const cache=new Map();
export function battle(hero,enemy,hand,detail=false) {
  const key=detail?null:JSON.stringify([hero.heart,hero.bottle,hero.max,hero.hp,hero.extra,
    hero.items.filter(p=>p.x),enemy,hand]);
  if(!detail && cache.has(key)) return cache.get(key);
  const f=B.fight(hero,enemy);
  const missed=drive(f,hand);
  const casts=f.events.filter(e=>!e.side&&e.type==='fire');
  const events=f.events.filter(e=>e.side&&e.type==='fire');
  const used=f.me.groups.flatMap(g=>g.stat.used?g.parts.map(p=>p.uid):[]);
  const fired=casts.map(e=>[round(e.t),e.uid,e.damage,e.shield,e.notes]);
  const hits=events.map(e=>[round(e.t),e.hit,e.blocked,e.damage,e.shield]);
  const resp={win:f.win,t:f.t,reason:f.reason,left:f.me.hp,foe:f.foe.hp,
    heart:f.me.ledger.heart,damage:f.me.ledger.damage,heal:f.me.ledger.heal,shield:f.me.ledger.absorbed,
    overflow:f.me.ledger.overflow,missed,used,clicks:f.inputs.length,empty:f.events.filter(e=>e.type==='knock').length,
    fired,hits,ready:f.events.filter(e=>!e.side&&e.type==='ready').map(e=>[round(e.t),e.uid]),
    warns:f.events.filter(e=>e.side&&e.type==='warn').map(e=>[round(e.t),round(e.at),e.uid]),
    groups:f.me.groups.map(g=>[g.id,...g.parts.map(p=>p.uid)]),
    cut:f.events.filter(e=>e.type==='intercept'&&!e.side).reduce((s,e)=>s+e.litres,0),
    called:f.events.some(e=>!e.side&&e.type==='fire'&&e.board),
    quake:f.events.some(e=>e.side&&e.type==='quake'&&e.cancel)};
  assert(Math.abs(Math.max(0,hero.hp-resp.heart-resp.damage+resp.heal-resp.overflow)-resp.left)<1e-6, JSON.stringify([hero.hp,f.me.ledger,f.me.hp]));
  if(detail) return {...resp,inputs:f.inputs,me:f.me.ledger,enemy:f.foe.ledger,events:f.events};
  if(cache.size>45000) cache.clear();
  cache.set(key,resp);
  return resp;
}
export function stats(xs) {
  const sorted=xs.toSorted((a,b)=>a-b);
  return [0.1,0.5,0.9].map(q=>xs.length?round(sorted[Math.floor(q*(sorted.length-1))]):null);
}
export function estimate(ys) {
  if(ys.length<2) return [ys[0]??null,null,null];
  const mean=ys.reduce((s,y)=>s+y,0)/ys.length;
  const se=Math.sqrt(ys.reduce((s,y)=>s+(y-mean)**2,0)/(ys.length-1)/ys.length);
  return [mean,mean-1.96*se,mean+1.96*se].map(round);
}
