// Compose from the action that actually resolved. In a large furnace each mold
// signs its own source, then one lead cut is allowed per destination.
const enabled=new URLSearchParams(parent.location.search).get('fx')!=='off';
let running=false,calm=false,events=[],casts=[],rings=[];
const cast=e=>running&&e?.type==='fire'&&!!e.proof;
const first=(keys,priority)=>priority.find(k=>keys.includes(k));
const contact=e=>e.proof.impact;
const contains=(cue,k)=>cue.parts.has(k);
const where=(side,uid)=>{
  const s=liveSides[side],m=s.byId[uid];
  const p=m?.p||m?.parts?.find(p=>p.uid===uid);
  return p?gridLens(p,rack(s)):null
};
function frame(prep){
  running=enabled&&!prep&&liveSides.some(s=>s.ebb);
  calm=!!bridge.quiet;
  events=[];casts=[];rings=[];
  if(!running)return;
  const items=liveAnim.fx.filter(e=>now>=e.start&&now-e.start<1.54);
  for(const e of items){
    const a=now-e.start;
    if(!cast(e)){
      // Two tolls recorded at one timestamp sound as two distinct impacts.
      if(e.type==='bell'){
        const delay=rings.filter(v=>v.e.start===e.start&&v.e.side===e.side).length*.19;
        rings.push({e,a:a-delay})
      }else if(e.type!=='fire')events.push({e,a});
      continue
    }
    const facts=e.proof,ids=facts.parts.map(x=>x[1]),parts=new Set(ids);
    const source=liveSides[e.side];
    const lit=new Set(facts.lit.map(id=>getKey(source.byId[id].p)));
    const compass=lit.has(117)?facts.compass:0;
    const attack=e.hit&&(first(ids,[53,28,30,31,18,51,21,32,16,45,46,55,38,26,41,44,48,22,34,50,54,19])||ids.find(Boolean)||17);
    const guard=first(ids,[29,27,23,47,36,49,40,25,52,43,15,22,50]);
    const water=first(ids,[49,42,40,30,20,24,39,41,35,33,18,44]);
    const heal=first(ids,[21,27,32,54,17,48,37]);
    const k=attack||guard||water||heal||ids.find(Boolean)||17;
    const from=key=>where(e.side,facts.parts.find(p=>p[1]===key)?.[0]||e.uid);
    const scale=calm?1:Math.max(.3,1-.31*items.filter(v=>cast(v)&&v.start>e.start&&v.start-e.start<.37).length);
    casts.push({e,a,parts,lit,compass,attack,guard,water,heal,k,from,scale,origin:from(k)})
  }
}
function under(s,b){
  if(!running)return;
  for(const c of casts)if(c.e.side===s.side)sourceCut(c,b);
  for(const r of s.relics)if(getKey(r.p))relicLight(s,r,b);
  for(const z of events)if(z.e.side===s.side)signalUnder(z,s,b);
  for(const z of [...events,...rings]){
    if(z.e.side!==s.side||!z.e.proof?.lit)continue;
    for(const uid of z.e.proof.lit){
      const p=s.byId[uid].p,k=getKey(p);
      seal(k,...gridLens(p,b),19,colour(k),z.a,windowAt(z.a,0,.07,.36,.74),1)
    }
  }
}
function over(s,b){
  if(!running)return;
  for(const o of s.groups)if(Object.keys(o.many).length)condition(s,b,o);
  for(const c of casts)if(c.e.side===s.side)sourceMarks(c,s,b);
  for(const z of events)signalOver(z,s,b);
  for(const c of casts)markWater(c,s,b)
}
function air(){
  if(!running)return;
  const lead=casts.filter(c=>c.a<.84&&first([...c.parts],[55,49,42,40,43,39,20,24,35,33,37,44])).at(-1);
  if(lead)machinery(lead);
  for(const c of casts)inFlight(c);
  for(const z of rings)toll(z)
}
function heart(s,front){
  if(!running)return;
  // Keep the feed outlet and the real heart-to-bottle stream exposed.
  g.save();
  const aperture=new Path2D();
  aperture.rect(-150,-80,300,170);aperture.rect(-3.2,18.5,6.4,68);
  g.clip(aperture,'evenodd');
  for(const c of casts){
    if(s.side===c.e.side)protect(c,front);
    else if(c.e.hit)strike(c,front)
  }
  for(const z of rings)if(z.e.side!==s.side)chime(z,front);
  if(front)bloodSpeed(s);
  g.restore()
}
return {frame,under,over,air,heart,cast,contact};
