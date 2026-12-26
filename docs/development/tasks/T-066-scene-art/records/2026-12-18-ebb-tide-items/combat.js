// Inserted inside the 120 Hz engine closure of the offline item edition only.
// tide is the working card suffix (100 + suffix for relics), never an instance id.
const code=p=>cards[p.n].tide;
function rig(s){
  s.ebb=[...s.groups.flatMap(g=>g.parts),...s.relics.map(r=>r.p)].some(code);
  s.bells=0;
  for(const g of s.groups){
    const many=g.many={};
    for(const p of g.parts)if(code(p))many[code(p)]=(many[code(p)]||0)+1;
    g.lamps=g.parts.filter(p=>[15,17,18,19].includes(code(p))).map(p=>({p,used:new Set()}));
    g.choice=!!many[21]&&!g.parts.some(direction);
    g.hooks=0;
  }
}
// Same descending row rule as route(), including gaps in L-shaped furnaces.
// Choosing one branch changes the actual flux and the rendered path together.
function selectOutlets(s,g,y,preview){
  if(g.dir)return [g.dir];
  const split=[-1,1];
  if(!g.choice||preview||g.drawn)return split;
  const next=split.map(d=>{
    const edge=d<0?g.left:g.right;
    const lip=Math.min(y,Math.max(...g.grid.filter(c=>c[0]===edge).map(c=>c[1])));
    for(let j=lip-1;j>0;j--){
      const o=s.byCell[[edge+d,j]];
      if(o?.parts)return o.sub?null:o
    }
  });
  if(next.every(Boolean)&&next[0]!==next[1]&&full(next[0])!==full(next[1])){
    g.beak=full(next[0])?1:-1;
    return [g.beak]
  }
  return split
}
const lighting=(s,g,n)=>s.relics.filter(r=>r.active&&code(r.p)===n&&r.targets.has(g));
const speedSign=s=>s.other?Math.sign(Math.round((rate(s)-rate(s.other))*1e6)):0;
function shine(s,r){
  const p=r.p,k=code(p);
  const top=s.pool>=p.y*s.row-EPS,dry=!r.wet&&(s.pool<=EPS||s.pool<(p.y-1)*s.row-EPS);
  if(k===105){
    r.sources=s.flow.paths.filter(a=>a.parent&&a.col===p.x&&a.start>=p.y&&a.end<p.y&&s.byId[a.parent].lamps.length);
    return r.sources.length>0
  }
  if([109,114,115].includes(k))return top;
  if(k>=111&&k<=113){
    if(top)r.brine=true;
    return !!r.brine&&dry
  }
  if(k===117){r.needle=speedSign(s);return !!r.needle}
  if(k===118)return true;
  return dry
}
function reaches(r){
  const k=code(r.p);
  if(k===105||k===117)return Array.from(new Set(r.rays.filter(a=>a.dx&&(k===105||a.dx===-r.needle)&&a.g).map(a=>a.g)));
  return [...r.targets].filter(g=>{
    if([104,116].includes(k))return g.lamps.length;
    if(k===108)return r.rays.filter(a=>a.g===g).length>=2;
    if(k===107)return r.rays.some((a,i)=>a.g===g&&r.rays[i^1].g&&r.rays[i^1].g!==g);
    return true
  })
}
function offerFire(s,g){
  const sources=new Set(),grants=[];
  if(!wetCharge(g))for(const a of s.flow.paths)if(a.parent&&a.to===g.id)sources.add(s.byId[a.parent]);
  for(const r of lighting(s,g,105))if(reaches(r).includes(g))for(const a of r.sources)sources.add(s.byId[a.parent]);
  for(const src of sources){
    if(src===g||!full(src)||wetCharge(src))continue;
    const limit=lighting(s,src,104).length?2:1;
    let shadow=0;
    for(const {p,used} of src.lamps){
      if(used.has(g.id)||used.size>=limit)continue;
      const k=code(p),id=p.uid;
      const grant={from:src.id,id,second:used.size>0};
      if(k===15)grant.hit=4;
      if(k===17)grant.shield=5;
      if(k===18)grant.flood=7;
      if(k===19){
        const printed=sum(src.parts,m=>cards[m.n].hit||0);
        const to=Math.min(8,floorInt(++shadow*printed/2));
        grant.hit=to-Math.min(8,floorInt((shadow-1)*printed/2))
      }
      grants.push(grant)
    }
  }
  return grants
}
function targetOf(s,warnOnly=false){
  return s?.groups?.filter(g=>warnOnly?g.at>s.t:g.v>EPS).sort((a,b)=>
    Number(!!b.at)-Number(!!a.at)||(a.at-b.at)||(!a.at?b.v/b.cap-a.v/a.cap:0)||b.top-a.top||a.left-b.left)[0]
}
function forecast(s,g,target){
  const N=k=>g.many[k]||0,lit=k=>lighting(s,g,k),count=k=>lit(k).length;
  const old=n=>s.relics.filter(r=>r.active&&r.p.n===n&&r.targets.has(g)).length;
  const wet=wetCharge(g),cutOff=!wet&&!s.flow.incoming[g.id],choice=!!g.beak&&!wet;
  const prey=target.groups?.some(a=>a.sub&&!full(a)&&target.pool>EPS);
  const warning=targetOf(target,true);
  const lights=offerFire(s,g),gift=k=>sum(lights,a=>a[k]||0);
  const threshold=Math.max(g.cap,...lit(118).map(r=>sum([...r.targets],h=>full(h)?h.cap:0)));
  const last=s.hp<=threshold+EPS&&!!(N(53)+N(54)+N(55));
  const flowers=[...lit(111),...lit(112),...lit(113)].map(r=>r.p.uid);
  const hook=wet?0:Math.min(g.hooks,g.cap);
  const water=Math.min(s.maxV,s.pool+(wet?0:g.cap-hook)),drain=Math.min(water,g.pump*8+g.drain);
  const convert=floorInt(Math.min(drain,g.pump*8)/2);
  const gull=lit(107).filter(r=>r.rays.some((a,i)=>a.g===g&&r.rays[i^1].g&&r.rays[i^1].g!==g&&full(r.rays[i^1].g))).length;
  const compass=lit(117).filter(r=>reaches(r).includes(g)).length;
  let shield=g.shield+convert+floorInt(g.cap*Math.min(1.5,g.ward))+gift('shield')+gull*3+count(112)*11;
  if(shield)shield+=old(15)*2+(speedSign(s)>0?4*compass:0);
  const shell=!!(N(46)+N(47)+N(48)+N(49))&&(s.shield+(count(115)?shield:0)>=6);
  const cost=shell?Math.min(6,s.shield):0;
  if(shell)shield-=6-cost;
  const picked=N(38)?target.bells||0:0;
  let strike=g.hit+(wet?g.claw:0)+gift('hit')+6*count(111)+picked*2+
    (cutOff?6*N(16):0)+(prey?5*N(45):0)+(shell?8*N(46):0)+(last?10*N(53):0)+Math.min(8,floorInt(drain))*N(41);
  if(strike)strike+=4*lit(108).filter(r=>reaches(r).includes(g)).length+(speedSign(s)<0?3*compass:0)+old(16)*2;
  const tidal=g.drawn?1+g.surge:1,hit=floorInt(strike*tidal)+(wet?old(17)*3:0);
  const flood=floorInt((g.flood+(wet?g.claw*3:0)+gift('flood')+Math.min(drain,N(42)*12)+(shell?10*N(49):0))*tidal)+floorInt(hit*Math.min(1,g.spill));
  const pierce=!!(g.pierce||cutOff&&count(106));
  const blocked=pierce?0:Math.min(target.shield,hit);
  const damage=Math.max(0,Math.min(target.hp,hit-blocked));
  const theft=Math.min(blocked,8*N(50));
  const tooth=drain>EPS&&water-drain<EPS?3*count(114):0;
  const mend=sum(g.parts,p=>cards[p.n].mend||0)+g.pump*2+convert+
    (choice?2*N(21):0)+(warning?3*N(27):0)+(shell?2*N(48):0)+(last?floorInt(g.cap/2)*N(54):0)+tooth+
    floorInt(damage*Math.min(1,g.vamp));
  const heal=mend?Math.min(g.cap-1,mend+old(15)*2)*Math.max(0,1-.25*stepHeat(s.t)):0;
  const bells=sum(g.parts,p=>cards[p.n].bells||0)+floorInt(flood/4)*N(35)+count(113)*3+(shell?N(47)*3:0);
  const quake=g.quake+(cutOff?6*N(20):0);
  const notes=[];
  if(lights.length)notes.push('借火'+lights.length);
  if(choice)notes.push(g.beak<0?'择食左':'择食右');
  if(cutOff&&(N(16)||N(20)||count(106)))notes.push('断流');
  if(flowers.length)notes.push('摘花');
  if(shell)notes.push('剥壳');
  if(last)notes.push('绝唱');
  if(warning&&N(43))notes.push('接舷');
  if(prey&&N(45))notes.push('猎潜');
  if(tooth)notes.push('见底');
  if(pierce)notes.push('穿盾');
  return {wet,hit,blocked,damage,flood,shield,heal,drain,quake,flow:g.flow,own:sum(g.parts,p=>cards[p.n].own||0),
    lights,choice,cutOff,last,threshold,flowers,shell,cost,hook,picked,pierce,notes,tooth,theft,bells,
    board:warning&&N(43)?warning.id:0,knocks:N(37)+(last?2*N(55):0),keep:!!count(109),
    excess:wet?0:Math.max(0,s.pool+g.cap-hook-s.maxV)}
}
function renew(s){
  if(!s.ebb)return;
  const renewed=new Set();
  for(const r of s.relics)if(r.active&&code(r.p)===116)for(const g of r.targets)if(full(g)&&g.lamps.length){
    if(renewed.has(g))continue;
    renewed.add(g);
    for(const lamp of g.lamps)lamp.used.clear();
    stamp(s,'wick',{uid:g.id})
  }
}
function hurt(t,damage,blocked,reason){
  t.shield-=blocked;t.ledger.absorbed+=blocked;
  t.hp-=damage;t.ledger.damage+=damage;
  if(t.hp<=EPS)t.reason=reason;
  if(blocked&&!t.shield)renew(t)
}
function ringBell(s,t,cause,keep=false){
  if(!t.bells||t.hp<=EPS||s.hp<=EPS)return;
  const pierce=cause==='cast'&&s.relics.some(r=>code(r.p)===110&&r.active&&[...r.targets].some(full));
  const hit=t.bells,blocked=pierce?0:Math.min(t.shield,hit),damage=Math.min(t.hp,hit-blocked);
  hurt(t,damage,blocked,'悬钟击杀');
  if(!keep)t.bells--;
  stamp(s,'bell',{cause,hit,damage,blocked,pierce,keep,left:t.bells})
}
function modify(s,v){
  if(!v)return;
  const k=v>0?'cut':'clot';s[k]+=Math.abs(v);s[k+'End']=s.t+4
}
function release(s,g,t){
  const e=forecast(s,g,t),st=g.stat;
  st.used++;
  for(const a of e.lights)s.byId[a.from].lamps.find(l=>l.p.uid===a.id).used.add(g.id);
  for(const lamp of g.lamps)lamp.used.clear();
  for(const id of e.flowers)s.byId[id].brine=false;
  if(e.wet)s.ledger.spent+=g.v;
  else{
    s.ledger.release+=g.v-e.hook;addWater(s,g.v-e.hook);
    if(e.hook){
      t.ledger.injected+=e.hook;addWater(t,e.hook);
      s.ledger.intercepted=(s.ledger.intercepted||0)+e.hook;
      stamp(t,'intercept',{uid:g.id,litres:e.hook})
    }
  }
  g.v=0;g.at=0;g.drawn=false;g.sub=false;g.hooks=0;
  if(s.hp<=EPS||t.hp<=EPS){
    stamp(s,'spillEnd',{uid:g.id,excess:e.excess});refresh(s);refresh(t);return
  }
  s.shield-=e.cost;
  function guard(n){
    if(!n)return;
    const before=s.shield;
    s.shield=Math.min(s.max*.5,before+n);s.until=s.t+3;st.shield+=s.shield-before
  }
  guard(e.shield);
  const healed=Math.min(s.max-s.hp,e.heal);
  s.hp+=healed;s.ledger.heal+=healed;st.heal+=healed;
  s.pool=Math.max(0,s.pool-e.drain);s.ledger.drain+=e.drain;st.drain+=e.drain;
  hurt(t,e.damage,e.blocked,'攻心击杀');st.hit+=e.damage;st.blocked+=e.blocked;
  guard(e.theft);
  if(e.board)t.byId[e.board].hooks+=8*g.many[43];
  for(const p of g.parts){modify(s,cards[p.n].own);modify(t,cards[p.n].flow)}
  if(e.flood&&t.hp>EPS){addWater(t,e.flood);st.flood+=e.flood;t.ledger.injected+=e.flood}
  t.bells=Math.min(5,t.bells-e.picked+e.bells);
  stamp(s,'fire',{uid:g.id,...e,healed,pool:s.pool,enemy:t.hp});
  for(let i=0;i<e.knocks&&t.bells;i++)ringBell(s,t,'tap');
  if(e.quake&&t.hp>EPS){
    const h=targetOf(t),wasFull=h&&full(h);
    const {lost,cancel}=quake(t,e.quake,h);
    st.quake+=lost;if(cancel)st.breaks++;
    if(lost&&wasFull)ringBell(s,t,'quake',e.keep)
  }
  ringBell(t,s,'cast');
  refresh(s);refresh(t)
}
