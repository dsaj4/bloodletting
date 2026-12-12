'use strict';
// Verification is read only by default. Use --record only for an intentional input change.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..'),manifest=path.join(__dirname,'inputs.json');
const gp='workspaces/gameplay-content/',av='workspaces/audiovisual-interaction/',art=av+'art/style-cards/s01-silver-copperplate/';
const files=[
  'docs/development/tasks/T-023-first-playable/task.md','workspaces/demo-planning/01-first-playable.md',
  gp+'wiki/*.md',gp+'rules/*.md',gp+'content/**/*.md',av+'ui/core-scene-visual-breakdown.md',
  av+'art/composition/*',art+'README.md',art+'assets/b-darkroom-etching.png',
  art+'runs/t018-core-sheets-s01/*',art+'runs/t021-full-scene/b-enriched.png',art+'runs/t022-text-scene/c-text-only.png',
  av+'reviews/2026-12-11-s01-core-plates.md',av+'reviews/2026-12-11-preferred-*/README.md'
];
function sha(rel){return crypto.createHash('sha256').update(fs.readFileSync(path.join(root,rel))).digest('hex')}
if(process.argv.includes('--record')){
  const names=fs.globSync(files,{cwd:root}).map(p=>p.replaceAll('\\','/')).sort();
  const hashes=Object.fromEntries(names.map(p=>[p,sha(p)]));
  const ids=Object.fromEntries(names.flatMap(p=>{
    const match=path.basename(p).match(/^([A-Z]{3}-\d{4})-/);
    return match?[[match[1],p]]:[];
  }));
  assert.equal(Object.keys(ids).length,26);
  fs.writeFileSync(manifest,JSON.stringify({head:'ff032bd0109555d7e866c650877055fae5862114',date:'2026-12-12',ids,sha256:hashes},null,2)+'\n');
}
const data=JSON.parse(fs.readFileSync(manifest,'utf8')),B=require('../src/cards.js');
const implemented=[...B.hearts,...B.bottles,...B.cards.slice(1),...['rush','elite','boss'].map(B.enemy)];
assert.deepEqual(implemented.map(d=>d.id).sort(),Object.keys(data.ids).sort());
for(const [name,hash] of Object.entries(data.sha256))assert.equal(sha(name),hash,name);
console.log(Object.keys(data.sha256).length,'SHA-256 /',implemented.length,'card mappings verified');
