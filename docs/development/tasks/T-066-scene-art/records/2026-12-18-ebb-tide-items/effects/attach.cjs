'use strict';
// Adapters for the existing combat renderer. No writes to its upstream sources.
module.exports=function effects(read,once) {
  const part=file=>read('effects/'+file+'.js');
  const adapt=(source,edits)=>edits.reduce((s,[from,to])=>once(s,from,to),source);
  const witness=source=>adapt(source,[
    ["const stamp=(s,type,info={})=>s.record?.({t:s.t,side:s.side,type,...info});",part('witness')],
    ["function ringBell(s,t,cause,keep=false){","function ringBell(s,t,cause,keep=false,source){"],
    ["ringBell(s,t,'quake',e.keep)","ringBell(s,t,'quake',e.keep,g)"],
    ["stamp(s,'bell',{cause,hit,damage,blocked,pierce,keep,left:t.bells})",
     "stamp(s,'bell',{cause,hit,damage,blocked,pierce,keep,left:t.bells},bellFacts(s,pierce,keep,source))"],
    ["stamp(s,'wick',{uid:g.id})","stamp(s,'wick',{uid:g.id},{lit:[r.p.uid]})"],
    ["const e=forecast(s,g,t),st=g.stat;","const e=forecast(s,g,t),st=g.stat;\n  const proof=castFacts(s,g,t,e);"],
    ["stamp(s,'fire',{uid:g.id,...e,healed,pool:s.pool,enemy:t.hp});\n  for(let i=0;i<e.knocks",
     "stamp(s,'fire',{uid:g.id,...e,healed,pool:s.pool,enemy:t.hp},proof);\n  for(let i=0;i<e.knocks"]
  ]);
  function table(s){
    const body=['tools','seals','patrons','marks','flight','impact','defence','wake','score'].map(part).join('\n');
    return adapt(s,[
      ['function sigils(s,b){','const RelicsFX=(()=>{\n'+body+'\n})();\nfunction sigils(s,b){\n  RelicsFX.under(s,b);'],
      ["if(e.type!=='fire'||e.side!==s.side||a<0||a>1.05)continue;",
       "if(e.type!=='fire'||e.side!==s.side||a<0||a>1.05||RelicsFX.cast(e))continue;"],
      ['    for(const obj of s.groups)gauges(s,b,obj,prep,t);','    if(!prep)RelicsFX.over(s,b);\n    for(const obj of s.groups)gauges(s,b,obj,prep,t);'],
      ["if(e.side!==i||e.type!=='fire'||age<.045||age>.81)continue;",
       "if(e.side!==i||e.type!=='fire'||age<.045||age>.81||RelicsFX.cast(e))continue;"],
      ['    for(const s of liveSides)bolts(s);','    for(const s of liveSides)bolts(s);\n    RelicsFX.air();'],
      ['const pierce=damage<1.21&&!bridge.quiet;','const pierce=damage<1.21&&!bridge.quiet&&!RelicsFX.cast(wound);'],
      ['if(pierce)flatThorn(phase,front);','if(pierce)flatThorn(phase,front);\n      RelicsFX.heart(s,front);'],
      ['      const row=rows.get(e.start)||{hurt:0,heal:0,guard:0};',
       '      if(animateTide&&!host.quiet&&e.proof&&e.side!==s.side&&clock-e.start<e.proof.impact-.047)continue;\n      const row=rows.get(e.start)||{hurt:0,heal:0,guard:0};'],
      ['    const value=e.side===s.side?e.healed:-e.damage;',
       '    const value=e.side===s.side?e.healed:-e.damage;\n    if(!bridge.quiet&&RelicsFX.cast(e)&&value<0&&dt<RelicsFX.contact(e)-.047)continue;'],
      ['if(raised<.82){','if(raised<.82&&!RelicsFX.cast(barrier)){'],
      ['  liveSides=sides;liveAnim=anim;', '  liveSides=sides;liveAnim=anim;\n  RelicsFX.frame(prep);'],
      ["if(['fire','ready','knock','quake','resist'].includes(e.type)){",
       "if(['fire','ready','knock','quake','resist','wick','intercept','bell','sub','relic','spillEnd','warn'].includes(e.type)){"],
      ['fx.push({...e,maxV:s.maxV,start:e.t,','fx.push({...e,proof:BL.tideFacts(e),maxV:s.maxV,start:e.t,'],
      ["      host.finished(muted)","      host.finished(muted);\n      followImpact(f)"],
      // A valid player click already ends in draw(). Process events and
      // sound in order, but do not paint a throwaway frame under that click.
      // The old path still handles a death during advance, before any input.
      ["  function advance(t){",part('finish')+"\n  function advance(t,merge=false){"],
      ["    draw();\n  }\n  function tick(ms){","    if(merge&&!f.done)readEvents();else draw();\n  }\n  function tick(ms){"],
      ["advance((performance.now()-baseMs)/1000);",
       "advance((performance.now()-baseMs)/1000,v?.side===0&&animateTide&&!!run.game.me.ebb);"]
    ])
  }
  return {table,witness};
};
