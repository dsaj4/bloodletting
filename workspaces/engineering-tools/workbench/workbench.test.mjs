import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { request } from 'node:http';
import vm from 'node:vm';
import {
  createServer,
  parseDocument,
  readDocuments,
  root,
  saveDocumentReview,
  snapshot,
  updateFrontmatterReview,
} from './server.mjs';
import { validateDocuments } from '../tools/check-workspace.mjs';
import { launchWorkbench } from './launch.mjs';
import {
  buildNatureCatalog,
  buildPrimaryTree,
  buildWikiLines,
  clampRecentChange,
  formatNatureMapMarkdown,
  formatPrimaryMapMarkdown,
  formatReviewNotesMarkdown,
  formatWikiLinesMarkdown,
  inventory,
  purposeFor,
} from './catalog.mjs';

test('用途由实际路径决定，探索、过程与主要成果不混淆', () => {
  const cases = {
    'workspaces/gameplay-content/content/objects.md': 'primary',
    'workspaces/gameplay-content/README.md': 'guides',
    'docs/research/example/report.md': 'research',
    'docs/proposals/example/change.md': 'proposals',
    'docs/development/tasks/T-006/records/check.md': 'records',
    'docs/development/tasks/T-006/task.md': 'tasks',
    'docs/sources/example/input.md': 'sources',
    'prototypes/example/README.md': 'prototypes',
    'explorations/EXP-001/content/objects.md': 'exploration',
  };
  for (const [file, purpose] of Object.entries(cases)) assert.equal(purposeFor(file), purpose);
});

test('实体清单保留空目录，忽略占位、依赖、缓存与外部链接，源码不会因此开放', async t => {
  const { directory, put } = await fixture(t), outside = await fixture(t);
  await put('workspaces/world-narrative/design/.gitkeep', '');
  assert.deepEqual((await inventory(directory, 'workspaces/world-narrative/design')).files, []);
  assert.equal((await inventory(directory, 'workspaces/world-narrative/design')).exists, true);
  assert.equal((await inventory(directory, 'workspaces/missing')).exists, false);
  for (const name of ['source.mjs', '.env', 'node_modules/pkg/info.md', 'upstream/README.md', 'output/test.json', 'run.log']) await put(`workspaces/engineering-tools/tools/${name}`, 'test');
  await outside.put('secret.md', 'not-in-project');
  await symlink(outside.directory, path.join(directory, 'workspaces/engineering-tools/tools/outside'), 'junction');
  const files = (await inventory(directory, 'workspaces/engineering-tools/tools')).files;
  assert.deepEqual(files.map(f => f.path), ['workspaces/engineering-tools/tools/source.mjs']);
  const result = await snapshot(directory);
  assert.equal(result.areas.length, 4);
  assert.ok(result.areas.find(a => a.id === 'engineering-tools').groups.some(g => g.files.length === 1));
  const server = createServer(directory);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  assert.equal((await fetch(`http://127.0.0.1:${server.address().port}/api/raw?path=workspaces/engineering-tools/tools/source.mjs`)).status, 404);
});

test('界面按用途筛选，目录标签转义，探索材料不会显示成主要成果', async () => {
  const element = () => ({ addEventListener() {}, classList: { add() {}, remove() {} } });
  const context = vm.createContext({ document: { querySelector: element, addEventListener() {} }, window: { addEventListener() {} }, location: { hash: '#overview' }, fetch: () => new Promise(() => {}), setTimeout, URL, Intl });
  vm.runInContext(await readFile(path.join(root, 'workspaces/engineering-tools/workbench/app.js'), 'utf8'), context);
  const doc = { title: 'test', body: '', review: '待审阅', kind: 'document', status: '草案', checks: [] };
  context.fixture = { purposes: { primary: '主要成果', research: '调研' }, documents: [
    { ...doc, title: '主要作品', path: 'workspaces/gameplay-content/content/test.md', purpose: 'primary' },
    { ...doc, title: '研究报告', path: 'docs/research/test.md', purpose: 'research' },
    { ...doc, title: '隔离内容', path: 'explorations/EXP-001/content/test.md', purpose: 'exploration' },
  ] };
  vm.runInContext('data = fixture', context);
  const html = vm.runInContext("documents(undefined, 'primary')", context);
  assert.match(html, /主要作品/);
  assert.doesNotMatch(html, /研究报告|隔离内容/);
  context.group = { exists: true, path: 'workspaces/test', files: [{ path: 'workspaces/test/<script>.mjs', bytes: 3 }] };
  const files = vm.runInContext('fileList(group)', context);
  assert.match(files, /&lt;script&gt;/);
  assert.doesNotMatch(files, /<script>/);
  assert.match(files, /未纳入正文预览/);
});

async function fixture(t) {
  const directory = await mkdtemp(path.join(tmpdir(), 'bloodletting-workbench-test-'));
  // Only remove the exact mkdtemp directory, after checking its parent and prefix.
  t.after(async () => {
    const absolute = path.resolve(directory);
    assert.equal(path.dirname(absolute).toLowerCase(), path.resolve(tmpdir()).toLowerCase());
    assert.ok(path.basename(absolute).startsWith('bloodletting-workbench-test-'));
    await rm(absolute, { recursive: true, force: true });
  });
  async function put(relative, content) { const dest = path.join(directory, relative); await mkdir(path.dirname(dest), { recursive: true }); await writeFile(dest, content); }
  await put('README.md', '# 项目\n');
  await put('docs/development/tasks/T-001/task.md', '---\ntitle: 测试任务\nkind: task\nstatus: 进行中\nreview: 不适用\n---\n# 测试任务\n- [x] 已完成事项\n- [ ] 待完成事项');
  await put('explorations/README.md', '# 探索入口');
  await put('.env', 'fixture-secret');
  await put('docs/.hidden/secret.md', 'fixture-private');
  return { directory, put };
}

test('任务与探索按真实入口识别；未标注状态保持未知', async t => {
  const { directory, put } = await fixture(t);
  await put('docs/misplaced.md', '---\nkind: task\n---\n# 不是正式任务');
  await put('docs/templates/task.md', '---\nkind: template\n---\n# 任务模板');
  await put('docs/templates/exploration.md', '---\nkind: template\n---\n# 探索模板');
  let result = await snapshot(directory);
  assert.equal(result.tasks.length, 1);
  assert.equal(result.explorations.length, 0);
  assert.equal(result.baseline, null);
  assert.equal(result.documents.find(d => d.path === 'README.md').review, '未标注');
  assert.deepEqual(result.tasks[0].checks.map(c => c.done), [true, false]);
  await put('explorations/EXP-001-example/README.md', '# 独立探索');
  result = await snapshot(directory);
  assert.equal(result.explorations.length, 1);
  assert.ok(result.documents.every(d => !d.path.includes('.hidden')));
});

test('HTTP 展示真实源文件变化，拒绝越界路径、写请求与外部 Host', async t => {
  const { directory, put } = await fixture(t);
  const server = createServer(directory);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  assert.equal((await fetch(base)).status, 200);
  let result = await (await fetch(`${base}/api/workspace`)).json();
  assert.equal(result.tasks[0].status, '进行中');
  await put('docs/development/tasks/T-001/task.md', '---\ntitle: 测试任务\nkind: task\nstatus: 已完成\n---\n# 修改后');
  result = await (await fetch(`${base}/api/workspace`)).json();
  assert.equal(result.tasks[0].status, '已完成');
  assert.match(result.tasks[0].body, /修改后/);
  for (const target of ['../.env', '.env', 'docs/.hidden/secret.md', 'C:/Windows/win.ini', 'README.md%00']) {
    assert.equal((await fetch(`${base}/api/raw?path=${encodeURIComponent(target)}`)).status, 404, target);
  }
  assert.equal((await fetch(`${base}/api/workspace`, { method: 'POST', body: 'overwrite' })).status, 405);
  assert.equal((await fetch(`${base}/api/raw?path=README.md`)).headers.get('content-type'), 'text/plain; charset=utf-8');
  assert.equal(await (await fetch(`${base}/api/raw?path=README.md`)).text(), '# 项目\n');
  const external = await new Promise((resolve, reject) => {
    const req = request(base, { headers: { Host: 'example.com' } }, response => { response.resume(); resolve(response.statusCode); });
    req.on('error', reject); req.end();
  });
  assert.equal(external, 403);
  assert.equal(await readFile(path.join(directory, 'README.md'), 'utf8'), '# 项目\n');
});

test('原型展示开发入口和指定规格，其他试验文件保持隔离', async t => {
  const { directory, put } = await fixture(t);
  const publicDocs = ['README.md', 'demo-feel-spec.md', 'demo-production-requirements.md'];
  for (const name of publicDocs) await put(`prototypes/${name}`, '# 原型文档');
  await put('prototypes/draft.md', '# 未纳入的草稿');
  await put('prototypes/example/README.md', '# 未纳入的试验说明');
  await put('prototypes/example/node_modules/package/README.md', '# 依赖');
  await put('prototypes/example/output/result.md', '# 试跑结果');
  await put('prototypes/example/run.mjs', 'throw new Error("must not execute")');
  const docs = await readDocuments(directory);
  assert.deepEqual(docs.filter(d => d.path.startsWith('prototypes/')).map(d => d.path), publicDocs.map(name => `prototypes/${name}`));
  const server = createServer(directory);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const name of publicDocs) assert.equal((await fetch(`${base}/api/raw?path=prototypes/${name}`)).status, 200);
  for (const name of ['draft.md', 'example/README.md', 'example/node_modules/package/README.md', 'example/output/result.md', 'example/run.mjs']) {
    assert.equal((await fetch(`${base}/api/raw?path=prototypes/${name}`)).status, 404);
  }
});

test('目录链接不能暴露工作区外部资料', async t => {
  const inside = await fixture(t), outside = await fixture(t);
  await outside.put('private.md', 'outside-private');
  await symlink(outside.directory, path.join(inside.directory, 'docs', 'outside'), 'junction');
  const docs = await readDocuments(inside.directory);
  assert.ok(docs.every(d => !d.source.includes('outside-private')));
});

test('实体工作区读取设计正文，隔离工程源码、依赖和输出', async t => {
  const { directory, put } = await fixture(t);
  const included = [
    'workspaces/README.md', 'workspaces/gameplay-content/README.md',
    'workspaces/gameplay-content/design/GDD.md', 'workspaces/gameplay-content/rules/combat.md',
    'workspaces/gameplay-content/content/objects.md', 'workspaces/world-narrative/design/history.md',
    'workspaces/audiovisual-interaction/art/assets.md', 'workspaces/audiovisual-interaction/ui/layout.md',
    'workspaces/engineering-tools/workbench/README.md',
    'workspaces/engineering-tools/parallel/README.md',
    'prototypes/first-playable/README.md', 'prototypes/pulse-v2/README.md',
  ];
  const excluded = [
    'workspaces/engineering-tools/game/README.md', 'workspaces/engineering-tools/tools/internal.md',
    'workspaces/engineering-tools/parallel/cache/notes.md', 'prototypes/first-playable/src/notes.md',
    'workspaces/gameplay-content/content/node_modules/dependency/README.md',
    'workspaces/audiovisual-interaction/ui/dist/result.md', 'workspaces/world-narrative/design/.private.md',
  ];
  for (const name of [...included, ...excluded]) await put(name, '# 隔离测试');
  const docs = new Set((await readDocuments(directory)).map(d => d.path));
  for (const name of included) assert.ok(docs.has(name), name);
  for (const name of excluded) assert.ok(!docs.has(name), name);
});

test('迁移后的启动器从仓库根服务真实文件，并复用同工作区服务', async t => {
  const opened = [];
  const server = await launchWorkbench({ port: 0, openBrowser: url => opened.push(url) });
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = opened[0];
  const state = await (await fetch(`${url}/api/workspace`)).json();
  assert.equal(state.root, root);
  assert.ok(state.baseline?.accepted_design);
  assert.ok(state.documents.some(d => d.path === 'docs/governance/document-contract.md'));
  assert.ok(!state.documents.some(d => d.path === 'docs/design/GDD.md'));
  assert.ok(state.natureCatalog.groups.length === 8);
  assert.ok(state.wikiLines.length === 5);
  assert.equal(await (await fetch(`${url}/app.js`)).text(), await readFile(path.join(root, 'workspaces/engineering-tools/workbench/app.js'), 'utf8'));
  const reused = await launchWorkbench({ port: server.address().port, openBrowser: next => opened.push(next) });
  assert.equal(reused, null);
  assert.deepEqual(opened, [url, url]);
  const command = (await readFile(path.join(root, '启动工作台.cmd'), 'utf8')).match(/^node (.+launch\.mjs)\r?$/m)?.[1];
  assert.ok(command, '一键入口必须调用实际启动器');
  assert.equal(await readFile(path.resolve(root, command.replaceAll('\\', '/')), 'utf8'), await readFile(new URL('./launch.mjs', import.meta.url), 'utf8'));
});

test('实际阅读器转义 HTML 与危险链接，并保留表格、勾选和代码', async () => {
  const elements = new Map();
  const element = selector => { if (!elements.has(selector)) elements.set(selector, { addEventListener() {}, classList: { add() {}, remove() {} } }); return elements.get(selector); };
  const context = vm.createContext({
    document: { querySelector: element, addEventListener() {} },
    window: { addEventListener() {} }, location: { hash: '#overview' },
    fetch: () => new Promise(() => {}), setTimeout, URL, Intl,
  });
  vm.runInContext(await readFile(path.join(root, 'workspaces/engineering-tools/workbench/app.js'), 'utf8'), context);
  vm.runInContext('data = { documents: [{path:"README.md"}] };', context);
  context.input = '# 标题\n<script>alert(1)</script>\n[危险](javascript:alert)\n[入口](../../README.md)\n| 项 | 值 |\n| --- | --- |\n| A | B |\n- [x] 完成\n```html\n<img onerror=alert(1)>\n```';
  const html = vm.runInContext('markdown(input,"docs/example.md")', context);
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('href="javascript:'));
  assert.ok(!html.includes('<img'));
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /<table>/);
  assert.match(html, /aria-label="已完成"/);
  assert.match(html, /#doc=README.md/);
});

test('项目内 Markdown 引用可定位，没有失效的相对文档链接', async () => {
  const docs = await readDocuments();
  const known = new Set(docs.map(d => d.path));
  for (const doc of docs) for (const match of doc.body.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const target = match[1];
    if (!target.includes('.md') || /^[a-z]+:/i.test(target)) continue;
    const [pathname] = target.split('#');
    const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(doc.path), decodeURIComponent(pathname)));
    assert.ok(known.has(resolved), `${doc.path} -> ${target}`);
  }
});

test('工作台分别展示认可、工作和旧参考版本，缺失认可字段时不推断', async () => {
  const element = () => ({ addEventListener() {}, classList: { add() {}, remove() {} } });
  const context = vm.createContext({ document: { querySelector: element, addEventListener() {} }, window: { addEventListener() {} }, location: { hash: '#baseline' }, fetch: () => new Promise(() => {}), setTimeout, URL, Intl });
  vm.runInContext(await readFile(path.join(root, 'workspaces/engineering-tools/workbench/app.js'), 'utf8'), context);
  context.fixture = { documents: [], tasks: [], git: { branch: 'test', commit: '1234567', dirty: true }, baseline: {
    status: '测试', path: 'docs/governance/baseline.md', body: '', source: '',
    accepted_design: 'APPROVED-1', working_design: 'WORKING-2', accepted_design_input: 'abcdef0', design_version: 'OLD-9',
  } };
  vm.runInContext('data = fixture', context);
  let html = vm.runInContext('baseline()', context);
  assert.match(html, /已认可设计<\/small><strong>APPROVED-1/);
  assert.match(html, /当前工作设计<\/small><strong>WORKING-2/);
  assert.match(html, /参考设计版本<\/small><strong>OLD-9/);
  assert.match(html, /abcdef0/);
  delete context.fixture.baseline.accepted_design;
  html = vm.runInContext('baseline()', context);
  assert.match(html, /已认可设计<\/small><strong>未登记/);
  assert.doesNotMatch(html, /已认可设计<\/small><strong>OLD-9/);
});

test('待审阅文档显示旧确认日期，修改说明只链接已纳入文档；任务状态筛选来自真实数据', async () => {
  const element = () => ({ addEventListener() {}, classList: { add() {}, remove() {} } });
  const context = vm.createContext({ document: { querySelector: element, addEventListener() {} }, window: { addEventListener() {} }, location: { hash: '#tasks' }, fetch: () => new Promise(() => {}), setTimeout, URL, Intl });
  vm.runInContext(await readFile(path.join(root, 'workspaces/engineering-tools/workbench/app.js'), 'utf8'), context);
  vm.runInContext('data = { documents: [{path:"docs/changes.md"}], tasks: [{status:"待审阅", path:"docs/task.md", checks:[]}] }', context);
  context.doc = { review: '待审阅', reviewed: '2026-11-13', review_base: '<script>', change_record: 'docs/changes.md' };
  let html = vm.runInContext('reviewContext(doc)', context);
  assert.match(html, /不代表本稿通过/);
  assert.match(html, /href="#doc=docs%2Fchanges.md"/);
  assert.doesNotMatch(html, /<script>/);
  context.doc.change_record = 'javascript:alert(1)';
  html = vm.runInContext('reviewContext(doc)', context);
  assert.doesNotMatch(html, /href=/);
  assert.match(html, /未找到/);
  assert.match(vm.runInContext('tasks()', context), /data-task-filter="待审阅"/);
});

test('主要文档地图按路径聚合现行文档、隔离归档、保证最近修改摘要在 100 字内并支持跳转与转义', async t => {
  const { directory, put } = await fixture(t);
  await put('docs/development/tasks/T-001/records/change.md', `---\ntitle: 修改记录\nkind: record\nstatus: 已完成\nreview: 不适用\nupdated: 2026-12-01\nsummary: ${'改'.repeat(120)}\n---\n# 修改记录`);
  await put('workspaces/gameplay-content/content/wiki.md', '---\ntitle: 内容总纲\nkind: wiki\nsubtype: handbook\nstatus: 生效\nreview: 待审阅\nupdated: 2026-12-08\nsummary: 统一系统机制与平衡基线\nrecent_change: 整合基础规范并确立内容设计 Wiki 唯一基准\nchange_record: docs/development/tasks/T-001/records/change.md\n---\n# 内容总纲');
  await put('workspaces/demo-planning/01-overview.md', '---\ntitle: Demo 总览\nkind: spec\nsubtype: architecture\nstatus: 生效\nreview: 待审阅\nupdated: 2026-12-07\nsummary: 阶段性 Demo 统筹说明\nchange_record: docs/development/tasks/T-001/records/change.md\n---\n# Demo 总览');
  await put('workspaces/world-narrative/design/world.md', '---\ntitle: 世界草案\nkind: content\nsubtype: lore\nstatus: 草案\nreview: 待审阅\nupdated: 2026-12-06\nsummary: 核心世界观与历史背景设定\n---\n# 世界草案');
  await put('workspaces/gameplay-content/content/archive/old.md', '---\ntitle: 已归档旧稿\nkind: document\nstatus: 已归档\nreview: 不适用\nupdated: 2026-11-15\nsummary: 旧版参考\n---\n# 旧稿');
  const result = await snapshot(directory);
  const wiki = result.documents.find(d => d.path === 'workspaces/gameplay-content/content/wiki.md');
  const demo = result.documents.find(d => d.path === 'workspaces/demo-planning/01-overview.md');
  const world = result.documents.find(d => d.path === 'workspaces/world-narrative/design/world.md');
  assert.equal(wiki.recent_change_source, 'metadata');
  assert.equal(wiki.recent_change_summary, '整合基础规范并确立内容设计 Wiki 唯一基准');
  assert.equal(demo.recent_change_source, 'change_record');
  assert.equal([...demo.recent_change_summary].length, 100);
  assert.ok(demo.recent_change_summary.endsWith('…'));
  assert.equal(world.recent_change_source, 'fallback');
  assert.ok([...world.recent_change_summary].length <= 100);
  assert.equal(result.primaryTree.totalArchived, 1);
  assert.ok(result.primaryTree.sections.some(s => s.id === 'demo-planning' && s.docCount === 1));
  const gameplaySection = result.primaryTree.sections.find(s => s.id === 'gameplay-content');
  assert.equal(gameplaySection.docCount, 1);
  const md = formatPrimaryMapMarkdown(result.primaryTree);
  assert.match(md, /workspaces\/gameplay-content\/content\/wiki\.md/);
  assert.match(md, /workspaces\/demo-planning\/01-overview\.md/);
  assert.doesNotMatch(md, /archive\/old\.md/);
  assert.match(formatPrimaryMapMarkdown(result.primaryTree, { includeArchived: true }), /archive\/old\.md/);
  assert.equal([...clampRecentChange('甲'.repeat(130))].length, 100);

  const element = () => ({ addEventListener() {}, classList: { add() {}, remove() {} } });
  const context = vm.createContext({ document: { querySelector: element, addEventListener() {} }, window: { addEventListener() {} }, location: { hash: '#map' }, fetch: () => new Promise(() => {}), setTimeout, URL, Intl });
  vm.runInContext(await readFile(path.join(root, 'workspaces/engineering-tools/workbench/app.js'), 'utf8'), context);
  context.fixture = {
    ...result,
    primaryTree: buildPrimaryTree([
      ...result.documents,
      { path: 'workspaces/world-narrative/design/xss.md', title: '<script>x</script>', summary: '摘要<b>测</b>', recent_change_summary: '近改<img>', recent_change_source: 'metadata', recent_change_date: '2026-12-01', updated: '2026-12-01', status: '草案', review: '待审阅', kind: 'document', purpose: 'primary', change_record: '' },
    ]),
  };
  vm.runInContext('data = fixture', context);
  const html = vm.runInContext('primaryMap()', context);
  assert.match(html, /href="#doc=workspaces%2Fgameplay-content%2Fcontent%2Fwiki\.md"/);
  assert.match(html, /整合基础规范并确立内容设计 Wiki 唯一基准/);
  assert.match(html, /阶段性 Demo 统筹说明/);
  assert.doesNotMatch(html, /<script>x<\/script>|<img>/);
  assert.match(html, /&lt;script&gt;x&lt;\/script&gt;/);

  const server = createServer(directory);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const jsonRes = await fetch(`${base}/api/primary-map`);
  assert.equal(jsonRes.status, 200);
  const mapJson = await jsonRes.json();
  assert.equal(mapJson.totalArchived, 1);
  assert.ok(mapJson.sections.some(s => s.id === 'gameplay-content' && s.docCount === 1));
  const mdRes = await fetch(`${base}/api/primary-map?format=markdown&area=gameplay-content`);
  assert.equal(mdRes.status, 200);
  assert.equal(mdRes.headers.get('content-type'), 'text/plain; charset=utf-8');
  const mdBody = await mdRes.text();
  assert.match(mdBody, /workspaces\/gameplay-content\/content\/wiki\.md/);
  assert.doesNotMatch(mdBody, /workspaces\/demo-planning\/01-overview\.md/);
  assert.equal((await fetch(`${base}/api/primary-map`, { method: 'POST' })).status, 405);
});

test('八大性质分类、五条 Wiki 主线连读与历史归档任务隔离均按源文件实时派生', async t => {
  const { directory, put } = await fixture(t);
  await put('docs/development/archive/tasks/T-000/task.md', '---\ntitle: 历史任务\nkind: record\nsubtype: task\nstatus: 已完成\nreview: 不适用\nupdated: 2026-11-15\nsummary: 归档测试\n---\n# 历史任务');
  await put('workspaces/gameplay-content/wiki/01-core-gdd-rules-wiki.md', '---\ntitle: 核心 GDD\nkind: wiki\nsubtype: overview\nwiki_line: rules\nwiki_order: 1\nstatus: 生效\nreview: 待审阅\nupdated: 2026-12-01\nsummary: 规则总纲\n---\n# 核心 GDD');
  await put('workspaces/gameplay-content/rules/01-exploration.md', '---\ntitle: 01 探索\nkind: rule\nsubtype: exploration\nwiki_line: rules\nwiki_order: 10\nstatus: 生效\nreview: 待审阅\nupdated: 2026-12-01\nsummary: 地点探索\n---\n# 探索');
  await put('workspaces/gameplay-content/content/items/OBJ-0001.md', '---\ntitle: 示例遗物\nkind: content\nsubtype: item\nwiki_line: content\nwiki_order: 101\nstatus: 草案\nreview: 待审阅\nupdated: 2026-12-08\nsummary: 示例物品条目\n---\n# 示例遗物');

  const result = await snapshot(directory);
  assert.equal(result.tasks.length, 1);
  assert.equal(result.archivedTasks.length, 1);

  const catalog = buildNatureCatalog(result.documents);
  assert.equal(catalog.groups.find(g => g.id === 'rule').docCount, 1);
  assert.equal(catalog.groups.find(g => g.id === 'content').subtypes[0].id, 'item');
  assert.match(formatNatureMapMarkdown(catalog, { kind: 'content' }), /示例遗物/);

  const lines = buildWikiLines(result.documents);
  const rulesLine = lines.find(l => l.id === 'rules');
  assert.deepEqual(rulesLine.items.map(i => i.path), [
    'workspaces/gameplay-content/wiki/01-core-gdd-rules-wiki.md',
    'workspaces/gameplay-content/rules/01-exploration.md',
  ]);
  assert.match(formatWikiLinesMarkdown(lines, { wiki: 'rules' }), /01-exploration\.md/);

  const element = () => ({ addEventListener() {}, classList: { add() {}, remove() {} } });
  const context = vm.createContext({ document: { querySelector: element, addEventListener() {} }, window: { addEventListener() {} }, location: { hash: '#wiki=rules' }, fetch: () => new Promise(() => {}), setTimeout, URL, Intl });
  vm.runInContext(await readFile(path.join(root, 'workspaces/engineering-tools/workbench/app.js'), 'utf8'), context);
  context.fixture = result;
  vm.runInContext('data = fixture', context);
  const wikiHtml = vm.runInContext("wikiView('rules', 'workspaces/gameplay-content/wiki/01-core-gdd-rules-wiki.md')", context);
  assert.match(wikiHtml, /下一节：01 探索/);
  const natureHtml = vm.runInContext("primaryMap(undefined, 'content', 'nature')", context);
  assert.match(natureHtml, /具体物品（OBJ）/);
  assert.match(natureHtml, /示例遗物/);

  const server = createServer(directory);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  assert.match(await (await fetch(`${base}/api/primary-map?kind=rule&format=markdown`)).text(), /01-exploration\.md/);
  assert.match(await (await fetch(`${base}/api/primary-map?wiki=rules&format=markdown`)).text(), /01-core-gdd-rules-wiki\.md/);
});

test('POST /api/open 仅允许同源打开已纳入工作区的 Markdown，并拒绝越界、非 md 与跨源请求', async t => {
  const { directory, put } = await fixture(t);
  await put('workspaces/engineering-tools/tools/script.mjs', 'console.log(1)');
  const openedFiles = [];
  const server = createServer(directory, { openLocalFile: async file => { openedFiles.push(file); } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;

  // Valid same-origin POST for allowlisted .md
  const okRes = await fetch(`${base}/api/open`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base, 'Sec-Fetch-Site': 'same-origin' },
    body: JSON.stringify({ path: 'README.md' }),
  });
  assert.equal(okRes.status, 200);
  const okJson = await okRes.json();
  assert.equal(okJson.opened, true);
  assert.equal(openedFiles.length, 1);
  assert.ok(openedFiles[0].endsWith('README.md'));

  // Reject GET, foreign Origin, cross-site Sec-Fetch-Site, non-md, and traversal
  assert.equal((await fetch(`${base}/api/open?path=README.md`)).status, 405);
  assert.equal((await fetch(`${base}/api/open`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
    body: JSON.stringify({ path: 'README.md' }),
  })).status, 403);
  assert.equal((await fetch(`${base}/api/open`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: base, 'Sec-Fetch-Site': 'cross-site' },
    body: JSON.stringify({ path: 'README.md' }),
  })).status, 403);
  for (const bad of ['../.env', '.env', 'workspaces/engineering-tools/tools/script.mjs', 'missing.md']) {
    assert.equal((await fetch(`${base}/api/open`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Origin: base },
      body: JSON.stringify({ path: bad }),
    })).status, 404, bad);
  }
  assert.equal(openedFiles.length, 1);
});

test('前端在旧版服务端缺少 wikiLines 时自动前端派生并提示重启，默认渲染本机打开模式', async () => {
  const element = () => ({ addEventListener() {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {} });
  const context = vm.createContext({ document: { querySelector: element, addEventListener() {} }, window: { addEventListener() {} }, location: { hash: '#wiki=rules' }, fetch: () => new Promise(() => {}), setTimeout, URL, Intl });
  vm.runInContext(await readFile(path.join(root, 'workspaces/engineering-tools/workbench/app.js'), 'utf8'), context);
  context.stalePayload = {
    generatedAt: '2026-12-01T00:00:00Z',
    documents: [
      { path: 'workspaces/gameplay-content/wiki/01-core-gdd-rules-wiki.md', title: '核心 GDD', kind: 'wiki', subtype: 'overview', wiki_line: 'rules', wiki_order: '1', status: '生效', review: '待审阅', updated: '2026-12-01', summary: '总纲', body: '' },
      { path: 'workspaces/gameplay-content/rules/01-exploration-locations.md', title: '01 探索', kind: 'rule', subtype: 'exploration', wiki_line: 'rules', wiki_order: '10', status: '生效', review: '待审阅', updated: '2026-12-01', summary: '探索', body: '' },
    ],
  };
  vm.runInContext('data = normalizeWorkspaceData(stalePayload)', context);
  const banner = vm.runInContext('staleServerBanner()', context);
  assert.match(banner, /旧版工作台服务端/);
  const html = vm.runInContext("wikiView('rules', 'workspaces/gameplay-content/wiki/01-core-gdd-rules-wiki.md')", context);
  assert.match(html, /在本机 MD 打开/);
  assert.match(html, /下一节：01 探索/);
});

test('轻量审阅无损更新 YAML 审阅状态与多行意见，保留正文与换行并通过工作区门禁校验', async t => {
  const sample = '\uFEFF---\r\ntitle: 测试文档\r\nkind: proposal\r\nsubtype: rule-proposal\r\nstatus: 待审阅\r\nreview: 待审阅\r\nupdated: 2026-12-01\r\nsummary: 审阅回写测试\r\n---\r\n\r\n# 正文标题\r\n\r\n正文第一段：**保持原样**。\r\n';
  const approved = updateFrontmatterReview(sample, {
    review: '已通过',
    reviewed: '2026-12-01',
    review_note: '1. R3-C1 同意方案 A：保留\n\n2. 含分隔线测试：\n---\n请继续推进',
  });
  assert.ok(approved.startsWith('\uFEFF---\r\n'));
  assert.ok(approved.endsWith('\r\n\r\n# 正文标题\r\n\r\n正文第一段：**保持原样**。\r\n'));
  const parsedApproved = parseDocument(approved, 'docs/proposals/sample.md');
  assert.equal(parsedApproved.review, '已通过');
  assert.equal(parsedApproved.reviewed, '2026-12-01');
  assert.equal(parsedApproved.review_note, '1. R3-C1 同意方案 A：保留\n\n2. 含分隔线测试：\n---\n请继续推进');
  assert.deepEqual(validateDocuments([parsedApproved]), []);

  // Re-opening for review keeps historical reviewed date and supports single-line note
  const reopened = updateFrontmatterReview(approved, { review: '待审阅', review_note: '补充第 3 点意见' });
  const parsedReopened = parseDocument(reopened, 'docs/proposals/sample.md');
  assert.equal(parsedReopened.review, '待审阅');
  assert.equal(parsedReopened.reviewed, '2026-12-01');
  assert.equal(parsedReopened.review_note, '补充第 3 点意见');
  assert.deepEqual(validateDocuments([parsedReopened]), []);

  // Clearing note removes review_note cleanly
  const cleared = updateFrontmatterReview(reopened, { review_note: '   ' });
  assert.doesNotMatch(cleared, /^review_note:/m);
  assert.equal(parseDocument(cleared, 'docs/proposals/sample.md').review_note, '');

  // Reject missing frontmatter or invalid review state
  assert.throws(() => updateFrontmatterReview('# 无头文档\n', { review: '已通过' }), /YAML 元数据头/);
  assert.throws(() => updateFrontmatterReview(sample, { review: '随便写' }), /不支持的审阅状态/);

  // Disk writeback via saveDocumentReview + Markdown summary export
  const { directory, put } = await fixture(t);
  await put('docs/proposals/test-review.md', sample);
  const saved = await saveDocumentReview(directory, 'docs/proposals/test-review.md', {
    review: '已通过',
    reviewed: '2026-12-01',
    review_note: '整体清晰\n同意按推荐案推进',
  });
  assert.equal(saved.saved, true);
  assert.equal(saved.review, '已通过');
  assert.equal(saved.reviewed, '2026-12-01');
  const reloadedDocs = await readDocuments(directory);
  const reloaded = reloadedDocs.find(d => d.path === 'docs/proposals/test-review.md');
  assert.equal(reloaded.review, '已通过');
  assert.equal(reloaded.review_note, '整体清晰\n同意按推荐案推进');
  const summaryMd = formatReviewNotesMarkdown(reloadedDocs);
  assert.match(summaryMd, /docs\/proposals\/test-review\.md/);
  assert.match(summaryMd, /同意按推荐案推进/);
  await assert.rejects(() => saveDocumentReview(directory, '../.env', { review: '已通过' }), /仅支持审阅/);
  await assert.rejects(() => saveDocumentReview(directory, 'README.md', { review: '已通过' }), /YAML 元数据头/);

  // Frontend rendering: left list single-click select + double-click open, no inline review form in right pane, modal prev/next switching & XSS escaping
  const nodes = new Map();
  const element = selector => {
    if (!nodes.has(selector)) nodes.set(selector, { addEventListener() {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, hidden: true, innerHTML: '', textContent: '', scrollTop: 0 });
    return nodes.get(selector);
  };
  const context = vm.createContext({ document: { querySelector: element, addEventListener() {} }, window: { addEventListener() {} }, location: { hash: '#documents' }, fetch: () => new Promise(() => {}), setTimeout, URL, Intl });
  vm.runInContext(await readFile(path.join(root, 'workspaces/engineering-tools/workbench/app.js'), 'utf8'), context);
  const secondDoc = { ...reloaded, path: 'docs/proposals/z-second-review.md', title: '第二份提案', review: '待审阅', review_note: '第二份意见' };
  context.fixture = {
    purposes: { proposals: '变更提案' },
    tasks: [],
    documents: [
      { ...reloaded, review_note: '<script>alert(1)</script>\n第二行意见' },
      secondDoc,
    ],
  };
  vm.runInContext('data = fixture; filter = "noted";', context);
  const docsHtml = vm.runInContext("documents('docs/proposals/test-review.md')", context);
  assert.match(docsHtml, /有审阅意见 2/);
  assert.match(docsHtml, /data-select-doc="docs\/proposals\/test-review\.md"/);
  assert.match(docsHtml, /data-dblopen-doc="docs\/proposals\/test-review\.md"/);
  assert.doesNotMatch(docsHtml, /data-review-form=/);
  assert.match(docsHtml, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(docsHtml, /<script>alert\(1\)<\/script>/);

  // Open modal and switch between files with prev/next without closing modal
  vm.runInContext("openReviewModal('docs/proposals/test-review.md')", context);
  const modalNode = nodes.get('#review-modal');
  assert.equal(modalNode.hidden, false);
  assert.match(modalNode.innerHTML, /data-review-form="docs\/proposals\/test-review\.md"/);
  assert.match(modalNode.innerHTML, /<strong>1 \/ 2<\/strong>/);
  assert.match(modalNode.innerHTML, /data-review-nav="next"/);
  assert.match(modalNode.innerHTML, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.equal(vm.runInContext('stepReviewModal(1)', context), true);
  assert.equal(modalNode.hidden, false);
  assert.match(modalNode.innerHTML, /data-review-form="docs\/proposals\/z-second-review\.md"/);
  assert.match(modalNode.innerHTML, /<strong>2 \/ 2<\/strong>/);
  assert.match(modalNode.innerHTML, /第二份意见/);
  assert.equal(vm.runInContext('selectedDocPath', context), 'docs/proposals/z-second-review.md');
  assert.equal(vm.runInContext('stepReviewModal(-1)', context), true);
  assert.match(modalNode.innerHTML, /<strong>1 \/ 2<\/strong>/);
  assert.equal(vm.runInContext('selectedDocPath', context), 'docs/proposals/test-review.md');
});

test('POST /api/review 与 GET /api/review-notes 仅允许同源轻量回写并拒绝非法、跨源与越界请求', async t => {
  const { directory, put } = await fixture(t);
  await put('docs/proposals/item.md', '---\ntitle: 提案样本\nkind: proposal\nsubtype: rule-proposal\nstatus: 待审阅\nreview: 待审阅\nupdated: 2026-12-01\nsummary: 提案摘要\n---\n\n# 提案样本\n\n正文不变。\n');
  const server = createServer(directory);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;

  // Valid same-origin POST /api/review
  const okRes = await fetch(`${base}/api/review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base, 'Sec-Fetch-Site': 'same-origin' },
    body: JSON.stringify({ path: 'docs/proposals/item.md', review: '已通过', review_note: '确认通过，可转入下一阶段' }),
  });
  assert.equal(okRes.status, 200);
  const okJson = await okRes.json();
  assert.equal(okJson.saved, true);
  assert.equal(okJson.review, '已通过');
  assert.match(okJson.reviewed, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(okJson.review_note, '确认通过，可转入下一阶段');

  // Verify /api/review-notes JSON & Markdown
  const notesJson = await (await fetch(`${base}/api/review-notes`)).json();
  assert.equal(notesJson.notedCount, 1);
  assert.equal(notesJson.items[0].path, 'docs/proposals/item.md');
  const notesMd = await (await fetch(`${base}/api/review-notes?format=markdown`)).text();
  assert.match(notesMd, /确认通过，可转入下一阶段/);

  // Security rejections: GET 405, foreign Origin 403, cross-site 403, invalid state 400, traversal 404
  assert.equal((await fetch(`${base}/api/review`)).status, 405);
  assert.equal((await fetch(`${base}/api/review`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
    body: JSON.stringify({ path: 'docs/proposals/item.md', review: '待审阅' }),
  })).status, 403);
  assert.equal((await fetch(`${base}/api/review`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: base, 'Sec-Fetch-Site': 'cross-site' },
    body: JSON.stringify({ path: 'docs/proposals/item.md', review: '待审阅' }),
  })).status, 403);
  assert.equal((await fetch(`${base}/api/review`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: base },
    body: JSON.stringify({ path: 'docs/proposals/item.md', review: '无效状态' }),
  })).status, 400);
  assert.equal((await fetch(`${base}/api/review`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: base },
    body: JSON.stringify({ path: '../.env', review: '已通过' }),
  })).status, 404);
});
