'use strict';
const {assert,run,explore,test,source,settings,probe,visit,start,stamp,shop,list,round,count}=require('./carry.cjs');
const {link}=require('./carry-market.cjs');
function melt(r,n=8){
  const cup=r.stash.find(p=>p.n===n);
  assert(cup&&r.recycle(cup.uid));
}
function pay(n,what){
  return {...settings.fang,pay:{'6C':r=>{
    if(what)melt(r,what);
    for(let j=0;j<n;j++)assert(r.refine(2,'hit'));
  }}};
}
settings.sold=pay(0,8);
settings.paid=pay(5,8);
settings.swap=pay(5,2);
settings.save=pay(4);
function audit(arr){
  const all=list(arr,'fang'),rows=[];
  for(const s of all){
    const i=s.i,bank=source(i,'bank'),sold=source(i,'sold');
    const a=start(s),b=start(sold);
    assert.equal(s.gold,29);assert.equal(sold.gold,35);assert.equal(bank.gold,34);
    assert.deepEqual(s.last.events,sold.last.events);
    assert.deepEqual(s.hero.items.map(p=>p.n),[1,5,2,8]);
    visit(a,'elite');visit(b,'elite');melt(a);
    assert(link(a,b));
    const v=[s,bank,source(i,'save'),source(i,'paid'),source(i,'swap')];
    assert.deepEqual(v.map(z=>z.gold),[29,34,5,5,3]);
    assert.deepEqual(v.map(z=>z.state.hit),[0,0,4,5,5]);
    assert.deepEqual(v.map(z=>z.state.bag),[[2,8],[2],[2,8],[2],[8]]);
    const next=start(s,{change:'wide'});shop(next,'match');
    assert.equal(next.gold,7);
    const comp={};
    for(const change of ['wide','dual']){
      const trials=['blade','shield','fang'].map(kit=>probe(s,['elite','rush'],{change,kit,policy:'wait'}));
      const [x,y,z]=trials;
      const summary=trials.map(r=>r.report.win?'W':'L').join('');
      const metric=f=>!y.report.win||!z.report.win?'stop':Math.abs(f(y)-f(z))<1e-7?'tie':f(y)>f(z)?'shield':'fang';
      comp[change]={summary,hp:metric(r=>r.hero.hp),time:metric(r=>-r.battles.reduce((n,b)=>n+b.t,0)),
        first:metric(r=>r.battles[0].left)};
      // The extra cup stays in the stash when using the initial kit.
      for(const [k,r] of [x,y].entries()){
        const ref=probe(bank,['elite','rush'],{change,kit:k?'shield':'blade',policy:'wait'});
        assert.deepEqual(r.battles.map(v=>v.events),ref.battles.map(v=>v.events));
      }
    }
    rows.push(comp);
  }
  const byKey=k=>Object.fromEntries(['summary','first','hp','time'].map(key=>[key,count(rows.map(v=>v[k][key]))]));
  return {n:all.length,wide:byKey('wide'),dual:byKey('dual')};
}
if(require.main===module)console.log(JSON.stringify(audit(process.argv.includes('--test')?test:explore)));
module.exports={audit,melt,pay};
