'use strict';
// A secondary test on a route that has already been shown to win.
// Taking two free refines is optional. All decisions can be made from
// visible receipts, the current offer and the current heart at the shop.
const J=require('./habit-check.cjs');
const {B,assert,base,stats,round,go,score,ids,run,discover,compare,dist,freq,sum,by,count}=J;
const safe={kit:'blade'};
const both={kit:'blade',rest:'forge'};
const once={...both,pay:{'6C':1},rests:{'7A':'heal'}};
const shield={...both,poses:{'5B':'shield'}};
function makeRule(limit=60){
  return {...both,pay:{'6C':r=>{if(r.hero.hp<limit)assert(r.refine(2,'hit'))}},
    rests:{'7A':r=>r.log['6C'].fee?'heal':'forge'}};
}
const guard=makeRule();
const prize=r=>r.takes['1A']?{2:[2,1],[r.takes['1A']]:[4,1]}:'blade';
const use=(n,wantSell=false)=>({...guard,rewards:{'1A':a=>a.includes(n)?n:0},poses:{'5B':prize},
  pay:{'6C':r=>{
    if(wantSell&&r.takes['1A']){
      const uid=r.takes['1A'];
      assert(r.arrange()&&r.move({...r.item(uid),x:0,y:0})&&r.confirm()&&r.recycle(uid));
    }
    const money=r.gold;
    guard.pay['6C'](r);
    r.cost=money-r.gold;
  }},rests:{'7A':r=>r.cost?'heal':'forge'}});
const options={safe,both,once,guard,shield,fang:use(8),amber:use(11),
  paidTwo:{...safe,pay:{'6C':2}},paidFive:{...safe,pay:{'6C':5}}};
const extra=ids(257,384);
function compact(r){
  const b=r.battles.at(-1),f=r.battles.find(b=>b.node==='5B'),v=score(r);
  assert(f&&f.win&&b.node==='8A');
  return {...v,atShop:r.log['6C'].hp,paid:r.cost??r.paid,first:r.log['1A'].offer,
    gift:r.log['1A'].pick,hit:B.effects(B.build(b.spec),B.build(b.spec).byId[1]).hit,start:round(b.start),
    late:b.inputs.length,active:round(f.t),field:round(f.left),storage:r.stash.length};
}
function summarize(a){
  const w=a.filter(x=>x.win);
  return {pass:w.length,taps:freq(w,'taps'),hp:dist(w,'left'),time:dist(w,'time'),paid:freq(a,'paid'),gold:dist(w,'gold'),
    forge:freq(a,'hit'),shop:dist(a,'atShop')};
}
function runStudy(list){
  const sets=Object.fromEntries(Object.entries(options).map(([k,o])=>[k,list.map(i=>compact(run(i,o)))]));
  for(const [k,a] of Object.entries(sets)){
    console.log(JSON.stringify([k,summarize(a)]));
    if(k!=='safe')a.forEach((v,i)=>assert.deepEqual(v.first,sets.safe[i].first));
  }
  for(const k of ['both','once','guard','shield'])assert(sets[k].every(v=>v.hit===21));
  for(const k of ['once','guard','shield'])console.log(JSON.stringify([k,compare(sets.both,sets[k])]));
  console.log(JSON.stringify(['guard detail',by(sets.both,'win',a=>[dist(a,'atShop'),a.length]),
    sets.guard.flatMap((v,i)=>v.paid?[list[i]]:[])]));
  for(const [k,no] of [['fang',8],['amber',11]]){
    const picked=sets[k].flatMap((v,i)=>v.gift?[i]:[]);
    const subset=arr=>picked.map(j=>arr[j]);
    const a=subset(sets[k]),b=subset(sets.guard),c=subset(sets.shield);
    const sell=picked.map(i=>compact(run(list[i],use(no,true))));
    const faster=(x,y)=>count(x.map((v,i)=>Math.sign(Math.round((v.time-y[i].time)*120))));
    sell.forEach((v,i)=>{assert.equal(v.stop,a[i].stop);assert.equal(v.gold,a[i].gold+6);
      assert.equal(v.left,a[i].left);assert.equal(v.paid,a[i].paid);assert.equal(v.time,a[i].time)});
    console.log(JSON.stringify({k,n:picked.length,result:summarize(a),guard:summarize(b),shield:summarize(c),
      sold:summarize(sell),timeVsGuard:faster(a,b),timeVsShield:faster(a,c),
      hpVsGuard:count(a.map((v,i)=>Math.sign(v.left-b[i].left))),
      noNeed:compare(subset(sets.both),a)}));
  }
  return sets;
}
if(require.main===module)runStudy(process.argv.includes('--extra')?extra:discover);
module.exports={...J,safe,both,once,guard,shield,use,options,extra,compact,summarize,runStudy};
