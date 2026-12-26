'use strict';
// Does a real clean relic give the wide bottle its advertised job?
// Case selection uses only the actual 6C shelf. The purchase stays in
// storage through the first act. No other paid upgrades here.
const J=require('./milestone.cjs');
const {source,settings,assert,probe,first,again,pairs,group,rank,count,round,dist,sum}=J;
const {winner}=require('./milestone-pairs.cjs');
settings.kept={kit:'blade',pay:{'6C':r=>{if([15,16].includes(r.shelf[3]))assert(r.buy(3))}}};
function trial(s,p,change){
  const top=change==='wide'?4:5,id=s.uid,n=s.hero.items.find(c=>c.uid===id).n;
  const r=probe(s,p,{change,policy:'wait',kit:{2:[2,1],3:[4,1],[id]:[1,top]}});
  const checks=r.battles.flatMap(b=>b.events.filter(e=>e.side===0&&e.type==='fire'));
  const misses=checks.filter(e=>n===15?e.shield!==9:e.hit!==16).length;
  const off=r.battles.flatMap(b=>b.events.filter(e=>!e.side&&e.type==='relic'&&e.uid===id&&!e.on));
  return {ok:r.report.win,hp:r.hero.hp,time:sum(r.battles.map(b=>b.t)),misses,checks:checks.length,off:off.length};
}
function collect(arr){
  const seen=[];
  for(const i of arr){
    const s=source(i,'kept');
    if(s.gold===34)continue;
    assert.equal(s.gold,18);
    const n=s.hero.items.find(c=>c.uid===s.uid).n;
    assert([15,16].includes(n));assert.equal(s.left,source(i,'bank').left);
    const rows=pairs.map(p=>[trial(s,p,'slow'),trial(s,p,'wide')]);
    seen.push({i,n,rows,side:winner(rows.map(r=>r[0]),rows.map(r=>r[1]),'time'),
      health:winner(rows.map(r=>r[0]),rows.map(r=>r[1]),'hp')});
  }
  return group(seen,s=>s.n,a=>{
    const x=a.flatMap(v=>v.rows);
    const summary=[0,1].map(j=>{
      const col=x.map(g=>g[j]);
      return ['checks','misses','off'].map(k=>sum(col.map(r=>r[k]))).concat(col.filter(r=>!r.ok).length);
    });
    return {n:a.length,summary,time:count(a.map(r=>r.side)),hp:count(a.map(r=>r.health)),
      order:count(x.map(([h,b])=>rank(b,h))),onlyWide:x.filter(([h,b])=>h.misses&& !b.misses).length};
  });
}
if(require.main===module)console.log(JSON.stringify(collect(process.argv.includes('--test')?again:first)));
module.exports={collect,trial};
