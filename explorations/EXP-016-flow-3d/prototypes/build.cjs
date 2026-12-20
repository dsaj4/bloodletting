// Node 24. Read the pinned audio demo, never run its build chain.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const local = file => path.join(__dirname, file);
const read = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const input = process.argv.slice(2).find(x => x !== '--check') ||
  'D:/bloodletting/.tmp/T-078-079/reference/workspaces/audiovisual-interaction/ui/audio/ebb-tide.html';
const source = fs.readFileSync(input);
assert.equal(sha(source), '7bea36b97d487c83d530ea57fac7a4965a3ff58855a5bcf283e7a8793f4b66ad');

function range(text, start, end) {
  const i = text.indexOf(start), j = text.indexOf(end, i + start.length);
  assert(i >= 0 && j > i, 'Missing boundary ' + start + ' / ' + end);
  return text.slice(i, j);
}
function once(text, token, value) {
  assert.equal(text.split(token).length, 2, token);
  return text.replace(token, () => value);
}
const scripts = text => [...text.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const batch = scripts(source.toString());
const table = JSON.parse(range(batch[55], '"<!doctype', '";\n') + '"');
const [, , drawing, play] = scripts(table);

// Share the live game's engine, casts, projection and palette. Only the two
// liquid passes have optional hooks. The A pass never enters these hooks.
let paint = once(drawing,
  '  const tau=t*speed,phase=tau*2.4+col*.37;',
  '  if(bridge.liquid)return bridge.liquid.jet({s,b,seg,t,x,y,ox,oy,lip,curve,active,rad});\n' +
  '  const tau=t*speed,phase=tau*2.4+col*.37;');
paint = once(paint,
  '  if(!carried)channels(s,b,prep,t);',
  '  if(!carried) {if(bridge.liquid&&!prep)bridge.liquid.finish();else channels(s,b,prep,t)}');
paint = once(paint,
  '  if(!prep){reservoir(s,b,t,false);sigils(s,b)}',
  '  if(!carried&&bridge.liquid&&!prep){\n' +
  '    const pass=bridge.liquid;\n' +
  '    pass.start(s,b,t,{g,S,W,H,TX,TY,B,A,C,D,placeOf,fx:liveAnim.fx,collar:collars.get(s.side)});\n' +
  '    for(const route of s.flow.visible)channel(s,b,route,prep,t);\n' +
  '  }\n  if(!prep){reservoir(s,b,t,false);sigils(s,b)}');
paint = once(paint,
  'function reservoir(s,b,t,front){\n  if(!s.pool)return;\n  const y=b.base-b.h*s.pool/s.maxV;',
  'function reservoir(s,b,t,front){\n  if(!(bridge.liquid?.level??s.pool))return;\n' +
  '  const y=b.base-b.h*(bridge.liquid?.level??s.pool)/s.maxV;');
paint = once(paint, '    p.lineTo(b.x+j,v)', '    p.lineTo(b.x+j,v+(bridge.liquid?.wave(b.x+j)||0))');
paint = once(paint,
  '  if(!prep){reservoir(s,b,t,true);if(s.pool)',
  '  if(!prep){bridge.liquid?.coat();reservoir(s,b,t,true);bridge.liquid?.front(s,b,t,g);if(s.pool)');
// Static desk and hands are always at t=0 in this cut. Reuse the original
// pixels, transform and brush seed. Quantize only the requested rectangle
// when the two loupe passes are active, keeping absolute dither coordinates.
paint = once(paint,'function duel(sides,prep,anim){','let fixedDesk;\nfunction duel(sides,prep,anim){');
paint = once(paint,'    begin();waitingHand(0);handOnTable(0);',[
  '    if(!fixedDesk){',
  '      begin();waitingHand(0);handOnTable(0);',
  '      fixedDesk={pixels:g.getImageData(0,0,1024,576),transform:g.getTransform(),seed};',
  '    }else{',
  '      clearMask();setup(inkG);g.imageSmoothingEnabled=true;',
  '      g.setTransform(fixedDesk.transform);g.putImageData(fixedDesk.pixels,0,0);seed=fixedDesk.seed;',
  '    }'
].join('\n'));
paint = once(paint,'  if(bridge.slice!=null)saveRack();','');
paint = once(paint,'function printSpan(){return','function printSpan(){if(bridge.crop)return bridge.crop;return');
paint = once(paint,'function maskPixels(start,width){return bridge.finish?die.getImageData(start,0,width,576)',
  'function maskPixels(start,width,top,height){return bridge.finish?die.getImageData(start,top,width,height)');
paint = once(paint,' const [start,width]=upper?[168,216]:printSpan(),marks=upper?null:maskPixels(start,width),',
  ' const [start,width,top=0,h=576]=upper?[168,216]:printSpan(),marks=upper?null:maskPixels(start,width,top,h),');
paint = once(paint,' const height=upper?162:576;', ' const height=upper?162:h;');
paint = once(paint,' const a=inkG.getImageData(start,0,width,height)', ' const a=inkG.getImageData(start,top,width,height)');
paint = once(paint,' for(let j=0,n=0;j<height;j++)for(let i=start;i<start+width;i++,n++){',
  ' for(let j=top,n=0;j<top+height;j++)for(let i=start;i<start+width;i++,n++){');
paint = once(paint,' inkG.putImageData(a,start,0);',' inkG.putImageData(a,start,top);');
const art = [
  ...batch.slice(1,4), batch[12],
  'const Voyage={BL};',
  batch[59].split('const orig={paint:Atelier.paint,')[0] + '\n})();',
  'Voyage.closed=false; window.spare=true;',
  paint.replace('pass.onclick=skip;', ''),
  'function drawHUD(run,layer){',
  '  const {cards,full,effects}=BL, host=Voyage, clock=run.game.t, fx=[], hover=null, right=false;',
  '  const matrices=()=>[run.game.me,run.game.foe]; let readHead=0;',
  range(play,'  const fmt=n=>','  const icon='),
  // Assemble the same 1.65 s window draw() keeps during continuous playback.
  range(play,'  function readEvents()','  function fit()')
    .replace('parent.ActEvents.combat(e,obj,f.t);','').replace('f.t-e.t>1.5','f.t-e.t>=1.65'),
  range(play,'  const glyph={','function tideInspect('),
  range(play,'  function drawInk(layer)','  // 战斗使用同一 Run'),
  '  readEvents();drawInk(layer);return {fx,hover,ended:false};',
  '}'
].join('\n').replaceAll('parent.Voyage', 'Voyage').replaceAll('parent.location.search', "''")
  .replace('new URLSearchParams(location.search)', "new URLSearchParams('')");
const hud = range(table,'#ink{position:absolute','</style>');
const page = read(local('player.html.in'));
const final = once(once(once(page, '/*HUD*/', hud), '/*RITUAL*/', art),
  '/*LIQUID*/', read(local('flow.js'))).replace(/[ \t]+$/gm, '');
for (const js of scripts(final)) new Function(js);
const output = local('index.html');
if (process.argv.includes('--check')) assert(read(output) === final, 'Stale preview');
else fs.writeFileSync(output, final);
console.log('index.html', Buffer.byteLength(final), sha(final));
