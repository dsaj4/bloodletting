import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RECENT_CHANGE_MAX, VALID_KINDS, isArchivedDoc } from '../workbench/catalog.mjs';
import { readDocuments, root } from '../workbench/server.mjs';

const REQUIRED_SECTIONS = {
  rule: ['## 核心职责与边界', '## 核心规则正文', '## 关联系统与未决项'],
  'content:item': ['## 身份与工作状态', '## 基础设计', '## 深度设计', '## 关系与视觉引用', '## 验证与采纳'],
  'spec:ui': ['## 定位与适用范围', '## 核心规格正文', '## 状态与交互边界', '## 关联资产与验收标准'],
};

// Structural checks only: these cannot establish user approval or design correctness.
export function validateDocuments(documents) {
  const errors = [], known = new Set(documents.map(doc => doc.path)), ids = new Set();
  const date = value => /^\d{4}-\d{2}-\d{2}$/.test(value || '') &&
    !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
  for (const doc of documents) {
    const report = message => errors.push(`${doc.path}: ${message}`);
    const header = doc.source.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---(?:\n|$)/)?.[1] || '';
    if (!header) report('缺少文档元数据');
    for (const key of ['title', 'kind', 'status', 'review', 'updated', 'summary']) {
      if (!new RegExp(`^${key}:\\s*\\S`, 'm').test(header) || !doc[key] || doc[key] === '未标注') report(`缺少 ${key}`);
    }
    if (doc.kind && !VALID_KINDS.has(doc.kind)) {
      report(`kind "${doc.kind}" 不在八大标准性质白名单内（${[...VALID_KINDS].join(' / ')}）`);
    }
    if (!date(doc.updated)) report('updated 应为有效 YYYY-MM-DD 日期');
    if (!['已通过', '待审阅', '不适用'].includes(doc.review)) report('review 不是支持的审阅状态');
    if (doc.review === '已通过' && !date(doc.reviewed)) report('已通过文档须登记 reviewed 日期');
    if (doc.review_base && !/^[0-9a-f]{7,40}$/i.test(doc.review_base)) report('review_base 应为固定 Git 提交');
    if (doc.change_record && !known.has(doc.change_record)) report('change_record 未指向已纳入的文档');
    if (doc.recent_change && [...doc.recent_change.trim()].length > RECENT_CHANGE_MAX) {
      report(`recent_change 超过 ${RECENT_CHANGE_MAX} 字上限（当前 ${[...doc.recent_change.trim()].length} 字）`);
    }
    if (doc.kind === 'content' && !doc.subtype) {
      report('具体内容文档（kind: content）必须填写 subtype（如 item / recipe / location / lexicon / lore）');
    }
    if (/^docs\/development\/(?:archive\/)?tasks\/[^/]+\/task\.md$/.test(doc.path)) {
      if (!(doc.kind === 'record' && doc.subtype === 'task')) report('任务入口须标注 kind: record 与 subtype: task');
      for (const key of ['id', 'owner', 'stage', 'baseline', 'branch']) if (!doc[key]) report(`任务缺少 ${key}`);
      if (!/^T-\d{3,}$/.test(doc.id || '')) report('任务 ID 格式应为 T-数字（至少三位）');
      if (ids.has(doc.id)) report(`任务 ID 重复：${doc.id}`);
      ids.add(doc.id);
      if (!['待开始', '进行中', '待审阅', '暂缓', '已完成'].includes(doc.status)) report('任务状态不受支持');
    }
    // Enforce uniform structural sections on active core documents
    if (!isArchivedDoc(doc.path) && !doc.path.startsWith('docs/templates/')) {
      const ruleKey = REQUIRED_SECTIONS[`${doc.kind}:${doc.subtype}`] ? `${doc.kind}:${doc.subtype}` : doc.kind;
      const required = REQUIRED_SECTIONS[ruleKey];
      if (required) {
        for (const heading of required) {
          if (!doc.body.includes(heading)) report(`缺少同类统一结构章节：${heading}`);
        }
      }
    }
  }
  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (Number(process.versions.node.split('.')[0]) !== 24) {
    console.error('本工作区工具使用 Node.js 24，请按 .node-version 选择运行环境。');
    process.exitCode = 1;
  } else {
    const errors = validateDocuments(await readDocuments());
    for (const file of [
      'workspaces/engineering-tools/workbench/app.js',
      'workspaces/engineering-tools/workbench/server.mjs',
      'workspaces/engineering-tools/workbench/catalog.mjs',
      'workspaces/engineering-tools/workbench/launch.mjs',
      'workspaces/engineering-tools/workbench/workbench.test.mjs',
      'workspaces/engineering-tools/parallel/batch.mjs',
      'workspaces/engineering-tools/parallel/review.mjs',
      'workspaces/engineering-tools/parallel/desk.js',
      'workspaces/engineering-tools/parallel/lab.test.mjs',
      'workspaces/engineering-tools/tools/check-workspace.mjs',
      'workspaces/engineering-tools/tools/check-workspace.test.mjs',
    ]) {
      try { execFileSync(process.execPath, ['--check', file], { cwd: root, stdio: 'pipe', windowsHide: true }); }
      catch (error) { errors.push(`${file}: 语法检查失败\n${error.stderr?.toString() || error.message}`); }
    }
    if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
    else console.log('文档八大性质元数据、同类结构门禁、任务身份、修改说明引用与脚本语法检查通过。');
  }
}
