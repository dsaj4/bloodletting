'use strict';
// T-050. All histories originate at 1A, using only Run actions.
// Decision points: 3B loot, 4A/4B organ, 5A/5B, 6A/6B/6C, 7A.
const I=require('./offer.cjs');
const {B,assert,count,plans,standard,play,layout,brief,round,roads,end,melt,blood,spend}=I;
const tags={hammer:2,blade:1,shield:3,tip:4};
const routeNames={late:7,early:4,elite:5,both:6,tide:10};
function arrange(r,c,k){
  if(['first','direct','base','join','hold'].includes(k))return layout(k,r);
  if(k==='bare')return {2:[2,4],4:[4,4]};
  if(k==='three')return {3:[1,1],2:[2,1],1:[4,1]};
  const x=(r.box.w+1)/2,y=r.box.h;
  const pos={2:[x-1,y-1]};
  if(typeof k==='function')return k(r);
  const id=r.acquired['3B'];
  const accessory=r.item(id);
  const relic=accessory&&B.cards[accessory.n].relic;
  const alt=k==='buy'?r.purchase:undefined;
  const a=tags[k]||alt||(k==='gift'&&!relic?id:null);
  if(k==='tide'){
    pos[2]=[x-1,1];pos[r.acquired.claw]=[x+1,1];pos[r.acquired.stone]=[1,1];
  }else if(a&&a!==2){
    assert(r.item(a),'partner missing '+k);
    assert(r.box.w>=5);
    pos[2]=[x-1,1];pos[a]=[x+1,1];
  }
  if(relic&&c.wear!==false&&!r.replaced)
    pos[id]=accessory.n===17?[1,1]:[r.box.w,y];
  if(r.acquired.late&&r.item(r.acquired.late).n===16&&id!==r.acquired.late){
    pos[r.acquired.late]=[1,y];
  }
  return pos;
}
function shop(r,c){
  const log=r.shop={where:r.node.id,hp:round(r.hero.hp),initial:r.gold,shelves:[[...r.shelf]],sold:[]};
  const cash=uid=>{log.sold.push(r.item(uid).n);melt(r,uid)};
  if(c.sale==='shop'&&c.n)cash(r.acquired['3B']);
  for(const a of c.off||'')cash(+a);
  for(let i=0;i<(c.pay||0);i++){if(i)assert(r.reroll(!!c.red));blood(r)}
  if(c.find){
    const index=()=>r.shelf.indexOf(c.find);
    for(let i=0;index()<0&&i<c.findLimit;i++){
      if(!r.reroll(false))break;
      log.shelves.push([...r.shelf]);
    }
    if(index()>=0&&r.buy(index())){r.purchase=r.uid;log.bought=c.find}
  }
  if(c.pierce)assert(r.refine(2,'pierce'));
  log.wallet=r.gold;
  if(c.limit==null)spend(r);
  else for(let i=0;i<c.limit;i++)assert(r.refine(2,'hit'));
  log.left=r.gold;log.after=round(r.hero.hp);
  assert(r.leave());
}
function route(c={},times=standard,last=times){
  const r=new B.Run(c.seed??64),path=roads[routeNames[c.path||'late']];
  r.acquired={};r.log={};
  for(const id of path){
    assert(r.enter(id),id);
    if(r.stage==='prep'){
      const piece=({'1A':'direct','3B':c.history||'first','5B':c.rush||'shield',
        '6A':c.rush||'shield','6B':c.dam||'blade','8A':c.boss||'hammer'})[id];
      const clock=id==='1A'?standard:id==='3B'?(c.past||standard.filter(t=>t>=(c.hurt?8.4:6)-1e-8)):
        id==='8A'?last:c.delay?times.filter(t=>t>=c.delay-1e-8):times;
      play(r,'base',clock,id==='6B'&&c.wait?'clear':'ready',s=>arrange(s,c,piece));
      if(r.stage==='end')return r;
      r.log[id]=[...r.loot];
      const take=id==='1A'?(c.first??9):id==='3B'?(c.n||0):id==='6B'&&c.late&&r.loot.includes(c.late)?c.late:0;
      assert(r.reward(take));
      if(take)r.acquired[id==='1A'?'first':id==='6B'?'late':id]=r.uid;
      if(r.stage==='bonus')assert(r.improve(0));
      if(id==='3B'&&take&&c.sale==='now'){
        assert(r.arrange());melt(r,r.uid);assert(r.confirm());
      }
    }else if(id==='2A'){
      if(c.start==='hit'){assert(r.refine(2,'hit'));assert(r.refine(2,'hit'))}
      else assert(r.refine(1,'pierce'));
      assert(r.leave());
    }else if(r.stage==='temple'){
      r.log.mark=[...r.mark];
      if(c.heart||c.box)assert(r.replace(c.box?1:0,c.box||c.heart)&&r.confirm()&&r.leave());
      else assert(r.improve(0));
    }else if(r.stage==='shop')shop(r,c);
    else if(r.stage==='rest'){
      if(c.rest){if(!r.rest())assert(r.improve(0))}
      else assert(r.refine(2,'hit'));
    }else if(r.stage==='tide'&&c.pact){
      assert(r.pact());r.acquired.claw=r.uid-1;r.acquired.stone=r.uid;
    }else assert(r.leave());
  }
  return r;
}
function audit(c,cross=false){
  const wins=[],zero=[],dam=[],left=[],states=[];
  for(const [i,clock] of plans.entries()){
    const r=route(c,clock,cross?plans[(i*23+5)%64]:clock);
    const code=end(r);
    states.push(code);
    if(code==='zero')zero.push(i);
    if(code==='zero'||code==='win')wins.push(i);
    if(r.log['6B'])dam.push(i);
    if(r.battles[2]?.win)left.push(r.battles[2].left);
  }
  return {score:[wins.length,zero.length,dam.length],out:count(states),
    left:left.length?[round(Math.min(...left)),round(Math.max(...left))]:[]};
}
function show(c){
  const r=route(c);
  return [end(r),r.shop?.wallet??null,...brief(r).slice(2).map(b=>b.slice(0,4))];
}
const paths50={
  original:{path:'late',off:'14',sale:'shop'},
  stay:{path:'late',rush:'gift',off:'14',sale:'shop'},
  hunt:{path:'elite',heart:1,off:'134',dam:'gift',boss:'gift',wait:true},
  early:{path:'early',heart:1,off:'134',rush:'gift',boss:'gift'},
  old:{path:'elite',heart:1,off:'34',dam:'blade',boss:'blade',sale:'now'},
  oldBase:{path:'elite',off:'34',dam:'blade',boss:'blade',sale:'now'},
  three:{path:'elite',heart:1,off:'4',dam:'three',boss:'blade',sale:'now'},
  recover:{path:'elite',heart:1,off:'34',sale:'now',dam:r=>arrange(r,{},r.purchase?'buy':'blade'),
    boss:'blade',wait:true,find:8,findLimit:2},
  disc:{path:'elite',dam:'hammer',off:'134',wait:true,pay:1},
  wide:{path:'elite',box:1,dam:'hammer',off:'134',wait:true},
  narrow:{path:'elite',box:2,dam:'hammer',off:'134',wait:true},
  skip:{path:'both',rush:'shield',dam:'blade',boss:'blade'},
  both:{path:'both',rush:'gift',dam:'gift',boss:'blade',wait:true},
  pact:{path:'tide',pact:true,dam:'tide',boss:'tide',wait:true}
};
const build=(key,n,hurt=true,more={})=>({...paths50[key],n,hurt,...more});
function main(){
  for(const [key,n] of [['original',0],['stay',8],['hunt',8],['hunt',11],['early',8],['old',0],
    ['old',8],['oldBase',8],['recover',8],['disc',16],['wide',16],['narrow',16],
    ['skip',0],['both',8],['pact',0]]){
    const entries=[false,true].map(h=>{const c=build(key,n,h);return [audit(c).score,show(c)]});
    console.log(JSON.stringify([key,n,...entries]));
  }
}
if(require.main===module)main();
module.exports={...I,route,audit,show,arrange,routeNames,paths50,build};
