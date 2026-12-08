---
title: 0001 · 工作区基座与三维治理结构
kind: standard
subtype: decision
status: 生效
review: 待审阅
updated: 2026-12-08
summary: 确立 Bloodletting 复用实体工作区、八大文档性质、五条 Wiki 主线与本地审阅工作台的基座边界。
recent_change: 记录 Bloodletting 项目基座初始化决定，明确保留规范框架与工作台、完全排除旧项目游戏内容。
---

# 0001 · 工作区基座与三维治理结构

## 背景与目标

为新游戏项目 **Bloodletting**（暂定名，仓库 `dsaj4/bloodletting`）建立一套与既有成熟工作区同源、但零历史游戏包袱的独立项目基座：

- **保留**：三维文档治理体系（实体工作区归属 × 八大文档性质分类 × 五条人类主线 Wiki）、协作与日常流程规范、9 份统一结构模板、自动化校验脚本（`check-workspace.mjs`）、CI 门禁以及本地零依赖审阅工作台（支持双维度地图、Wiki 主线连读、本机 MD 阅读器直开与轻量 YAML 审阅回写）。
- **排除**：所有来自其他游戏的具体玩法规则、GDD、物品/配方/关卡数据、世界观设定、美术/UI 资产、Demo 策划正文、任务记录、探索样机、短期原型与竞品调研内容。

## 已确立的基座结构

1. **五个实体工作区（`workspaces/`）**：
   - `workspaces/gameplay-content/`（`wiki/`、`rules/`、`content/`）
   - `workspaces/world-narrative/`（`design/`）
   - `workspaces/audiovisual-interaction/`（`art/`、`ui/`、`reviews/`）
   - `workspaces/demo-planning/`
   - `workspaces/engineering-tools/`（`game/`、`tools/`、`workbench/`）
2. **治理、模板与辅助目录**：
   - 根入口：`README.md`、`AGENTS.md`、`package.json`、`启动工作台.cmd`
   - 治理与模板：`docs/governance/`、`docs/templates/`（9 份统一模板）
   - 任务与辅助：`docs/development/`（含 `tasks/` 与 `archive/tasks/`）、`docs/proposals/`、`docs/research/`、`docs/sources/`
   - 隔离区：`explorations/`、`prototypes/`
3. **工具与运行边界**：
   - 统一使用 Node.js 24（零第三方依赖），工作台默认监听 `http://127.0.0.1:4318`（避免与同机 `4317` 端口冲突）。
   - `npm run check` 与 GitHub Actions（`.github/workflows/workspace-check.yml`）仅做只读结构与脚本校验，不代表设计采纳或游戏验收。

## 后续待定事项

Bloodletting 的游戏定位、核心玩法循环、目标平台与引擎选型、美术与视听风格、首个设计任务（`T-001`）均留待用户后续决策，本记录不预设任何具体玩法或技术栈结论。
