// 用 EXP-011 的装配器及原型战斗源件生成独立对照。所有写入都在本记录内。
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../../../../..');
const scenes=path.join(root,'explorations/EXP-011-scenes');
const file=(base,f)=>fs.readFileSync(path.join(base,f),'utf8').replace(/\r\n/g,'\n');
const read=f=>file(scenes,f), local=f=>file(__dirname,f);
const combat=f=>file(path.join(root,'prototypes/first-playable'),f);
function patch(s,from,to){
  if(!s.includes(from)||s.indexOf(from)!==s.lastIndexOf(from))throw Error('Ambiguous hook '+from);
  return s.replace(from,()=>to)
}
function bounds(s,from,to){
  const i=s.indexOf(from),j=s.indexOf(to,i+from.length);
  if(i<0||j<0)throw Error('Boundary '+from+' / '+to);
  return [i,j]
}
function cut(s,from,to,value=''){
  const [i,j]=bounds(s,from,to);
  return s.slice(0,i)+value+s.slice(j)
}
const script=s=>'<script>\n'+s.replace(/<\/script/gi,'<\\/script')+'\n</script>';
// A 沿用现行图层。B 仅接管心血读数、飘字排布、炉组提示和 DOM 信息层。
function art(s){
  s=patch(s,'function gauges(s,b,o,prep,t){','function gauges(s,b,o,prep,t){\n  if(window.spare&&!prep)return;');
  const a='  at(m,35,d,1,()=>{',b='  if(!prep){\n    const x0=b.x';
  const section=s.slice(...bounds(s,a,b));
  s=patch(s,section,'  if(!window.spare||prep){\n'+section+'  }\n');
  return patch(s,"    const value=e.side===s.side?e.healed:-e.damage;","    if(window.spare)continue;\n    const value=e.side===s.side?e.healed:-e.damage;")
}
// 从同一套控制器取排版、查阅、命中、演出事件。回放不启动整备或结算。
function sharedIcons(){
  // 复用上一张工坊试稿的图标原稿。仅取共用图形，不接入工坊逻辑。
  const s=local('../2026-12-17-ui/study.js');
  const glyph=s.slice(...bounds(s,'  const glyph={','  function mark(name'));
  return glyph
}
function game(s){
  const part=(a,b)=>s.slice(...bounds(s,a,b));
  const source=[
    part("'use strict';",'  function status()'),
    part('  function toolbar(){','  function modal('),
    part('  const matrices=', '\n'),
    part('  function itemTip(p){','  function prep(){'),
    part('  function battlePage(){','  function contribution('),
    part('  function coord(e){','  function setHint('),
    patch(part('  function readEvents(){','  function finish()'),'start:clock,','start:e.t,'),
    part('  function fit(){','  function tick(ms){'),
    sharedIcons(),local('ink.js'),local('study.js'), '})();'
  ].join('\n');
  new Function(source);
  return source
}
function inline(html,load){
  return html.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>'<style>'+load(f)+'\n'+local('ink.css')+'</style>')
    .replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>{
      const s=load(f);
      return script(f==='src/game.js'?game(s):f==='src/art.js'?art(s):s)
    })
}
const sheet=require(path.join(scenes,'tools/ritual-build.cjs'))({read,patch,cut,combat,script,inline});
const cabinet=patch(read('src/objects.js'),'  // A second mesh',read('demo/castings.js')+'\n  // A second mesh');
const refs=[
  ['bell',2,'关底合炉',11.1,[['蓄势',8.28],['震断',8.87],['双满',11.1],['格挡',11.85],['连击',13.48],['浸没',14.12]]],
  ['steady',0,'初战',4.15,[['承血',2.6],['蓄满',4.15],['出手',4.63],['受击',6.95]]],
  ['elite',2,'窄瓶',9.4,[['承血',2.7],['浸没',7.12],['预警',9.4],['举盾',10.65],['尾声',11.8]]]
].map(([route,i,name,at,marks])=>{
  const {node,spec,inputs,t,left,win,reason}=JSON.parse(read('demo/proofs/'+route+'.json')).battles[i];
  return {name,at,marks,node,spec,inputs,t,left,win,reason}
});
const scripts=[...['cards','engine','run'].map(n=>combat('src/'+n+'.js')),read('src/cast.js'),cabinet,
  'const Duels='+JSON.stringify(refs)+';\nconst Sheet='+JSON.stringify(sheet).replace(/</g,'\\u003c')+';',
  local('review.js')].map(script).join('\n');
const out=patch(local('review.html'),'<!--SOURCES-->',scripts);
fs.writeFileSync(path.join(__dirname,'index.html'),out,'utf8');
console.log('T-066 · '+refs.length+' fights · '+Buffer.byteLength(out)+' bytes');
