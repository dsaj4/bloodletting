import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isArchivedDoc } from '../workbench/catalog.mjs';
import registry from '../../audiovisual-interaction/art/assets.json' with { type: 'json' };
import archive from '../../audiovisual-interaction/art/archive/manifest.json' with { type: 'json' };

const root = new URL('../../../', import.meta.url);
const av = 'workspaces/audiovisual-interaction';
const art = av + '/art';
const study = 'explorations/EXP-008-ritual-table';
const layouts = 'explorations/EXP-006-ui-directions';
const wires = 'explorations/EXP-007-ui-wireframes';
const references = art + '/reference-cards';
const historical = archive.groups.flatMap(group => group.documents);
const check = (ok, detail) => { if (!ok) throw new Error(detail); };
const digest = buf => createHash('sha256').update(buf).digest('hex');
function local(path) {
  check(typeof path === 'string' && /^[^\\:#?%]+$/.test(path) && !path.startsWith('/') &&
    !path.split('/').some(p => ['', '.', '..'].includes(p)), '无效项目路径 ' + path);
  return new URL(path, root);
}
const read = path => readFileSync(local(path), 'utf8');
function* filesIn(dir) {
  for (const ent of readdirSync(local(dir), { withFileTypes: true })) {
    const path = dir + '/' + ent.name;
    if (ent.isDirectory()) yield* filesIn(path);
    else if (ent.isFile() && ent.name !== '.gitkeep') yield path;
  }
}

// 内容卡是编号与名称的唯一来源。造型提议、列号、示范法术分别查询。
export function content(r = registry) {
  const items = new Map();
  const proposals = read(r.sketches).split(/\r?\n/);
  for (const path of filesIn('workspaces/gameplay-content/content/items')) {
    const id = /^([A-Z]{3}-\d{4})-.*\.md$/.exec(posix.basename(path))?.[1];
    if (!id) continue;
    const subject = r.categories[id.slice(0, 3)];
    if (!subject) continue;
    const title = /^title: (.+)/m.exec(read(path))?.[1];
    check(title && title.includes(id) && !items.has(id), '编号或标题冲突 ' + path);
    const name = title.split(' · ').at(-1).split('（')[0].trim();
    const row = proposals.findIndex(line => line.startsWith('| [') && line.includes('/' + path + ')'));
    const proposal = row < 0 ? undefined : { path: r.sketches, line: row + 1, note: '造型提案，待审阅' };
    items.set(id, { id, name, path, subject, proposal, study: r.studies[id] ?? null });
  }
  return items;
}

function locate(r, file, names) {
  const source = r.files[file];
  check(source?.role === '源件' && Array.isArray(names) && names.length, '源件或定位名缺失 ' + file);
  const lines = read(source.path).split(/\r?\n/);
  const symbols = [...new Set(names)].map(name => {
    check(/^\w+$/.test(name), '无效定位名 ' + name);
    const isDefinition = new RegExp('^(?:export )?(?:function ' + name + '\\s*\\(|const ' + name + '\\s*=)');
    const index = lines.findIndex(line => isDefinition.test(line));
    check(index >= 0, source.path + ' 缺少 ' + name);
    return { name, line: index + 1 };
  });
  return { path: source.path, info: source.info, symbols };
}

export function lookup(key, r = registry, cards) {
  const item = /^[A-Z]{3}-\d{4}$/i.test(key) ? (cards ?? content(r)).get(key.toUpperCase()) : undefined;
  const id = item?.subject ?? key;
  check(Object.hasOwn(r.subjects, id), '未登记 ' + key + '，请运行 npm run --silent art 查看对象名。');
  const { name, decision, source, proof, keep, tune, verify } = r.subjects[id];
  const sources = Object.entries(source).map(([file, names]) =>
    locate(r, file, item?.study ? [item.study.fn, ...names] : names));
  const evidence = proof.map(file => {
    check(Object.hasOwn(r.files, file), id + ' 缺少画面 ' + file);
    const { path, role, info, size, sha256 } = r.files[file];
    return { id: file, path, role, info, size, sha256, frame: r.samples[file] };
  });
  return { id, name, decision, item, keep, tune, verify, sources, evidence,
    baseline: r.baseline, layers: r.layers, atlas: r.atlas, record: r.record };
}

function partitions() {
  const byGroup = new Map();
  for (const { id, documents } of archive.groups) {
    for (const path of documents) {
      byGroup.set(path, id);
      if (path.endsWith('/README.md') && posix.dirname(path) !== art + '/style-cards') {
        byGroup.set(posix.dirname(path) + '/', id);
      } else if (path.endsWith('.md')) byGroup.set(path.slice(0, -3) + '.html', id);
    }
  }
  byGroup.set(art + '/style-cards/style-overview.png', 'style');
  return byGroup;
}

function metadata(path, groups, styles) {
  const ext = posix.extname(path).slice(1);
  const type = ({ md: '文档', json: '登记', txt: '提示词', html: '浏览页', css: '样式', js: '脚本',
    mjs: '脚本', py: '脚本', svg: '矢量图', blend: '场景源件', jpg: '图像', png: '图像' })[ext];
  const prefix = [...groups.keys()].find(k => k === path || k.endsWith('/') && path.startsWith(k));
  if (prefix) {
    const legacy = styles.get(path);
    return { scope: '历史', role: legacy?.kind === 'reference' ? '外部参考，禁止复用' : type,
      group: groups.get(prefix), legacy };
  }
  if (path.startsWith(art + '/archive/')) return { scope: '历史', role: type };
  if (path.startsWith(art + '/composition/')) return { scope: '仅战前比较', role: type };
  if (path.startsWith(references + '/')) return { scope: '观察参考', role: ext === 'jpg' ? '实机证据，禁止复用' : type };
  if (path.startsWith(wires + '/')) return { scope: '灰度研究', role: type };
  if (path.startsWith(study + '/') && ext === 'md') return { scope: '设计沿革', role: type };
  if (path.startsWith(art + '/combat-atlas/') && ['js', 'css', 'html', 'md'].includes(ext)) {
    return { scope: '图录', role: type };
  }
  if (ext === 'md' || path === art + '/assets.json') return { scope: '工作区', role: type };
  return { scope: '未登记', role: type ?? ext };
}

export function inventory(r = registry) {
  const groups = partitions(), styles = new Map();
  for (const [dir, id] of groups) {
    if (id !== 'style' || !dir.endsWith('/')) continue;
    const card = JSON.parse(read(dir + 'assets.json'));
    for (const { path, kind, id } of card.files) styles.set(dir + path, { id, kind, card: card.styleId });
  }
  const registered = new Map();
  for (const [id, { path, role, info, size }] of Object.entries(r.files)) {
    const subjects = Object.keys(r.subjects).filter(key => {
      const part = r.subjects[key];
      return part.proof.includes(id) || Object.hasOwn(part.source, id);
    });
    registered.set(path, { scope: '战中与开场', id, role, info, size, subjects });
  }
  const paths = [av, layouts, wires, study].flatMap(dir => [...filesIn(dir)]).sort();
  return paths.map(path => {
    const data = readFileSync(local(path));
    const entry = registered.get(path) ?? metadata(path, groups, styles);
    return { path, ...entry, bytes: data.length, sha256: digest(data) };
  });
}

export function validate(r = registry) {
  check(r.version === 1 && archive.version === 1, '登记版本不受支持');
  for (const path of [r.baseline, r.layers, r.record, r.atlas, r.sketches]) {
    check(!isArchivedDoc(path) && read(path).length, '现行入口错误 ' + path);
  }
  const allowed = [av + '/reviews/', art + '/style-cards/', av + '/ui/', layouts + '/'];
  check(new Set(historical).size === historical.length, '重复归档');
  for (const path of historical) {
    check(allowed.some(dir => path.startsWith(dir)) && path.endsWith('.md') && read(path).length &&
      isArchivedDoc(path), '归档范围错误 ' + path);
  }
  const seen = new Set();
  for (const [id, file] of Object.entries(r.files)) {
    const { path, role, info, size, sha256 } = file;
    check(role && info && !seen.has(path), '登记不完整或路径重复 ' + id);
    seen.add(path);
    const data = readFileSync(local(path));
    if (role !== '源件') check(digest(data) === sha256, '对照文件摘要不符 ' + path);
    if (path.endsWith('.png')) {
      check(data.subarray(1, 4).toString() === 'PNG' && data.readUInt32BE(16) === size?.[0] &&
        data.readUInt32BE(20) === size?.[1], '图像尺寸不符 ' + path);
    }
  }
  for (const [key, { source, pose, times, view, effect, fn }] of Object.entries(r.samples)) {
    check(r.files[key]?.path.endsWith('.png') && r.files[source]?.role === '源件', '样帧关联错误 ' + key);
    if (source === 'fx') locate(r, source, [fn]);
    else {
      check(times?.includes(pose) && times.every(t => Number.isFinite(t) && t >= 0), '关键帧时间错误 ' + key);
      check(source === 'opening' || (source === 'battle' && ['flow','bone','ward','claw'].includes(effect) &&
        ['table','detail','lip'].includes(view)), '回放参数错误 ' + key);
    }
  }
  for (const [id, part] of Object.entries(r.subjects)) {
    check(['name','decision','keep','tune','verify'].every(k => part[k]?.trim()) &&
      part.proof.length && Object.keys(part.source).length, '对象登记不完整 ' + id);
    lookup(id, r);
  }
  const cards = content(r), columns = new Set();
  for (const [id, item] of cards) {
    check(Object.hasOwn(r.subjects, item.subject), '内容关联错误 ' + id);
    if (item.study) lookup(id, r, cards);
  }
  for (const [id, sketch] of Object.entries(r.studies)) {
    const col = sketch.column;
    check(cards.get(id)?.subject === 'vessels' && sketch.read && sketch.fn && Number.isInteger(col) &&
      col > 0 && !columns.has(col) && (!sketch.example || r.samples[sketch.example]), '试画关联错误 ' + id);
    columns.add(col);
  }
  const inventoryRows = inventory(r);
  // 只拦截现行美术目录的漏登。其他视听工作或探索可以独立交付。
  const missing = inventoryRows.filter(row => row.path.startsWith(art + '/') &&
    (!row.role || row.scope === '未登记'));
  check(!missing.length, '未分类的美术文件 ' + missing.map(row => row.path).join(', '));
  check(inventoryRows.filter(row => row.id).length === seen.size, '登记文件超出美术范围');
  for (const row of inventoryRows) if (row.id) check(row.subjects.length, '孤立文件 ' + row.path);
  return { subjects: Object.keys(r.subjects).length, registered: seen.size, files: inventoryRows.length,
    cards: cards.size, proposals: [...cards.values()].filter(v => v.proposal).length, studies: columns.size,
    samples: Object.keys(r.samples).length, archived: historical.length };
}

function describe(o) {
  const lines = [o.name + '  ·  ' + o.decision];
  if (o.item) {
    const { id, name, path, study, proposal } = o.item;
    lines.push(id + '  ' + name + '  ' + path);
    if (proposal) lines.push(proposal.note + '  ' + proposal.path + ':' + proposal.line);
    lines.push(study ? '试画第 ' + study.column + ' 列  ' + study.read : '未登记专属试画，以下为同类方向。');
    if (study?.example) lines.push('施法示例  ' + study.example + '（不决定玩法）');
  }
  lines.push('保留  ' + o.keep, '可试  ' + o.tune, '复核  ' + o.verify);
  for (const { path, symbols } of o.sources) {
    lines.push(path, '  ' + symbols.map(s => s.name + ':' + s.line).join('  '));
  }
  for (const { id, role, path, frame } of o.evidence) {
    lines.push(role + '  ' + path + (frame ? '  [' + id + (frame.times ? '  ' + frame.times.join('/') + 's' : '') + ']' : ''));
  }
  lines.push('基准  ' + o.baseline, '分工  ' + o.layers);
  return lines.join('\n');
}

function run(args) {
  const json = args.includes('--json');
  const [key, extra] = args.filter(a => a !== '--json');
  check(!extra, '多余参数 ' + extra);
  if (!key || key === '--help') {
    const { baseline, atlas, subjects, categories } = registry;
    const list = Object.entries(subjects).map(([id, { name }]) => ({ id, name }));
    if (json) return { baseline, atlas, list, categories };
    return ['先读 ' + baseline, '看图 ' + atlas, '',
      ...list.map(o => o.id.padEnd(10) + o.name), '',
      'npm run --silent art -- <对象名或内容编号> [--json]',
      'cards 查询内容与造型   inventory 逐文件清单   check 核验登记'].join('\n');
  }
  if (key === 'check') return validate();
  if (key === 'inventory') {
    const rows = inventory();
    return json ? rows : rows.map(r =>
      [r.scope, r.role, r.id || '-', r.bytes, r.sha256, r.path, r.subjects?.join(',')].join('\t')).join('\n');
  }
  if (key === 'cards') {
    const items = [...content().values()];
    return json ? items : items.map(i => [i.id, i.name, i.subject, i.study ? '试画第' + i.study.column + '列' :
      i.proposal ? '文字草案' : '同类方向'].join('\t')).join('\n');
  }
  const result = lookup(key);
  return json ? result : describe(result);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const result = run(process.argv.slice(2));
    console.log(typeof result === 'string' ? result : JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
