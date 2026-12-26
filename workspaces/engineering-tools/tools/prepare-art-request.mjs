import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const art = join(root, 'workspaces', 'audiovisual-interaction', 'art');
const styleRoot = join(art, 'style-cards');
const formats = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const modes = {
  text: { allowed: [], required: [], capabilities: ['text-to-image'] },
  compare: { allowed: ['reference'], required: [], capabilities: ['composition-control', 'style-reference'] },
  explore: { allowed: ['reference', 'axis'], required: ['reference', 'axis'], capabilities: ['style-reference'] },
  variant: { allowed: ['asset', 'reference'], required: ['asset'], capabilities: ['identity-reference'] },
  edit: { allowed: ['asset', 'mask'], required: ['asset', 'mask'], capabilities: ['mask-edit'] },
};
const fileRoles = { reference: ['style'], output: ['style', 'identity', 'target'], probe: [] };
const roleDirections = {
  composition: '只作构图控制，保持结构、机位和状态锁定项。',
  style: '只取材质、轮廓、色阶与笔触，不复刻内容、构图或文字。',
  identity: '保持该项目资产的身份、关键轮廓和锚点，按简报制作新的变体。',
  target: '这是局部编辑的原图。遮罩以外的区域必须保持原像素。',
  mask: '白色区域可编辑，黑色区域保留。',
};
const optionNames = ['reference', 'axis', 'asset', 'mask'];

function insist(condition, message) {
  if (!condition) throw new Error(message);
}

function isWithin(parent, file) {
  const rel = relative(parent, file);
  return rel.length > 0 && !isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${sep}`);
}

function localFile(base, name) {
  insist(typeof name === 'string' && !isAbsolute(name), `Require a relative file path: ${name}`);
  const file = resolve(base, name);
  insist(isWithin(base, file), `Path escapes its directory: ${name}`);
  const real = realpathSync(file);
  insist(isWithin(realpathSync(base), real) && statSync(real).isFile(), `Invalid local file: ${name}`);
  return file;
}

function repoPath(file) {
  return relative(root, file).split(sep).join('/');
}

function digest(file) {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

function readJson(base, name) {
  return JSON.parse(readFileSync(localFile(base, name), 'utf8'));
}

function pngSize(file) {
  const bytes = readFileSync(file);
  insist(bytes.length >= 33 && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
    && bytes.toString('ascii', 12, 16) === 'IHDR', `Expected a PNG: ${repoPath(file)}`);
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

function loadComposition() {
  const dir = join(art, 'composition');
  const manifest = readJson(dir, 'manifest.json');
  insist(manifest.schemaVersion === 1 && manifest.image === 'baseline.png' && manifest.source === 'source.blend', 'Invalid composition manifest');
  const image = localFile(dir, manifest.image);
  const source = localFile(dir, manifest.source);
  insist(digest(image) === manifest.imageSha256 && digest(source) === manifest.sourceSha256, 'Composition checksum mismatch');
  const [width, height] = pngSize(image);
  insist(width === manifest.width && height === manifest.height, 'Composition dimensions do not match the manifest');
  insist(Array.isArray(manifest.locks) && manifest.locks.length > 0 && manifest.locks.every(lock => typeof lock === 'string' && lock.trim()), 'Missing composition locks');
  const pngs = readdirSync(dir).filter(name => formats.has(extname(name).toLowerCase()));
  insist(pngs.length === 1 && pngs[0] === manifest.image, 'The composition directory must contain one active image');
  return { ...manifest, image };
}

function loadStyle(folder) {
  const dir = join(styleRoot, folder);
  const manifest = readJson(dir, 'assets.json');
  insist(manifest.schemaVersion === 1 && manifest.styleId === folder.split('-')[0].toUpperCase(), `Invalid style ID: ${folder}`);
  localFile(dir, 'README.md');
  const promptFile = localFile(dir, 'style-prompt.txt');
  const prompt = readFileSync(promptFile, 'utf8').trim();
  insist(prompt, `Missing style prompt: ${folder}`);
  const files = new Map();
  const registeredPaths = new Set();
  for (const item of manifest.files) {
    insist(/^[a-z0-9][a-z0-9-]*$/.test(item.id) && !files.has(item.id), `Invalid or duplicate ID in ${folder}: ${item.id}`);
    const expected = Object.hasOwn(fileRoles, item.kind) && fileRoles[item.kind];
    insist(expected && Array.isArray(item.roles) && item.roles.length === expected.length
      && expected.every(role => item.roles.includes(role)), `Invalid roles in ${folder}: ${item.id}`);
    const area = item.kind === 'reference' ? 'references' : 'assets';
    const extension = extname(item.path).toLowerCase();
    insist(formats.has(extension) && item.path === `${area}/${basename(item.path)}` && !registeredPaths.has(item.path), `Invalid or duplicate asset path: ${item.path}`);
    const file = localFile(dir, item.path);
    insist(digest(file) === item.sha256, `Asset checksum mismatch: ${repoPath(file)}`);
    files.set(item.id, { ...item, file });
    registeredPaths.add(item.path);
  }
  for (const area of ['references', 'assets']) {
    const path = join(dir, area);
    if (!existsSync(path)) continue;
    for (const name of readdirSync(path)) {
      if (formats.has(extname(name).toLowerCase())) {
        insist(registeredPaths.has(`${area}/${name}`), `Unregistered visual input: ${repoPath(join(path, name))}`);
      }
    }
  }
  insist(files.get(manifest.representative)?.kind === 'output', `Missing representative output: ${folder}`);
  insist(files.get(manifest.defaultStyleReference)?.roles.includes('style'), `Missing callable style reference: ${folder}`);
  return { ...manifest, dir, prompt, promptFile, files };
}

function input(id, role, file, sha256 = digest(file)) {
  return { id, role, path: repoPath(file), sha256, direction: roleDirections[role] };
}

function lookup(style, id, role) {
  const item = style.files.get(id);
  insist(item?.roles.includes(role), `${style.styleId} asset '${id}' is unknown or cannot be used as '${role}'`);
  return input(id, role, item.file, item.sha256);
}

function prepare(values, composition, style) {
  const { mode, run, brief } = values;
  insist(Object.hasOwn(modes, mode), 'Choose a mode: text, compare, explore, variant, edit');
  const contract = modes[mode];
  insist(/^[a-z0-9][a-z0-9-]*$/.test(run ?? ''), 'Use --run with a lowercase run ID');
  insist(brief?.trim(), 'Provide a nonempty --brief');
  for (const key of optionNames) {
    insist(values[key] === undefined || contract.allowed.includes(key), `--${key} is not accepted in ${mode} mode`);
    insist(!contract.required.includes(key) || (Array.isArray(values[key]) ? values[key].length > 0 : values[key]?.trim()), `--${key} is required in ${mode} mode`);
  }
  const runDirectory = join(style.dir, 'runs', run);
  for (const dir of [dirname(runDirectory), runDirectory]) {
    if (existsSync(dir)) {
      insist(isWithin(realpathSync(style.dir), realpathSync(dir)) && statSync(dir).isDirectory(), 'Run directory must stay inside its style card');
    }
  }
  const inputs = [];
  const referenceIds = values.reference ?? (mode === 'compare' ? [style.defaultStyleReference] : []);
  insist(new Set(referenceIds).size === referenceIds.length, 'Reference IDs must be distinct');
  insist(!referenceIds.includes(values.asset), 'An asset cannot be both identity and style reference in the same request');
  if (mode === 'compare') inputs.push(input(composition.id, 'composition', composition.image, composition.imageSha256));
  if (values.asset) inputs.push(lookup(style, values.asset, mode === 'edit' ? 'target' : 'identity'));
  for (const id of referenceIds) inputs.push(lookup(style, id, 'style'));
  if (values.mask) {
    const mask = localFile(runDirectory, values.mask);
    const target = localFile(root, inputs[0].path);
    const [w, h] = pngSize(mask);
    const [targetW, targetH] = pngSize(target);
    insist(w === targetW && h === targetH, 'Mask dimensions must match the PNG editing target');
    inputs.push(input('mask', 'mask', mask));
  }
  const locks = mode === 'compare' ? composition.locks : [];
  const requiredCapabilities = [...contract.capabilities];
  if (mode === 'variant' && referenceIds.length) requiredCapabilities.push('style-reference');
  const prompt = [
    `【任务】${brief.trim()}`,
    values.axis && `【本次探索变量】${values.axis.trim()}`,
    locks.length && `【构图和状态锁定】本段优先于风格提示和风格参考。\n${locks.join('\n')}`,
    style.prompt,
    ...inputs.map(item => `【输入 ${item.id}】${item.direction}`),
  ].filter(Boolean).join('\n\n');
  return {
    schemaVersion: 1,
    mode,
    run,
    style: { id: style.styleId, card: repoPath(join(style.dir, 'README.md')), promptFile: repoPath(style.promptFile), promptSha256: digest(style.promptFile) },
    execution: { policy: 'local-only', requiredCapabilities },
    outputDirectory: repoPath(runDirectory),
    brief: brief.trim(),
    ...(values.axis ? { axis: values.axis.trim() } : {}),
    ...(mode === 'compare' ? { composition: { id: composition.id, width: composition.width, height: composition.height, locks } } : {}),
    inputs,
    prompt,
  };
}

try {
  const { values } = parseArgs({ options: {
    check: { type: 'boolean' },
    style: { type: 'string' },
    mode: { type: 'string' },
    run: { type: 'string' },
    brief: { type: 'string' },
    axis: { type: 'string' },
    reference: { type: 'string', multiple: true },
    asset: { type: 'string' },
    mask: { type: 'string' },
  } });
  const folders = readdirSync(styleRoot, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && /^s\d{2}-[a-z0-9-]+$/.test(entry.name))
    .map(entry => entry.name);
  if (values.check) {
    loadComposition();
    const styles = folders.map(loadStyle);
    insist(styles.length > 0 && new Set(styles.map(style => style.styleId)).size === styles.length, 'Missing or duplicate style cards');
    const counts = { output: 0, reference: 0, probe: 0 };
    for (const style of styles) for (const item of style.files.values()) counts[item.kind] += 1;
    console.log(`美术工作区校验通过：1 张灰度基准，${styles.length} 张风格卡，${counts.output} 张成图、${counts.reference} 张参考、${counts.probe} 张探针。`);
  } else {
    const styleId = values.style?.toLowerCase();
    const matches = folders.filter(folder => folder.split('-')[0] === styleId);
    insist(matches.length === 1, 'Specify a unique style ID, for example --style S01');
    const composition = values.mode === 'compare' ? loadComposition() : undefined;
    console.log(JSON.stringify(prepare(values, composition, loadStyle(matches[0])), null, 2));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
