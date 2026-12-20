'use strict';
// A legal five-vessel branch. Hold three substitutes in the existing bag.
// The old fixture and named upstream kits can still be opened independently.
const mixed=[[21,3,4],[34,2,3],[35,4,3],[17,3,2],[18,5,1],[47,0,0],[53,0,0],[28,0,0]];
function inject(gate){
  function swap(anchor,value){
    if(!gate.includes(anchor))throw Error('Check gate anchor '+anchor);
    gate=gate.replace(anchor,value);
  }
  swap('const kit=[','const five=params.has("five");\n  const kit=!five?'+JSON.stringify(mixed)+':[');
  swap("wood?'原画开战':'五器开战'","wood?'原画开战':five?'五器开战':'新器开战'");
  swap("wood?'原画对照':'墨绘五器'","wood?'原画对照':five?'墨绘五器':'母鹈鹕与双钟'");
  swap('cover.append(hint);',[
    "if(!five)hint.textContent='两钟蓄满后点其中一口　·　留意母鹈鹕的红嘴';",
    "cover.append(hint);",
    "link(five?'新器同瓶　↗':'修订五器　↗',12,'five');",
    "const change=cover.lastElementChild;",
    "change.style.cssText='top:24px;left:20px;width:226px;font-size:22px';"
  ].join('\n    '));
  swap('    // The ordinary gate', '    if(rewards(cover,ready))return;\n    // The ordinary gate');
  return gate;
}
module.exports={mixed,inject};
