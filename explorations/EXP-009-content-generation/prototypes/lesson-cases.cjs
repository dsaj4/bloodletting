'use strict';
const fs=require('node:fs'),path=require('node:path');
const {assert,check,report,events,journey,earlierBoss,inspect50,end,round,tick,replay}=require('./lesson.cjs');
function row(r,index=2){
  const b=r.battles[index],f=check(b);
  const e=events(b),timeline=b.events.flatMap(ev=>{
    if(!ev.side&&ev.type==='ready')return [[tick(ev.t),'full']];
    if(ev.type==='warn')return [[tick(ev.t),'warning']];
    if(ev.type!=='fire')return [];
    return [[tick(ev.t),ev.side?(index===2?(ev.uid===2?'right':'left'):(ev.uid===2?'cannon':'follow')):'self',
      ev.hit,round(ev.enemy)]];
  });
  const stats=[b.start,b.me.heart,b.me.damage,b.me.overflow,b.me.heal,b.left].map(x=>+x.toFixed(1));
  return {win:b.win,finish:end(r),node:b.node,reason:b.reason,stats,timeline,
    seconds:b.t.toFixed(2),left:round(b.left),foe:round(f.foe.hp),...e};
}
function card(h,i,from='same'){
  const choices={};
  for(const key of ['same','first','second'])choices[key]=row(journey(h,i-1,key));
  assert(!choices[from].win);
  return {h,blade:h===6?0:5-h,i,from,choices};
}
function build(){
  const live=report(),cards=[card(6,42),card(5,50),card(1,50),card(6,60,'first')];
  const fang=journey(4,41,'same',30,'fang');
  const before=row(fang,3);
  const quicker=journey(4,41,'same',30,'fang');
  const same=quicker.battles[3];
  const fastest=replay(same,[{uid:2,t:5},{uid:2,t:8}]);
  const f={...same,t:fastest.t,reason:fastest.reason,win:fastest.win,left:fastest.me.hp,
    me:fastest.me.ledger,inputs:fastest.inputs,events:fastest.events};
  assert(!f.win);
  quicker.battles[3]=f;
  const boss={h:4,blade:1,i:42,from:'same',choices:{
    same:before,fast:row(quicker,3),change:row(journey(4),3),invest:row(journey(5,41,'same',30,'fang'),3)
  }};
  cards.push(boss);
  assert.deepEqual(cards.map(c=>Object.values(c.choices).map(o=>+o.win).join('')),['001','011','010','101','0011']);
  return {live,cards,hud:inspect50(),early:earlierBoss()};
}
if(require.main===module){
  const x=build(),file=path.join(__dirname,'lesson-data.js');
  const js='// Rebuild with node lesson-cases.cjs --write in this directory.\nconst study52='+JSON.stringify(x)+';\n';
  if(process.argv.includes('--write'))fs.writeFileSync(file,js,'utf8');
  else assert.equal(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'),js);
  for(const c of x.cards)console.log(JSON.stringify(Object.entries(c.choices).map(([k,o])=>[k,o.first,o.right,o.ready,o.second,o.stop,o.finish])));
}
module.exports={build};
