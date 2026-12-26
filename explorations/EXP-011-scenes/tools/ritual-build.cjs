// Bind the read-only art studies to the prototype's actual input controller.
// Keep the model builders, copperwork, materials and hand animation in EXP-008.
'use strict';
module.exports=function ritual({read,patch,cut,combat,script,inline}){
  const source=n=>read('../EXP-008-ritual-table/'+n);
  const opening=source('opening.mjs');
  let study=source('battle-study.js');
  function section(s,from,to){
    const i=s.indexOf(from),j=s.indexOf(to,i+1);
    if(i<0||j<0)throw Error('Unknown study boundary '+from+' / '+to);
    return s.slice(i,j)
  }
  // Reuse the original joint solver and chain catches. The layer between
  // the fingers is the current player's rack, including temple replacements.
  let hands=section(opening,'const reliquary=(()=>','geometry();backdrop();model(false);');
  hands=patch(hands,'g.drawImage(model(foe),-TX,-TY,W/S,H/S);',
    'at(-l.x*l.d,-l.y,l.d,1,()=>paintRack(liveSides[+foe],true,true));');
  study=patch(study,'function createBattleStudy(canvas){','function createRitualTable(canvas){');
  study=cut(study,'function items(foe){','function backboard(');
  study=cut(study,'  for(let i=0;i<=5;i++){\n   const x=i*28+5;', '  for(const [x,y,id] of pieces){');
  study=cut(study,'function model(foe){','const pitch=2,study=');
  study=cut(study,'function present(x,y,w,h,','const reds=[');
  study=cut(study,'function firstContact(r){','function render(name,');
  study=study.slice(0,study.indexOf('function render(name,'));
  // No fixed choreography or sample loadout is run by the demo.
  const art=study+'\nconst arrival=(()=>{\n'+hands+'\nreturn {bottle,install,seconds};})();\n'+
    ['table-models','table-flow','table-live'].map(n=>read('combat/'+n+'.js')).join('\n')+
    "\n}\nconst Art=createRitualTable(document.getElementById('scene'));";
  new Function(art);
  let html=cut(combat('index.html'),'<meta http-equiv="Content-Security-Policy"','<title>');
  html=cut(html,'<script src="src/cards.js"','<script src="src/sound.js"',script('const BL=parent.Voyage.BL;'));
  html=patch(html,'<div id="tools"></div>','<div id="tools"></div><button id="passage" hidden aria-label="跳过入场">跳过　»</button>');
  return inline(html,f=>{
    if(f==='src/art.js')return art;
    if(f==='src/game.css')return combat(f)+'\n'+read('combat/ritual.css');
    if(f!=='src/game.js')return combat(f);
    let s=combat(f);
    // Keep hit testing, preview, drag, release, tooltip data and game timing.
    s=cut(s,'  function prep(){','  function battleHud(){',read('prepare/ritual-controls.js')+'\n');
    s=patch(s,'(l.bottom-pt.y)/l.tile','(l.bottom-pt.y)/l.tileY');
    s=patch(s,'pt.y-((h-1)/2-hand.dy)*l.tile','pt.y-((h-1)/2-hand.dy)*l.tileY');
    s=patch(s,'Art.ready.then(()=>{rerender();', "Art.ready.then(()=>{run=parent.Voyage.run;if(!parent.Voyage.audible)muted=Sound.toggle();rerender();Art.enter(preview);");
    s=patch(s,'function rerender(){',"function rerender(){\n    if(mode()==='report'){parent.Voyage.finished(muted);return}");
    s=patch(s,'function tick(ms){',"function tick(ms){\n    if(Art.intro(ms)){requestAnimationFrame(tick);return}");
    s=patch(s,"const period=inDuel()&&mode()!=='report'?1/125:mode()==='home'?1/46:1/31;",'const period=1/61;');
    s=patch(s,'document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()',
      'parent.document.fullscreenElement?parent.document.exitFullscreen():parent.document.documentElement.requestFullscreen()');
    s=patch(s,'未能载入图版，请保留 assets 文件夹并重新打开。','仪式桌未能载入，请重新打开。');
    s=patch(s,"if(e.target.closest('button,#veil,.report'))return;", "if(Art.arriving||e.target.closest('button,#veil,.report'))return;");
    s=patch(s,'if(hand)dragTo(coord(e));else examine(e,coord(e));','if(!Art.arriving){if(hand)dragTo(coord(e));else examine(e,coord(e))}');
    s=patch(s,'if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;',`if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
    if(Art.arriving){if(['Escape','Space','Enter'].includes(e.code)){e.preventDefault();Art.skip()}return}`);
    s=patch(s,"const x=mode()==='fight'?h.side?1289:8:h.side?635:Math.max(698,Art.layout(h.s,0).left+Art.layout(h.s,0).w+18);","const x=h.side?495:816;");
    s=patch(s,'h.side?1289:8,119','h.side?495:816,284');
    s=patch(s,"const y=mode()==='fight'?119:328;","const y=302;");
    s=patch(s,'Math.max(691,l.left+l.w+17),321','816,320');
    s=patch(s,'720,328','816,328');
    new Function(s);
    return s
  })
};
