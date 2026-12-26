---
title: Bloodletting · 项目入口
kind: index
subtype: root
status: 生效
review: 待审阅
updated: 2026-12-15
summary: Bloodletting 项目入口。直达五大工作区、开场与战中美术基准、文档模板、本地工作台和查询命令。
recent_change: 移除初始化时的进度描述，增加美术基准、按对象改稿和查询命令入口。
change_record: docs/development/tasks/T-060-art-baseline/records/2026-12-15-art.md
---

# Bloodletting

本仓库（`dsaj4/bloodletting`）是游戏项目 **Bloodletting**（暂定名）的开发与设计工作区。设计采纳、制作交付与验证分别以[版本基准](docs/governance/baseline.md)、所属任务和实际证据为准。

## 五个实体工作区与主线入口

全仓文档采用 **「工作区归属 × 八大文档性质 × 五条主线 Wiki」** 双态结构：各文件既保持独立原子文件供 AI Agent 精确调用，也可顺着主线（或在工作台 `#wiki` 连读视图中）连续通读审查：

| 方向与工作区 | 核心职责与后续落点 | 主线 Wiki 标识（`wiki_line`） |
| --- | --- | --- |
| **玩法与内容**（[入口](workspaces/gameplay-content/README.md)） | 体验总纲、核心 GDD、系统规则（`rules/`）与内容设计实体库（`content/`） | `rules` · `content` |
| **世界与叙事**（[入口](workspaces/world-narrative/README.md)） | 世界观共同核心总纲、历史因果、势力与叙事设定（`design/`） | `world` |
| **视听与交互**（[入口](workspaces/audiovisual-interaction/README.md)） | [开场与战中美术基准](workspaces/audiovisual-interaction/art/baseline.md) · [按对象改稿](workspaces/audiovisual-interaction/art/agent-workflow.md) · UI 视觉与审图 | `audiovisual` |
| **Demo 统筹**（[入口](workspaces/demo-planning/README.md)） | 可玩 Demo 架构骨架、体验标尺、流程剧本与交付台账 | `demo` |
| **工程与工具**（[入口](workspaces/engineering-tools/README.md)） | 正式游戏工程预留（`game/`）、自动化校验（`tools/`）与[本地工作台](workspaces/engineering-tools/workbench/README.md) | — |

## 辅助资料与规范模板

| 用途 | 入口 |
| --- | --- |
| 规范契约与协作流程 | [AGENTS](AGENTS.md) · [文档职责合同](docs/governance/document-contract.md) · [协作约定](docs/governance/collaboration.md) · [日常流程](docs/governance/workspace-workflow.md) · [版本基准](docs/governance/baseline.md) · [基座结构决定](docs/governance/decisions/0001-workspace-foundation.md) |
| 新文档统一模板（9 份） | `docs/templates/`：[Wiki](docs/templates/wiki.md) · [规则](docs/templates/rule.md) · [物品](docs/templates/content-item.md) · [关卡](docs/templates/content-location.md) · [规格](docs/templates/spec.md) · [提案](docs/templates/proposal.md) · [任务](docs/templates/task.md) · [记录](docs/templates/record.md) · [探索](docs/templates/exploration.md) |
| 开发任务与辅助资料 | [任务总入口](docs/development/README.md) · [提案入口](docs/proposals/README.md) · [调研与参考（含玩法库引用）](docs/research/README.md) · [原始资料](docs/sources/README.md) |
| 独立探索与短期原型 | [探索方向入口（含 EXP-001 核心玩法打磨）](explorations/README.md) · [短期原型总览](prototypes/README.md) |

## 本地工作台与命令行速查

Windows 下双击根目录 `启动工作台.cmd`，或在仓库根目录使用 Node.js 24 运行（零第三方依赖，无需 `npm install`）：

```powershell
npm start
npm run map
npm run map -- --kind rule
npm run map -- --wiki rules
npm run --silent art
npm run check
```

浏览器打开 http://127.0.0.1:4318 （默认使用 `4318` 端口，避免与同机其他工作区默认端口冲突）：
- **文档全景地图（`#map`）**：一键切换 **「按工作区目录查看」** ⇄ **「按八大性质分类查看（规范 / Wiki / 玩法规则 / 具体内容 / 视听工程规格 / 提案 / 记录 / 索引）」**，同步展示主要内容与 100 字内最近修改摘要；
- **Wiki 主线连读（`#wiki`）**：按 5 条主线自动串连「总纲 Wiki → 下属原子单页」，支持「← 上一节 ｜ 下一节 →」连续审阅；
- **轻量审阅回写**：点击文档默认调用本机 MD 阅读器，亦可在工作台弹窗中直接更新 YAML 头的 `review` / `reviewed` / `review_note` 并导出审阅意见汇总；
- **统一校验（`npm run check`）**：校验八大性质白名单、同类模板必填章节、`recent_change` ≤100 字、任务 ID 唯一性、全仓相对链接零断链与工作台测试。
