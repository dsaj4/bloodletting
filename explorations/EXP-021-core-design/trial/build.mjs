// A portable, silent, offline sample. The authored lab never writes back to any shared build.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { labSample } from './sample.mjs';

const src=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const page=readFileSync(process.env.BLOODLETTING_R1||'.tmp/t084-r1/out/plain.html','utf8');
assert.equal(createHash('sha256').update(page).digest('hex'),'04e291ada07c6f33d7626123693f2f120c3d87d92ee7ff7c572558219c77ad5b');
const scripts=s=>[...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const blocks=scripts(page);
const one=(id,pool=blocks)=>{
  const found=pool.filter(s=>s.includes(id)&&!s.includes('const DuelSheet='));
  assert.equal(found.length,1,id);
  return found[0];
};
const sheet=blocks.find(s=>s.includes('const DuelSheet=')).trim();
const art=one('function createRitualTable',scripts(JSON.parse(sheet.slice(sheet.indexOf('=')+1,-1))));
const design=page.slice(page.indexOf('const Ornaments='),page.indexOf('Object.assign(Voyage,{view:frameFor'));
assert(art.length>300000&&design.includes('function frameFor('));
const js=[
  blocks.slice(0,3).join('\n'),one('const Cast = '),one('const Cabinet = '),
  'const Marks=(()=>{',page.slice(page.indexOf('const {cos,sin,PI,abs,sqrt'),page.indexOf("const ink='#09060e'")),
  one('const Pixels='),one('const Marks='),'return Marks;})();',design,
  'const LabData='+JSON.stringify(labSample())+';',
  src('round.mjs').replaceAll('export function','function'),
  src('table.js'),art,src('ui.js')
].join('\n');
assert(!/<\/script/i.test(js));
const template=src('index.html');
const html=template.replace('/*INLINE_CSS*/',()=>src('theme.css')).replace('/*INLINE_SCRIPT*/',()=>js);
assert(html.includes('const BL =')&&html.includes('T084-COVE-1'));
mkdirSync('.tmp/t084-r1',{recursive:true});
const dest='.tmp/t084-r1/Bloodletting-T084.html';
writeFileSync(dest,html);
console.log(dest,Buffer.byteLength(html),createHash('sha256').update(html).digest('hex'));
