// The event log remains a plain combat log. A WeakMap stores only presentation
// facts which are no longer recoverable after release (primarily water routing).
const impressions=new WeakMap();
B.tideFacts=event=>impressions.get(event);
const stamp=(s,type,info={},proof)=>{
  if(!s.record)return;
  const event={t:s.t,side:s.side,type,...info};
  if(proof)impressions.set(event,proof);
  s.record(event)
};
function castFacts(s,g,t,e){
  if(!s.ebb||!s.record)return;
  const parts=g.parts.map(p=>[p.uid,code(p)||0]);
  if(!parts.some(([,key])=>key)&&!e.lights.length&&!e.flowers.length&&!e.notes.length)return;
  const lit=[];
  const borrow=e.lights.map(loan=>{
    const src=s.byId[loan.from];
    const direct=!wetCharge(g)&&s.flow.paths.some(a=>a.parent===src.id&&a.to===g.id);
    const via=!direct&&lighting(s,g,105).find(r=>reaches(r).includes(g)&&r.sources.some(link=>link.parent===src.id));
    if(via)lit.push(via.p.uid);
    if(loan.second){
      const scissors=lighting(s,src,104)[0];if(scissors)lit.push(scissors.p.uid)
    }
    return {id:loan.id,mirror:via?.p?.uid,second:loan.second}
  });
  for(const r of s.relics){
    const n=code(r.p);
    if(!n||!r.active||!r.targets.has(g))continue;
    if(n===106&&e.cutOff&&e.hit||
       n===107&&r.rays.some((a,i)=>a.g===g&&r.rays[i^1].g&&r.rays[i^1].g!==g&&full(r.rays[i^1].g))||
       n===108&&e.hit&&reaches(r).includes(g)||
       n===114&&e.tooth||n===115&&e.shell&&e.cost<6||
       n===117&&reaches(r).includes(g)&&(r.needle>0?e.shield||e.shell&&e.cost<6:e.hit)||
       n===118&&e.last&&s.hp>g.cap+EPS&&sum([...r.targets],o=>full(o)?o.cap:0)===e.threshold)
      lit.push(r.p.uid)
  }
  for(const id of e.flowers)lit.push(id);
  const warning=targetOf(t,true);
  const water=Math.min(s.maxV,s.pool+(e.wet?0:g.v-e.hook));
  const gained=Math.min(Math.max(0,s.max*.5-s.shield+e.cost),e.shield+e.theft);
  const impact=g.many[53]?.47:g.many[28]?.435:.376;
  return {parts,impact,compass:lighting(s,g,117).length?speedSign(s):0,water,gained,drawn:g.drawn,beak:g.beak||0,warning:warning?.id||0,borrow,lit:[...new Set(lit)],
    ownWater:s.pool,theirWater:t.pool,oldWard:s.shield,theirWard:t.shield,
    ringing:Math.min(5-(t.bells-e.picked),e.bells),room:t.hp>e.damage+EPS,
    warningStands:!!(warning&&warning.safe>s.t+EPS)}
}

function bellFacts(s,pierce,keep,source){
  if(keep&&source)return {lit:lighting(s,source,109).map(r=>r.p.uid)};
  if(pierce)return {lit:s.relics.filter(r=>code(r.p)===110&&r.active&&[...r.targets].some(full)).map(r=>r.p.uid)};
}
