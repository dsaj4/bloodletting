// Node 24. Only the three existing read-only checks are run, with filesystem writes disabled.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

const root = resolve(import.meta.dirname, '../../..');
const scene = 'docs/development/tasks/T-066-scene-art/records/';
const items = scene + '2026-12-18-ebb-tide-items/';
const audio = 'workspaces/audiovisual-interaction/ui/audio/';
const pages = [
  ['场景整局', scene + '2026-12-18-pack/demo.html'],
  ['器物整局', items + 'demo.html'],
  ['场景有声', audio + 'demo.html', 0],
  ['器物有声', audio + 'ebb-tide.html', 1],
];
const checks = [
  ['场景', scene + '2026-12-18-iteration/verify.cjs'],
  ['器物', items + 'build.cjs', '--check'],
  ['声音', audio + 'assemble.cjs', '--check'],
];

function snapshot(base, files = pages) {
  return files.map(([name, file, parent]) => {
    try {
      const bytes = readFileSync(resolve(base, file));
      const sha256 = createHash('sha256').update(bytes).digest('hex');
      if (parent === undefined) return { name, file, sha256 };
      const tags = [...bytes.toString('utf8').matchAll(/<meta name="bloodletting-audio-input" content="([a-f0-9]{64})">/g)];
      return { name, file, sha256, input: tags.length === 1 ? tags[0][1] : null };
    } catch (err) {
      return { name, file, error: err.code };
    }
  });
}

function verify(base, [name, file, ...args]) {
  const result = spawnSync(process.execPath, ['--permission', '--allow-fs-read=.', file, ...args], {
    cwd: base, encoding: 'utf8', windowsHide: true, timeout: 30000,
  });
  // The items builder can print DIFF for an intermediate page and still exit zero.
  const differences = result.stdout?.split(/\r?\n/).filter(s => /^(DIFF|MISSING) /.test(s)) ?? [];
  const ok = result.status === 0 && !differences.length;
  if (result.status !== 0) {
    const message = result.stderr?.split(/\r?\n/).find(s => /^\w*Error\b/.test(s));
    differences.push(result.error?.message || message || result.stderr?.trim() || '退出码 ' + result.status);
  }
  return { name, file, ok, ...(!ok && { error: differences.join('\n') }) };
}

export function audit(base = root, previous) {
  const before = snapshot(base);
  const runs = checks.map(check => verify(base, check));
  const outputs = snapshot(base);
  const issues = [];
  for (const [i, page] of outputs.entries()) {
    if (page.error) issues.push(page.file + ' 无法读取 ' + page.error);
    if (page.sha256 !== before[i].sha256) issues.push(page.name + ' 在检查期间发生变化，请重跑');
    const parent = outputs[pages[i][2]];
    if (parent && !page.error) {
      if (!page.input) issues.push(page.name + ' 缺少唯一有效的来源标记');
      else if (page.input !== parent.sha256) issues.push(page.name + '的来源与当前' + parent.name + '不一致');
    }
    if (previous && page.sha256 !== previous.outputs.find(p => p.file === page.file)?.sha256) {
      issues.push(page.name + ' 与指定记录不同');
    }
  }
  return { checkedAt: new Date().toISOString(), ok: !issues.length && runs.every(r => r.ok), outputs, runs, issues };
}

// A frozen delivery can be verified even while a developer is changing the source tree.
function checkDelivery(record) {
  const meta = record.snapshot;
  const source = record.outputs.find(p => p.file === pages[1][1]);
  const sound = record.outputs.find(p => p.file === pages[3][1]);
  if (!meta || !source || !sound) throw Error('缺少固定试玩的交付记录');
  const outputs = snapshot(root, [['固定试玩', meta.playable, 1], ['恢复包', meta.archive]]);
  const [game, zip] = outputs;
  const issues = [];
  if (!game.sha256 || game.sha256 !== meta.playableSha256 || game.sha256 !== sound.sha256) issues.push('试玩文件缺失或已变化');
  if (!game.input || game.input !== source.sha256 || game.input !== sound.input) issues.push('试玩文件与器物来源不符');
  if (!zip.sha256 || zip.sha256 !== meta.sha256) issues.push('恢复包缺失或已变化');
  return { checkedAt: new Date().toISOString(), ok: !issues.length, outputs, runs: [], issues };
}

if (import.meta.main) {
  const { values } = parseArgs({ options: {
    json: { type: 'boolean' }, against: { type: 'string' }, snapshot: { type: 'string' },
  } });
  if (values.snapshot && values.against) throw Error('--snapshot 与 --against 每次只用一项');
  const file = values.snapshot ?? values.against;
  const previous = file ? JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')) : undefined;
  if (file !== undefined && (previous?.ok !== true || !Array.isArray(previous.outputs))) {
    throw Error('请用检查通过时保存的 --json 记录作对照');
  }
  const report = values.snapshot ? checkDelivery(previous) : audit(root, previous);
  if (values.json) console.log(JSON.stringify(report, null, 2));
  else {
    for (const page of report.outputs) {
      const from = page.input ? ' ← ' + page.input.slice(0, 16) : '';
      console.log(page.name, (page.sha256?.slice(0, 16) || '缺失') + from, page.file);
    }
    for (const run of report.runs) console.log(run.name, run.ok ? '通过' : run.error);
    for (const issue of report.issues) console.error(issue);
    const success = values.snapshot ? '固定试玩与恢复包符合交付记录。' : '四份 Demo 与各自的组装结果一致。';
    console.log(report.ok ? success : '本次未通过。未改写任何 Demo。');
  }
  if (!report.ok) process.exitCode = 1;
}
