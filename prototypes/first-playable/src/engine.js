'use strict';
((B)=>{
  const {cards,hearts,bottles,cells,direction,fits}=B;
  const EPS=1e-8, HZ=120;
  const full=g=>g.v>=g.cap-EPS;
  const stamp=(s,type,info={})=>s.record?.({t:s.t,side:s.side,type,...info});
  const sum=(ps,f)=>ps.reduce((a,p)=>a+f(p),0);
  const stepHeat=t=>t<40?0:1+Math.floor((t-40)/5);
  function rate(s) {
    const base=hearts[s.heart].q;
    const pulse=s.heart===2 && s.t%6>=4.5 ? 1.2:0;
    return Math.min(6,Math.max(1.2,base+s.cut-s.clot)+pulse)+stepHeat(s.t)+(s.over?1.5:0);
  }
  function group(parts) {
    const grid=parts.flatMap(cells), left=Math.min(...grid.map(c=>c[0])),right=Math.max(...grid.map(c=>c[0]));
    const top=Math.max(...grid.map(c=>c[1])), bottom=Math.min(...grid.map(c=>c[1]))-1;
    const dirs=new Set(parts.map(direction).filter(Boolean));
    const g={parts,grid,left,right,top,bottom,dir:dirs.size===1?[...dirs][0]:0,
      id:parts[0].uid,ai:parts[0].ai,sub:false,drawn:false,v:0,at:0,safe:0,
      stat:{used:0,hit:0,blocked:0,heal:0,shield:0,flood:0,drain:0,quake:0,breaks:0}};
    for(const k of ['cap','hit','shield','pump','flow','flood','drain','quake','claw','vamp','ward','spill','surge','pierce']){
      g[k]=sum(parts,p=>(cards[p.n][k]||0)+(p[k]||0));
    }
    g.delay=g.cap>=12?1.5:g.cap>4?1.2:0;
    return g;
  }
  // Trace the fixed layout after merging. A blocking group may receive no bonus.
  function traceRelic(s,r) {
    r.targets=new Set();
    r.rays=[[0,1],[0,-1],[-1,0],[1,0]].map(([dx,dy])=>{
      let {x,y}=r.p;
      while(true){
        x+=dx;y+=dy;
        if(x<1||x>s.w||y<1||y>s.h)return {x,y,dx,dy};
        const g=s.byCell[[x,y]];
        if(g?.parts){
          r.targets.add(g);
          return {x,y,dx,dy,g};
        }
      }
    });
  }
  // A preview shows potential recipients. Actual gains still depend on the release.
  function recipients(r) {
    return [...r.targets].filter(g=>r.p.n===15 ? g.shield||g.ward||g.pump||g.vamp :
      r.p.n===16 ? g.hit : r.p.n===17);
  }
  // Build a component per connected set of vessel cells. A relic is transparent to flow.
  function build(spec,side=0,record=null) {
    const {heart,bottle,hp,max,extra=0}=spec, {w,h}=bottles[bottle], row=w*2+extra;
    const s={side,record,w,h,row,maxV:h*row,max,hp,heart,bottle,pool:0,t:0,
      cut:0,clot:0,shield:0,until:0,over:false,groups:[],relics:[],byCell:{},byId:{},
      ledger:{heart:0,land:0,charge:0,release:0,pump:0,spent:0,drain:0,spill:0,injected:0,shaken:0,damage:0,absorbed:0,heal:0,overflow:0}};
    const ps=spec.items.filter(p=>p.x).map(p=>({...p})), occupants={};
    for(const p of ps) {
      if(!fits(p,ps,s))throw Error('非法整备坐标 '+p.uid);
      if(cards[p.n].relic){
        const relic={p,active:false,wet:false};
        s.relics.push(relic); s.byCell[[p.x,p.y]]=relic; s.byId[p.uid]=relic;
      }else for(const c of cells(p))occupants[c]=p;
    }
    for(const p of ps) {
      if(s.byId[p.uid])continue;
      const members=new Set([p]);
      for(const m of members)for(const [x,y] of cells(m)){
        for(const pos of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]])if(occupants[pos])members.add(occupants[pos]);
      }
      const g=group([...members]);
      s.groups.push(g);
      for(const m of members)s.byId[m.uid]=g;
      for(const c of g.grid)s.byCell[c]=g;
    }
    for(const r of s.relics)traceRelic(s,r);
    refresh(s);
    return s;
  }
  // Flow is measured in L/s. The same traversal drives preview, accounting and visible streams.
  function route(s,preview=false) {
    const paths=[], rates={}, wet=new Set(), incoming={};
    let floor=0;
    function drop(from,col,start,q,parent) {
      const seg={from,col,start,q,end:0,parent};
      paths.push(seg);
      for(let y=start;y>0;y--){
        const obj=s.byCell[[col,y]];
        if(!obj)continue;
        if(obj.p){wet.add(obj.p.uid);continue}
        if(obj.sub&&!preview)break;
        seg.end=y;seg.to=obj.id;
        incoming[obj.id]=(incoming[obj.id]||0)+q;
        if(!preview&&!full(obj)){rates[obj.id]=(rates[obj.id]||0)+q;return}
        // Water always exits below the arrival row, including non-rectangular furnaces.
        for(const d of obj.dir?[obj.dir]:[-1,1]){
          const edge=d<0?obj.left:obj.right;
          const lip=Math.min(y,Math.max(...obj.grid.filter(c=>c[0]===edge).map(c=>c[1])));
          drop(edge,edge+d,lip-1,q*(obj.dir?1:.5),obj.id);
        }
        return;
      }
      floor+=q;
    }
    const mid=(s.w+1)/2,q=rate(s), mouths=s.heart===1?[mid-1,mid+1]:[mid];
    for(const col of mouths)drop(0,col,s.h,q/mouths.length,0);
    // Dual feeds can converge in a merged vessel. Keep sources for auditing,
    // draw their shared, downstream stream once, at its total flow.
    const channels=new Map();
    for(const seg of paths){
      const key=[seg.from,seg.col,seg.start,seg.end].join('/');
      const same=channels.get(key);
      if(same)same.q+=seg.q;else channels.set(key,{...seg});
    }
    return {paths,visible:[...channels.values()],rates,wet,incoming,floor,q};
  }
  function refresh(s) {
    const over=s.pool>=s.maxV-EPS;
    if(over!==s.over){s.over=over;stamp(s,'over',{on:over})}
    const reached=(top,bottom,was)=>s.pool>EPS && (s.pool>=top*s.row-EPS || was && s.pool>=bottom*s.row-EPS);
    for(const g of s.groups){
      const sub=reached(g.top,g.bottom,g.sub);
      if(sub!==g.sub){
        g.sub=sub;
        stamp(s,'sub',{uid:g.id,on:sub,v:g.v,pool:s.pool});
      }
    }
    const state=s.groups.map(g=>(g.sub?2:0)+(full(g)?1:0)).join('')+'/'+rate(s);
    if(s.routeKey!==state){
      s.routeKey=state;s.flow=route(s);
      stamp(s,'flow',{q:s.flow.q,rates:s.flow.rates,floor:s.flow.floor});
    }
    for(const r of s.relics){
      const p=r.p;
      r.wet=s.flow.wet.has(p.uid);
      const active=p.n===17?reached(p.y,p.y-1,r.active):!over&&!r.wet&&(s.pool<=EPS||s.pool<(p.y-1)*s.row-EPS);
      if(active!==r.active){r.active=active;stamp(s,'relic',{uid:p.uid,on:active})}
    }
  }
  const preview=spec=>{
    const s=build(spec);s.flow=route(s,true);
    for(const r of s.relics)if(r.p.n!==17){r.wet=s.flow.wet.has(r.p.uid);r.active=!r.wet}
    return s;
  };
  function addWater(s,n) {
    const excess=Math.max(0,s.pool+n-s.maxV);
    s.pool=Math.min(s.maxV,Math.max(0,s.pool+n));
    if(excess>0){s.ledger.spill+=excess;s.ledger.overflow+=excess/2;s.hp-=excess/2;if(s.hp<=EPS)s.reason='漫顶失血'}
  }
  const wetCharge=g=>g.sub||g.drawn;
  const floorInt=x=>Math.floor(x+EPS);
  // Snapshot before release. Pump credit uses only actual water after release, never potential water.
  function effects(s,g,target={shield:0,hp:Infinity}) {
    const bonus=n=>s.relics.filter(r=>r.active&&r.p.n===n&&r.targets.has(g)).length;
    const wet=wetCharge(g), tidal=wet?1+g.surge:1, clean=bonus(15)*2;
    const strike=g.hit+(wet?g.claw:0)+(g.hit?bonus(16)*2:0);
    const hit=floorInt(strike*tidal)+(wet?bonus(17)*3:0);
    const flood=floorInt((g.flood+(wet?g.claw*3:0))*tidal)+floorInt(hit*Math.min(1,g.spill));
    const blocked=g.pierce?0:Math.min(target.shield,hit);
    const damage=Math.max(0,Math.min(target.hp,hit-blocked));
    const water=Math.min(s.maxV,s.pool+(wet?0:g.cap));
    const drain=Math.min(water,g.pump*8+g.drain);
    const convert=floorInt(Math.min(drain,g.pump*8)/2);
    const barrier=g.shield+convert+floorInt(g.cap*Math.min(1.5,g.ward));
    const shield=barrier?barrier+clean:0;
    const vamp=Math.min(floorInt(g.cap*.9),floorInt(damage*Math.min(1,g.vamp)));
    const mend=g.pump*2+convert+vamp;
    const heal=mend?(mend+clean)*Math.max(0,1-.25*stepHeat(s.t)):0;
    return {wet,hit,blocked,damage,flood,shield,heal,drain,quake:g.quake,flow:g.flow};
  }
  function quake(s,n) {
    const candidates=s.groups.filter(g=>g.v>EPS);
    // Prioritize an actual cast, then the highest fraction. Immunity cancels a repeat on the same target.
    candidates.sort((a,b)=>Number(!!b.at)-Number(!!a.at)||(a.at-b.at)||b.v/b.cap-a.v/a.cap);
    const g=candidates[0];
    if(!g||g.safe>s.t+EPS){stamp(s,'resist',{uid:g?.id});return {lost:0,cancel:false}}
    const lost=Math.min(n,g.v), cancel=!!g.at;
    g.v-=lost;g.at=0;g.safe=s.t+3;g.drawn=false;
    addWater(s,lost);s.ledger.shaken+=lost;
    stamp(s,'quake',{uid:g.id,lost,cancel,pool:s.pool});
    return {lost,cancel};
  }
  function fire(s,g,t) {
    const e=effects(s,g,t), st=g.stat;
    st.used++;
    if(e.wet)s.ledger.spent+=g.v;
    else {s.ledger.release+=g.v;addWater(s,g.v)}
    g.v=0;g.at=0;g.drawn=false;g.sub=false;
    if(e.shield){
      const shield=Math.min(s.max*.5,s.shield+e.shield);
      st.shield+=shield-s.shield;s.shield=shield;s.until=s.t+3;
    }
    const healed=Math.min(s.max-s.hp,e.heal);
    if(s.hp>EPS){s.hp+=healed;s.ledger.heal+=healed;st.heal+=healed}
    s.pool=Math.max(0,s.pool-e.drain);s.ledger.drain+=e.drain;st.drain+=e.drain;
    t.shield-=e.blocked;t.ledger.absorbed+=e.blocked;
    t.hp-=e.damage;st.hit+=e.damage;st.blocked+=e.blocked;t.ledger.damage+=e.damage;
    if(t.hp<=EPS)t.reason='攻心击杀';
    if(e.flow){
      const k=e.flow>0?'cut':'clot';
      t[k]+=Math.abs(e.flow);t[k+'End']=s.t+4;
    }
    if(e.flood){addWater(t,e.flood);st.flood+=e.flood;t.ledger.injected+=e.flood}
    if(e.quake){
      const {lost,cancel}=quake(t,e.quake);
      st.quake+=lost;if(cancel)st.breaks++;
    }
    stamp(s,'fire',{uid:g.id,...e,healed,pool:s.pool,enemy:t.hp});
    refresh(s);refresh(t);
  }
  function expire(s) {
    if(s.shield&&s.t>=s.until-EPS){s.shield=0;stamp(s,'unshield')}
    for(const key of ['cut','clot'])if(s.t>=s[key+'End']-EPS)s[key]=0;
  }
  // Fixed clock independent of RAF. Apply simultaneous environmental rates, then sequential actions.
  // Split a tick if a live stream reaches the lip mid-tick. The residual volume is
  // routed again, so neither a fractional cup nor a slow machine can lose water.
  function untilFull(s,dt) {
    for(const g of s.groups)if(s.flow.rates[g.id]&&!full(g))
      dt=Math.min(dt,(g.cap-g.v)/s.flow.rates[g.id]);
    return dt;
  }
  function plan(s,dt) {
    const flow=s.flow, draws=[], charges=[];
    let need=0;
    for(const g of s.groups){
      if(full(g))continue;
      const n=Math.min(g.cap-g.v,dt*(g.sub?g.cap/3:flow.rates[g.id]||0));
      if(g.sub){need+=n;draws.push([g,n])}
      else if(n>0)charges.push([g,n]);
    }
    const supply=s.pool+dt*flow.floor;
    const factor=need>EPS?Math.min(1,supply/need):0;
    const overflow=Math.max(0,supply-need-s.maxV);
    return {flow,draws,charges,factor,loss:dt*flow.q+overflow*.5};
  }
  function apply(s,dt,frac,p) {
    const L=s.ledger, amount=p.flow.q*dt*frac;
    s.hp-=amount;L.heart+=amount;
    if(s.hp<=EPS)s.reason='自流耗尽';
    const land=p.flow.floor*dt*frac;
    L.land+=land;
    let pumped=0;
    function fill(g,n,sub) {
      g.v+=n;
      if(full(g)){g.v=g.cap;g.drawn=sub;stamp(s,'ready',{uid:g.id,sub})}
    }
    for(const [g,n] of p.charges){fill(g,n*frac,false);L.charge+=n*frac}
    for(const [g,n] of p.draws){
      const draw=n*p.factor*frac;
      pumped+=draw;fill(g,draw,true);
    }
    L.pump+=pumped;addWater(s,land-pumped);
    expire(s);refresh(s);
  }
  function fight(a,b) {
    const events=[], inputs=[],trace=[[0,a.hp,b.hp]];
    function measure(){trace.push([game.t,Math.max(0,me.hp),Math.max(0,foe.hp)])}
    function record(e){
      events.push(e);
      if(e.type==='fire'||e.type==='end')measure();
    }
    const me=build(a,0,record),foe=build(b,1,record);
    let tick=0;
    const game={me,foe,inputs,events,trace,t:0,done:false,win:false};
    function end() {
      if(me.hp>EPS&&foe.hp>EPS)return false;
      for(const s of [me,foe])if(s.hp<=EPS)s.hp=0;
      game.done=true;game.win=me.hp>0;game.tie=!me.hp&&!foe.hp;
      game.reason=game.tie?'双方同时归零':(game.win?foe:me).reason;
      stamp(me,'end',{win:game.win,reason:game.reason});
      return true;
    }
    function ai(){
      for(const g of foe.groups){
        if(!full(g))continue;
        if(g.ai==='hold'||g.ai==='rush'&&foe.hp>=20-EPS||
          g.ai==='finish'&&me.hp+me.shield>5+EPS||
          g.ai==='dam'&&!foe.groups.some(h=>h.cap>=12&&full(h)))continue;
        if(g.delay&&!g.at){g.at=foe.t+g.delay;stamp(foe,'warn',{uid:g.id,at:g.at});continue}
        if(g.at>foe.t+EPS)continue;
        measure();fire(foe,g,me);
        if(end())break;
      }
    }
    game.click=uid=>{
      if(game.done)return false;
      inputs.push({t:game.t,uid});
      const g=me.byId[uid];
      if(!g?.parts||!full(g)){stamp(me,'knock',{uid});return false}
      measure();fire(me,g,foe);
      if(!end())ai();
      return true;
    };
    game.advance=seconds=>{
      const limit=Math.floor(seconds*HZ+EPS);
      while(!game.done&&tick<limit){
        const stop=++tick/HZ;
        while(!game.done&&game.t<stop-1e-12){
          const dt=untilFull(me,untilFull(foe,stop-game.t)), p=plan(me,dt), q=plan(foe,dt);
          const frac=Math.min(1,me.hp/p.loss,foe.hp/q.loss);
          const next=game.t+dt*frac;
          game.t=me.t=foe.t=next>=stop-1e-12?stop:next;
          apply(me,dt,frac,p);apply(foe,dt,frac,q);
          if(!end())ai();
        }
        if(!game.done&&tick%15===0)measure();
        if(!game.done&&tick%(5*HZ)===0&&tick>=40*HZ)stamp(me,'heat',{level:stepHeat(game.t)});
      }
      return game;
    };
    return game;
  }
  Object.assign(B,{build,route,preview,recipients,refresh,rate,stepHeat,full,wetCharge,effects,fight,HZ});
})(typeof module==='undefined'?BL:require('./cards.js'));
