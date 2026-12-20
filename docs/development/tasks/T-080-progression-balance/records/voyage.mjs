// 三幕研究模型。输入仅读固定引擎的卡、战斗和名册，交易与路线不调用旧首幕 Run。
import assert from 'node:assert/strict';
import { B,E,begin,card,name,battle,round,seedFor } from './battle-lab.mjs';
import { equip,value } from './act-one.mjs';

const swift=B.hearts.push({name:'雨燕心',max:50,q:2.6})-1;
B.bottles.push({name:'浅湾瓶',w:5,h:4},{name:'长舱瓶',w:5,h:6});
export const codes=['AX','AY','BY','BZ','CX','CZ'];
export const routes={
  safe:['AY','CZ','AY'], risk:['AX','BZ','CZ'], trade:['CZ','AX','BZ'],
  early:['BZ','BZ','BZ']
};
function nodes(code) {
  assert(codes.includes(code));
  return ['open',...{A:['shop','normal'],B:['normal','elite'],C:['pact','normal']}[code[0]],
    'temple',...{X:['elite','shop'],Y:['rush','pact'],Z:['shop','rush']}[code[1]],'rest','boss'];
}
const tickets=Object.fromEntries(['C','D','S'].map(k=>[k,E.list.filter(c=>c.pool===k).flatMap(c=>Array(c.tickets).fill(c.n))]));
assert.deepEqual(Object.values(tickets).map(t=>t.length),[24,26,15]);
// 按站和格分开的随机流。换起手、买卖、熔解和跳过均不影响同站随机数。
function draw(seed,act,floor) {
  let calls=0;
  const choose=(pool,omit=[])=>{
    const valid=pool.filter(n=>!omit.includes(n));
    return valid[Math.floor(seedFor('draw/'+seed+'/'+act+'/'+floor,calls++)/2**32*valid.length)];
  };
  return {choose,card:(k,omit)=>choose(tickets[k],omit)};
}
export const model={
  paper:{heal:.30},middle:{heal:.45},high:{heal:.55},half:{heal:.50},
  arc:{heal:.50,end:[6,0,24]},
  channel:{heal:.50,end:[6,0,24],normal:6,elite:6},
  passage:{heal:.50,end:[6,0,24],normal:4,elite:5}
};
function foe(act,type,floor,cfg) {
  let k,hp;
  if(type==='open'&&act===1) {
    const s=B.loadout(0,0,[[1,3,5]]);
    s.hp=s.max=30;
    // 9.6 L / 2 + 1.2 s 预警。时间可受敌我流速、震荡与水位影响。
    Object.assign(s.items[0],{cap:5.6,hit:-2});
    return {...s,type:'calibration'};
  }
  if(type==='open') [k,hp]=['left',act===2?44:48];
  if(type==='normal') [k,hp]=['right',[0,42,48,52][act]];
  if(type==='rush') [k,hp]=['rush',[0,48,52,56][act]];
  if(type==='elite') [k,hp]=(floor===3?[null,['rush',56],['elite',72],['rush',68]]:
    [null,['boss',58],['boss',68],['elite',82]])[act];
  if(type==='boss') [k,hp]=[null,['boss',66],['elite',84],['boss',96]][act];
  const e=B.enemy(k);
  e.hp=e.max=hp+(type==='boss'?(cfg.end?.[act-1]??0):0)
    +(act===1&&type==='elite'?(cfg.elite||0):0)
    +(act===1&&type==='normal'?(cfg.normal||0):0);
  if(k==='boss'){
    // 首幕单护航，二幕沿用双爪，三幕加重炮。只用物理连线和引擎 AI。
    if(act===1)e.items=e.items.filter(p=>p.uid!==6&&p.uid!==5);
    const cannon=e.items.find(p=>p.n===5);
    cannon.cap=1;
    if(act===3)cannon.hit=3;
  }
  return e;
}
function score(n,a,plan,type) {
  if(n===72) return 9;
  if(n===65&&a.items.some(p=>[37,58,75].includes(p.n))) return 6;
  return value(n,a.items,plan,type);
}
function layout(a,type,plan,spread=false) {
  const box=B.bottles[a.bottle],mid=(box.w+1)/2;
  const wings=spread&&box.w>=5&&a.heart!==1;
  const order=equip(a.items,box,type,plan,wings?mid-1:Math.min(4,box.w));
  const top=order[0];
  if(wings) {
    let x=mid+1;
    const priority=p=>score(p.n,a,plan,type)+(p.hit||0)*2;
    const spare=a.items.filter(p=>!card(p.n).relic&&!order.some(t=>t[0]===p.uid))
      .sort((p,q)=>priority(q)-priority(p));
    for(const p of spare) {
      const r=+(card(p.n).h>1),w=B.dimensions({...p,r})[0];
      if(x+w-1>box.w||priority(p)<5)continue;
      order.push([p.uid,x,1,r]);x+=w;
    }
  }
  if(a.heart===1) {
    // 双口，只在中间两侧都能接住来水时作两炉。每件保留旋转与强化。
    const others=a.items.filter(p=>p.uid!==top[0]&&!card(p.n).relic&&B.dimensions(p)[0]===1&&card(p.n).cap<=4)
      .sort((p,q)=>score(q.n,a,plan,type)-score(p.n,a,plan,type));
    const lead=a.items.find(p=>p.uid===top[0]);
    if(B.dimensions({...lead,r:top[3]})[0]===1&&others.length) {
      top[1]=mid-1;
      const p=others[0],i=order.findIndex(t=>t[0]===p.uid);
      if(i>=0)order.splice(i,1);
      order.push([p.uid,mid+1,box.h,0]);
    } else top[1]=mid-1;
  }
  const relics=a.items.filter(p=>card(p.n).relic).slice(0,1);
  const placed=new Map(order.map(t=>[t[0],t]));
  a.items=a.items.map(p=>{
    const [,x,y,r]=placed.get(p.uid)??[p.uid,0,0,0];
    return {...p,x,y,r};
  });
  if(relics.length) {
    const p=a.items.find(p=>p.uid===relics[0].uid);
    for(const x of [1,box.w,mid]) {
      const tryP={...p,x,y:box.h};
      if(B.fits(tryP,a.items,box)){Object.assign(p,tryP);break}
    }
  }
  for(const p of a.items) if(p.x) assert(B.fits(p,a.items,box));
}
function copyForBattle(a,cfg) {
  const spec=structuredClone(a);
  for(const p of spec.items) if(p.n===25)p.hit=(p.hit||0)-1;
  if(cfg.clamp)for(const p of spec.items) if(p.n===35&&p.hit)p.vamp=.10;
  return spec;
}
export function voyage({seed,kit='bell',route='risk',plan='zero',hand='base',version='middle',detail=false,base='adapt',spread='none'}) {
  const cfg=typeof version==='string'?model[version]:version;
  const map=Array.isArray(route)?route:routes[route];
  assert(cfg&&map.length===3);
  const a=begin(seed,kit).hero, log=[];
  let gold=4,uid=2,heart=0,bottle=0,gain=0,alive=true;
  const change=(axis,id,tier,s)=>{
    const before=[a.hp,a.max,a.heart,a.bottle];
    if(axis==='heart') {
      assert.notEqual(id,a.heart);
      heart=tier;
      const max=B.hearts[id].max+4*heart+gain;
      a.hp=Math.max(1,Math.min(max,Math.floor(a.hp*max/a.max+1e-8)));
      a.max=max;a.heart=id;
    } else {
      assert.notEqual(id,a.bottle);
      bottle=tier;
      a.bottle=id;
      a.extra=6*bottle/B.bottles[id].h;
      for(const p of a.items) if(p.x&&!B.fits(p,a.items,B.bottles[id])) {
        s.returned??=[]; s.returned.push(p.uid);p.x=p.y=0;
      }
    }
    gold++;
    s.swap=[axis,id,tier,before];
  };
  function upgrade(s) {
    if(heart<2){a.max+=4;heart++;s.up='心'}
    else if(bottle<2){bottle++;a.extra=6*bottle/B.bottles[a.bottle].h;s.up='瓶'}
  }
  function refine(s,cost) {
    if(plan!=='mix'||gold<cost)return false;
    const target=a.items.filter(p=>p.x&&!p.hit&&card(p.n).hit)
      .sort((p,q)=>q.y-p.y||card(q.n).hit-card(p.n).hit)[0];
    if(!target)return false;
    assert(!s.refine);
    s.refine=[target.uid,cost];
    target.hit=1;gold-=cost;
    return true;
  }
  function take(s,n) {
    const p=B.piece(++uid,n);
    a.items.push(p);
    s.took=[p.uid,n,name(n)];
  }
  function closeStash(s,rank) {
    while(a.items.filter(p=>!p.x).length>3) {
      const p=a.items.filter(p=>!p.x).sort((l,r)=>rank(l.n)-rank(r.n))[0];
      a.items.splice(a.items.indexOf(p),1);
      s.sell??=[];s.sell.push(p.uid);gold++;
    }
  }
  function state() {
    return {hp:a.hp,max:a.max,gold,heart:a.heart,bottle:a.bottle,tiers:[heart,bottle],gain,
      row:B.bottles[a.bottle].w*2+a.extra,inventory:a.items.map(p=>[p.uid,p.n,p.x,p.y,p.r,p.hit||0])};
  }
  for(let act=1;act<=3&&alive;act++) {
    for(const [i,type] of nodes(map[act-1]).entries()) {
      const floor=i+1, id=act+'-'+floor;
      const s={id,act,floor,type,pre:state()}, rng=draw(seed,act,floor);
      const freeze=plan==='freeze'&&act>1;
      log.push(s);
      const rank=n=>score(n,a,plan);
      const best=arr=>arr.toSorted((p,q)=>rank(q)-rank(p))[0];
      if(['open','normal','rush','elite','boss'].includes(type)) {
        const e=foe(act,type,floor,cfg);
        layout(a,e.type,plan,spread==='final'&&id==='3-8'||spread==='late'&&act>=2||spread==='wide'&&a.bottle===1);
        closeStash(s,rank);
        const spec=copyForBattle(a,cfg);
        const f=battle(spec,e,hand,detail);
        s.e=[e.type,e.hp];s.spec=spec;s.f=f;
        if(detail)s.opponent=e;
        s.loss=(a.hp-f.left)/a.max;
        a.hp=f.left;
        alive=f.win;
        if(!alive||id==='3-8'){s.post=state();break}
        const amount=Math.floor(a.max*(type==='boss'?.7:cfg.heal)+1e-8);
        s.restore=Math.min(amount,a.max-a.hp);a.hp+=s.restore;
        if(type==='boss') {
          const h=rng.choose([0,1,2,swift],[a.heart]), b=rng.choose([0,1,2,3,4],[a.bottle]);
          s.milestone=[h,b];
          if(base==='broad') {
            if(b===1)change('bottle',b,2,s);
          } else if(base!=='keep') {
            if(act===1&&b!==2) change('bottle',b,2,s);
            else if(h===2||base==='force'||h===0&&a.heart!==2)change('heart',h,2,s);
            else if(b!==2&&a.bottle!==1) change('bottle',b,2,s);
          }
        } else {
          gold+=type==='elite'?5:3;
          if(type==='elite')s.offer=[rng.card('D'),rng.card('S')];
          else {
            const one=rng.card('C'),two=rng.card('C',[one]);
            const pool=rng.choose([...['','CCCSSD','CSSSDD','CCCSDD'][act]]);
            s.offer=[one,two,rng.card(pool,[one,two])];
          }
          const pick=best(s.offer);
          if(!freeze&&(rank(pick)>=5||id==='1-1')) take(s,pick);
          else {s.skip=2;gold+=2}
          if(type==='elite')upgrade(s);
        }
      } else if(type==='shop') {
        s.offer=['C','S','D'].map(k=>rng.card(k));
        const quote=n=>card(n).pool==='D'?(gold>=9?[9,0]:[6,5]):[5,0];
        const affordable=s.offer.filter(n=>{const [cost,v]=quote(n);return cost<=gold&&a.hp-v>=1});
        const n=best(affordable);
        if(!freeze&&n&&rank(n)>=8) {
          const [cost,v]=quote(n);
          if(!v||a.hp>=a.max*.8) {gold-=cost;a.hp-=v;s.price=[cost,v];take(s,n)}
        }
        layout(a,'normal',plan);
        refine(s,cfg.price??4);
      } else if(type==='temple') {
        s.pool=[0,1,2,swift].filter(n=>n!==a.heart);
        if(act===2&&base==='broad'&&a.bottle!==1){
          s.pool=[];
          for(let j=0;j<3;j++)s.pool.push(rng.choose([0,1,2,3,4],[a.bottle,...s.pool]));
          if(s.pool.includes(1))change('bottle',1,0,s);
          else upgrade(s);
        }
        else if(act===2&&base!=='keep'&&base!=='broad'&&a.heart!==2) change('heart',2,0,s);
        else upgrade(s);
      } else if(type==='pact') {
        const light=rng.card('S'),dark=rng.card('D');
        s.visible=[light,card(dark).w*card(dark).h];
        if(!freeze&&a.hp>=.85*a.max&&s.visible[1]>=2&&a.hp>=7) {
          a.hp-=6;s.price=[0,6];take(s,dark);
        } else if(!freeze&&rank(light)>=8&&a.hp>=4) {a.hp-=3;s.price=[0,3];take(s,light)}
      } else if(!refine(s,a.hp>=.91*a.max?0:Infinity)) {
        if(a.hp>=a.max-4){gain+=4;a.hp+=4;a.max+=4;s.rest='扩心'}
        else {a.hp=Math.min(a.max,a.hp+Math.floor(.45*a.max));s.rest='治疗'}
      }
      layout(a,'normal',plan,spread==='late'&&act>=2||spread==='wide'&&a.bottle===1);
      closeStash(s,rank);
      assert(a.hp>0&&a.hp<=a.max+1e-7&&gold>=0&&a.items.every(p=>(p.hit||0)<=1));
      if(plan!=='mix')assert(!a.items.some(p=>p.hit));
      s.post=state();
    }
  }
  return {seed,kit,route,plan,hand,version,base,spread,log,win:alive,at:log.at(-1).id};
}
