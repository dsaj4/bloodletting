import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDocument } from '../workbench/server.mjs';
import { validateDocuments } from './check-workspace.mjs';

const sample = `---
title: 任务样本
kind: record
subtype: task
status: 进行中
review: 不适用
updated: 2026-12-08
summary: 验证入口
id: T-999
owner: 测试
stage: 检查
baseline: 固定测试输入
branch: fixture
---
# 任务样本`;

test('文档检查拒绝失效修改记录、无日期通过状态和重复任务身份', () => {
  const first = parseDocument(sample, 'docs/development/tasks/T-999/task.md');
  assert.deepEqual(validateDocuments([first]), []);
  const invalid = { ...first, path: 'docs/development/tasks/T-998/task.md', review: '已通过', change_record: '../missing.md' };
  const errors = validateDocuments([first, invalid]);
  assert.ok(errors.some(error => error.includes('reviewed')));
  assert.ok(errors.some(error => error.includes('change_record')));
  assert.ok(errors.some(error => error.includes('ID 重复')));
  assert.ok(validateDocuments([{ ...first, updated: '2026-02-30' }]).some(error => error.includes('有效')));
  const noTitle = parseDocument(sample.replace('title: 任务样本\n', ''), first.path);
  assert.ok(validateDocuments([noTitle]).some(error => error.includes('缺少 title')));
});

test('重新审阅可以保留上次确认日期；模板不按正式任务校验', () => {
  const doc = parseDocument(sample, 'docs/development/tasks/T-999/task.md');
  const pending = { ...doc, review: '待审阅', reviewed: '2026-12-01', review_base: '7227117' };
  assert.deepEqual(validateDocuments([pending]), []);
  const template = { ...doc, path: 'docs/templates/task.md', kind: 'standard', subtype: 'template', id: undefined, owner: undefined, branch: undefined };
  assert.deepEqual(validateDocuments([template]), []);
});

test('recent_change 字段不得超过 100 字上限', () => {
  const doc = parseDocument(sample, 'workspaces/gameplay-content/content/recipes/example.md');
  const ok = { ...doc, kind: 'content', subtype: 'recipe', recent_change: '补齐核心物品属性字典并同步配方词条，供工作台与多 Agent 直接查阅。' };
  assert.deepEqual(validateDocuments([ok]), []);
  const exact100 = { ...ok, recent_change: '字'.repeat(100) };
  assert.deepEqual(validateDocuments([exact100]), []);
  const tooLong = { ...ok, recent_change: '字'.repeat(101) };
  const errors = validateDocuments([tooLong]);
  assert.ok(errors.some(error => error.includes('recent_change 超过 100 字上限')));
});

test('强制校验八大标准性质白名单、content 必填 subtype 与同类统一章节骨架', () => {
  const badKind = parseDocument(sample.replace('kind: record', 'kind: document'), 'workspaces/gameplay-content/wiki/bad.md');
  assert.ok(validateDocuments([badKind]).some(e => e.includes('不在八大标准性质白名单内')));

  const missingSub = parseDocument(sample.replace('kind: record\nsubtype: task', 'kind: content'), 'workspaces/gameplay-content/content/recipes/r.md');
  assert.ok(validateDocuments([missingSub]).some(e => e.includes('必须填写 subtype')));

  const badRule = parseDocument(
    '---\ntitle: 规则\nkind: rule\nsubtype: combat\nstatus: 生效\nreview: 待审阅\nupdated: 2026-12-08\nsummary: 测\n---\n# 规则\n## 随便写的标题\n',
    'workspaces/gameplay-content/rules/99-test.md'
  );
  assert.ok(validateDocuments([badRule]).some(e => e.includes('缺少同类统一结构章节：## 核心职责与边界')));

  const goodRule = parseDocument(
    '---\ntitle: 规则\nkind: rule\nsubtype: combat\nstatus: 生效\nreview: 待审阅\nupdated: 2026-12-08\nsummary: 测\n---\n# 规则\n## 核心职责与边界\n## 核心规则正文\n## 关联系统与未决项\n',
    'workspaces/gameplay-content/rules/99-test.md'
  );
  assert.deepEqual(validateDocuments([goodRule]), []);
});
