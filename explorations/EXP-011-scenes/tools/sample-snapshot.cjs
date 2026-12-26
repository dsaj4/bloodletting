// 只读原型与交接脚本。node tools/sample-snapshot.cjs --write 刷新离线输入。
// 默认只比对，取样变化先审查差异。审阅时不加载任何原型脚本。
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const game = require('../../../prototypes/first-playable/src/cards.js');
require('../../../prototypes/first-playable/src/engine.js');
require('../../../prototypes/first-playable/src/run.js');
const sample = JSON.parse(execFileSync(process.execPath,[path.resolve(__dirname,'../sample.cjs')],{encoding:'utf8'}));
const {nodes, cards, Run, enemyInfo, config} = game;
const ids = new Set([...sample.start.stash,...sample.shop.shelf.map(x=>x.id),...sample.pact.paid.stash]);
const contents = Object.fromEntries(cards.filter(x=>x && ids.has(x.id)).map(({id,name,cap,desc,hit})=>[id,{name,cap,desc,hit}]));
const forge = new Run(17);
assert.ok(forge.enter('1A'));
assert.ok(forge.move({...forge.item(1),x:1,y:1}));
assert.ok(forge.start());
for(const t of [4.1,8.2]) forge.game.advance(t).click(2);
forge.game.advance(80);
assert.ok(forge.settle()); forge.after(); assert.ok(forge.reward(forge.loot[0]));
assert.ok(forge.enter('2A'));
const held = forge.stash[0], tool = cards[held.n];
assert.equal(tool.id,sample.start.stash[0]);
const cost=forge.options(held).hit;
const upgrade={id:tool.id,cost,hit:tool.hit};
assert.ok(forge.refine(held.uid,'hit'));
assert.equal(held.hit,1);
assert.equal(forge.gold,sample.start.gold-cost);
assert.ok(forge.refine(held.uid,'hit'));
assert.equal(held.hit,2);
assert.ok(!forge.refine(held.uid,'hit'));
const inputs={...sample,nodes:Object.fromEntries(Object.values(nodes).map(({id,type,next})=>[id,{type,next}])),
  threats:Object.fromEntries(Object.entries(enemyInfo).map(([k,[,name,tag]])=>[k,{name,tag}])),
  contents, upgrade, limit:config.stock, pactCost:+(sample.start.heartL-sample.pact.paid.heartL).toFixed(2)};
const file=path.resolve(__dirname,'../src/sample.js');
const snapshot='// Generated from sample.cjs and the read-only first-playable prototype.\nconst specimen = '+JSON.stringify(inputs,null,2)+';\n';
if(process.argv.includes('--write'))fs.writeFileSync(file,snapshot);
assert.equal(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'),snapshot);
console.log('1A, shop, blade and low balance match sample.cjs. Refine on',tool.name,cost,'per hit, checked twice. Nodes:',Object.keys(nodes).length);
