// node tools/demo-build.cjs — read both projects, emit one portable file here.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),proto=path.resolve(root,'../../prototypes/first-playable');
const read=(f,dir=root)=>fs.readFileSync(path.join(dir,f),'utf8').replace(/\r\n/g,'\n');
const combat=f=>read(f,proto);
const script=js=>'<script>\n'+js.replace(/<\/script/gi,'<\\/script')+'\n</script>';
const css=s=>'<style>\n'+s+'\n</style>';
// Explicitly fail on upstream changes to the small set of hand-off points.
function cut(s,start,end,insert=''){
  const a=s.indexOf(start),b=s.indexOf(end,a+start.length);
  if(a<0||b<0)throw Error('Missing boundary '+start+' / '+end);
  return s.slice(0,a)+insert+s.slice(b)
}
function patch(s,from,to){
  if(!s.includes(from)||s.indexOf(from)!==s.lastIndexOf(from))throw Error('Ambiguous hook '+from);
  return s.replace(from,()=>to)
}
function inline(html,readFile){
  return html.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>css(readFile(f)))
    .replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>script(readFile(f)))
}
function player(f){
  let s=read(f);
  if(f==='src/objects.js')s=patch(s,'  // A second mesh',read('demo/castings.js')+'\n  // A second mesh');
  if(f==='src/ending-sample.js')return 'const LastVoyages={};';
  if(f==='src/app.js'){
    s=cut(s,"$('reset').onclick=","$('gray').onclick");
    s=cut(s,'function visitCourt(', 'requestAnimationFrame(tick);',
      "window.addEventListener('resize',fit);fit();Front.show(false);\n");
  }
  return s
}
const sheet=require('./ritual-build.cjs')({read,patch,cut,combat,script,inline});
const engine=['cards','engine','run'].map(n=>script(combat('src/'+n+'.js'))).join('\n');
let html=cut(read('index.html'),'<nav id="tools"', '<button id="gray"', '<nav id="tools" hidden>');
html=cut(html,'<link rel="stylesheet" href="src/review.css">','<script src="src/app.js">');
html=patch(html,'</head>',css(read('demo/voyage.css'))+'\n</head>');
html=patch(html,'<script src="src/sample.js">',engine+'\n<script src="src/sample.js">');
const adapter=[script('const DuelSheet='+JSON.stringify(sheet)+';'),
  script(read('workshop/market.js')),script(read('demo/voyage.js'))].join('\n');
html=patch(html,'<script src="src/app.js">',adapter+'\n<script src="src/app.js">');
html=inline(html,player);
if(/<(?:script|link|img)\b[^>]*\s(?:src|href)="/.test(html))throw Error('External dependency');
fs.writeFileSync(path.join(root,'demo.html'),html);
console.log('demo.html',Buffer.byteLength(html),'bytes,','EXP-008 live table');
