'use strict';
const fs=require('node:fs'),path=require('node:path');
const {assert,all,B,arms,go,score,kits,reaction,tick,round,run,lift,count,seedFor}=require('./habit-delay.cjs');
const {options,compact,use}=require('./habit-money.cjs');
const {restHands}=require('./habit-stop.cjs');
function audit(r){
  for(const b of r.battles){
    const f=B.fight(b.spec,B.enemy(B.nodes[b.node].type));
    for(const e of b.inputs){
      f.advance(e.t);
      assert(f.click(e.uid));
    }
    if(!f.done)f.advance(80);
    assert(f.done);assert.deepEqual(f.events,b.events);
    assert.equal(f.t,b.t);assert.equal(f.win,b.win);
  }
}
function pack(){
  const compare={};
  for(const k of ['blade','shield']){
    compare[k]=[1,2].map(y=>{
      const r=go({kit:lift(k,y)});audit(r);
      const b=r.battles[0],ready=b.events.filter(e=>e.type==='ready'&&!e.side).map(e=>tick(e.t));
      assert.deepEqual(ready.slice(0,2),[720,y===1?1080:1440]);
      return {spec:b.spec,steps:b.inputs.map(i=>[tick(i.t),i.uid]),end:tick(b.t),ready};
    });
  }
  const plans={};
  for(const delay of [59,60,72,84]){
    plans[delay]={};
    for(const arm of ['blade','shield','once','right']){
      plans[delay][arm]=all.map((p,path)=>{
        const r=go({...arms[arm],path},reaction(delay));audit(r);
        return r.battles.map(b=>[b.node,b.kit,b.win,round(b.start),round(b.left),round(b.t),b.inputs.length]);
      });
    }
  }
  const wins=d=>Object.values(plans[d]).map(q=>q.filter(z=>z.at(-1)[2]).length);
  assert.deepEqual(wins(59),[35,35,35,35]);
  assert.deepEqual(wins(60),[25,31,35,35]);
  const price=[263,295].map(i=>{
    const a={};
    for(const key of ['safe','both','once','shield','fang','sell','stop']){
      const r=key==='stop'?restHands(i,2):run(i,key==='sell'?use(8,true):options[key]);audit(r);
      const v=compact(r);
      assert(v.first.includes(8));
      a[key]={hp:v.atShop,paid:v.paid,win:v.win,left:v.left,taps:v.taps,time:v.time,
        hit:v.hit,start:v.start,gold:v.gold,stop:round(r.report.t)};
    }
    assert.equal(a.both.win,i===263);
    assert.equal(a.once.hit,a.both.hit);
    assert.equal(a.sell.gold,35);assert.equal(a.sell.left,13);
    assert.equal(a.stop.taps,6);assert(a.stop.win);assert.equal(a.stop.stop,14);
    assert.equal(a.once.stop,12);
    return {i,seed:seedFor(i),a};
  });
  return {compare,plans,price,paths:all};
}
if(require.main===module){
  const data=pack(),file=path.resolve(__dirname,'habit-data.js');
  const txt='// Generated locally by habit-cases.cjs --write\nconst H54='+JSON.stringify(data)+';\n';
  if(process.argv.includes('--write'))fs.writeFileSync(file,txt,'utf8');
  else assert.equal(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'),txt);
  console.log('Checked 4 opening fights, 560 full or interrupted journeys and 14 shop cases.');
}
module.exports={pack};
