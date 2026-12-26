'use strict';
const fs=require('node:fs'),path=require('node:path');
const C=require('./early-window.cjs'),{play}=require('./early-play.js');
const {B,frame,assert,log,ids,round,clocks,station,report,view,camp,resolve,visit,step,shot}=C;
const seed=41439;
function pack(r){
  return Object.fromEntries(['seed','random','hero','gold','uid','stage','node','open','path','opponent'].map(k=>[k,r[k]]));
}
function fork(i,side,o){
  const r=station(i,side,o),b=report(r.third),arrived=r.stage==='shop';
  if(o.full&&arrived)C.buy(r,Math.floor(r.gold/6));
  const v={id:i,start:round(r.orig),offer:r.initial,paid:r.opening,b,events:view(r.third),cash:arrived?r.gold:null};
  if(arrived){
    const z=camp(r);
    v.f=resolve(z);v.h=resolve(z,'heal');
  }
  return v;
}
function snapshot(i){
  const modes={early:['early',{}],late:['late',{}],plain:['early',{clean:true}],hold:['early',{keep:'sell'}],blade:['early',{how:'blade'}],full:['early',{clean:true,full:true}]};
  return Object.fromEntries(Object.entries(modes).map(([k,[side,o]])=>[k,fork(i,side,o)]));
}
function build(){
  const data={rooms:{},cases:[41439,42008,42256].map(snapshot),clock:clocks(seed)['8A'].filter(t=>t<=35)};
  for(const k of ids(3,8)){
    const base=frame(seed,k),split=frame(seed,k,Math.max(0,7-k));
    assert.equal(base.hero.hp,60);assert.equal(split.hero.hp,60);
    data.rooms[k]={base:pack(base),split:pack(split)};
  }
  assert(data.cases[0].early.f.pass&&!data.cases[0].late.f.pass&&data.cases[0].late.h.pass);
  assert(!data.cases[1].early.b.w&&data.cases[1].plain.b.w&&data.cases[1].full.h.pass);
  const windows=[];
  let checked=0;
  for(const k of ids(3,8)){
    for(const g of [false,true]){
      const ticks=[],r=frame(seed,k,g?Math.max(0,7-k):0);
      for(let tick=960;tick<=1200;tick++){
        const p=step(r,tick);
        if(p.win&&p.hit===13-(r.item(3).shield||0))ticks.push(tick);
      }
      if(ticks.length)assert.equal(ticks.at(-1)-ticks[0]+1,ticks.length);
      if(g)assert.deepEqual(windows.at(-1),ticks);
      else windows.push(ticks);
      data.rooms[k].lo=ticks[0]??null;
      data.rooms[k].hi=ticks.at(-1)??null;
      for(const tick of new Set([960,1000,1100,1150,1199,1200,...(ticks.length?[ticks[0],Math.max(960,ticks[0]-1)]:[])])){
        const z=play(data,k,g,tick),y=play(data,k,g,tick,true);
        const ref=visit(seed,k,g?Math.max(0,7-k):0,k>7?'sale':'plain');
        const c=camp(ref,{ts6:[tick/B.HZ]});
        assert.deepEqual(z.battle.hp,report(c.report).hp);
        assert.equal(z.battle.end,report(c.report).end);
        assert.equal(z.boss.hp,resolve(c,'heal').hp);
        assert.equal(y.boss.hp,resolve(c,'forge').hp);
        checked++;
      }
    }
  }
  const file=path.join(__dirname,'early-data.js');
  const content="'use strict';\n// Rebuild with early-cases.cjs --write\nconst EARLY="+JSON.stringify(data)+';\n';
  if(process.argv.includes('--write'))fs.writeFileSync(file,content);
  assert.equal(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'),content);
  log({cases:data.cases.length*6,entries:12,steps:12*241,windows:windows.map(x=>x.length),checked,bytes:content.length});
}
if(require.main===module)build();
module.exports={snapshot};
