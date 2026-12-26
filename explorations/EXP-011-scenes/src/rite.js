// One fork, three bases per axis, shared inventory. Preserve the
// unrounded input until the heart conversion has floored its result.
const Rite=(()=>{
  const {hearts,bottles,placed,marks,hpAtFork}=templeSample;
  function setup(s){
    if(s.units)return;
    s.heart=0;s.bottle=0;s.extra=0;
    s.units=placed.filter(p=>courtSample.equipped.includes(p.id)).map(m=>({...m}));
    for(const id of [...s.stash])receive(s,id)
  }
  function receive(s,id){
    const m=packSample[id];
    const key=s.units.some(p=>p.id===id)?id+'~2':id;
    s.units.push({id:key,x:0,y:0,r:0,spout:m.spout||0,wide:m.wide,refund:m.price/2});
    sync(s)
  }
  function enter(s){
    setup(s);
    s.marks=[...(s.victory?.marks||marks)];s.axis=null;s.history=[];s.future=[];
    const raw=hpAtFork.find(hp=>+hp.toFixed(2)===s.heartL);
    s.precise=raw??s.heartL
  }
  const size=p=>p.wide?(p.r%2?[1,2]:[2,1]):[1,1];
  function fits(p,items,b){
    const [w,h]=size(p);
    return p.x>=1&&p.y>=1&&p.x+w<=b.w+1&&p.y+h<=b.h+1&&items.every(m=>{
      if(m.id===p.id||!m.x)return true;
      const [u,v]=size(m);
      return m.x+u<=p.x||m.y+v<=p.y||p.x+w<=m.x||p.y+h<=m.y
    })
  }
  function plan(s,n){
    if(s.screen!=='temple'||![0,1].includes(s.axis)||![0,1,2].includes(n))return;
    const bottle=s.axis===1,marked=s.marks[s.axis]===n,keep=n===0,bonus=keep||marked;
    const m=(bottle?bottles:hearts)[n],gold=keep?0:templeSample.refund;
    const draft={n,name:m.name,bottle,marked,keep,gold};
    if(!bottle){
      const max=keep?s.maxL+6:m.max+(bonus?6:0);
      const hp=keep?s.heartL:Math.max(1,Math.min(max,Math.floor(s.precise*max/s.maxL+1e-8)));
      return {...draft,max,hp,q:m.q}
    }
    const extra=keep?s.extra+1:Number(bonus),row=m.w*2+extra;
    const retreat=s.units.filter(p=>p.x&&!fits(p,s.units,m)).map(p=>p.id);
    return {...draft,extra,row,retreat,total:m.h*row}
  }
  function remark(s){
    if(s.screen!=='temple'||![0,1].includes(s.axis)||!Journey.payment(s,5,true))return false;
    s.precise=Math.max(1,s.precise-5);s.heartL=+s.precise.toFixed(2);
    s.marks[s.axis]=3-s.marks[s.axis];s.picked=null;
    return true
  }
  // Pocket order is cosmetic. Keep the Run stash in acquisition order, and
  // keep the physical index of every unaffected piece across insertions.
  function sync(s){
    s.stash=s.units.filter(m=>!m.x).map(m=>m.id);
    const taken=new Set(),limit=Math.max(specimen.limit,s.stash.length);
    for(const m of s.units)if(!m.x&&m.slot<limit)taken.add(m.slot);
    s.units=s.units.map(m=>{
      if(m.x||m.slot<limit)return m;
      let slot=0;while(taken.has(slot))slot++;
      taken.add(slot);return {...m,slot}
    })
  }
  function pocket(s,id,slot){
    if(!s.stash.includes(id)||slot>=Math.max(specimen.limit,s.stash.length))return false;
    const from=s.units.find(m=>m.id===id).slot;
    if(from===slot)return false;
    s.history.push(s.units);s.future=[];
    s.units=s.units.map(m=>m.x?m:m.id===id?{...m,slot}:m.slot===slot?{...m,slot:from}:m);
    return true
  }
  function offer(s){
    const p=plan(s,s.picked);if(!p)return false;
    s.gold+=p.gold;
    if(p.bottle){
      s.bottle=p.n;s.extra=p.extra;
      s.units=s.units.map(m=>p.retreat.includes(m.id)?{...m,x:0,y:0,slot:undefined}:m);
      sync(s)
    }else{
      s.heart=p.n;s.maxL=p.max;s.heartL=p.hp;
      if(!p.keep)s.precise=p.hp
    }
    s.picked=s.axis=null;
    s.screen=p.keep?'map':'arrange';
    s.receipt=p.keep?'已强化'+p.name:'已换装'+p.name+'，回收 '+p.gold+' 凝血，确认瓶内摆放';
    return true
  }
  function rotation(m,count){
    const phases=m.wide&&m.spout?4:m.wide||m.spout?2:1;
    return (m.r+Number(count))%phases
  }
  function move(s,id,x,y,rotate=false,slot){
    if(s.screen!=='arrange'||![x,y].every(Number.isInteger))return false;
    const m=s.units.find(q=>q.id===id);if(!m)return false;
    const r=rotate?rotation(m,rotate):m.r;
    if(!x&&!y&&!m.x&&slot!=null&&r===m.r)return pocket(s,id,slot);
    if(!x&&y||m.x===x&&m.y===y&&r===m.r)return false;
    const p={...m,x,y,r};
    if(x)delete p.slot;
    else if(Number.isInteger(slot)&&!s.units.some(q=>!q.x&&q.slot===slot))p.slot=slot;
    if(x&&!fits(p,s.units,bottles[s.bottle]))return false;
    s.future=[];s.history.push(s.units);s.units=s.units.map(o=>o===m?p:o);sync(s);
    return true
  }
  function undo(s){
    if(s.screen!=='arrange'||!s.history.length)return false;
    s.future.push(s.units);s.units=s.history.pop();sync(s);s.picked=null;return true
  }
  function redo(s){
    if(s.screen!=='arrange'||!s.future.length)return false;
    s.history.push(s.units);s.units=s.future.pop();sync(s);s.picked=null;return true
  }
  function recycle(s){
    if(s.screen!=='arrange'||!s.stash.includes(s.picked))return false;
    const m=s.units.find(o=>o.id===s.picked);
    s.gold+=m.refund;s.units=s.units.filter(o=>o!==m);s.history=[];s.future=[];sync(s);s.picked=null;return true
  }
  function ready(s){
    if(s.screen!=='arrange'||s.stash.length>specimen.limit)return false;
    s.screen='map';s.picked=null;s.history=[];s.receipt='整备完成';return true
  }
  const flow=s=>Bloodlines.preview(s).paths;
  return {enter,setup,receive,sync,plan,remark,offer,size,fits,rotation,move,undo,redo,recycle,ready,flow}
})();
