import test from 'node:test';
import assert from 'node:assert/strict';
import registry from '../../audiovisual-interaction/art/assets.json' with { type: 'json' };
import archive from '../../audiovisual-interaction/art/archive/manifest.json' with { type: 'json' };
import { isArchivedDoc, buildPrimaryTree, buildWikiLines, formatWikiLinesMarkdown } from '../workbench/catalog.mjs';
import { lookup, content, inventory, validate } from './art.mjs';

test('按编号区分护盾杯、悬心外的盾片与未登记专属试画的内容', () => {
  const cup = lookup('vsl-0002');
  assert.equal(cup.item.name, '凝血护盾杯');
  assert.equal(cup.item.study.column, 6);
  assert.equal(cup.id, 'vessels');
  assert.ok(cup.sources.every(s => s.symbols.some(fn => fn.name === 'ward' && fn.line > 0)));
  const spell = lookup(cup.item.study.example);
  assert.match(spell.decision, /2D/);
  assert.ok(spell.sources.some(s => s.path.endsWith('ritual-fx.mjs')));
  assert.equal(lookup('HRT-0001').item.study, null);
  assert.ok(lookup('RLC-0001').item.proposal.line > 0);
  assert.match(lookup('creature').decision, /待定/);
  assert.throws(() => lookup('VSL-9999'), /未登记/);
  assert.throws(() => lookup('constructor'), /未登记/);
});

test('清单原位归档只排除逐项登记的旧文档，保留以后新建的审图', () => {
  const paths = archive.groups.flatMap(g => g.documents);
  const active = [registry.baseline, registry.layers, 'workspaces/audiovisual-interaction/reviews/new.md'];
  const docs = [...paths, ...active].map((path, i) => ({
    path, title: path, wiki_line: 'audiovisual', wiki_order: i + 1, kind: 'spec',
  }));
  const tree = buildPrimaryTree(docs);
  assert.equal(tree.totalArchived, paths.length);
  assert.equal(tree.sections.find(s => s.id === 'audiovisual-interaction').docCount, active.length);
  const output = formatWikiLinesMarkdown(buildWikiLines(docs), { wiki: 'audiovisual' });
  for (const path of paths) assert.ok(isArchivedDoc(path) && !output.includes(path));
  for (const path of active) assert.ok(!isArchivedDoc(path) && output.includes(path));
});

test('逐文件区分战前限定、历史参考、实机证据与审阅图版', () => {
  const rows = inventory();
  assert.ok(rows.some(f => f.legacy?.kind === 'reference' && f.scope === '历史' && f.role.includes('禁止复用')));
  assert.ok(rows.some(f => f.path.endsWith('/composition/baseline.png') && f.scope === '仅战前比较'));
  assert.ok(rows.some(f => f.path.endsWith('/inscryption/01.jpg') && f.scope === '观察参考'));
  assert.ok(rows.find(f => f.id === 'sheet').subjects.includes('ward'));
  assert.equal(validate().cards, content().size);
});

test('变更对照、关联函数、图版尺寸或登记路径时给出明确失败原因', () => {
  const reject = (change, reason) => {
    const r = structuredClone(registry);
    change(r);
    assert.throws(() => validate(r), reason);
  };
  reject(r => { r.files.duel.sha256 = '0'.repeat(64); }, /摘要/);
  reject(r => { r.files.ward.size[1] = 0; }, /尺寸/);
  reject(r => { r.files.ward.path = '../ward.png'; }, /无效项目路径/);
  reject(r => { r.subjects.bone.source.battle.push('lostThorn'); }, /lostThorn/);
  reject(r => { r.subjects.bone.proof.push('lostFrame'); }, /lostFrame/);
  reject(r => { r.studies['VSL-0003'].column = 6; }, /试画关联/);
  reject(r => { r.samples.ward.pose = -1; }, /关键帧/);
});
