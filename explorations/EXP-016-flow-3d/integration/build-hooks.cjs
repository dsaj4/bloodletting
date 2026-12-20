// T-078. Reuse the table's projected inlets, depth buffer and draw order.
// Keep the placement arrows. The live table, preview and victory texture
// share one liquid renderer local to this table, never a global on Voyage.
{
  const edit=(before,after)=>{table=once(table,before,after)};
  const head='function channel(s,b,seg,prep,t){';
  edit(head,read('flow-3d.js')+'\n'+[
    'const streams=createLiquid((seg,s)=>{',
    '  const events=bridge.run?.game?.events;',
    "  return events?.findLast(e=>e.type==='ready'&&e.side===s.side&&e.uid===seg.parent&&e.t<=s.t)?.t??0",
    '},bridge.forms,atlasOld);',
    'function beginStreams(s,b,t,fx){',
    '  streams.start(s,b,t,{g,S,W,H,TX,TY,B,A,C,D,placeOf,fx,collar:collars.get(s.side)});',
    '  for(const seg of s.flow.visible)channel(s,b,seg,false,t)',
    '}',
    'function endStreams(s,b,t){',
    '  streams.coat();reservoir(s,b,t,true,streams);streams.front(s,b,t,g)',
    '}',
    head
  ].join('\n'));
  edit('  if(y<=oy+1)return;\n  const curve=v=>{',
       '  if(y<=oy+1&&(!from||prep))return;\n  const curve=v=>{');
  edit('  const lip=from?Math.min(y-1,oy+b.b*.39)',
       '  if(!prep&&!end)y=b.base-b.h*streams.level/s.maxV+2;\n  const lip=from?Math.min(y-1,oy+b.b*.39)');
  edit('  const speed=.72+.23*q,rad=bridge.recut&&!from','  const rad=bridge.recut&&!from');
  edit(segment(table,'  const tau=t*speed,phase=tau*2.4+col*.37;','function reservoir(s,b,t,front){'),
       '  streams.jet({s,b,seg,t,x,y,ox,oy,lip,curve,active,rad})\n}\n');
  edit('function reservoir(s,b,t,front){\n  if(!s.pool)return;\n  const y=b.base-b.h*s.pool/s.maxV;',
       'function reservoir(s,b,t,front,pass){\n  const level=pass?.level??s.pool;\n  if(!level)return;\n  const y=b.base-b.h*level/s.maxV;');
  edit('    p.lineTo(b.x+j,v)','    p.lineTo(b.x+j,v+(pass?.wave(b.x+j)??0))');
  edit('  if(!prep){reservoir(s,b,t,false);sigils(s,b)}\n  if(!carried)channels(s,b,prep,t);',[
    '  if(!prep){',
    '    if(!carried)beginStreams(s,b,t,liveAnim.fx);',
    '    reservoir(s,b,t,false,carried?null:streams);sigils(s,b);',
    '    if(!carried)streams.finish()',
    '  }else if(!carried)for(const seg of s.flow.visible)channel(s,b,seg,true,t);'
  ].join('\n'));
  edit('  if(!prep){reservoir(s,b,t,true);if(s.pool)',
       '  if(!prep){if(carried||bridge.reuse)reservoir(s,b,t,true);else endStreams(s,b,t);if(s.pool)');
  edit('    if(front)reservoir(s,b,s.t,true);\n    else{\n      reservoir(s,b,s.t,false);\n      channels(s,b,false,s.t)',
       '    if(front)endStreams(s,b,s.t);\n    else{\n      beginStreams(s,b,s.t,[]);\n      reservoir(s,b,s.t,false,streams);\n      streams.finish()');
  edit('      if(!s.side)channels(s,b,false,now);',
       '      if(!s.side){beginStreams(s,b,now,liveAnim.fx);streams.finish()}');
  edit('      const texture={w:336,h:336,','      if(!s.side)streams.coat();\n      const texture={w:336,h:336,');
}
