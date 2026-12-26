import { readdir, lstat, realpath } from 'node:fs/promises';
import path from 'node:path';
import artArchive from '../../audiovisual-interaction/art/archive/manifest.json' with { type: 'json' };

// 旧审图与卡片仍是按路径和内容校验的原型输入，只归档清单明确列出的文档。
const retainedArt = new Set(artArchive.groups.flatMap(group => group.documents));

export const areaDefinitions = [
  { id: 'gameplay-content', title: '玩法与内容', description: '体验总纲、核心 GDD、系统规则（rules/）与内容设计 Wiki / 实体库', folders: ['wiki', 'rules', 'content'] },
  { id: 'world-narrative', title: '世界与叙事', description: '世界观核心总纲 Wiki、历史因果、势力传统与叙事设定条目', folders: ['design'] },
  { id: 'audiovisual-interaction', title: '视听与交互', description: '美术资产基准、通用 UI 视觉标准、页面交互规格与审稿台账', folders: ['art', 'ui', 'reviews'] },
  { id: 'engineering-tools', title: '工程与工具', description: '游戏工程、自动化校验、并行开发与本地审阅工作台', folders: ['game', 'tools', 'workbench', 'parallel'] },
];

export const kindDefinitions = [
  { id: 'standard', label: '规范与契约', description: 'AI 协作约定、文档职责合同、版本基准、结构决定、统一模板与通用 UI 标准' },
  { id: 'wiki', label: '设计 Wiki', description: '供人类顺主线审查阅读的综合设计教科书、领域总纲与核心世界观手册' },
  { id: 'rule', label: '玩法规则', description: '单个游戏系统的权威底层硬规则，结构统一、供 Agent 单点直读' },
  { id: 'content', label: '具体内容设计', description: '具体游戏实体卡片（物品、配方、关卡、Demo 配置、核心词典与世界设定条目）' },
  { id: 'spec', label: '视听与工程规格', description: '页面 UI 交互规格、美术/音频技术方案、工程架构蓝图与工具说明' },
  { id: 'proposal', label: '提案与探索', description: '尚未采纳的机制变更提案与独立探索方向' },
  { id: 'record', label: '记录与登记', description: '任务单、过程变更记录、推演验算、审稿台账、交付总表与竞品参考' },
  { id: 'index', label: '目录索引', description: '根入口、工作区与分区导航页，不维护规则或内容正文' },
];

export const VALID_KINDS = new Set(kindDefinitions.map(k => k.id));

export const kindLabels = Object.fromEntries(kindDefinitions.map(k => [k.id, k.label]));

export const subtypeLabels = {
  framework: '框架约定',
  decision: '结构决定',
  baseline: '版本基准',
  template: '统一模板',
  ui: 'UI 视觉/交互',
  overview: '体验与规则总纲',
  handbook: '设计教科书 Wiki',
  canon: '世界观核心总纲',
  exploration: '探索与空间规则',
  economy: '资源与经济规则',
  combat: '战斗与核心机制',
  meta: '成长与元循环',
  item: '具体物品（OBJ）',
  recipe: '配方与组合（REC）',
  location: '关卡与场所（LOC）',
  'demo-config': 'Demo 专属配置',
  lexicon: '核心词典与原典',
  lore: '世界设定条目',
  art: '美术与视听规格',
  architecture: '工程架构蓝图',
  tool: '工具与工作台',
  'rule-proposal': '机制变更提案',
  task: '开发任务单',
  'change-log': '过程与修改记录',
  rehearsal: '实战推演验证',
  'review-board': '视觉审稿台账',
  ticket: '交付与决策总表',
  reference: '竞品参考分析',
  source: '原始资料登记',
  root: '顶层总入口',
  workspace: '工作区入口',
  section: '分区目录索引',
};

export const wikiLineDefinitions = [
  {
    id: 'rules',
    title: '主线一 · 核心玩法与系统规则全书',
    shortTitle: '玩法与规则',
    description: '从体验定位与核心 GDD 出发，按游戏推进顺序连读各权威系统规则。',
  },
  {
    id: 'content',
    title: '主线二 · 内容设计 Wiki 与实体内容库',
    shortTitle: '内容设计库',
    description: '以内容设计 Wiki 为总纲，顺次串联核心词典、物品、配方、关卡与推演记录。',
  },
  {
    id: 'world',
    title: '主线三 · 世界观与叙事全书',
    shortTitle: '世界与叙事',
    description: '通读世界观核心总纲、历史因果、组织势力与基础叙事设定。',
  },
  {
    id: 'audiovisual',
    title: '主线四 · 视听、UI 与交互设计全书',
    shortTitle: '视听与 UI',
    description: '先读美术基准，再查实体与法术画法、源件及改稿方法。历史方案在归档中查阅。',
  },
  {
    id: 'demo',
    title: '主线五 · Demo 统筹与体验蓝图',
    shortTitle: 'Demo 蓝图',
    description: '通读 Demo 工程骨架、体验质感标尺、流程剧本与交付总台账。',
  },
];

export const purposeLabels = {
  primary: '主要成果', research: '调研参考', proposals: '变更提案', records: '过程记录',
  sources: '原始依据', prototypes: '短期原型', exploration: '独立探索',
  tasks: '任务记录', governance: '规范与模板', guides: '目录索引',
};

export function purposeFor(filename) {
  if (filename.startsWith('explorations/')) return 'exploration';
  if (filename.startsWith('prototypes/')) return 'prototypes';
  if (/^docs\/development\/(?:archive\/)?tasks\/[^/]+\/records\//.test(filename)) return 'records';
  if (/^docs\/development\/(?:archive\/)?tasks\/[^/]+\/task\.md$/.test(filename)) return 'tasks';
  for (const name of ['research', 'proposals', 'sources']) if (filename.startsWith(`docs/${name}/`)) return name;
  if (filename.startsWith('docs/governance/') || filename.startsWith('docs/templates/') || filename === 'AGENTS.md') return 'governance';
  if (filename.startsWith('workspaces/') && !filename.endsWith('/README.md')) return 'primary';
  return 'guides';
}

const omittedDirectories = new Set(['node_modules', 'dist', 'build', 'output', 'upstream', 'vendor', 'cache', '__pycache__']);
const omittedFile = name => name.startsWith('.') || /\.(log|tmp|bak)$/i.test(name);

// Only names and sizes are inventoried; listing a source never authorizes serving it.
export async function inventory(base, relative) {
  const realBase = await realpath(base);
  const files = [], folders = [];
  async function visit(name) {
    const absolute = path.join(base, name);
    let info;
    try { info = await lstat(absolute); } catch (error) { if (error.code === 'ENOENT') return false; throw error; }
    if (info.isSymbolicLink()) return false;
    const resolved = await realpath(absolute), within = path.relative(realBase, resolved);
    if (within.startsWith('..') || path.isAbsolute(within)) return false;
    if (info.isDirectory()) {
      folders.push(name);
      for (const entry of await readdir(absolute, { withFileTypes: true })) {
        if (entry.isSymbolicLink() || omittedFile(entry.name) || (entry.isDirectory() && omittedDirectories.has(entry.name))) continue;
        await visit(`${name}/${entry.name}`);
      }
    } else if (info.isFile()) files.push({ path: name, bytes: info.size });
    return true;
  }
  const exists = await visit(relative);
  return { path: relative, exists, folders: folders.sort(), files: files.sort((a, b) => a.path.localeCompare(b.path)) };
}

export const RECENT_CHANGE_MAX = 100;

export function clampRecentChange(text, max = RECENT_CHANGE_MAX) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const chars = [...clean];
  return chars.length <= max ? clean : `${chars.slice(0, max - 1).join('')}…`;
}

export function isArchivedDoc(filename) {
  return /(?:^|\/)archive\//.test(filename) || retainedArt.has(filename);
}

export const primaryMapSections = [
  {
    id: 'gameplay-content',
    title: '玩法与内容',
    rootPath: 'workspaces/gameplay-content',
    description: '体验与核心 GDD、系统规则、内容设计 Wiki 与具体实体库',
    match: p => p.startsWith('workspaces/gameplay-content/') && !isArchivedDoc(p),
  },
  {
    id: 'world-narrative',
    title: '世界与叙事',
    rootPath: 'workspaces/world-narrative',
    description: '世界观核心总纲 Wiki 与叙事/设定条目',
    match: p => p.startsWith('workspaces/world-narrative/') && !isArchivedDoc(p),
  },
  {
    id: 'audiovisual-interaction',
    title: '视听与交互',
    rootPath: 'workspaces/audiovisual-interaction',
    description: '美术资产基准、通用 UI 标准、页面交互规格与审稿台账',
    match: p => p.startsWith('workspaces/audiovisual-interaction/') && !isArchivedDoc(p),
  },
  {
    id: 'demo-planning',
    title: 'Demo 策划与统筹',
    rootPath: 'workspaces/demo-planning',
    description: '可玩 Demo 架构蓝图、体验标尺、流程剧本与交付总台账',
    match: p => p.startsWith('workspaces/demo-planning/') && !isArchivedDoc(p),
  },
  {
    id: 'engineering-tools',
    title: '工程与工具',
    rootPath: 'workspaces/engineering-tools',
    description: '工程入口、本地审阅工作台与自动化工具说明',
    match: p => p.startsWith('workspaces/engineering-tools/') && !isArchivedDoc(p),
  },
  {
    id: 'core-governance',
    title: '项目入口与治理契约',
    rootPath: '',
    description: '根入口、AI 协作契约、版本基准、职责合同、流程、结构决定与 9 份统一模板',
    match: p => ['README.md', 'AGENTS.md', 'CONTEXT.md', 'workspaces/README.md', 'docs/development/README.md'].includes(p) ||
      p.startsWith('docs/governance/') || p.startsWith('docs/templates/'),
  },
];

const compareText = (a, b) => a.localeCompare(b, 'zh-CN', { numeric: true });

function toTreeLeaf(doc) {
  return {
    path: doc.path,
    name: path.posix.basename(doc.path),
    title: doc.title,
    summary: doc.summary || '',
    recent_change_summary: doc.recent_change_summary || '',
    recent_change_source: doc.recent_change_source || 'fallback',
    recent_change_date: doc.recent_change_date || doc.updated || '未标注',
    updated: doc.updated || '未标注',
    status: doc.status || '未标注',
    review: doc.review || '未标注',
    reviewed: doc.reviewed || '',
    review_note: doc.review_note || '',
    kind: doc.kind || 'record',
    subtype: doc.subtype || '',
    wiki_line: doc.wiki_line || '',
    wiki_order: doc.wiki_order || '',
    purpose: doc.purpose || 'guides',
    change_record: doc.change_record || '',
  };
}

function buildDirectoryTree(docs, rootPath) {
  const rootNode = { name: rootPath || '.', path: rootPath, files: [], folders: new Map() };
  const prefix = rootPath ? `${rootPath}/` : '';
  for (const doc of docs) {
    const relative = prefix && doc.path.startsWith(prefix) ? doc.path.slice(prefix.length) : doc.path;
    const parts = relative.split('/');
    parts.pop();
    let current = rootNode;
    let walked = rootPath;
    for (const part of parts) {
      walked = walked ? `${walked}/${part}` : part;
      if (!current.folders.has(part)) {
        current.folders.set(part, { name: part, path: walked, files: [], folders: new Map() });
      }
      current = current.folders.get(part);
    }
    current.files.push(toTreeLeaf(doc));
  }
  function finalize(node) {
    const files = node.files.sort((a, b) => {
      const aReadme = a.name.toLowerCase() === 'readme.md' ? 0 : 1;
      const bReadme = b.name.toLowerCase() === 'readme.md' ? 0 : 1;
      return aReadme - bReadme || compareText(a.name, b.name);
    });
    const folders = [...node.folders.values()]
      .sort((a, b) => compareText(a.name, b.name))
      .map(finalize);
    const docCount = files.length + folders.reduce((sum, child) => sum + child.docCount, 0);
    return { name: node.name, path: node.path, docCount, files, folders };
  }
  return finalize(rootNode);
}

export function buildPrimaryTree(documents) {
  const matched = new Set();
  const sections = primaryMapSections.map(definition => {
    const docs = documents.filter(doc => definition.match(doc.path));
    for (const doc of docs) matched.add(doc.path);
    const tree = buildDirectoryTree(docs, definition.rootPath);
    return {
      id: definition.id,
      title: definition.title,
      rootPath: definition.rootPath,
      description: definition.description,
      docCount: tree.docCount,
      tree,
    };
  });
  const otherWorkspaceDocs = documents.filter(doc =>
    doc.path.startsWith('workspaces/') && !isArchivedDoc(doc.path) && !matched.has(doc.path));
  if (otherWorkspaceDocs.length) {
    const tree = buildDirectoryTree(otherWorkspaceDocs, 'workspaces');
    sections.push({
      id: 'other-workspaces',
      title: '其他工作区文档',
      rootPath: 'workspaces',
      description: 'workspaces/ 下未归入固定分组的现行主要文档',
      docCount: tree.docCount,
      tree,
    });
  }
  const archivedDocs = documents.filter(doc => isArchivedDoc(doc.path));
  const archivedTree = buildDirectoryTree(archivedDocs, '');
  const activeDocs = sections.flatMap(section => collectTreeFiles(section.tree));
  return {
    totalActive: activeDocs.length,
    totalArchived: archivedDocs.length,
    registeredRecentCount: activeDocs.filter(doc => doc.recent_change_source === 'metadata').length,
    recordBackedRecentCount: activeDocs.filter(doc => doc.recent_change_source === 'change_record').length,
    fallbackRecentCount: activeDocs.filter(doc => doc.recent_change_source === 'fallback').length,
    sections,
    archived: {
      id: 'archived',
      title: '已归档历史文档与任务',
      rootPath: '',
      description: '历史任务、归档目录与按清单原位保留的美术旧稿，默认折叠。',
      docCount: archivedTree.docCount,
      tree: archivedTree,
    },
  };
}

export function buildNatureCatalog(documents) {
  const activeDocs = documents.filter(doc => !isArchivedDoc(doc.path));
  const archivedDocs = documents.filter(doc => isArchivedDoc(doc.path));
  const groups = kindDefinitions.map(def => {
    const matched = activeDocs.filter(doc => doc.kind === def.id);
    const bySubtype = new Map();
    for (const doc of matched) {
      const sub = doc.subtype || 'general';
      if (!bySubtype.has(sub)) bySubtype.set(sub, []);
      bySubtype.get(sub).push(toTreeLeaf(doc));
    }
    const subtypes = [...bySubtype.entries()]
      .map(([sub, items]) => ({
        id: sub,
        label: subtypeLabels[sub] || (sub === 'general' ? '通用条目' : sub),
        docCount: items.length,
        docs: items.sort((a, b) => {
          const ao = Number(a.wiki_order || 9999), bo = Number(b.wiki_order || 9999);
          return ao - bo || compareText(a.path, b.path);
        }),
      }))
      .sort((a, b) => compareText(a.id, b.id));
    return {
      id: def.id,
      label: def.label,
      description: def.description,
      docCount: matched.length,
      subtypes,
    };
  });
  return {
    totalActive: activeDocs.length,
    totalArchived: archivedDocs.length,
    groups,
    archivedCount: archivedDocs.length,
  };
}

export function buildWikiLines(documents) {
  const activeDocs = documents.filter(doc => !isArchivedDoc(doc.path) && doc.wiki_line);
  return wikiLineDefinitions.map(line => {
    const items = activeDocs
      .filter(doc => doc.wiki_line === line.id)
      .sort((a, b) => {
        const ao = Number(a.wiki_order || 9999), bo = Number(b.wiki_order || 9999);
        return ao - bo || compareText(a.path, b.path);
      })
      .map(doc => ({
        ...toTreeLeaf(doc),
        isWikiRoot: doc.kind === 'wiki' || doc.kind === 'standard',
      }));
    return {
      ...line,
      docCount: items.length,
      items,
    };
  });
}

function collectTreeFiles(node) {
  return [...node.files, ...node.folders.flatMap(collectTreeFiles)];
}

const sourceText = { metadata: '已登记', change_record: '修改记录', fallback: '待补摘要' };

export function formatPrimaryMapMarkdown(primaryTree, { area = '', includeArchived = false } = {}) {
  const lines = [
    '# Bloodletting · 文档全景地图（按工作区 · 实时源文件派生）',
    '',
    `现行主要文档：${primaryTree.totalActive} 份（已登记 recent_change：${primaryTree.registeredRecentCount}｜关联修改记录：${primaryTree.recordBackedRecentCount}｜待补摘要：${primaryTree.fallbackRecentCount}）；已归档：${primaryTree.totalArchived} 份。`,
    '',
  ];
  const sections = area ? primaryTree.sections.filter(s => s.id === area) : primaryTree.sections;
  function renderNode(node, depth) {
    const indent = '  '.repeat(depth);
    for (const file of node.files) {
      const reviewTag = file.review === '不适用' ? file.status : `${file.status}/${file.review}`;
      const natureTag = file.subtype ? `${kindLabels[file.kind] || file.kind}/${subtypeLabels[file.subtype] || file.subtype}` : (kindLabels[file.kind] || file.kind);
      lines.push(`${indent}- \`${file.path}\` — **${file.title}** (${natureTag}) [${reviewTag} · ${file.updated}]`);
      lines.push(`${indent}  - 主要内容：${file.summary || '未填写摘要'}`);
      lines.push(`${indent}  - 最近修改（${sourceText[file.recent_change_source] || '待补摘要'} · ${file.recent_change_date}）：${file.recent_change_summary}`);
      if (file.review_note) lines.push(`${indent}  - 审阅意见：${clampRecentChange(file.review_note, 160)}`);
    }
    for (const folder of node.folders) {
      lines.push(`${indent}- \`${folder.path}/\`（${folder.docCount} 份）`);
      renderNode(folder, depth + 1);
    }
  }
  for (const section of sections) {
    lines.push(`## ${section.title}${section.rootPath ? ` (\`${section.rootPath}/\`)` : ''} · ${section.docCount} 份`);
    lines.push('');
    if (!section.docCount) lines.push('- （暂无文档）');
    else renderNode(section.tree, 0);
    lines.push('');
  }
  if (includeArchived && primaryTree.archived?.docCount) {
    lines.push(`## ${primaryTree.archived.title} · ${primaryTree.archived.docCount} 份`);
    lines.push('');
    renderNode(primaryTree.archived.tree, 0);
    lines.push('');
  }
  return lines.join('\n').trimEnd() + '\n';
}

export function formatNatureMapMarkdown(natureCatalog, { kind = '' } = {}) {
  const lines = [
    '# Bloodletting · 文档性质分类地图（八大性质 · 实时源文件派生）',
    '',
    `现行活跃文档：${natureCatalog.totalActive} 份（已归档历史文档：${natureCatalog.totalArchived} 份，已隔离）。`,
    '',
  ];
  const groups = kind ? natureCatalog.groups.filter(g => g.id === kind) : natureCatalog.groups;
  for (const group of groups) {
    lines.push(`## ${group.label} (\`kind: ${group.id}\`) · ${group.docCount} 份`);
    lines.push('');
    if (!group.docCount) {
      lines.push('- （暂无文档）');
    } else {
      for (const sub of group.subtypes) {
        lines.push(`### ${sub.label} (\`${sub.id}\`) · ${sub.docCount} 份`);
        for (const doc of sub.docs) {
          lines.push(`- \`${doc.path}\` — **${doc.title}** [${doc.updated}]`);
          lines.push(`  - 主要内容：${doc.summary || '未填写摘要'}`);
          lines.push(`  - 最近修改：${doc.recent_change_summary}`);
        }
        lines.push('');
      }
    }
    lines.push('');
  }
  return lines.join('\n').trimEnd() + '\n';
}

export function formatWikiLinesMarkdown(wikiLines, { wiki = '' } = {}) {
  const lines = ['# Bloodletting · 五条人类主线 Wiki 阅读目录', ''];
  const selected = wiki ? wikiLines.filter(w => w.id === wiki) : wikiLines;
  for (const line of selected) {
    lines.push(`## ${line.title} (\`wiki_line: ${line.id}\`) · ${line.docCount} 篇`);
    lines.push('');
    lines.push(line.description);
    lines.push('');
    if (!line.items.length) {
      lines.push('- （暂无已挂载文档）');
    } else {
      for (let i = 0; i < line.items.length; i++) {
        const item = line.items[i];
        const tag = kindLabels[item.kind] || item.kind;
        lines.push(`${i + 1}. \`${item.path}\` — **${item.title}** (${tag})`);
      }
    }
    lines.push('');
  }
  return lines.join('\n').trimEnd() + '\n';
}

export function formatReviewNotesMarkdown(documents, { includeArchived = false } = {}) {
  const pool = (documents || []).filter(d => includeArchived || !isArchivedDoc(d.path));
  const noted = pool.filter(d => String(d.review_note || '').trim()).sort((a, b) => compareText(a.path, b.path));
  const pendingCount = pool.filter(d => d.review === '待审阅').length;
  const approvedCount = pool.filter(d => d.review === '已通过').length;
  const lines = [
    '# Bloodletting · 工作台审阅意见汇总',
    '',
    `统计范围：现行文档 ${pool.length} 份（已通过 ${approvedCount}｜待审阅 ${pendingCount}｜含审阅意见 ${noted.length} 份）。`,
    '',
  ];
  if (!noted.length) {
    lines.push('当前暂无已登记的审阅意见。');
    return `${lines.join('\n')}\n`;
  }
  for (const doc of noted) {
    const tag = kindLabels[doc.kind] || doc.kind;
    const revDate = doc.reviewed ? ` · 确认 ${doc.reviewed}` : '';
    lines.push(`## \`${doc.path}\` — ${doc.title}`);
    lines.push('');
    lines.push(`- 审阅状态：**${doc.review}**${revDate}｜性质：${tag}`);
    lines.push('- 审阅意见：');
    for (const noteLine of String(doc.review_note).split('\n')) {
      lines.push(noteLine ? `  > ${noteLine}` : '  >');
    }
    lines.push('');
  }
  return `${lines.join('\n').trimEnd()}\n`;
}

export async function workspaceCatalog(base) {
  const areas = await Promise.all(areaDefinitions.map(async definition => {
    const directory = `workspaces/${definition.id}`;
    const groups = await Promise.all(definition.folders.map(folder => inventory(base, `${directory}/${folder}`)));
    return { ...definition, path: directory, entry: `${directory}/README.md`, groups };
  }));
  return {
    areas,
    demoPlanning: await inventory(base, 'workspaces/demo-planning'),
    prototypes: await inventory(base, 'prototypes'),
    purposes: purposeLabels,
    kindDefinitions,
    kindLabels,
    subtypeLabels,
    wikiLineDefinitions,
  };
}
