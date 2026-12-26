// Reuse the exact renderer and engine embedded in the approved offline print.
// Stop before its viewer. No change to the meshes, flow, hit timing or camera.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n');
const original=read('../2026-12-17-in-glass/index.html');
const viewer=read('../2026-12-17-in-glass/review.js').trim();
const start=original.indexOf('<script>'),end=original.indexOf(viewer);
if(start<0||end<=start||end!==original.lastIndexOf(viewer))throw Error('Cannot locate the approved desk');
const source=original.slice(start,end)+'</script>';
const html=read('study.html').replace('<!--desk-->',()=>source);
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
fs.writeFileSync(path.join(__dirname,'index.html'),html);
console.log('Heart comparison · '+Buffer.byteLength(html)+' bytes');
