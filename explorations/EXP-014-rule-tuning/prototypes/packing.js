'use strict';
// This is a fixed input script for comparing layouts, not an autoplay rule.
((root,factory)=>{
  if(typeof module==='object'){
    const B=require('../../../prototypes/first-playable/src/cards.js');
    require('../../../prototypes/first-playable/src/engine.js');
    module.exports=factory(B);
  }else root.Packing=factory(BL);
})(globalThis,B=>{
  const fixed=[[1,6,1],[5,4,1],[2,7,1]];
  const opponents={rush:60,elite:58,boss:60};
  function start(n=5){return B.piece(4,n,1,1)}
  function spec(piece,type){
    const a=B.loadout(0,1,fixed);
    if(piece.x&&!B.fits(piece,a.items,B.bottles[1]))return null;
    return {...a,hp:opponents[type],items:[...a.items,piece]};
  }
  function play(game){
    // Reproduce EXP-014's original layouts without changing the live first-playable engine.
    for(const s of [game.me,game.foe])for(const relic of s.relics)relic.targets=new Set(s.groups);
    // Same neutral policy in every fight. No observation of enemy intent or tactics.
    for(let i=1;i<=150&&!game.done;i++){
      game.advance(i/2);
      for(const f of game.me.groups)if(!game.done&&B.full(f))game.click(f.id);
    }
    if(!game.done)throw Error('战斗未结束');
    return game;
  }
  function fight(piece,type){return play(B.fight(spec(piece,type),B.enemy(type)))}
  function preview(piece){
    const body=B.build(spec(piece,'rush'));
    const main=body.byId[1],extra=body.byId[4];
    const mode=!extra?'仓内':extra===main?'合成一炉':body.flow.rates[4]?'独接心流':'独立接水';
    const stats='主炉 '+main.cap+' L，创击 '+main.hit+'，盾 '+main.shield+'。';
    let detail;
    if(!extra)detail='备件不入瓶，保留到下次整备。';
    else if(extra===main)detail='共边，整炉一起蓄满。淹到第 '+main.top+' 排才可抽水。';
    else if(body.flow.rates[4])detail='第四件先接心流，留满才会向下分流。';
    else detail='第四件没有直供。底水淹到第 '+extra.top+' 排（'+extra.top*body.row+' L）才开始抽水。';
    return {mode,stats,detail,body};
  }
  function result(g){
    const m=g.me.byId[1],x=g.me.byId[4],initial=g.trace[0][1];
    const asText=n=>String(+n.toFixed(1));
    const outcome=g.win?'胜 · 余 '+asText(g.me.hp)+' L':g.tie?'双亡':'负 · 敌余 '+asText(g.foe.hp)+' L';
    const counts='主炉释放 '+m.stat.used+' 次'+(!x?'，第四件在仓内。':x===m?'，四件共用一炉。':'，第四件单独释放 '+x.stat.used+' 次。');
    const trace=!x||x===m?'主炉被盾抵挡 '+asText(m.stat.blocked)+' 点。':
      !x.stat.used?'第四件未放出，结束时蓄了 '+asText(x.v)+' / '+x.cap+' L。':
      '第四件单独造成 '+asText(x.stat.hit)+' 点实伤，被盾抵挡 '+asText(x.stat.blocked)+' 点。';
    return {outcome,counts,trace,initial};
  }
  return {spec,opponents,start,preview,fight,play,result};
});
