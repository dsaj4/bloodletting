// T-066. The signed-off full table remains the sole source for both phases.
// All edits below are applied in memory to an independent review document.
'use strict';
const path=require('node:path'),fs=require('node:fs');
const root=path.resolve(__dirname,'../../../../../..');
const read=p=>fs.readFileSync(path.resolve(__dirname,p),'utf8').replace(/\r\n/g,'\n');
const base=p=>read('../2026-12-17-heart-scale/'+p);
const doc=base('index.html'),token=doc.match(/^const Sheet=(.+);$/m);
const controller=read(path.join(root,'prototypes/first-playable/src/game.js'));
function segment(s,a,b){
  const i=s.indexOf(a),j=s.indexOf(b,i+1);
  if(i<0||j<0)throw Error(a+' ... '+b);
  return s.slice(i,j)
}
let sheet=JSON.parse(token[1]);
function sub(a,b){
  if(!sheet.includes(a)||sheet.indexOf(a)!==sheet.lastIndexOf(a))throw Error(a.slice(0,110));
  sheet=sheet.replace(a,()=>b)
}
function span(a,b,v){sub(segment(sheet,a,b),v)}
const pre=(a,b)=>segment(controller,'  function '+a,'  function '+b);
const preview=segment(controller,'  function previewBoard(','  const matrices=');
const lift=pre('pickup(','put(').replace(')*l.tile};',')*l.tileY};');
// The preview itself supplies the data strip for a legal drop. Keep the
// battle's screen-to-cell conversion and the prototype's grip and rotation.
const pickup=lift.slice(0,lift.indexOf('    previewBoard(list);'))+'    previewBoard(list);refresh();\n  }\n';
const rotate=pre('rotate(','examine(').replace(/      rerender\(\);[\s\S]*?328\);/,'      commit(turned);');
if(!pickup.includes('l.tileY')||!rotate.includes('commit(turned)'))throw Error('controller mismatch');
sub('</style>\n</head>',read('prep.css')+'\n</style>\n</head>');
// Never write phantom routes into the liquid buffer. This path uses the same
// inlets, outlets, split and wall coordinates as actual running blood.
span('    // Ghost pressure only.', '  const active=Math.min(y,oy+s.t*328);',read('projection.js')+'\n');
sub('if(window.spare&&!prep)return;','if(window.spare)return;');
sub('if(!window.spare||prep){','if(!window.spare){');
// A closed double never builds toward a heavy-beat windup. Its pulse is idle.
sub('const tide=n===2&&tick>=4?', 'const tide=!bridge.closed&&n===2&&tick>=4?');
sub('at(ghost.x/pxScale,ghost.y/pxScale,1,1,()=>{',
    'at((ghost.x-800*(1-bridge.view.zoom))/pxScale/bridge.view.zoom,(ghost.y-bridge.view.offset)/pxScale/bridge.view.zoom,1,1,()=>{');
sub("glow(0,0,21,21,'#be383a',.69);","glow(0,0,21,21,ghost.store?'#8b7459':'#be383a',.69);");
sub('const e=effects(s,g,s.side?run.game.me:run.game.foe);',
    "const e=effects(s,g,run.editable?undefined:s.side?run.game.me:run.game.foe);");
// Use the same effect symbols, colour and modifiers in the compact hover strip.
sub("    return '<div class=\"focusStrip'", "    if(run.editable)return prepDetails(s,g,p,parts);\n    return '<div class=\"focusStrip'");
span('  function reset(){','  function draw(){',preview+pickup+rotate+read('prepare.js')+'\n');
sub('  function draw(){\n    const f=run.game;','  function draw(){\n    if(run.editable){drawPrep();return}\n    const f=run.game;');
span('  function seek(t){','  function tick(ms){','');
sub('    if(playing&&ms-lastDraw>=1000/62){','    if(run.editable&&ms-lastDraw>=1000/34){lastDraw=ms;drawPrep()}\n    else if(playing&&ms-lastDraw>=1000/62){');
sub("(!['fight','home'].includes(mode())?btn('help','手册','tool'):'')+",'');
sub("    point=coord(e);\n    if(!playing)draw()", "    point=coord(e);\n    if(run.editable){track(e);return}\n    if(!playing)draw()");
sub("    Sound.start();\n    point=coord(e);","    Sound.start();\n    point=coord(e);\n    if(run.editable){beginDrag(e);return}");
sub("stage.addEventListener('pointerleave',()=>{point=null;right=false;draw()});",
    "stage.addEventListener('pointerleave',()=>{if(!hand){point=hover=null;right=false;draw()}});");
sub("fit();Art.skip();muted=Sound.toggle();version(true);\n    host.connect({select,seek,toggle,version,fit});",
    "fit();Art.skip();muted=Sound.toggle();window.spare=true;stage.classList.add('spare');\n    host.connect({load,returnToBoard,fit,change,resetHand,focusOn});");
const parent=segment(doc,'<script>','<script>\n// Camera anchored').replace(token[0],()=>'const Sheet='+JSON.stringify(sheet).replace(/</g,'\\u003c')+';');
const output=read('review.html').replace('<!--GAME-->',()=>parent).replace('/*REVIEW*/',()=>base('stage.js')+'\n'+read('review.js'));
for(const s of [sheet,output])for(const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
fs.writeFileSync(path.join(__dirname,'index.html'),output);
console.log('T-066 · Preparation · '+Buffer.byteLength(output)+' bytes')
