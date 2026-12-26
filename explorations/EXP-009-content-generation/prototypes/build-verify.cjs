'use strict';
// node build-verify.cjs --all also reconstructs every cell from the unmodified Run loop.
const fs=require('node:fs'),path=require('node:path');
const {assert,plans,round,begin,route,standard,state,at,count,runSet,schedule}=require('./journey.cjs');
const {matrix,config,choices,gain,wins}=require('./slots.cjs');
const {examples}=require('./branch-data.cjs');
const S=require('./supply.cjs'),R=require('./checks-route.cjs'),B=require('./bundles.cjs');
const eq=assert.deepEqual;
const html=fs.readFileSync(path.join(__dirname,'builds.html'),'utf8');
const {both,...data}=JSON.parse(html.split('<script id="values" type="application/json">')[1].split('</script>')[0]);
eq(examples(),data);
eq(plans[56][0],.6);eq(plans[16],standard);
eq(gain(both[0][2],['FFF','PPP'],['FPF']),[53,56,57,61,62]);
for(const [bonus,x] of both.entries())for(const [n,r] of Object.entries(x)){
  eq(Object.keys(r),choices);
  for(const [o,v] of Object.entries(r)){
    assert(/^[W568]{64}$/.test(v));
    const list=data.sample[bonus][n-1][1][choices.indexOf(o)];
    eq(v[56],list.at(-1)[1]>0?'W':String([5,6,8][list.length-1]));
    eq(wins(r.PPP),bonus?64:50);
  }
}
const supply=S.supply(both);
eq(supply.robust,[2,8,11]);
eq(supply.classes,{'54/swap':648,'54/fang':576,'54/none':332,'54/other':500,'60/swap':695,'60/none':320,'60/other':504,'60/fang':521});
eq(supply.selections.three.actual,{50:832,64:3264});
eq(supply.selections.reserve.actual,{50:332,57:233,58:267,64:3264});
eq([S.hit(12,3),S.hit(14,3),S.hit(14,4)],[[136,220],[199,364],[244,364]]);
eq(B.distributions().uniform,{hit:61.818,both:8.636,onlyShield:36.818,multi:12.727});
S.validate(both);
const camp=blade=>plans.filter(times=>begin({blade,times}).hero.hp===60).length;
eq([camp(true),camp(false)],[52,64]);
console.log('OK: 192 visible scenarios, 64 schedules, 220 triples, 4096 opening draws, 96 route spot checks.');
if(!process.argv.includes('--all'))process.exit(0);
for(const b of [false,true]){eq(matrix(b),both[+b]); console.log('OK: reconstructed 6144 complete or terminated routes; heart bonus',b)}
const prior=R.prior();
eq(prior.SSS[0],{'6B':59,'8A':5});
eq(prior.JJJ[0],{'6B':64});eq(prior.SJS[0],{'6B':64});
eq(prior.JSS[0],{'6B':61,win:2,'8A':1});
eq(R.cube(),Array.from({length:4},()=>Array(4).fill(64)));
eq(R.cube({temple:'split'}),[[0,0,0,0],[47,56,55,63],[0,5,0,20],[47,62,56,62]]);
eq(R.cube({afterCamp:'hit'}),[[0,0,25,0],[24,0,26,46],[7,0,22,7],[37,52,38,52]]);
const control=R.control();
for(const [k,v] of Object.entries({empty:64,noDealsSplit:1,onlyB:64,onlyC:0,taken:63,unhook:58,side:0,existing:64,steady:64,steadyRush:64,spare:44,switch:50}))
  eq(control[k].win||0,v);
eq(R.substitute().noAnswer,[50,53,56,57,58,61,62]);
const stress=R.stress();
eq(stress[2],{fixed:[44,59],adapt:64,save:5,give:0,noPact:59});
eq([4,6,8,11].map(n=>stress[n].adapt),[61,63,64,64]);
for(const change of [{entry:'1A',startLayout:'direct'},{startLayout:'direct'}])
  eq(['PPP','FFF','FPF'].map(o=>count(runSet({...config(2,o),...change})).win),[50,61,64]);
const extra=(n,x,y,rot=0)=>{
  const edit=(r,p)=>({...p,[r.acquired.early]:[x,y,rot]});
  return count(runSet({...config(n,'PPP'),edit:{'5B':edit,'6B':edit,'8A':edit}}));
};
eq(extra(12,3,1).win,9);
eq(extra(7,3,1,1).win,50);
eq(extra(7,3,1),{'6B':63,'5B':1});
eq(S.dateTest().map(x=>x.slice(1).map(t=>t[1].win||0)),[[64,58,47],[64,58,61],[64,58,47],[58,58,40],[57,55,0]]);
for(const n of [2,11]){
  const r=B.match(n);
  eq(r.vsFang.hp,{'-1':64});eq(r.vsFang.time,{1:64});
  eq(r.improve.map(s=>s.win||0),[63,n===2?0:12]);
  eq(B.equalOptions(n),[[53,51,62,12,53,51,62,12],[53,40,64,1,53,40,64,1]]);
}
console.log('OK: fixed and changing plans, supply, alternative timing, costs, control runs, second positions and same-offer comparisons.');
