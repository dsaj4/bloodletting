const $ = selector => document.querySelector(selector);
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const docHref = file => `#doc=${encodeURIComponent(file)}`;
const EXPECTED_SERVER_VERSION = '2026-12-08-v1';
const REVIEW_STATES = ['待审阅', '已通过', '不适用'];
const labels = {
  overview: '项目总览', map: '文档全景地图', wiki: 'Wiki 主线连读', workspaces: '主要工作区',
  materials: '辅助资料', tasks: '任务进度', documents: '文档审阅', baseline: '版本基准', explorations: '探索方向',
};
const fallbackKindDefs = [
  { id: 'standard', label: '规范与契约', description: 'AI 协作约定、文档职责合同、版本基准、结构决定、统一模板与通用 UI 标准' },
  { id: 'wiki', label: '设计 Wiki', description: '供人类顺主线审查阅读的综合设计教科书、领域总纲与核心世界观手册' },
  { id: 'rule', label: '玩法规则', description: '单个游戏系统的权威底层硬规则，结构统一、供 Agent 单点直读' },
  { id: 'content', label: '具体内容设计', description: '具体游戏实体卡片（物品、配方、关卡、Demo 配置、核心词典与世界设定条目）' },
  { id: 'spec', label: '视听与工程规格', description: '页面 UI 交互规格、美术/音频技术方案、工程架构蓝图与工具说明' },
  { id: 'proposal', label: '提案与探索', description: '尚未采纳的机制变更提案与独立探索方向' },
  { id: 'record', label: '记录与登记', description: '任务单、过程变更记录、推演验算、审稿台账、交付总表与竞品参考' },
  { id: 'index', label: '目录索引', description: '根入口、工作区与分区导航页，不维护规则或内容正文' },
];
const fallbackKindLabels = {
  ...Object.fromEntries(fallbackKindDefs.map(k => [k.id, k.label])),
  framework: '框架约定', decision: '结构决定', baseline: '版本基准', task: '任务记录', guide: '阅读入口', document: '文档',
};
const fallbackWikiDefs = [
  { id: 'rules', title: '主线一 · 核心玩法与系统规则全书', shortTitle: '玩法与规则', description: '从体验定位与核心 GDD 出发，按游戏推进顺序连读各权威系统规则。' },
  { id: 'content', title: '主线二 · 内容设计 Wiki 与实体内容库', shortTitle: '内容设计库', description: '以内容设计 Wiki 为总纲，顺次串联核心词典、物品、配方、关卡与推演记录。' },
  { id: 'world', title: '主线三 · 世界观与叙事全书', shortTitle: '世界与叙事', description: '通读世界观核心总纲、历史因果、组织势力与基础叙事设定。' },
  { id: 'audiovisual', title: '主线四 · 视听、UI 与交互设计全书', shortTitle: '视听与 UI', description: '先读美术基准，再查实体与法术画法、源件及改稿方法。历史方案在归档中查阅。' },
  { id: 'demo', title: '主线五 · Demo 统筹与体验蓝图', shortTitle: 'Demo 蓝图', description: '通读 Demo 工程骨架、体验质感标尺、流程剧本与交付总台账。' },
];
const recentSourceMeta = {
  metadata: { label: '已登记', cls: 'green' },
  change_record: { label: '修改记录', cls: '' },
  fallback: { label: '待补摘要', cls: 'amber' },
};
const icons = {
  overview: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  map: '<rect x="3" y="4" width="6" height="5" rx="1"/><rect x="14" y="3" width="7" height="4" rx="1"/><rect x="14" y="10" width="7" height="4" rx="1"/><rect x="14" y="17" width="7" height="4" rx="1"/><path d="M9 6.5h2.5v12.5H14M11.5 12H14M11.5 5H14"/>',
  wiki: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M9 8h7M9 12h5"/>',
  workspaces: '<path d="M3 6h7l2 2h9v12H3zM3 6V3h7l2 3"/>',
  materials: '<path d="M5 3h14v18H5zM8 8h8M8 12h8M8 16h5"/>',
  tasks: '<rect x="5" y="4" width="15" height="17" rx="2"/><path d="M9 2h7v4H9zM9 11h7M9 16h5"/>',
  documents: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>',
  baseline: '<circle cx="7" cy="5" r="2"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="9" r="2"/><path d="M7 7v10M7 14c8 0 11-1 11-3"/>',
  explorations: '<path d="m12 3 8 17H4zM8 12h8"/><circle cx="12" cy="16" r="1"/>',
};
let data = null, search = '', filter = 'all', taskFilter = 'all', showArchivedTasks = false, kind = 'all', purpose = 'all', raw = false, failure = '', busy = false;
let mapMode = 'workspace', mapArea = 'all', mapKind = 'all', mapArchived = false, mapExpanded = true;
let activeWikiLine = 'rules', activeWikiDoc = '', wikiInlinePreview = false;
let selectedDocPath = '', docInlinePreview = false;
let reviewModalPath = '', reviewModalQueue = [], reviewModalContext = '', reviewModalDirty = false, reviewSaving = false;
let openMode = 'local';
try {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('bloodletting-open-mode') : null;
  if (saved === 'local' || saved === 'browser') openMode = saved;
} catch { /* ignore storage restrictions */ }

const reviewOrder = [
  'AGENTS.md', 'docs/governance/document-contract.md', 'docs/governance/collaboration.md',
  'docs/governance/workspace-workflow.md', 'docs/governance/baseline.md',
  'docs/governance/decisions/0001-workspace-foundation.md',
  'workspaces/README.md', 'README.md',
];

function kindLabel(k) { return data?.kindLabels?.[k] || fallbackKindLabels[k] || k || '文档'; }
function subtypeLabel(s) { return s ? (data?.subtypeLabels?.[s] || s) : ''; }
function isArchivedEntry(doc) { return doc.archived || /(?:^|\/)archive\//.test(doc.path || ''); }

function deriveClientWikiLines(documents) {
  const active = (documents || []).filter(d => !isArchivedEntry(d) && d.wiki_line);
  return fallbackWikiDefs.map(def => {
    const items = active
      .filter(d => d.wiki_line === def.id)
      .sort((a, b) => Number(a.wiki_order || 9999) - Number(b.wiki_order || 9999) || a.path.localeCompare(b.path))
      .map(d => ({ ...d, isWikiRoot: d.kind === 'wiki' || d.kind === 'standard' }));
    return { ...def, docCount: items.length, items };
  });
}

function deriveClientNatureCatalog(documents) {
  const active = (documents || []).filter(d => !isArchivedEntry(d));
  const archived = (documents || []).filter(d => isArchivedEntry(d));
  const groups = fallbackKindDefs.map(def => {
    const matched = active.filter(d => d.kind === def.id);
    const bySub = new Map();
    for (const d of matched) {
      const sub = d.subtype || 'general';
      if (!bySub.has(sub)) bySub.set(sub, []);
      bySub.get(sub).push(d);
    }
    const subtypes = [...bySub.entries()].map(([id, docs]) => ({
      id, label: subtypeLabel(id) || (id === 'general' ? '通用条目' : id), docCount: docs.length,
      docs: docs.sort((a, b) => Number(a.wiki_order || 9999) - Number(b.wiki_order || 9999) || a.path.localeCompare(b.path)),
    }));
    return { ...def, docCount: matched.length, subtypes };
  });
  return { totalActive: active.length, totalArchived: archived.length, groups, archivedCount: archived.length };
}

function normalizeWorkspaceData(payload) {
  if (!payload) return payload;
  if (!Array.isArray(payload.wikiLines) || !payload.wikiLines.length) {
    payload.wikiLines = deriveClientWikiLines(payload.documents);
  }
  if (!payload.natureCatalog) {
    payload.natureCatalog = deriveClientNatureCatalog(payload.documents);
  }
  if (!Array.isArray(payload.archivedTasks)) {
    payload.archivedTasks = (payload.documents || []).filter(d => /^docs\/development\/archive\/tasks\/[^/]+\/task\.md$/.test(d.path));
  }
  return payload;
}

function staleServerBanner() {
  if (!data?.serverVersion || data.serverVersion !== EXPECTED_SERVER_VERSION) {
    if (data && Object.hasOwn(data, 'generatedAt') && data.serverVersion !== EXPECTED_SERVER_VERSION) {
      return `<div class="error-banner"><strong>检测到后台仍在运行旧版工作台服务端</strong>：当前页面已更新，但旧服务端缺少最新「本机 MD 阅读器直开」与「轻量审阅保存」接口。请关闭旧的 <code>Bloodletting Workbench</code> 终端窗口，或直接重新双击根目录 <code>启动工作台.cmd</code>（将自动避开旧端口并加载最新版）。</div>`;
    }
  }
  return '';
}

function natureBadge(doc) {
  const k = kindLabel(doc.kind);
  const s = subtypeLabel(doc.subtype);
  const cls = ['wiki', 'rule'].includes(doc.kind) ? 'kind-tag green' : ['standard', 'spec'].includes(doc.kind) ? 'kind-tag blue' : doc.kind === 'content' ? 'kind-tag gold' : 'kind-tag';
  return `<span class="badge ${cls}">${escapeHtml(s ? `${k} · ${s}` : k)}</span>`;
}
function orderedDocuments() {
  return [...(data.documents || [])].sort((a, b) => {
    const ai = reviewOrder.indexOf(a.path), bi = reviewOrder.indexOf(b.path);
    return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi) || a.path.localeCompare(b.path);
  });
}
function pending() { return orderedDocuments().filter(d => !d.archived && d.review === '待审阅'); }
function approved() { return orderedDocuments().filter(d => !d.archived && d.review === '已通过'); }
function noted() { return orderedDocuments().filter(d => !d.archived && String(d.review_note || '').trim()); }
function reviewTriggerBtn(doc) {
  const hasNote = Boolean(String(doc?.review_note || '').trim());
  return `<button type="button" class="mini-action review-trigger ${hasNote ? 'has-note' : ''}" data-review-doc="${escapeHtml(doc.path)}" title="${hasNote ? '查看或修改审阅状态与意见' : '修改审阅状态或添加审阅意见'}">${hasNote ? '审阅 · 有意见' : '审阅'}</button>`;
}
function reviewNoteStrip(doc, extraCls = '') {
  const note = String(doc?.review_note || '').trim();
  if (!note) return '';
  return `<div class="review-note-strip ${extraCls}"><strong>审阅意见</strong>${escapeHtml(note)}</div>`;
}
function getFilteredDocumentList() {
  const query = search.toLocaleLowerCase();
  return orderedDocuments().filter(d =>
    (filter !== 'pending' || (!d.archived && d.review === '待审阅')) &&
    (filter !== 'approved' || (!d.archived && d.review === '已通过')) &&
    (filter !== 'noted' || (!d.archived && Boolean(String(d.review_note || '').trim()))) &&
    (filter !== 'active' || !d.archived) &&
    (kind === 'all' || d.kind === kind) &&
    (purpose === 'all' || d.purpose === purpose) &&
    (!query || `${d.title} ${d.path} ${d.summary || ''} ${d.recent_change_summary || ''} ${d.review_note || ''} ${d.body} ${d.status} ${kindLabel(d.kind)} ${subtypeLabel(d.subtype)}`.toLocaleLowerCase().includes(query)));
}
function collectTreePaths(node) {
  return [...(node?.files || []).map(f => f.path), ...(node?.folders || []).flatMap(collectTreePaths)];
}
function resolveReviewQueue(filePath) {
  const current = route();
  const query = search.trim().toLocaleLowerCase();
  let paths = [];
  let label = '';
  if (current.page === 'documents') {
    paths = getFilteredDocumentList().map(d => d.path);
    const filterName = { all: '全部文档', active: '仅现行', pending: '待审阅', noted: '有审阅意见', approved: '已通过' }[filter] || '当前列表';
    label = `文档审阅 · ${filterName}`;
  } else if (current.page === 'wiki') {
    const line = (data.wikiLines || []).find(l => l.id === activeWikiLine) || data.wikiLines?.[0];
    paths = (line?.items || []).map(i => i.path);
    label = line ? `Wiki 主线 · ${line.shortTitle}` : 'Wiki 主线';
  } else if (current.page === 'map') {
    if (mapMode === 'nature' && data.natureCatalog) {
      paths = data.natureCatalog.groups
        .filter(g => mapKind === 'all' || g.id === mapKind)
        .flatMap(g => g.subtypes.flatMap(sub => (!query ? sub.docs : sub.docs.filter(d =>
          `${d.path} ${d.title} ${d.summary} ${d.recent_change_summary} ${d.review_note || ''} ${d.status} ${d.review} ${g.label} ${sub.label}`.toLocaleLowerCase().includes(query)))))
        .map(d => d.path);
      label = mapKind === 'all' ? '全景地图 · 八大性质' : `全景地图 · ${kindLabel(mapKind)}`;
    } else if (data.primaryTree) {
      const visible = data.primaryTree.sections
        .filter(s => mapArea === 'all' || s.id === mapArea)
        .map(s => filterTree(s.tree, query));
      paths = visible.flatMap(collectTreePaths);
      if (mapArchived && data.primaryTree.archived?.docCount) {
        paths.push(...collectTreePaths(filterTree(data.primaryTree.archived.tree, query)));
      }
      label = '全景地图 · 工作区';
    }
  } else if (current.page === 'overview') {
    const pend = pending().map(d => d.path);
    paths = pend.includes(filePath) ? pend : orderedDocuments().filter(d => !d.archived).map(d => d.path);
    label = pend.includes(filePath) ? '等待审阅队列' : '现行文档';
  } else {
    paths = orderedDocuments().filter(d => !d.archived).map(d => d.path);
    label = '现行文档';
  }
  const unique = [...new Set(paths)];
  if (filePath && !unique.includes(filePath)) unique.unshift(filePath);
  return { paths: unique, label };
}
function reviewEditor(doc, { inModal = false, hasNext = false } = {}) {
  if (!doc) return '';
  const currentState = REVIEW_STATES.includes(doc.review) ? doc.review : '待审阅';
  const note = String(doc.review_note || '');
  const charCount = [...note].length;
  const stateBtns = REVIEW_STATES.map(state => `<button type="button" class="review-state-btn ${currentState === state ? 'active' : ''}" data-review-state="${escapeHtml(state)}" aria-pressed="${currentState === state ? 'true' : 'false'}">${escapeHtml(state)}</button>`).join('');
  const approveQuick = currentState !== '已通过'
    ? `<button type="button" class="review-approve-btn" data-review-approve>${hasNext ? '通过并下一篇 →' : '直接标为已通过 ✓'}</button>`
    : '';
  const saveNextBtn = inModal && hasNext
    ? '<button type="button" class="review-approve-btn" data-review-save-next>保存并下一篇 →</button>'
    : '';
  return `<div class="review-panel" data-review-form="${escapeHtml(doc.path)}" data-selected-review="${escapeHtml(currentState)}">
    <div class="review-panel-head">
      <div class="review-panel-title"><span>轻量审阅</span><span class="review-panel-hint">${doc.reviewed ? `已记确认日期 ${escapeHtml(doc.reviewed)}` : '标为「已通过」时自动写入今日确认日期'}</span><span class="review-dirty-tag" data-review-dirty hidden>未保存</span></div>
      <div class="review-state-group" role="group" aria-label="审阅状态">${stateBtns}</div>
    </div>
    <textarea class="review-textarea" data-review-input maxlength="2000" placeholder="填写审阅结论、修改意见或拍板结果（支持多行，将直接写入文档 YAML 的 review_note；Ctrl+Enter 快速保存，Alt+←/→ 切换上下篇）…">${escapeHtml(note)}</textarea>
    <div class="review-panel-foot">
      <span class="review-panel-hint" data-review-count>${charCount} / 2000 · 仅修改 YAML 审阅字段，不触碰正文</span>
      <div class="review-panel-actions">
        ${note ? '<button type="button" class="review-ghost-btn" data-review-clear>清空意见</button>' : ''}
        ${inModal ? '<button type="button" class="review-ghost-btn" data-review-close>关闭</button>' : ''}
        ${approveQuick}
        ${saveNextBtn}
        <button type="button" class="review-save-btn" data-review-save>保存审阅</button>
      </div>
    </div>
  </div>`;
}
function renderReviewModal() {
  const modal = $('#review-modal');
  if (!modal) return;
  if (!reviewModalPath || !data) {
    modal.hidden = true;
    modal.innerHTML = '';
    return;
  }
  const doc = (data.documents || []).find(d => d.path === reviewModalPath);
  if (!doc) {
    reviewModalPath = '';
    reviewModalQueue = [];
    reviewModalDirty = false;
    modal.hidden = true;
    modal.innerHTML = '';
    return;
  }
  if (!reviewModalQueue.includes(doc.path)) reviewModalQueue = [doc.path];
  const idx = reviewModalQueue.indexOf(doc.path);
  const prevPath = idx > 0 ? reviewModalQueue[idx - 1] : '';
  const nextPath = idx >= 0 && idx < reviewModalQueue.length - 1 ? reviewModalQueue[idx + 1] : '';
  const prevDoc = prevPath ? (data.documents || []).find(d => d.path === prevPath) : null;
  const nextDoc = nextPath ? (data.documents || []).find(d => d.path === nextPath) : null;
  modal.hidden = false;
  modal.innerHTML = `<div class="review-modal-dialog" data-review-dialog>
    <div class="review-modal-nav">
      <button type="button" class="review-nav-btn" data-review-nav="prev" ${prevDoc ? '' : 'disabled'} title="${prevDoc ? `上一篇：${escapeHtml(prevDoc.title)} (Alt+←)` : '已是第一篇'}">← 上一篇</button>
      <div class="review-modal-pos">
        <strong>${idx + 1} / ${reviewModalQueue.length}</strong>
        ${reviewModalContext ? `<span>${escapeHtml(reviewModalContext)}</span>` : ''}
      </div>
      <button type="button" class="review-nav-btn" data-review-nav="next" ${nextDoc ? '' : 'disabled'} title="${nextDoc ? `下一篇：${escapeHtml(nextDoc.title)} (Alt+→)` : '已是最后一篇'}">下一篇 →</button>
    </div>
    <div class="review-modal-head">
      <div>
        <div class="review-modal-meta">${natureBadge(doc)}${badge(doc.status)}${doc.review !== '不适用' ? badge(doc.review) : ''}</div>
        <h2>${escapeHtml(doc.title)}</h2>
        <code>${escapeHtml(doc.path)}</code>
      </div>
      <button type="button" class="review-modal-close" data-review-close aria-label="关闭审阅窗">×</button>
    </div>
    ${doc.summary ? `<div class="review-modal-summary">${escapeHtml(doc.summary)}</div>` : ''}
    <div class="review-modal-meta">
      <button type="button" class="primary-open-btn" data-force-local="${escapeHtml(doc.path)}">在本机 MD 打开 ↗</button>
      <button type="button" class="mini-action" data-preview-doc="${escapeHtml(doc.path)}">页内预览正文</button>
      ${doc.wiki_line ? `<a class="map-wiki-link" href="#wiki=${encodeURIComponent(doc.wiki_line)}&doc=${encodeURIComponent(doc.path)}" data-review-close>所属 Wiki 主线 ↗</a>` : ''}
    </div>
    ${reviewEditor(doc, { inModal: true, hasNext: Boolean(nextDoc) })}
  </div>`;
  const textarea = modal.querySelector?.('[data-review-input]');
  if (textarea?.focus) textarea.focus();
}
function openReviewModal(filePath, customQueue = null, customLabel = '') {
  if (!filePath || !data) return;
  const resolved = customQueue ? { paths: customQueue, label: customLabel } : resolveReviewQueue(filePath);
  reviewModalQueue = resolved.paths.length ? resolved.paths : [filePath];
  reviewModalContext = resolved.label;
  reviewModalPath = filePath;
  reviewModalDirty = false;
  selectedDocPath = filePath;
  renderReviewModal();
}
function stepReviewModal(delta) {
  if (!reviewModalPath || !reviewModalQueue.length) return false;
  const idx = reviewModalQueue.indexOf(reviewModalPath);
  const nextIdx = idx + delta;
  if (nextIdx < 0 || nextIdx >= reviewModalQueue.length) return false;
  if (reviewModalDirty && typeof confirm === 'function') {
    if (!confirm('当前文档有未保存的审阅修改，确定放弃修改并切换吗？')) return false;
  }
  const targetPath = reviewModalQueue[nextIdx];
  reviewModalPath = targetPath;
  reviewModalDirty = false;
  selectedDocPath = targetPath;
  if (route().page === 'wiki') activeWikiDoc = targetPath;
  if (route().file && typeof history !== 'undefined' && history.replaceState) {
    try { history.replaceState(null, '', docHref(targetPath)); } catch { /* ignore */ }
  }
  render();
  return true;
}
function closeReviewModal() {
  if (!reviewModalPath) return;
  reviewModalPath = '';
  reviewModalQueue = [];
  reviewModalContext = '';
  reviewModalDirty = false;
  renderReviewModal();
}
async function submitReviewUpdate(formEl, forcedState = '', { advance = false } = {}) {
  if (!formEl || reviewSaving) return false;
  const filePath = formEl.dataset.reviewForm;
  const state = forcedState || formEl.dataset.selectedReview || '待审阅';
  const input = formEl.querySelector?.('[data-review-input]');
  const note = input ? input.value : '';
  reviewSaving = true;
  const buttons = [...(formEl.querySelectorAll?.('button') || [])];
  for (const btn of buttons) btn.disabled = true;
  try {
    const response = await fetch('/api/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: filePath, review: state, review_note: note }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 405 || response.status === 404) {
        toast(result.error || '当前为旧版服务端，请重新双击「启动工作台.cmd」以启用轻量审阅保存');
      } else {
        toast(result.error || '保存审阅记录失败');
      }
      return false;
    }
    reviewModalDirty = false;
    if (advance && reviewModalPath && reviewModalQueue.length) {
      const idx = reviewModalQueue.indexOf(reviewModalPath);
      if (idx >= 0 && idx < reviewModalQueue.length - 1) {
        const nextPath = reviewModalQueue[idx + 1];
        reviewModalPath = nextPath;
        selectedDocPath = nextPath;
        if (route().page === 'wiki') activeWikiDoc = nextPath;
      }
    }
    await refresh(false);
    const noteFlag = result.review_note ? '（含审阅意见）' : '';
    toast(`已保存审阅：${result.review}${noteFlag}`);
    return true;
  } catch {
    toast('无法连接本地工作台服务，保存失败');
    return false;
  } finally {
    reviewSaving = false;
    for (const btn of buttons) btn.disabled = false;
  }
}
async function copyReviewNotesSummary() {
  try {
    const response = await fetch('/api/review-notes?format=markdown', { cache: 'no-store' });
    if (!response.ok) throw new Error('export failed');
    const text = await response.text();
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      toast('已复制全部审阅意见汇总（Markdown），可直接粘贴给 AI 处理');
    } else {
      toast('浏览器限制剪贴板访问，请点击「导出汇总 ↗」查看复制');
    }
  } catch {
    toast('获取审阅意见汇总失败，请确认服务端已升级至最新版');
  }
}
function badge(value) {
  const color = ['待审阅', '草案', '新基准未建立', '暂缓', '待拍板'].includes(value) ? 'amber' : ['进行中', '已完成', '已确认方向', '已通过', '生效', '现行设计基准（初稿整合版）', '现行基准', '现行制作基准'].includes(value) ? 'green' : '';
  return `<span class="badge ${color}">${escapeHtml(value)}</span>`;
}
function recentTag(doc) {
  const info = recentSourceMeta[doc.recent_change_source] || recentSourceMeta.fallback;
  const date = doc.recent_change_date || doc.updated || '未标注';
  return `<span class="badge recent-source ${info.cls}">${info.label} · ${escapeHtml(date)}</span>`;
}
function docAttrs(filePath) {
  return `href="${docHref(filePath)}" data-open-doc="${escapeHtml(filePath)}"`;
}
function syncModeToggle() {
  const box = $('#open-mode-toggle');
  if (!box) return;
  for (const btn of box.querySelectorAll?.('[data-open-mode]') || []) {
    const active = btn.dataset.openMode === openMode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  }
}
async function openInLocalReader(filePath) {
  if (!filePath) return;
  try {
    const response = await fetch('/api/open', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: filePath }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 405 || response.status === 404) {
        toast('当前为旧版服务端，请重新双击「启动工作台.cmd」以启用本机 MD 阅读器直开');
      } else {
        toast(result.error || '本机打开失败，请检查服务端状态');
      }
      return false;
    }
    toast(`已在本机 MD 阅读器打开：${result.title || filePath}`);
    return true;
  } catch {
    toast('无法连接本地工作台服务，请确认服务正在运行');
    return false;
  }
}

function route() {
  const hash = location.hash.slice(1);
  if (hash.startsWith('area=')) { try { return { page: 'workspaces', area: decodeURIComponent(hash.slice(5)) }; } catch { return { page: 'workspaces', area: '' }; } }
  if (hash.startsWith('map=')) { try { return { page: 'map', area: decodeURIComponent(hash.slice(4)), mode: 'workspace' }; } catch { return { page: 'map', area: 'all' }; } }
  if (hash.startsWith('kind=')) { try { return { page: 'map', kind: decodeURIComponent(hash.slice(5)), mode: 'nature' }; } catch { return { page: 'map', kind: 'all', mode: 'nature' }; } }
  if (hash.startsWith('wiki=')) {
    try {
      const rest = hash.slice(5);
      const [lineId, docPath] = rest.split('&doc=');
      return { page: 'wiki', line: decodeURIComponent(lineId || 'rules'), doc: docPath ? decodeURIComponent(docPath) : '' };
    } catch { return { page: 'wiki', line: 'rules', doc: '' }; }
  }
  if (hash.startsWith('purpose=')) return { page: 'documents', purpose: hash.slice(8) };
  if (hash.startsWith('doc=')) { try { return { page: 'documents', file: decodeURIComponent(hash.slice(4)) }; } catch { return { page: 'documents', file: '__invalid__' }; } }
  return { page: Object.hasOwn(labels, hash) ? hash : 'overview' };
}
function pageTitle(page, subtitle) {
  return `<div class="page-title"><div><div class="eyebrow">BLOODLETTING / ${page.toUpperCase()}</div><h1>${labels[page]}</h1><p>${subtitle}</p></div><div class="date">${new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }).format(new Date())}</div></div>`;
}
function empty(title, description, link = '') { return `<div class="empty"><div class="empty-symbol">◇</div><h2>${title}</h2><p>${description}</p>${link}</div>`; }
function taskCard(task) {
  return `<a class="task-card" ${docAttrs(task.path)}><div class="row"><span class="id">${escapeHtml(task.id || 'TASK')}</span>${badge(task.status)}</div><h3>${escapeHtml(task.title)}</h3><p>${escapeHtml(task.summary || '点击在本机 MD 阅读器打开任务页。')}</p><div class="task-meta"><span class="stage">${escapeHtml(task.stage || '阶段未标注')}</span><span>${escapeHtml(task.owner || '负责人未标注')} · ${task.checks.filter(c => c.done).length}/${task.checks.length} 个记录项</span></div></a>`;
}

function areaCards() {
  return `<div class="area-grid">${(data.areas || []).map((area, index) => {
    const count = area.groups.reduce((sum, group) => sum + group.files.length, 0);
    return `<a class="area-card" href="#area=${encodeURIComponent(area.id)}"><div class="row"><span class="area-number">0${index + 1}</span><span class="arrow">↗</span></div><h2>${escapeHtml(area.title)}</h2><p>${escapeHtml(area.description)}</p><div class="area-folders">${area.folders.map(folder => `<span>${escapeHtml(folder)}/</span>`).join('')}</div><div class="area-bottom">${count ? `${count} 个可列出的文件` : '目录已建 · 暂无源文件'}<span>进入工作区 →</span></div></a>`;
  }).join('')}</div>`;
}
function materialCards() {
  const notes = { research: '竞品玩法、系统机制与视觉交互参考', proposals: '尚未采纳的机制变更提案与拍板清单', records: '各任务的执行过程与验证记录', sources: '独立、可复用的原始资料登记', prototypes: '服务明确验证任务的短期原型与模拟' };
  return `<div class="material-grid">${Object.entries(notes).map(([key, note]) => {
    const count = data.documents.filter(d => d.purpose === key && !d.archived).length;
    return `<a class="material-card" href="#purpose=${key}"><strong>${escapeHtml(data.purposes?.[key] || key)} <span>↗</span></strong><p>${note}</p><small>${count} 份现行文档 · 含说明入口</small></a>`;
  }).join('')}</div>`;
}
function fileList(group) {
  if (!group.exists) return '<p class="folder-empty">目录尚未建立。</p>';
  if (!group.files.length) return '<p class="folder-empty">目录已建立，暂无可列出的源文件。占位文件不计为成果。</p>';
  return `<div class="file-list">${group.files.map(file => {
    const doc = (data.documents || []).find(d => d.path === file.path);
    const name = file.path.slice(group.path.length + 1);
    const summaryLine = doc?.summary ? `<small class="file-summary">${escapeHtml(doc.summary)}</small>` : '';
    const recentLine = doc?.recent_change_summary ? `<small class="file-recent">最近修改（${escapeHtml(doc.recent_change_date || doc.updated || '未标注')}）：${escapeHtml(doc.recent_change_summary)}</small>` : '';
    return `<div class="file-row"><div>${doc ? `<a ${docAttrs(file.path)}>${escapeHtml(name)}</a>` : `<span>${escapeHtml(name)}</span>`}${doc ? `<small>${escapeHtml(doc.title)} · ${escapeHtml(kindLabel(doc.kind))}</small>${summaryLine}${recentLine}` : '<small>本地源文件 · 未纳入正文预览</small>'}</div><span class="file-size">${file.bytes < 1024 ? `${file.bytes} B` : `${(file.bytes / 1024).toFixed(1)} KB`}</span>${doc ? badge(doc.review === '不适用' ? doc.status : doc.review) : '<span class="badge">仅目录登记</span>'}</div>`;
  }).join('')}</div>`;
}
function filterTree(node, query) {
  if (!query) return node;
  const files = (node.files || []).filter(file =>
    `${file.path} ${file.title} ${file.summary} ${file.recent_change_summary} ${file.review_note || ''} ${file.status} ${file.review} ${kindLabel(file.kind)} ${subtypeLabel(file.subtype)}`.toLocaleLowerCase().includes(query));
  const folders = (node.folders || []).map(child => filterTree(child, query)).filter(child => child.docCount > 0);
  const docCount = files.length + folders.reduce((sum, child) => sum + child.docCount, 0);
  return { ...node, files, folders, docCount };
}
function renderTreeDoc(file) {
  const recordKnown = Boolean(file.change_record && (data.documents || []).some(d => d.path === file.change_record));
  const reviewBadge = file.review && file.review !== '不适用' ? badge(file.review) : '';
  const wikiJump = file.wiki_line ? `<a class="map-wiki-link" href="#wiki=${encodeURIComponent(file.wiki_line)}&doc=${encodeURIComponent(file.path)}">Wiki 主线 ↗</a>` : '';
  const altAction = openMode === 'local'
    ? `<button type="button" class="mini-action" data-preview-doc="${escapeHtml(file.path)}" title="在浏览器内临时预览正文">页内预览</button>`
    : `<button type="button" class="mini-action" data-force-local="${escapeHtml(file.path)}" title="用本机 MD 阅读器打开">本机打开 ↗</button>`;
  return `<div class="map-doc-row">
    <div class="map-doc-main">
      <a class="map-doc-link" ${docAttrs(file.path)}><strong>${escapeHtml(file.title)}</strong><code>${escapeHtml(file.path)}</code></a>
      <div class="map-doc-badges">${natureBadge(file)}${badge(file.status)}${reviewBadge}${reviewTriggerBtn(file)}${wikiJump}${altAction}</div>
    </div>
    <div class="map-doc-col">
      <span class="map-col-label">主要内容</span>
      <p>${escapeHtml(file.summary || '未填写摘要')}</p>
    </div>
    <div class="map-doc-col map-doc-recent">
      <div class="map-col-head"><span class="map-col-label">最近修改摘要（100字内）</span>${recentTag(file)}</div>
      <p>${escapeHtml(file.recent_change_summary || '尚未登记修改摘要')}</p>
      ${recordKnown ? `<a class="map-record-link" ${docAttrs(file.change_record)}>修改说明：${escapeHtml(file.change_record)} ↗</a>` : ''}
    </div>
    ${reviewNoteStrip(file)}
  </div>`;
}
function renderTreeBranch(node, depth = 0) {
  const filesHtml = (node.files || []).map(renderTreeDoc).join('');
  const foldersHtml = (node.folders || []).map(child => renderTreeBranch(child, depth + 1)).join('');
  if (depth === 0) return `${filesHtml}${foldersHtml}`;
  return `<details class="map-folder" ${mapExpanded ? 'open' : ''}>
    <summary class="map-folder-head"><span class="folder-caret" aria-hidden="true">▸</span><code>${escapeHtml(node.path)}/</code><span class="folder-count">${node.docCount} 份</span></summary>
    <div class="map-folder-body">${filesHtml}${foldersHtml}</div>
  </details>`;
}

function renderNatureView(query) {
  const catalog = data.natureCatalog;
  if (!catalog) return empty('性质分类暂不可用', '请刷新重新读取源文件。');
  const groups = catalog.groups
    .filter(g => mapKind === 'all' || g.id === mapKind)
    .map(g => {
      const subtypes = g.subtypes.map(sub => {
        const docs = !query ? sub.docs : sub.docs.filter(d =>
          `${d.path} ${d.title} ${d.summary} ${d.recent_change_summary} ${d.review_note || ''} ${d.status} ${d.review} ${g.label} ${sub.label}`.toLocaleLowerCase().includes(query));
        return { ...sub, docs, docCount: docs.length };
      }).filter(sub => sub.docCount > 0);
      return { ...g, subtypes, docCount: subtypes.reduce((s, x) => s + x.docCount, 0) };
    })
    .filter(g => !query || g.docCount > 0);

  const kindTabs = [
    `<button class="filter ${mapKind === 'all' ? 'active' : ''}" data-map-kind="all">全部性质 ${catalog.totalActive}</button>`,
    ...catalog.groups.map(g => `<button class="filter ${mapKind === g.id ? 'active' : ''}" data-map-kind="${escapeHtml(g.id)}">${escapeHtml(g.label)} ${g.docCount}</button>`),
  ].join('');

  return `<div class="filters map-filters">
      <div class="map-filter-group">${kindTabs}</div>
      <div class="map-actions">
        <button class="filter" data-map-expand="open">全部展开</button>
        <button class="filter" data-map-expand="close">全部折叠</button>
        <a class="filter" href="/api/primary-map?kind=${encodeURIComponent(mapKind === 'all' ? 'all' : mapKind)}&format=markdown" target="_blank" rel="noopener">性质 Markdown 清单 ↗</a>
      </div>
    </div>
    ${groups.length ? groups.map(group => `<section class="folder-panel map-section">
      <div class="section-head map-section-head">
        <div><h2>${escapeHtml(group.label)}</h2><code>kind: ${escapeHtml(group.id)}</code><p>${escapeHtml(group.description)}</p></div>
        <span class="badge">${group.docCount} 份文档</span>
      </div>
      ${group.subtypes.length ? `<div class="map-tree">${group.subtypes.map(sub => `<details class="map-folder" ${mapExpanded ? 'open' : ''}>
        <summary class="map-folder-head"><span class="folder-caret" aria-hidden="true">▸</span><strong>${escapeHtml(sub.label)}</strong><code>subtype: ${escapeHtml(sub.id)}</code><span class="folder-count">${sub.docCount} 份</span></summary>
        <div class="map-folder-body">${sub.docs.map(renderTreeDoc).join('')}</div>
      </details>`).join('')}</div>` : '<p class="folder-empty">该性质当前暂无现行文档。</p>'}
    </section>`).join('') : empty('没有匹配的文档', '请调整搜索词或切换性质筛选。', '<button class="filter" data-clear-search>恢复全部展示</button>')}`;
}

function primaryMap(selectedArea, selectedKind, forcedMode) {
  const tree = data.primaryTree;
  if (!tree) return pageTitle('map', '双维度全景地图：按工作区目录树或按八大文档性质一键切换浏览。') + empty('文档地图暂不可用', '请刷新重新读取源文件。');
  if (forcedMode) mapMode = forcedMode;
  if (selectedArea) mapArea = tree.sections.some(s => s.id === selectedArea) ? selectedArea : 'all';
  if (selectedKind) mapKind = (data.natureCatalog?.groups || []).some(g => g.id === selectedKind) ? selectedKind : 'all';
  const query = search.trim().toLocaleLowerCase();

  const modeSwitch = `<div class="view-switch" role="tablist" aria-label="地图视角切换">
    <button class="switch-btn ${mapMode === 'workspace' ? 'active' : ''}" data-map-mode="workspace">按工作区目录查看（${tree.totalActive}）</button>
    <button class="switch-btn ${mapMode === 'nature' ? 'active' : ''}" data-map-mode="nature">按八大性质分类查看（${data.natureCatalog?.totalActive ?? tree.totalActive}）</button>
    <a class="switch-btn switch-link" href="#wiki">进入 Wiki 主线连读 →</a>
  </div>`;

  const metricsHtml = `<div class="metrics compact-metrics">
    <div class="metric"><span class="metric-label">现行核心文档</span><strong>${tree.totalActive}</strong><small>覆盖全部工作区与治理规范</small></div>
    <div class="metric"><span class="metric-label">全仓活跃文档（按性质）</span><strong>${data.natureCatalog?.totalActive ?? 0}</strong><small>含任务、提案与视觉参考</small></div>
    <div class="metric"><span class="metric-label">已登记修改摘要</span><strong>${tree.registeredRecentCount}</strong><small>YAML recent_change（≤100字）</small></div>
    <div class="metric"><span class="metric-label">已归档隔离</span><strong>${tree.totalArchived}</strong><small>历史任务与归档记录默认折叠</small></div>
  </div>`;

  if (mapMode === 'nature') {
    return pageTitle('map', '支持按「工作区目录」与「八大文档性质」双维度浏览；点击文档默认直接调用本机 MD 阅读器打开。') +
      metricsHtml + modeSwitch +
      (query ? `<div class="notice map-search-notice"><span>当前搜索「${escapeHtml(search)}」已按性质过滤。</span><button class="filter" data-clear-search>清除搜索</button></div>` : '') +
      renderNatureView(query) +
      `<div class="baseline-strip"><div><h3>多 Agent 同源 CLI</h3><p>终端运行 <code>npm run map -- --kind rule</code> 或 <code>npm run map -- --kind content</code> 即可直接拉取与本页完全同源的按性质清单。</p></div><a ${docAttrs('AGENTS.md')}>打开 Agent 契约 →</a></div>`;
  }

  const visibleSections = tree.sections
    .filter(section => mapArea === 'all' || section.id === mapArea)
    .map(section => ({ ...section, filtered: filterTree(section.tree, query) }))
    .filter(section => !query || section.filtered.docCount > 0);
  const archivedFiltered = mapArchived && tree.archived?.docCount ? filterTree(tree.archived.tree, query) : null;
  const matchedTotal = visibleSections.reduce((sum, s) => sum + s.filtered.docCount, 0) + (archivedFiltered?.docCount || 0);
  const sectionTabs = [
    `<button class="filter ${mapArea === 'all' ? 'active' : ''}" data-map-area="all">全部方向 ${tree.totalActive}</button>`,
    ...tree.sections.map(s => `<button class="filter ${mapArea === s.id ? 'active' : ''}" data-map-area="${escapeHtml(s.id)}">${escapeHtml(s.title)} ${s.docCount}</button>`),
  ].join('');

  return pageTitle('map', '支持按「工作区目录」与「八大文档性质」双维度浏览；点击文档默认直接调用本机 MD 阅读器打开。') +
    metricsHtml + modeSwitch +
    `<div class="filters map-filters">
      <div class="map-filter-group">${sectionTabs}</div>
      <div class="map-actions">
        <button class="filter" data-map-expand="open">全部展开</button>
        <button class="filter" data-map-expand="close">全部折叠</button>
        <button class="filter ${mapArchived ? 'active' : ''}" data-map-archived>${mapArchived ? '隐藏' : '显示'}已归档 ${tree.totalArchived}</button>
        <a class="filter" href="/api/primary-map?format=markdown" target="_blank" rel="noopener">Markdown 清单 ↗</a>
      </div>
    </div>
    ${query ? `<div class="notice map-search-notice"><span>当前搜索「${escapeHtml(search)}」命中 <strong>${matchedTotal}</strong> 份文档。</span><button class="filter" data-clear-search>清除搜索</button></div>` : ''}
    ${visibleSections.length ? visibleSections.map(section => `<section class="folder-panel map-section">
      <div class="section-head map-section-head">
        <div><h2>${escapeHtml(section.title)}</h2>${section.rootPath ? `<code>${escapeHtml(section.rootPath)}/</code>` : '<code>/ · docs/governance/ · docs/templates/</code>'}<p>${escapeHtml(section.description)}</p></div>
        <span class="badge">${section.filtered.docCount} 份文档</span>
      </div>
      ${section.filtered.docCount ? `<div class="map-tree">${renderTreeBranch(section.filtered, 0)}</div>` : '<p class="folder-empty">该分组当前暂无文档。</p>'}
    </section>`).join('') : empty('没有匹配的主要文档', '请调整搜索词或切换方向筛选。', '<button class="filter" data-clear-search>恢复全部展示</button>')}
    ${archivedFiltered && archivedFiltered.docCount ? `<section class="folder-panel map-section map-section-archived">
      <div class="section-head map-section-head">
        <div><h2>${escapeHtml(tree.archived.title)}</h2><code>archive/ · 原位归档</code><p>${escapeHtml(tree.archived.description)}</p></div>
        <span class="badge amber">${archivedFiltered.docCount} 份归档</span>
      </div>
      <div class="map-tree">${renderTreeBranch(archivedFiltered, 0)}</div>
    </section>` : ''}
    <div class="baseline-strip">
      <div><h3>多 Agent 共享视图约定</h3><p>终端运行 <code>npm run map</code>、<code>npm run map -- --kind content</code> 或 <code>npm run map -- --wiki rules</code> 即可获得同源结构化清单。</p></div>
      <a ${docAttrs('AGENTS.md')}>打开 Agent 契约 →</a>
    </div>`;
}

function wikiView(selectedLine, selectedDocPath) {
  const lines = data.wikiLines || [];
  if (!lines.length || lines.every(l => !l.docCount)) {
    return pageTitle('wiki', '顺着五条人类主线连贯审查全部原子文档。') +
      empty('当前尚未挂载主线 Wiki 文档', '新建核心设计文档并在 YAML 顶部填写 wiki_line（rules / content / world / audiovisual / demo）与 wiki_order 后，将自动按序呈现在此。', `<a ${docAttrs('docs/templates/wiki.md')}>查看设计 Wiki 模板 →</a>`);
  }
  if (selectedLine && lines.some(l => l.id === selectedLine)) activeWikiLine = selectedLine;
  const line = lines.find(l => l.id === activeWikiLine) || lines[0];
  const items = line.items || [];
  const chosenPath = (selectedDocPath && items.some(i => i.path === selectedDocPath))
    ? selectedDocPath
    : (activeWikiDoc && items.some(i => i.path === activeWikiDoc) ? activeWikiDoc : items[0]?.path || '');
  activeWikiDoc = chosenPath;
  const idx = items.findIndex(i => i.path === chosenPath);
  const fullDoc = (data.documents || []).find(d => d.path === chosenPath) || null;
  const prevItem = idx > 0 ? items[idx - 1] : null;
  const nextItem = idx >= 0 && idx < items.length - 1 ? items[idx + 1] : null;

  const lineTabs = lines.map(l => `<a class="filter ${l.id === line.id ? 'active' : ''}" href="#wiki=${encodeURIComponent(l.id)}">${escapeHtml(l.shortTitle)}（${l.docCount}）</a>`).join('');

  const showInline = openMode === 'browser' || wikiInlinePreview;

  const pager = `<div class="wiki-pager">
    ${prevItem ? `<button type="button" class="outline-link" data-wiki-step="${escapeHtml(prevItem.path)}">← 上一节：${escapeHtml(prevItem.title)}</button>` : '<span class="subtle-link">已是本主线首篇</span>'}
    <span class="badge">${idx + 1} / ${items.length}</span>
    ${nextItem ? `<button type="button" class="outline-link" data-wiki-step="${escapeHtml(nextItem.path)}">下一节：${escapeHtml(nextItem.title)} →</button>` : '<span class="subtle-link">已是本主线末篇</span>'}
  </div>`;

  if (!showInline) {
    // Local MD reader mode: full-width clean sequential reading roadmap (no browser reader clutter)
    const roadmapRows = items.map((item, i) => {
      const isCurr = item.path === chosenPath;
      const reviewBadge = item.review && item.review !== '不适用' ? badge(item.review) : '';
      return `<div class="wiki-roadmap-row ${item.isWikiRoot ? 'wiki-roadmap-root' : ''} ${isCurr ? 'current' : ''}">
        <div class="wiki-roadmap-left">
          <div class="wiki-toc-top"><span class="wiki-step">${String(i + 1).padStart(2, '0')}</span>${natureBadge(item)}${badge(item.status)}${reviewBadge}${isCurr ? '<span class="badge green">当前节</span>' : ''}</div>
          <a class="map-doc-link" href="#wiki=${encodeURIComponent(line.id)}&doc=${encodeURIComponent(item.path)}" data-wiki-open="${escapeHtml(item.path)}"><strong>${escapeHtml(item.title)}</strong><code>${escapeHtml(item.path)}</code></a>
        </div>
        <div class="map-doc-col">
          <span class="map-col-label">主要内容</span>
          <p>${escapeHtml(item.summary || '未填写摘要')}</p>
          ${reviewNoteStrip(item, 'wiki-roadmap-note')}
        </div>
        <div class="wiki-roadmap-actions">
          <button type="button" class="primary-open-btn" data-wiki-open="${escapeHtml(item.path)}">在本机 MD 打开 ↗</button>
          <div class="heading-links">${reviewTriggerBtn(item)}<button type="button" class="mini-action" data-wiki-preview="${escapeHtml(item.path)}">页内预览</button></div>
        </div>
      </div>`;
    }).join('');

    return pageTitle('wiki', '按主线排好全套原子文档顺序：点击任意章节直接调用本机 MD 阅读器（如 Typora）打开，顺次审查整条主线。') +
      `<div class="filters map-filters"><div class="map-filter-group">${lineTabs}</div><div class="map-actions"><a class="filter" href="/api/primary-map?wiki=${encodeURIComponent(line.id)}&format=markdown" target="_blank" rel="noopener">导出本主线目录 ↗</a></div></div>
      <div class="notice wiki-banner-row"><div><strong>${escapeHtml(line.title)}（共 ${items.length} 篇）</strong><p>${escapeHtml(line.description)}</p></div><div class="strip-links">${nextItem ? `<button type="button" class="primary-open-btn" data-wiki-step="${escapeHtml(nextItem.path)}">下一节：${escapeHtml(nextItem.title)} →</button>` : ''}</div></div>
      <div class="wiki-roadmap">${roadmapRows}</div>
      ${pager}`;
  }

  const tocHtml = items.map((item, i) => {
    const isSel = item.path === chosenPath;
    const cls = item.isWikiRoot ? 'wiki-toc-item wiki-toc-root' : 'wiki-toc-item';
    const revBadge = item.review && item.review !== '不适用' ? badge(item.review) : '';
    const noteBadge = item.review_note ? '<span class="badge amber">有意见</span>' : '';
    return `<a class="${cls} ${isSel ? 'selected' : ''}" href="#wiki=${encodeURIComponent(line.id)}&doc=${encodeURIComponent(item.path)}" data-wiki-select="${escapeHtml(item.path)}">
      <div class="wiki-toc-top"><span class="wiki-step">${String(i + 1).padStart(2, '0')}</span>${natureBadge(item)}${revBadge}${noteBadge}</div>
      <strong>${escapeHtml(item.title)}</strong>
      <small>${escapeHtml(item.path)}</small>
    </a>`;
  }).join('');

  return pageTitle('wiki', '双态阅读视图：可在右侧预览正文，或随时点击「本机 MD 打开」切换回本机阅读器。') +
    `<div class="filters map-filters"><div class="map-filter-group">${lineTabs}</div><div class="map-actions">${openMode === 'local' ? '<button type="button" class="filter" data-wiki-close-preview>返回纯主线清单（关闭页内预览）</button>' : ''}<a class="filter" href="/api/primary-map?wiki=${encodeURIComponent(line.id)}&format=markdown" target="_blank" rel="noopener">导出本主线目录 ↗</a></div></div>
    <div class="notice"><strong>${escapeHtml(line.title)}</strong><p>${escapeHtml(line.description)}</p></div>
    <div class="library wiki-library">
      <aside class="document-list wiki-toc" aria-label="Wiki 主线章节">${tocHtml}</aside>
      <div class="wiki-stage">${fullDoc ? reader(fullDoc) + pager : empty('未选择文档', '请从左侧主线目录中选择一篇开始阅读。')}</div>
    </div>`;
}

function workspaces(id) {
  if (!id) {
    const demoStrip = data.demoPlanning?.exists
      ? `<div class="baseline-strip demo-strip"><div><h3>Demo 策划与统筹（<code>workspaces/demo-planning/</code>）</h3><p>可玩 Demo 架构蓝图、体验标尺、流程剧本与交付总台账（共 ${data.demoPlanning.files.length} 个文件）。</p></div><div class="strip-links"><a href="#area=demo-planning">进入目录清单 →</a><a href="#wiki=demo">Wiki 主线 →</a></div></div>`
      : '';
    return pageTitle('workspaces', '主要设计、作品与工程源码按方向实际存放；点击文档默认用本机 MD 阅读器打开。') + areaCards() + demoStrip + '<div class="notice">文件数量反映当前可列出的文件，不代表制作完成。需要按文档性质查找请切换至「文档全景地图」。</div>' + materialCards();
  }
  if (id === 'demo-planning' && data.demoPlanning?.exists) {
    const entry = data.documents.find(d => d.path === 'workspaces/demo-planning/README.md');
    return `<a class="back-link" href="#workspaces">← 全部工作区</a>` + pageTitle('workspaces', '可玩 Demo 架构蓝图、体验标尺、流程剧本与交付总台账。') +
      `<div class="workspace-heading"><div><h2>Demo 策划与统筹</h2><code>workspaces/demo-planning/</code></div><div class="heading-links"><a class="outline-link" href="#wiki=demo">Wiki 主线连读 →</a><a class="outline-link" href="#map=demo-planning">文档地图摘要 ↗</a>${entry ? `<a class="outline-link" ${docAttrs(entry.path)}>统筹说明入口 ↗</a>` : ''}</div></div>` +
      `<section class="folder-panel"><div class="section-head"><h3>demo-planning/</h3><span class="subtle-link">${data.demoPlanning.files.length} 个文件</span></div>${fileList(data.demoPlanning)}</section>`;
  }
  const area = (data.areas || []).find(a => a.id === id);
  if (!area) return empty('工作区不存在', '请从工作区列表中选择。', '<a href="#workspaces">返回主要工作区</a>');
  const entry = data.documents.find(d => d.path === area.entry);
  return `<a class="back-link" href="#workspaces">← 全部工作区</a>` + pageTitle('workspaces', area.description) + `<div class="workspace-heading"><div><h2>${escapeHtml(area.title)}</h2><code>${escapeHtml(area.path)}/</code></div><div class="heading-links"><a class="outline-link" href="#map=${encodeURIComponent(area.id)}">在文档地图查看摘要 ↗</a>${entry ? `<a class="outline-link" ${docAttrs(entry.path)}>职责与入口 ↗</a>` : badge('说明尚未建立')}</div></div>` + area.groups.map(group => `<section class="folder-panel"><div class="section-head"><h3>${escapeHtml(group.path.slice(area.path.length + 1))}/</h3><span class="subtle-link">${group.files.length} 个文件</span></div>${fileList(group)}</section>`).join('') + '<p class="inventory-note">这里只列目录与文件；不执行代码或原型，不推断完成或采纳。依赖、第三方副本、缓存、隐藏文件和生成输出已排除。</p>';
}
function materials() {
  return pageTitle('materials', '按用途查找辅助资料（精选视觉参考、提案、过程记录、原始依据与短期原型）。') + materialCards() + `<div class="section-head"><h2>短期原型目录</h2><a class="subtle-link" ${docAttrs('prototypes/README.md')}>存放与运行约定 →</a></div><section class="folder-panel">${fileList({ ...(data.prototypes || { path: 'prototypes', exists: false, files: [] }), files: (data.prototypes?.files || []).filter(f => f.path !== 'prototypes/README.md') })}</section><div class="baseline-strip"><div><h3>独立探索另有归属</h3><p>探索样机与主线正式资产隔离；采用范围以用户决定为准。</p></div><a href="#explorations">查看独立探索 →</a></div>`;
}
function overview() {
  const active = data.tasks.filter(t => t.status === '进行中'), review = pending(), notedDocs = noted(), tree = data.primaryTree;
  const natureGroups = data.natureCatalog?.groups || [];
  const wikiLines = data.wikiLines || [];

  const mapBanner = tree ? `<section class="map-banner">
    <div class="map-banner-head">
      <div>
        <div class="eyebrow">DUAL-VIEW DOCUMENT MAP · ${tree.totalActive} 份现行核心文档 · 8 大性质分类</div>
        <h2>按工作区 × 按文档性质双维度总览与五条 Wiki 主线</h2>
        <p>清晰区分规范与契约、设计 Wiki、玩法规则、具体内容、视听工程规格、提案与记录台账；点击文档默认调用本机 MD 阅读器直接打开，可随时在工作台修改审阅状态与记录意见。</p>
      </div>
      <div class="strip-links"><a class="outline-link" href="#wiki">Wiki 主线连读 →</a><a class="outline-link" href="#map">打开全景地图 →</a></div>
    </div>
    <div class="map-chip-row">${natureGroups.map(g => `<a class="map-chip" href="#kind=${encodeURIComponent(g.id)}"><strong>${escapeHtml(g.label)}</strong><span>${g.docCount}</span></a>`).join('')}</div>
    <div class="wiki-shelf-row">${wikiLines.map(w => `<a class="wiki-shelf-card" href="#wiki=${encodeURIComponent(w.id)}"><strong>${escapeHtml(w.shortTitle)} ↗</strong><small>${w.docCount} 篇按序连读</small></a>`).join('')}</div>
  </section>` : '';

  return pageTitle('overview', '工作区归属 × 文档性质分类 × 人类 Wiki 主线，支持本机 MD 阅读器直开与轻量审阅回写。') +
    mapBanner +
    `<div class="section-head"><h2>主要工作区</h2><a class="subtle-link" ${docAttrs('workspaces/README.md')}>目录职责 →</a></div>` + areaCards() +
    `<div class="metrics compact-metrics"><a class="metric" href="#tasks"><span class="metric-label">现行活跃任务</span><strong>${data.tasks.length}</strong><small>进行中 ${active.length} · 已归档 ${data.archivedTasks?.length ?? 0}</small></a><a class="metric" href="#documents" data-filter="pending"><span class="metric-label">现行待审阅文档</span><strong>${review.length}</strong><small>含审阅意见 ${notedDocs.length} 份 · 已通过 ${approved().length} 份</small></a><a class="metric" href="#baseline"><span class="metric-label">已认可设计</span><strong class="word">${escapeHtml(data.baseline?.accepted_design || '未登记')}</strong><small>游戏实现与验证另行记录</small></a><a class="metric" href="#explorations"><span class="metric-label">保留独立探索</span><strong>${data.explorations.length}</strong><small>不自动进入主系统</small></a></div>
    <div class="section-head"><h2>辅助资料</h2><a class="subtle-link" href="#materials">按用途查看 →</a></div>` + materialCards() +
    `<div class="overview-grid"><section><div class="section-head"><h2>当前推进任务</h2><a class="subtle-link" href="#tasks">全部现行任务 →</a></div>${data.tasks.slice(0, 4).map(taskCard).join('') || empty('暂无活跃任务', '以各任务页登记的状态为准。')}</section><section><div class="section-head"><h2>等待审阅</h2><div class="heading-links">${notedDocs.length ? `<a class="subtle-link" href="#documents" data-filter="noted">有意见 (${notedDocs.length}) →</a>` : ''}<a class="subtle-link" href="#documents" data-filter="pending">查看全部 →</a></div></div><div class="review-list">${review.slice(0, 5).map(d => `<div class="review-item-wrap"><a class="review-item-main" ${docAttrs(d.path)}><strong>${escapeHtml(d.title)}</strong><small>${escapeHtml(kindLabel(d.kind))}${d.subtype ? ` · ${escapeHtml(subtypeLabel(d.subtype))}` : ''} · 待审阅</small>${d.review_note ? `<div class="review-item-note-preview">意见：${escapeHtml(d.review_note)}</div>` : ''}</a>${reviewTriggerBtn(d)}</div>`).join('') || '<div class="review-item">暂无待审阅文档</div>'}</div></section></div>`;
}
function tasks() {
  const activeList = data.tasks || [];
  const archivedList = data.archivedTasks || [];
  const pool = showArchivedTasks ? [...activeList, ...archivedList] : activeList;
  const visible = pool.filter(t => taskFilter === 'all' || t.status === taskFilter);
  const statuses = [...new Set(pool.map(t => t.status))];
  return pageTitle('tasks', '默认聚焦当前现行主线任务；历史已完结与暂缓任务已归档至 archive/tasks/，可一键展开检索。') +
    `<div class="filters map-filters"><div class="map-filter-group">${[['all', `当前视图 (${pool.length})`], ...statuses.map(value => [value, value])].map(([value, label]) => `<button class="filter ${taskFilter === value ? 'active' : ''}" data-task-filter="${escapeHtml(value)}">${escapeHtml(label)}</button>`).join('')}</div>
    <div class="map-actions"><button class="filter ${showArchivedTasks ? 'active' : ''}" data-toggle-archived-tasks>${showArchivedTasks ? '隐藏' : '展开'}已归档历史任务（${archivedList.length}）</button></div></div>
    <div class="task-grid">${visible.map(taskCard).join('')}</div>${!visible.length ? empty('当前没有这类任务', '切换筛选查看其他任务。') : ''}
    <div class="baseline-strip"><div><h3>任务记录是进度的来源</h3><p>现行任务维护在 <code>docs/development/tasks/</code>，历史任务归档于 <code>docs/development/archive/tasks/</code>，均按 <code>kind: record / subtype: task</code> 登记。</p></div><a ${docAttrs('docs/development/README.md')}>打开任务入口 →</a></div>`;
}

// Small, deliberately bounded Markdown renderer. Raw HTML is always text.
function inline(text, currentFile) {
  const token = /(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g;
  let out = '', last = 0;
  for (const match of text.matchAll(token)) {
    out += escapeHtml(text.slice(last, match.index));
    const value = match[0];
    if (value.startsWith('`')) out += `<code>${escapeHtml(value.slice(1, -1))}</code>`;
    else if (value.startsWith('**')) out += `<strong>${escapeHtml(value.slice(2, -2))}</strong>`;
    else {
      const [, label, target] = value.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (/^https?:\/\//i.test(target)) out += `<a href="${escapeHtml(target)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)} ↗</a>`;
      else if (!/^[a-z][a-z0-9+.-]*:/i.test(target) && !target.startsWith('//')) {
        try {
          const resolved = new URL(target, `https://workspace.invalid/${currentFile}`);
          const relative = decodeURIComponent(resolved.pathname.slice(1));
          if (data.documents.some(d => d.path === relative)) out += `<a ${docAttrs(relative)}>${escapeHtml(label)}</a>`;
          else out += `<span title="目标尚未纳入工作台：${escapeHtml(target)}">${escapeHtml(label)}（资产/外部文件）</span>`;
        } catch { out += escapeHtml(label); }
      } else out += escapeHtml(label);
    }
    last = match.index + value.length;
  }
  return out + escapeHtml(text.slice(last));
}
function markdown(body, currentFile) {
  const lines = body.split('\n');
  const format = text => inline(text, currentFile);
  let out = '', i = 0;
  const tableCells = line => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(s => s.trim());
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (/^(```|~~~)/.test(line)) {
      const fence = line.slice(0, 3), code = []; i++;
      while (i < lines.length && !lines[i].startsWith(fence)) code.push(lines[i++]);
      i++; out += `<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`; continue;
    }
    const heading = line.match(/^(#{1,6}) (.+)$/);
    if (heading) { out += `<h${heading[1].length}>${format(heading[2])}</h${heading[1].length}>`; i++; continue; }
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
      const headers = tableCells(line); i += 2;
      out += `<div class="table-wrap"><table><thead><tr>${headers.map(h => `<th>${format(h)}</th>`).join('')}</tr></thead><tbody>`;
      while (i < lines.length && lines[i].trim().startsWith('|')) out += `<tr>${tableCells(lines[i++]).map(cell => `<td>${format(cell)}</td>`).join('')}</tr>`;
      out += '</tbody></table></div>'; continue;
    }
    if (/^\s*(- |\d+\. )/.test(line)) {
      const ordered = /^\s*\d+\./.test(line), tag = ordered ? 'ol' : 'ul';
      out += `<${tag}>`;
      while (i < lines.length && (ordered ? /^\s*\d+\. / : /^\s*- /).test(lines[i])) {
        let item = lines[i++].replace(/^\s*(?:- |\d+\. )/, '');
        const checked = item.match(/^\[([ xX])\] (.*)$/);
        out += checked ? `<li><span class="check ${checked[1] === ' ' ? '' : 'done'}" aria-label="${checked[1] === ' ' ? '未完成' : '已完成'}">${checked[1] === ' ' ? '☐' : '☑'}</span>${format(checked[2])}</li>` : `<li>${format(item)}</li>`;
      }
      out += `</${tag}>`; continue;
    }
    if (line.startsWith('> ')) { out += `<blockquote>${format(line.slice(2))}</blockquote>`; i++; continue; }
    out += `<p>${format(line)}</p>`; i++;
  }
  return out;
}
function reviewContext(doc) {
  const details = [];
  if (doc.review_base) details.push(`上次认可提交：<code>${escapeHtml(doc.review_base)}</code>`);
  if (doc.reviewed) details.push(`${doc.review === '已通过' ? '确认日期' : '上次确认日期（不代表本稿通过）'}：${escapeHtml(doc.reviewed)}`);
  if (doc.change_record) {
    const known = data.documents.some(d => d.path === doc.change_record);
    details.push(known ? `<a ${docAttrs(doc.change_record)}>本次修改说明 →</a>` : '修改说明未找到，请核对文件记录');
  }
  return details.length ? `<div class="notice review-context">${details.join(' · ')}</div>` : '';
}
function readerSummaryBox(doc) {
  if (!doc.summary && !doc.recent_change_summary) return '';
  return `<div class="reader-meta-grid">
    <div><span class="map-col-label">主要内容</span><p>${escapeHtml(doc.summary || '未填写摘要')}</p></div>
    <div><div class="map-col-head"><span class="map-col-label">最近修改摘要（100字内）</span>${recentTag(doc)}</div><p>${escapeHtml(doc.recent_change_summary || '尚未登记修改摘要')}</p></div>
  </div>`;
}
function reader(doc) {
  if (!doc) return empty('没有找到这份文档', '文件可能已移动，刷新并从文档列表重新选择。');
  const review = pending(), index = review.findIndex(d => d.path === doc.path), next = review[index + 1] || review[0];
  const wikiBtn = doc.wiki_line ? `<a href="#wiki=${encodeURIComponent(doc.wiki_line)}&doc=${encodeURIComponent(doc.path)}">Wiki 主线 ↗</a>` : '';
  return `<article class="reader"><div class="reader-head"><div class="row"><div>${natureBadge(doc)} ${badge(doc.status)} ${doc.review !== '不适用' ? badge(doc.review) : ''}</div><div class="reader-tools"><button type="button" class="primary-open-btn" data-force-local="${escapeHtml(doc.path)}">本机 MD 打开 ↗</button>${reviewTriggerBtn(doc)}${wikiBtn}<a href="#map">← 文档地图</a><button data-mode="rendered" class="${!raw ? 'active' : ''}" aria-pressed="${raw ? 'false' : 'true'}">阅读正文</button><button data-mode="raw" class="${raw ? 'active' : ''}" aria-pressed="${raw}">查看源文</button></div></div><div class="source-path">${escapeHtml(data.purposes?.[doc.purpose] || '文档')} · ${escapeHtml(doc.path)}<br>记录更新 ${escapeHtml(doc.updated)} · ${escapeHtml(kindLabel(doc.kind))}${doc.subtype ? ` / ${escapeHtml(subtypeLabel(doc.subtype))}` : ''}</div>${readerSummaryBox(doc)}${reviewContext(doc)}${reviewNoteStrip(doc, 'wiki-roadmap-note')}</div><div class="reader-body">${raw ? `<pre class="raw-source">${escapeHtml(doc.source)}</pre>` : `<div class="prose">${markdown(doc.body, doc.path)}</div>`}</div><div class="reader-footer"><span>正文只读预览 · 点击「审阅」可在弹窗中修改状态、写意见并左右切换文档</span>${next && next.path !== doc.path ? `<a ${docAttrs(next.path)}>下一份待审阅 →</a>` : ''}</div></article>`;
}
function localDocCard(doc) {
  if (!doc) return empty('请选择一份文档', '单击左侧列表可切换右侧详情，双击直接调用本机 MD 阅读器打开。');
  const wikiBtn = doc.wiki_line ? `<a class="outline-link" href="#wiki=${encodeURIComponent(doc.wiki_line)}&doc=${encodeURIComponent(doc.path)}">查看所属 Wiki 主线 ↗</a>` : '';
  return `<article class="reader local-doc-card"><div class="reader-head">
    <div class="row"><div>${natureBadge(doc)} ${badge(doc.status)} ${doc.review !== '不适用' ? badge(doc.review) : ''}</div><div class="reader-tools"><button type="button" class="primary-open-btn" data-force-local="${escapeHtml(doc.path)}">在本机 MD 阅读器打开 ↗</button><button type="button" data-preview-doc="${escapeHtml(doc.path)}">在浏览器内预览</button>${reviewTriggerBtn(doc)}</div></div>
    <h2 class="local-card-title">${escapeHtml(doc.title)}</h2>
    <div class="source-path">${escapeHtml(doc.path)} · 更新 ${escapeHtml(doc.updated)}</div>
    ${readerSummaryBox(doc)}
    ${reviewContext(doc)}
    ${reviewNoteStrip(doc, 'wiki-roadmap-note')}
  </div>
  <div class="local-card-foot">
    <p>单击左侧列表项切换查看文档详情，双击列表项直接调起本机 MD 阅读器（如 Typora）；点击「审阅」可弹出轻量审阅窗并直接左右切换连续审阅。</p>
    <div class="strip-links">${wikiBtn}<a class="outline-link" href="#map">返回文档地图</a></div>
  </div></article>`;
}
function documents(file, selectedPurpose) {
  if (selectedPurpose) purpose = Object.hasOwn(data.purposes || {}, selectedPurpose) ? selectedPurpose : 'all';
  const list = getFilteredDocumentList();
  let selected = null;
  if (file) {
    selected = data.documents.find(d => d.path === file) || null;
    if (selected) selectedDocPath = selected.path;
  } else {
    selected = (selectedDocPath && list.find(d => d.path === selectedDocPath)) || list[0] || null;
    if (selected) selectedDocPath = selected.path;
  }
  const activeCount = data.documents.filter(d => !d.archived).length;
  const notedCount = noted().length;
  const approvedCount = approved().length;
  // When user explicitly navigated to #doc=... (via "页内预览") or switched to browser mode, show full reader; otherwise show clean metadata card.
  const rightPane = (file || docInlinePreview || openMode === 'browser') ? reader(selected) : localDocCard(selected);
  return pageTitle('documents', '单击左侧列表切换文档详情，双击直接打开；点击「审阅」弹窗修改状态与意见并支持弹窗内左右切换文件。') +
    `<div class="filters">
      <button class="filter ${filter === 'all' ? 'active' : ''}" data-filter="all">全部文档 ${data.documents.length}</button>
      <button class="filter ${filter === 'active' ? 'active' : ''}" data-filter="active">仅现行 ${activeCount}</button>
      <button class="filter ${filter === 'pending' ? 'active' : ''}" data-filter="pending">待审阅 ${pending().length}</button>
      <button class="filter ${filter === 'noted' ? 'active' : ''}" data-filter="noted">有审阅意见 ${notedCount}</button>
      <button class="filter ${filter === 'approved' ? 'active' : ''}" data-filter="approved">已通过 ${approvedCount}</button>
      <span class="subtle-link">${list.length} 份匹配</span>
      <button type="button" class="filter" data-copy-review-notes title="将全部含审阅意见的文档复制为 Markdown 汇总">复制审阅汇总</button>
      <a class="filter" href="/api/review-notes?format=markdown" target="_blank" rel="noopener">导出汇总 ↗</a>
      <select id="purpose-filter" aria-label="资料用途"><option value="all">全部用途</option>${Object.entries(data.purposes || {}).map(([key, name]) => `<option value="${key}" ${purpose === key ? 'selected' : ''}>${escapeHtml(name)}</option>`).join('')}</select>
      <select id="kind-filter" aria-label="文档性质"><option value="all">全部性质</option>${[...new Set(data.documents.map(d => d.kind))].map(k => `<option value="${escapeHtml(k)}" ${kind === k ? 'selected' : ''}>${escapeHtml(kindLabel(k))}</option>`).join('')}</select>
    </div>
    <div class="library"><div class="document-list" aria-label="文档列表">${list.map(d => `<div class="document-item selectable ${selected?.path === d.path ? 'selected' : ''}" data-select-doc="${escapeHtml(d.path)}" data-dblopen-doc="${escapeHtml(d.path)}" title="单击选中，双击打开"><div class="doc-item-tags">${natureBadge(d)} ${badge(d.review === '不适用' ? d.status : d.review)}${d.review_note ? '<span class="badge amber">有意见</span>' : ''}</div><strong>${escapeHtml(d.title)}</strong><p>${escapeHtml(d.summary || '')}</p>${d.recent_change_summary ? `<p class="doc-recent">近改：${escapeHtml(d.recent_change_summary)}</p>` : ''}${d.review_note ? `<div class="doc-item-note">意见：${escapeHtml(d.review_note)}</div>` : ''}<div class="doc-item-foot"><span class="doc-path">${escapeHtml(d.path)}</span>${reviewTriggerBtn(d)}</div></div>`).join('') || empty('没有匹配文档', '修改搜索词或筛选条件。')}</div>${list.length || file ? rightPane : empty('没有匹配文档', '试试“规范”“Wiki”“物品”或任务编号。')}</div>`;
}
function baseline() {
  const base = data.baseline;
  const cards = entries => `<div class="version-grid">${entries.map(([name, value]) => `<div class="version-card"><small>${name}</small><strong>${escapeHtml(value || '未登记')}</strong></div>`).join('')}</div>`;
  return pageTitle('baseline', '已认可版本、当前工作版本与内容/实现基线分别登记。') + `<div class="notice"><strong>${escapeHtml(base?.status || '未记录基准')}</strong><p>认可状态来自基准文件。工作分支、提交或检查通过都不会自动变成正式设计。</p></div><h2>设计基准与验证</h2>${cards([['已认可设计', base?.accepted_design], ['当前工作设计', base?.working_design], ['认可正文提交', base?.accepted_design_input], ['验证状态', base?.validation]])}<h2>内容与实现基线</h2><p>设计采纳、内容建库与工程实现分别登记，不互相推断。</p>${cards([['参考设计版本', base?.design_version], ['内容基线', base?.content_version], ['工程实现', base?.implementation_version]])}${base ? localDocCard(base) : ''}<div class="branch">工作分支 ${escapeHtml(data.git.branch || '未取得')}<br>HEAD ${escapeHtml(data.git.commit || '尚无提交')} ${data.git.dirty ? '· 存在未提交变更' : ''}<br>Git 工作状态不自动代表正式基准。</div>`;
}
function explorations() {
  return pageTitle('explorations', '隔离存放独立探索样机，保持与主线系统的边界。') + (data.explorations.length ? `<div class="task-grid">${data.explorations.map(taskCard).join('')}</div>` : empty('这里还没有探索方向', '可通过探索模板新建独立方向。', `<a ${docAttrs('explorations/README.md')}>打开探索隔离与采纳方式 →</a>`)) + `<div class="baseline-strip"><div><h3>探索结论 → 明确采纳范围 → 正式任务</h3><p>探索中的临时规则和原型不会自动进入主系统。</p></div></div>`;
}
function render() {
  if (!data) return;
  syncModeToggle();
  const current = route();
  $('#crumb').textContent = labels[current.page];
  $('#navigation').innerHTML = Object.entries(labels).map(([key, label]) => {
    const count = key === 'tasks' ? data.tasks.length : key === 'documents' ? pending().length : key === 'map' ? (data.primaryTree?.totalActive ?? '') : key === 'wiki' ? (data.wikiLines?.filter(w => w.docCount > 0).length ?? '') : '';
    return `<a class="nav-link ${current.page === key ? 'active' : ''}" href="#${key}" ${current.page === key ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">${icons[key]}</svg>${label}${count !== '' ? `<span class="nav-count">${count}</span>` : ''}</a>`;
  }).join('');
  const view = {
    overview,
    map: () => primaryMap(current.area, current.kind, current.mode),
    wiki: () => wikiView(current.line, current.doc),
    workspaces: () => workspaces(current.area),
    materials,
    tasks,
    documents: () => documents(current.file, current.purpose),
    baseline,
    explorations,
  }[current.page];
  const prevListScroll = $('.document-list')?.scrollTop || 0;
  $('#main').innerHTML = staleServerBanner() + (failure ? `<div class="error-banner">${escapeHtml(failure)}</div>` : '') + view();
  const nextList = $('.document-list');
  if (nextList && prevListScroll) nextList.scrollTop = prevListScroll;
  renderReviewModal();
  document.title = `${labels[current.page]} · Bloodletting 工作台`;
}
async function refresh(announce = false) {
  if (busy) return;
  busy = true; $('#refresh').disabled = true;
  try {
    const response = await fetch('/api/workspace', { cache: 'no-store' });
    if (!response.ok) throw new Error('读取失败');
    data = normalizeWorkspaceData(await response.json());
    failure = ''; render();
    const time = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date(data.generatedAt));
    $('#sync').textContent = `已读取源文件 · ${time} · ${data.documents.length} 份文档`;
    if (announce) toast('已重新读取源文件');
  } catch {
    failure = '读取失败。请确认本地服务正在运行，再点击刷新。';
    if (data) { failure += ' 当前显示的是上次读取的内容。'; render(); }
    else $('#main').innerHTML = `<div class="error">${failure}<br><button data-retry>重新连接</button></div>`;
    $('#sync').textContent = '读取失败 · 当前未同步';
  } finally { busy = false; $('#refresh').disabled = false; }
}
function toast(text) { $('#toast').textContent = text; $('#toast').classList.add('show'); setTimeout(() => $('#toast').classList.remove('show'), 2600); }
document.addEventListener('click', event => {
  if (event.target?.id === 'review-modal') {
    closeReviewModal();
    return;
  }
  const target = event.target?.closest?.('button,a,[data-select-doc]'); if (!target) return;
  if (target.hasAttribute('data-review-doc')) {
    event.preventDefault();
    openReviewModal(target.dataset.reviewDoc);
    return;
  }
  if (target.hasAttribute('data-review-nav')) {
    event.preventDefault();
    stepReviewModal(target.dataset.reviewNav === 'prev' ? -1 : 1);
    return;
  }
  if (target.hasAttribute('data-review-close')) {
    if (target.tagName === 'BUTTON') event.preventDefault();
    closeReviewModal();
    return;
  }
  if (target.hasAttribute('data-review-state')) {
    event.preventDefault();
    const form = target.closest('[data-review-form]');
    if (!form) return;
    const state = target.dataset.reviewState;
    form.dataset.selectedReview = state;
    for (const btn of form.querySelectorAll('[data-review-state]')) {
      const active = btn.dataset.reviewState === state;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    reviewModalDirty = true;
    const dirtyTag = form.querySelector?.('[data-review-dirty]');
    if (dirtyTag) dirtyTag.hidden = false;
    return;
  }
  if (target.hasAttribute('data-review-clear')) {
    event.preventDefault();
    const form = target.closest('[data-review-form]');
    const input = form?.querySelector('[data-review-input]');
    if (input) {
      input.value = '';
      const counter = form.querySelector('[data-review-count]');
      if (counter) counter.textContent = '0 / 2000 · 仅修改 YAML 审阅字段，不触碰正文';
      reviewModalDirty = true;
      const dirtyTag = form.querySelector?.('[data-review-dirty]');
      if (dirtyTag) dirtyTag.hidden = false;
      input.focus();
    }
    return;
  }
  if (target.hasAttribute('data-review-save')) {
    event.preventDefault();
    submitReviewUpdate(target.closest('[data-review-form]'));
    return;
  }
  if (target.hasAttribute('data-review-save-next')) {
    event.preventDefault();
    submitReviewUpdate(target.closest('[data-review-form]'), '', { advance: true });
    return;
  }
  if (target.hasAttribute('data-review-approve')) {
    event.preventDefault();
    const hasNext = Boolean(reviewModalPath && reviewModalQueue.indexOf(reviewModalPath) < reviewModalQueue.length - 1);
    submitReviewUpdate(target.closest('[data-review-form]'), '已通过', { advance: hasNext });
    return;
  }
  if (target.hasAttribute('data-copy-review-notes')) {
    event.preventDefault();
    copyReviewNotesSummary();
    return;
  }
  if (target.hasAttribute('data-select-doc')) {
    event.preventDefault();
    const nextPath = target.dataset.selectDoc;
    if (nextPath) {
      selectedDocPath = nextPath;
      if (route().file && typeof history !== 'undefined' && history.replaceState) {
        try { history.replaceState(null, '', docHref(nextPath)); } catch { /* ignore */ }
      }
      render();
    }
    return;
  }
  if (target.hasAttribute('data-open-mode')) {
    openMode = target.dataset.openMode === 'browser' ? 'browser' : 'local';
    wikiInlinePreview = false;
    try { localStorage.setItem('bloodletting-open-mode', openMode); } catch { /* ignore */ }
    toast(openMode === 'local' ? '已切换：点击文档直接用本机 MD 阅读器打开' : '已切换：点击文档在浏览器内预览');
    render();
    return;
  }
  if (target.hasAttribute('data-force-local')) {
    event.preventDefault();
    openInLocalReader(target.dataset.forceLocal);
    return;
  }
  if (target.hasAttribute('data-preview-doc')) {
    event.preventDefault();
    closeReviewModal();
    location.hash = `doc=${encodeURIComponent(target.dataset.previewDoc)}`;
    return;
  }
  if (target.hasAttribute('data-wiki-open')) {
    event.preventDefault();
    activeWikiDoc = target.dataset.wikiOpen;
    openInLocalReader(activeWikiDoc);
    render();
    return;
  }
  if (target.hasAttribute('data-wiki-step')) {
    event.preventDefault();
    activeWikiDoc = target.dataset.wikiStep;
    if (openMode === 'local' && !wikiInlinePreview) {
      openInLocalReader(activeWikiDoc);
      render();
    } else {
      location.hash = `wiki=${encodeURIComponent(activeWikiLine)}&doc=${encodeURIComponent(activeWikiDoc)}`;
    }
    return;
  }
  if (target.hasAttribute('data-wiki-preview')) {
    event.preventDefault();
    activeWikiDoc = target.dataset.wikiPreview;
    wikiInlinePreview = true;
    render();
    return;
  }
  if (target.hasAttribute('data-wiki-close-preview')) {
    wikiInlinePreview = false;
    render();
    return;
  }
  if (target.hasAttribute('data-open-doc') && openMode === 'local' && !event.metaKey && !event.ctrlKey) {
    event.preventDefault();
    openInLocalReader(target.dataset.openDoc);
    return;
  }
  if (target.hasAttribute('data-filter')) { filter = target.dataset.filter; purpose = 'all'; kind = 'all'; search = ''; $('#search').value = ''; if (route().page !== 'documents') location.hash = 'documents'; else render(); }
  if (target.hasAttribute('data-task-filter')) { taskFilter = target.dataset.taskFilter; render(); }
  if (target.hasAttribute('data-toggle-archived-tasks')) { showArchivedTasks = !showArchivedTasks; taskFilter = 'all'; render(); }
  if (target.hasAttribute('data-map-mode')) { mapMode = target.dataset.mapMode; location.hash = mapMode === 'nature' ? 'kind=all' : 'map'; render(); }
  if (target.hasAttribute('data-map-area')) { mapArea = target.dataset.mapArea; location.hash = mapArea === 'all' ? 'map' : `map=${encodeURIComponent(mapArea)}`; render(); }
  if (target.hasAttribute('data-map-kind')) { mapKind = target.dataset.mapKind; location.hash = `kind=${encodeURIComponent(mapKind)}`; render(); }
  if (target.hasAttribute('data-map-expand')) { mapExpanded = target.dataset.mapExpand === 'open'; render(); }
  if (target.hasAttribute('data-map-archived')) { mapArchived = !mapArchived; render(); }
  if (target.hasAttribute('data-clear-search')) { search = ''; $('#search').value = ''; render(); }
  if (target.hasAttribute('data-mode')) { raw = target.dataset.mode === 'raw'; render(); }
  if (target.hasAttribute('data-retry')) refresh();
  if (target.classList.contains('nav-link')) { filter = 'all'; kind = 'all'; purpose = 'all'; mapArea = 'all'; mapKind = 'all'; wikiInlinePreview = false; search = ''; $('#search').value = ''; if (route().page === target.hash.slice(1)) render(); }
});
document.addEventListener('dblclick', event => {
  if (event.target?.closest?.('button,a')) return;
  const item = event.target?.closest?.('[data-dblopen-doc]');
  if (!item) return;
  const filePath = item.dataset.dblopenDoc;
  if (!filePath) return;
  event.preventDefault();
  selectedDocPath = filePath;
  if (openMode === 'local') {
    openInLocalReader(filePath);
  } else {
    docInlinePreview = true;
    location.hash = `doc=${encodeURIComponent(filePath)}`;
  }
});
document.addEventListener('input', event => {
  if (!event.target?.hasAttribute?.('data-review-input')) return;
  const form = event.target.closest?.('[data-review-form]');
  const counter = form?.querySelector?.('[data-review-count]');
  if (counter) counter.textContent = `${[...event.target.value].length} / 2000 · 仅修改 YAML 审阅字段，不触碰正文`;
  reviewModalDirty = true;
  const dirtyTag = form?.querySelector?.('[data-review-dirty]');
  if (dirtyTag) dirtyTag.hidden = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && reviewModalPath) {
    closeReviewModal();
    return;
  }
  if (reviewModalPath) {
    const inTextarea = event.target?.hasAttribute?.('data-review-input');
    if ((event.altKey || !inTextarea) && event.key === 'ArrowLeft') {
      event.preventDefault();
      stepReviewModal(-1);
      return;
    }
    if ((event.altKey || !inTextarea) && event.key === 'ArrowRight') {
      event.preventDefault();
      stepReviewModal(1);
      return;
    }
  }
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && event.target?.hasAttribute?.('data-review-input')) {
    event.preventDefault();
    submitReviewUpdate(event.target.closest?.('[data-review-form]'));
  }
});
document.addEventListener('change', event => { if (event.target.id === 'kind-filter') { kind = event.target.value; render(); } if (event.target.id === 'purpose-filter') { purpose = event.target.value; location.hash = purpose === 'all' ? 'documents' : `purpose=${purpose}`; render(); } });
$('#search').addEventListener('input', event => { search = event.target.value; const page = route().page; if (page === 'map' || page === 'documents') render(); else { purpose = 'all'; filter = 'all'; kind = 'all'; location.hash = 'documents'; } });
$('#refresh').addEventListener('click', () => refresh(true));
window.addEventListener('hashchange', () => { raw = false; docInlinePreview = false; closeReviewModal(); render(); window.scrollTo({ top: 0, behavior: 'instant' }); });
refresh();
