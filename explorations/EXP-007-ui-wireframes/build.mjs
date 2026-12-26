// Run from any working directory with Node.js 24. SVG drawings contain no screenshots.
import { mkdirSync,writeFileSync,readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { study } from './reference.mjs';
import { board, moments } from './blood.mjs';
import './cases.js';
const output=new URL('./svg/',import.meta.url);
const check=process.argv.includes('--check');
if(!check) mkdirSync(output,{recursive:true});
let total=0;
function save(file,body){
  const destination=new URL(file+'.svg',output);
  assert(!/NaN|undefined|Infinity|<image/.test(body),file);
  if(check) assert.equal(readFileSync(destination,'utf8').replaceAll('\r\n','\n'),body,file);
  else writeFileSync(destination,body);
  total++;
}
casesUI.forEach(([theme,,,,shots],i)=>shots.forEach(([,label],j)=>save('V0'+(i+1)+'-'+(j+1),study(i+1,j,theme+' · '+label))));
for(let i=0;i<3;i++)save('current-'+i,board(i,false,true));
[3,6,7].forEach((i,j)=>save('review-'+j,board(i,false,false,j)));
moments.forEach((_,i)=>{
  save('trial-'+i,board(i));
  if(i)save('plain-'+i,board(i,false));
});
console.log(total,'SVGs',check?'checked':'written');
