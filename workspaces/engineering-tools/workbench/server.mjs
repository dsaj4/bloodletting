import http from 'node:http';
import {serveLab} from '../parallel/review.mjs';
import { readFile, readdir, realpath, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawn } from 'node:child_process';
import {
  buildNatureCatalog,
  buildPrimaryTree,
  buildWikiLines,
  clampRecentChange,
  formatNatureMapMarkdown,
  formatPrimaryMapMarkdown,
  formatReviewNotesMarkdown,
  formatWikiLinesMarkdown,
  isArchivedDoc,
  purposeFor,
  workspaceCatalog,
} from './catalog.mjs';

export const SERVER_VERSION = '2026-12-12-parallel-v1';
export const DEFAULT_PORT = 4318;
export const VALID_REVIEW_STATES = ['待审阅', '已通过', '不适用'];
export const REVIEW_NOTE_MAX = 2000;
const assetRoot = path.dirname(fileURLToPath(import.meta.url));
export const root = path.resolve(assetRoot, '../../..');
const assets = new Map([['/', 'index.html'], ['/app.js', 'app.js'], ['/style.css', 'style.css']]);
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

function shanghaiToday() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const byType = Object.fromEntries(parts.map(p => [p.type, p.value]));
  return `${byType.year}-${byType.month}-${byType.day}`;
}

function isValidIsoDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value || '') &&
    !Number.isNaN(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value;
}

export function parseDocument(source, relativePath) {
  source = source.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const meta = {};
  const header = source.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (header) {
    const lines = header[1].split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const blockMatch = line.match(/^([a-z_]+):\s*\|[-]?\s*$/);
      if (blockMatch) {
        const key = blockMatch[1];
        const blockLines = [];
        while (i + 1 < lines.length && (lines[i + 1].startsWith('  ') || lines[i + 1] === '')) {
          const next = lines[++i];
          blockLines.push(next.startsWith('  ') ? next.slice(2) : '');
        }
        while (blockLines.length && blockLines[blockLines.length - 1] === '') blockLines.pop();
        meta[key] = blockLines.join('\n');
        continue;
      }
      const match = line.match(/^([a-z_]+):\s*(.*)$/);
      if (match) meta[match[1]] = match[2].trim();
    }
  }
  const body = header ? source.slice(header[0].length).trim() : source.trim();
  const checks = [...body.matchAll(/^\s*- \[([ xX])\] (.+)$/gm)].map(m => ({ done: m[1] !== ' ', text: m[2] }));
  return {
    ...meta, path: relativePath, title: meta.title || body.match(/^# (.+)$/m)?.[1] || relativePath,
    kind: meta.kind || 'record', subtype: meta.subtype || '',
    wiki_line: meta.wiki_line || '', wiki_order: meta.wiki_order || '',
    status: meta.status || '未标注', review: meta.review || '未标注',
    review_note: meta.review_note || '',
    updated: meta.updated || '未标注', body, source, checks,
  };
}

export function updateFrontmatterReview(source, { review, reviewed, review_note } = {}) {
  const hasBom = source.startsWith('\uFEFF');
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  const normalized = source.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---(\n[\s\S]*)?$/);
  if (!match) {
    const error = new Error('该文档缺少 YAML 元数据头，无法直接写入审阅字段');
    error.statusCode = 400;
    throw error;
  }
  const headerLines = match[1].split('\n');
  const rest = match[2] ?? '';
  const entries = [];
  for (let i = 0; i < headerLines.length; i++) {
    const line = headerLines[i];
    const blockMatch = line.match(/^([a-z_]+):\s*\|[-]?\s*$/);
    if (blockMatch) {
      const rawLines = [line];
      while (i + 1 < headerLines.length && (headerLines[i + 1].startsWith('  ') || headerLines[i + 1] === '')) {
        rawLines.push(headerLines[++i]);
      }
      entries.push({ key: blockMatch[1], rawLines });
      continue;
    }
    const keyMatch = line.match(/^([a-z_]+):\s*(.*)$/);
    entries.push({ key: keyMatch ? keyMatch[1] : null, rawLines: [line] });
  }
  const setEntry = (key, rawLines, afterKeys = []) => {
    const existing = entries.find(e => e.key === key);
    if (existing) { existing.rawLines = rawLines; return; }
    let insertAt = entries.length;
    for (const anchor of afterKeys) {
      const idx = entries.findIndex(e => e.key === anchor);
      if (idx >= 0) { insertAt = idx + 1; break; }
    }
    entries.splice(insertAt, 0, { key, rawLines });
  };
  const removeEntry = key => {
    for (let i = entries.length - 1; i >= 0; i--) if (entries[i].key === key) entries.splice(i, 1);
  };

  if (review !== undefined) {
    const cleanReview = String(review).trim();
    if (!VALID_REVIEW_STATES.includes(cleanReview)) {
      const error = new Error(`不支持的审阅状态，仅支持：${VALID_REVIEW_STATES.join(' / ')}`);
      error.statusCode = 400;
      throw error;
    }
    setEntry('review', [`review: ${cleanReview}`], ['status', 'subtype', 'kind', 'title']);
    if (cleanReview === '已通过') {
      const targetDate = reviewed !== undefined && String(reviewed).trim() !== '' ? String(reviewed).trim() : shanghaiToday();
      if (!isValidIsoDate(targetDate)) {
        const error = new Error('reviewed 应为有效 YYYY-MM-DD 日期');
        error.statusCode = 400;
        throw error;
      }
      setEntry('reviewed', [`reviewed: ${targetDate}`], ['review']);
    } else if (reviewed !== undefined && String(reviewed).trim() !== '') {
      const targetDate = String(reviewed).trim();
      if (!isValidIsoDate(targetDate)) {
        const error = new Error('reviewed 应为有效 YYYY-MM-DD 日期');
        error.statusCode = 400;
        throw error;
      }
      setEntry('reviewed', [`reviewed: ${targetDate}`], ['review']);
    }
  } else if (reviewed !== undefined && String(reviewed).trim() !== '') {
    const targetDate = String(reviewed).trim();
    if (!isValidIsoDate(targetDate)) {
      const error = new Error('reviewed 应为有效 YYYY-MM-DD 日期');
      error.statusCode = 400;
      throw error;
    }
    setEntry('reviewed', [`reviewed: ${targetDate}`], ['review']);
  }

  if (review_note !== undefined) {
    const cleaned = String(review_note ?? '')
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map(l => l.replace(/[ \t]+$/g, ''))
      .join('\n')
      .trim();
    if ([...cleaned].length > REVIEW_NOTE_MAX) {
      const error = new Error(`审阅意见超过 ${REVIEW_NOTE_MAX} 字上限`);
      error.statusCode = 400;
      throw error;
    }
    if (!cleaned) {
      removeEntry('review_note');
    } else {
      const useBlock = cleaned.includes('\n') || /^[|>]/.test(cleaned) || /^---/.test(cleaned);
      const rawLines = useBlock
        ? ['review_note: |', ...cleaned.split('\n').map(l => (l === '' ? '' : `  ${l}`))]
        : [`review_note: ${cleaned}`];
      setEntry('review_note', rawLines, ['reviewed', 'review']);
    }
  }

  const newHeader = entries.flatMap(e => e.rawLines).join('\n');
  const rebuilt = `---\n${newHeader}\n---${rest}`;
  return (hasBom ? '\uFEFF' : '') + (eol === '\r\n' ? rebuilt.replace(/\n/g, '\r\n') : rebuilt);
}

async function containedFile(base, filename) {
  const [realBase, realFile] = await Promise.all([realpath(base), realpath(filename)]);
  const relative = path.relative(realBase, realFile);
  if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('outside workspace');
  return realFile;
}

export function defaultOpenLocalFile(realFile) {
  return new Promise((resolve, reject) => {
    const target = process.platform === 'win32' ? path.win32.resolve(realFile) : realFile;
    const [cmd, args] = process.platform === 'win32'
      ? ['explorer.exe', [target]]
      : process.platform === 'darwin'
        ? ['open', [target]]
        : ['xdg-open', [target]];
    const child = spawn(cmd, args, { windowsHide: true, stdio: 'ignore', detached: true });
    child.once('error', reject);
    child.unref();
    // explorer.exe delegates immediately to ShellExecuteW (default .md app such as Typora).
    setTimeout(() => resolve({ command: cmd, target }), 40);
  });
}

async function readJsonBody(req, maxBytes = 4096) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) throw new Error('body too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

export function enrichRecentChanges(documents) {
  const byPath = new Map(documents.map(doc => [doc.path, doc]));
  for (const doc of documents) {
    doc.archived = isArchivedDoc(doc.path);
    if (doc.recent_change) {
      doc.recent_change_summary = clampRecentChange(doc.recent_change);
      doc.recent_change_source = 'metadata';
      doc.recent_change_date = doc.updated;
    } else {
      const record = doc.change_record ? byPath.get(doc.change_record) : null;
      if (record?.summary) {
        doc.recent_change_summary = clampRecentChange(record.summary);
        doc.recent_change_source = 'change_record';
        doc.recent_change_date = record.updated || doc.updated;
      } else {
        const prefix = doc.updated && doc.updated !== '未标注' ? `${doc.updated} 更新` : '更新时间未标注';
        doc.recent_change_summary = clampRecentChange(`${prefix}；尚未登记独立修改摘要，可点击打开正文查看`);
        doc.recent_change_source = 'fallback';
        doc.recent_change_date = doc.updated;
      }
    }
  }
  return documents;
}

export async function readDocuments(base = root) {
  const paths = [];
  async function walk(relative) {
    const absolute = path.join(base, relative);
    try {
      await containedFile(base, absolute);
      for (const entry of await readdir(absolute, { withFileTypes: true })) {
        if (entry.isSymbolicLink() || entry.name.startsWith('.') || ['node_modules', 'dist', 'build', 'output'].includes(entry.name)) continue;
        const child = relative ? `${relative}/${entry.name}` : entry.name;
        if (entry.isDirectory()) await walk(child);
        else if (entry.isFile() && entry.name.endsWith('.md')) paths.push(child);
      }
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  for (const name of ['README.md', 'AGENTS.md', 'CONTEXT.md']) {
    try {
      const resolved = await containedFile(base, path.join(base, name));
      if ((await stat(resolved)).isFile()) paths.push(name);
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  await walk('docs');
  await walk('explorations');
  // Read authored specifications, not engine/tool dependencies or generated output.
  for (const directory of [
    'workspaces/gameplay-content/wiki',
    'workspaces/gameplay-content/game-positioning',
    'workspaces/gameplay-content/design',
    'workspaces/gameplay-content/rules',
    'workspaces/gameplay-content/content',
    'workspaces/world-narrative/design',
    'workspaces/audiovisual-interaction/art',
    'workspaces/audiovisual-interaction/ui',
    'workspaces/audiovisual-interaction/reviews',
    'workspaces/demo-planning',
  ]) await walk(directory);
  for (const name of [
    'workspaces/README.md', 'workspaces/gameplay-content/README.md', 'workspaces/world-narrative/README.md',
    'workspaces/audiovisual-interaction/README.md', 'workspaces/engineering-tools/README.md',
    'workspaces/engineering-tools/workbench/README.md',
    'workspaces/engineering-tools/parallel/README.md',
    'prototypes/first-playable/README.md', 'prototypes/pulse-v2/README.md',
    'prototypes/README.md', 'prototypes/demo-production-requirements.md', 'prototypes/demo-feel-spec.md',
  ]) {
    try { await containedFile(base, path.join(base, name)); paths.push(name); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  const uniquePaths = [...new Set(paths)].sort();
  const docs = await Promise.all(uniquePaths.map(async relative => {
    const absolute = await containedFile(base, path.join(base, relative));
    const source = await readFile(absolute, 'utf8');
    const doc = parseDocument(source, relative);
    doc.purpose = purposeFor(relative);
    doc.modified = (await stat(absolute)).mtime.toISOString();
    return doc;
  }));
  return enrichRecentChanges(docs);
}

function gitState(base) {
  const run = args => {
    try { return execFileSync('git', args, { cwd: base, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'], timeout: 3000 }).trim(); }
    catch { return null; }
  };
  return { branch: run(['branch', '--show-current']), commit: run(['rev-parse', '--verify', 'HEAD']), dirty: Boolean(run(['status', '--porcelain'])) };
}

function isTaskDoc(doc) {
  return (doc.kind === 'record' && doc.subtype === 'task') || doc.kind === 'task';
}

let reviewWriteQueue = Promise.resolve();

export function saveDocumentReview(base, requestedPath, { review, reviewed, review_note } = {}) {
  const task = async () => {
    const requested = typeof requestedPath === 'string' ? requestedPath.trim() : '';
    if (!requested || !requested.toLowerCase().endsWith('.md')) {
      const error = new Error('仅支持审阅已纳入的 Markdown 文档');
      error.statusCode = 404;
      throw error;
    }
    const existing = (await readDocuments(base)).find(d => d.path === requested);
    if (!existing) {
      const error = new Error('文档不存在或不在审阅范围');
      error.statusCode = 404;
      throw error;
    }
    const realFile = await containedFile(base, path.join(base, existing.path));
    if (!realFile.toLowerCase().endsWith('.md')) {
      const error = new Error('仅支持审阅 Markdown 文件');
      error.statusCode = 404;
      throw error;
    }
    const currentSource = await readFile(realFile, 'utf8');
    const updatedSource = updateFrontmatterReview(currentSource, { review, reviewed, review_note });
    await writeFile(realFile, updatedSource, 'utf8');
    const parsed = parseDocument(updatedSource, existing.path);
    parsed.purpose = purposeFor(existing.path);
    parsed.modified = (await stat(realFile)).mtime.toISOString();
    return {
      saved: true,
      path: parsed.path,
      title: parsed.title,
      review: parsed.review,
      reviewed: parsed.reviewed || '',
      review_note: parsed.review_note || '',
      document: parsed,
    };
  };
  const next = reviewWriteQueue.then(task, task);
  reviewWriteQueue = next.catch(() => {});
  return next;
}

export async function snapshot(base = root) {
  const documents = await readDocuments(base);
  return {
    ...await workspaceCatalog(base),
    serverVersion: SERVER_VERSION,
    capabilities: { openLocal: true, wikiLines: true, natureCatalog: true, reviewEdit: true },
    generatedAt: new Date().toISOString(), root: base, git: gitState(base), documents,
    primaryTree: buildPrimaryTree(documents),
    natureCatalog: buildNatureCatalog(documents),
    wikiLines: buildWikiLines(documents),
    tasks: documents.filter(d => /^docs\/development\/tasks\/[^/]+\/task\.md$/.test(d.path) && isTaskDoc(d)),
    archivedTasks: documents.filter(d => /^docs\/development\/archive\/tasks\/[^/]+\/task\.md$/.test(d.path) && isTaskDoc(d)),
    explorations: documents.filter(d => /^explorations\/[^/]+\/README\.md$/.test(d.path)),
    baseline: documents.find(d => d.path === 'docs/governance/baseline.md') || null,
  };
}

function checkSameOriginPost(req, send, actionName) {
  if (req.method !== 'POST') {
    send(405, JSON.stringify({ error: `请通过同源 POST ${actionName}` }));
    return false;
  }
  const origin = req.headers.origin || '';
  const fetchSite = req.headers['sec-fetch-site'] || '';
  if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) {
    send(403, JSON.stringify({ error: `拒绝跨源${actionName}请求` }));
    return false;
  }
  if (fetchSite && !['same-origin', 'none'].includes(fetchSite)) {
    send(403, JSON.stringify({ error: `拒绝跨站${actionName}请求` }));
    return false;
  }
  return true;
}

export function createServer(base = root, { openLocalFile = defaultOpenLocalFile } = {}) {
  return http.createServer(async (req, res) => {
    const send = (code, body, type = 'application/json') => {
      res.writeHead(code, {
        'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
      });
      res.end(req.method === 'HEAD' ? undefined : body);
    };
    try {
      // Local-only service. Reject DNS-rebinding hosts.
      if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host || '')) return send(403, '{"error":"仅支持本机访问"}');
      const url = new URL(req.url, 'http://127.0.0.1');
      if (url.pathname.startsWith('/lab/')) {
        return await serveLab({base,req,res,url,send,readJsonBody,checkSameOriginPost});
      }

      // Local OS Markdown viewer launch: strictly same-origin POST + allowlisted in-workspace .md only.
      if (url.pathname === '/api/open') {
        if (!checkSameOriginPost(req, send, '打开本机文档')) return;
        let payload;
        try { payload = await readJsonBody(req); } catch { return send(400, '{"error":"无效请求体"}'); }
        const requested = typeof payload?.path === 'string' ? payload.path.trim() : '';
        if (!requested || !requested.toLowerCase().endsWith('.md')) return send(404, '{"error":"仅支持打开已纳入的 Markdown 文档"}');
        const document = (await readDocuments(base)).find(d => d.path === requested);
        if (!document) return send(404, '{"error":"文档不存在或不在展示范围"}');
        const realFile = await containedFile(base, path.join(base, document.path));
        if (!realFile.toLowerCase().endsWith('.md')) return send(404, '{"error":"仅支持打开 Markdown 文件"}');
        await openLocalFile(realFile);
        return send(200, JSON.stringify({ opened: true, path: document.path, title: document.title, file: realFile }));
      }

      // Lightweight review writeback: strictly same-origin POST, YAML review/reviewed/review_note only.
      if (url.pathname === '/api/review') {
        if (!checkSameOriginPost(req, send, '保存审阅记录')) return;
        let payload;
        try { payload = await readJsonBody(req, 16384); } catch { return send(400, '{"error":"无效请求体或内容过大"}'); }
        if (!payload || typeof payload !== 'object') return send(400, '{"error":"无效请求体"}');
        if (payload.review === undefined && payload.review_note === undefined && payload.reviewed === undefined) {
          return send(400, '{"error":"请至少提供 review 或 review_note 字段"}');
        }
        try {
          const result = await saveDocumentReview(base, payload.path, {
            review: payload.review,
            reviewed: payload.reviewed,
            review_note: payload.review_note,
          });
          return send(200, JSON.stringify(result));
        } catch (error) {
          const code = error?.statusCode && Number.isInteger(error.statusCode) ? error.statusCode : 500;
          return send(code, JSON.stringify({ error: error?.message || '保存审阅记录失败' }));
        }
      }

      if (!['GET', 'HEAD'].includes(req.method)) return send(405, '{"error":"该接口仅支持只读访问"}');
      if (url.pathname === '/api/workspace') return send(200, JSON.stringify(await snapshot(base)));
      if (url.pathname === '/api/review-notes') {
        const docs = await readDocuments(base);
        const includeArchived = url.searchParams.get('archived') === '1';
        if (url.searchParams.get('format') === 'markdown') {
          return send(200, formatReviewNotesMarkdown(docs, { includeArchived }), 'text/plain');
        }
        const pool = docs.filter(d => includeArchived || !isArchivedDoc(d.path));
        const items = pool
          .filter(d => String(d.review_note || '').trim())
          .map(d => ({ path: d.path, title: d.title, kind: d.kind, review: d.review, reviewed: d.reviewed || '', review_note: d.review_note }));
        return send(200, JSON.stringify({
          total: pool.length,
          approved: pool.filter(d => d.review === '已通过').length,
          pending: pool.filter(d => d.review === '待审阅').length,
          notedCount: items.length,
          items,
        }));
      }
      if (url.pathname === '/api/primary-map') {
        const docs = await readDocuments(base);
        const area = url.searchParams.get('area') || '';
        const kindParam = url.searchParams.get('kind') || '';
        const wikiParam = url.searchParams.get('wiki') || '';
        const includeArchived = url.searchParams.get('archived') === '1';
        if (kindParam) {
          const catalog = buildNatureCatalog(docs);
          if (url.searchParams.get('format') === 'markdown') {
            return send(200, formatNatureMapMarkdown(catalog, { kind: kindParam === 'all' ? '' : kindParam }), 'text/plain');
          }
          return send(200, JSON.stringify(catalog));
        }
        if (wikiParam) {
          const lines = buildWikiLines(docs);
          if (url.searchParams.get('format') === 'markdown') {
            return send(200, formatWikiLinesMarkdown(lines, { wiki: wikiParam === 'all' ? '' : wikiParam }), 'text/plain');
          }
          return send(200, JSON.stringify(lines));
        }
        const tree = buildPrimaryTree(docs);
        if (url.searchParams.get('format') === 'markdown') {
          return send(200, formatPrimaryMapMarkdown(tree, { area, includeArchived }), 'text/plain');
        }
        return send(200, JSON.stringify(tree));
      }
      if (url.pathname === '/api/document' || url.pathname === '/api/raw') {
        const document = (await readDocuments(base)).find(d => d.path === url.searchParams.get('path'));
        if (!document) return send(404, '{"error":"文档不存在或不在展示范围"}');
        return url.pathname === '/api/raw' ? send(200, document.source, 'text/plain') : send(200, JSON.stringify(document));
      }
      if (!assets.has(url.pathname)) return send(404, '{"error":"页面不存在"}');
      const asset = assets.get(url.pathname);
      send(200, await readFile(path.join(assetRoot, asset)), mime[path.extname(asset)]);
    } catch {
      send(500, '{"error":"读取失败，请检查文件状态后重试；没有沿用旧快照"}');
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--print-map')) {
    const getArg = flag => {
      const idx = process.argv.indexOf(flag);
      return idx >= 0 ? process.argv[idx + 1] || '' : '';
    };
    const area = getArg('--area');
    const kindParam = getArg('--kind');
    const wikiParam = getArg('--wiki');
    const includeArchived = process.argv.includes('--archived');
    const reviewNotesOnly = process.argv.includes('--review-notes');
    const asJson = process.argv.includes('--json');
    const docs = await readDocuments(root);
    if (reviewNotesOnly) {
      const pool = docs.filter(d => includeArchived || !isArchivedDoc(d.path));
      if (asJson) {
        console.log(JSON.stringify(pool.filter(d => String(d.review_note || '').trim()).map(d => ({
          path: d.path, title: d.title, kind: d.kind, review: d.review, reviewed: d.reviewed || '', review_note: d.review_note,
        })), null, 2));
      } else {
        console.log(formatReviewNotesMarkdown(docs, { includeArchived }));
      }
    } else if (kindParam) {
      const catalog = buildNatureCatalog(docs);
      console.log(asJson ? JSON.stringify(catalog, null, 2) : formatNatureMapMarkdown(catalog, { kind: kindParam === 'all' ? '' : kindParam }));
    } else if (wikiParam) {
      const lines = buildWikiLines(docs);
      console.log(asJson ? JSON.stringify(lines, null, 2) : formatWikiLinesMarkdown(lines, { wiki: wikiParam === 'all' ? '' : wikiParam }));
    } else {
      const tree = buildPrimaryTree(docs);
      console.log(asJson ? JSON.stringify(tree, null, 2) : formatPrimaryMapMarkdown(tree, { area, includeArchived }));
    }
  } else {
    const portArg = process.argv.indexOf('--port');
    const port = portArg >= 0 ? Number(process.argv[portArg + 1]) : DEFAULT_PORT;
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid port');
    const server = createServer();
    server.on('error', error => { console.error(`工作台启动失败：${error.code}`); process.exitCode = 1; });
    server.listen(port, '127.0.0.1', () => console.log(`Bloodletting 工作台 (${SERVER_VERSION}) http://127.0.0.1:${port}\n文件根目录 ${root}\n支持本机 MD 阅读器直开与轻量审阅回写（仅 YAML review/reviewed/review_note）；按 Ctrl+C 关闭。`));
  }
}
