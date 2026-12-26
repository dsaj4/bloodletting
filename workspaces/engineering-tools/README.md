---
title: 工程与工具 · 工作区入口
kind: index
subtype: workspace
status: 生效
review: 待审阅
updated: 2026-12-12
summary: Bloodletting 正式游戏工程预留目录、自动化校验、并行开发与本地审阅工作台入口。
recent_change: 增加并行开发工具和匿名审阅入口。
change_record: docs/development/tasks/T-030-parallel-infrastructure/records/2026-12-12-infrastructure.md
---

# 工程与工具（`workspaces/engineering-tools/`）

## 目录职责

| 子目录 | 责任范围 |
| --- | --- |
| [parallel/](parallel/README.md) | 多路线探索的独立任务包、收件、复验、匿名对照与评审记录 |
| `game/` | 正式游戏工程预留目录（早期验证性切片与短期 Demo 保留于 `prototypes/`） |
| `tools/` | 持续维护的自动化检查脚本（`check-workspace.mjs` 及测试）与项目制作工具 |
| `workbench/` | 本地零依赖审阅工作台源码（`server.mjs`、`catalog.mjs`、`launch.mjs`、`app.js`、`index.html`、`style.css`） |

## 导航入口

- [本地工作台使用、双维度地图与校验说明](workbench/README.md)

## 跨区关联

- 治理规范与入口：[文档职责合同](../../docs/governance/document-contract.md) ｜ [Demo 策划与统筹](../demo-planning/README.md) ｜ [短期原型总览](../../prototypes/README.md)
