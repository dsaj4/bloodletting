'use strict';
// A legal 6A preparation saved by early-cases.cjs. Recompute from real Run
// on every new click. No combat state or HP is patched by the page.
const EarlyPlay=(B=>{
  const round=x=>+x.toFixed(3);
  function fight(r,clock){
    if(!r.start())throw Error('无法开始');
    const g=r.game;
    for(const t of clock){
      g.advance(t);
      if(g.done)break;
      const part=g.me.groups.find(B.full);
      if(part)g.click(part.id);
    }
    if(!g.done)g.advance(60);
    if(!r.settle())throw Error('结算失败');
    const b=r.report;
    const v={pass:b.win,t:round(b.t),hp:round(b.left),end:round(b.left+b.restore),
      injury:round(b.me.damage),blocked:round(b.me.absorbed),press:b.inputs.map(e=>round(e.t)),
      events:b.events.filter(e=>e.type==='fire').map(e=>[round(e.t),e.side,round(e.damage),e.blocked,e.shield])};
    r.after();return v;
  }
  function play(data,k,guard,tick,forge=false){
    const record=data.rooms[k][guard?'split':'base'];
    const r=Object.assign(new B.Run(record.seed),structuredClone(record));
    const battle=fight(r,[tick/B.HZ]);
    if(battle.press.length!==1)throw Error('未出手');
    const z={battle,purse:record.gold,shield:record.hero.items.find(p=>p.uid===3).shield||0};
    if(!battle.pass)return z;
    if(!r.reward(0)||!r.enter('7A'))throw Error('营地不可达');
    if(forge?!r.refine(2,'hit'):!(r.rest()||r.improve(0)))throw Error('无法执行营地动作');
    z.start=round(r.hero.hp);
    if(!r.enter('8A'))throw Error('首领不可达');
    z.boss=fight(r,data.clock);
    return z;
  }
  return {play};
})(typeof module==='undefined'?BL:require('./early.cjs').B);
if(typeof module!=='undefined')module.exports=EarlyPlay;
