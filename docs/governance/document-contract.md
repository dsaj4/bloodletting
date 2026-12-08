---
title: 文档职责合同
kind: standard
subtype: framework
status: 生效
review: 待审阅
updated: 2026-12-08
summary: 确立 Bloodletting“实体工作区归属 × 八大文档性质分类 × 五条人类主线 Wiki”三维治理契约、统一模板门禁与 100 字内 recent_change 同步边界。
recent_change: 基于可复用游戏开发基座建立 Bloodletting 三维文档治理契约、八大性质白名单与统一结构门禁。
---

# 文档职责合同

本文规定 **Bloodletting** 仓库内各类文档应存放在哪里、归属何种性质以及必须遵守何种统一结构；本文不增加玩法采纳、制作启动或远端推送授权。

## 1. 一项事实只在一处维护

| 内容 | 权威维护位置 | `kind` / `subtype` |
| --- | --- | --- |
| 项目导航、AI 约定、治理框架、基准与模板 | 根 `README.md`、`AGENTS.md`、`docs/governance/`、`docs/templates/` | `standard` / `index` |
| 完整游戏体验定位与核心 GDD 规则总纲 | `workspaces/gameplay-content/wiki/` | `wiki` / `overview` |
| 各系统的常规玩法与核心硬规则 | `workspaces/gameplay-content/rules/`（按流程顺序编号 `NN-*.md`） | `rule` / `exploration\|economy\|combat\|meta` |
| 内容设计教科书 Wiki | `workspaces/gameplay-content/content/wiki/` | `wiki` / `handbook` |
| 核心词典/原典、物品、配方、关卡与 Demo 配置 | `workspaces/gameplay-content/content/{lexicon,items,recipes,locations}/` | `content` / `lexicon\|item\|recipe\|location\|demo-config` |
| 实战复摆或数值推演验证记录 | `workspaces/gameplay-content/content/rehearsals/` | `record` / `rehearsal` |
| 世界观核心总纲与叙事基础设定 | `workspaces/world-narrative/design/` | `wiki` / `canon` · `content` / `lore` |
| 美术资产基准 Wiki、通用 UI 标准与页面交互规格 | `workspaces/audiovisual-interaction/{art,ui}/`（原始资产原位保留） | `wiki` / `standard` / `spec` |
| 视觉审稿台账与交付总表 | `workspaces/audiovisual-interaction/reviews/` 与 `workspaces/demo-planning/` | `record` / `review-board\|ticket` |
| Demo 核心工程骨架与体验蓝图 | `workspaces/demo-planning/` | `spec` / `wiki` |
| 活跃任务、过程记录与历史归档任务 | `docs/development/tasks/` 与 `docs/development/archive/tasks/` | `record` / `task\|change-log` |
| 尚未采纳的变更提案与独立探索 | `docs/proposals/` 与 `explorations/` | `proposal` / `rule-proposal\|exploration` |
| 竞品调研参考与独立原始资料登记 | `docs/research/` 与 `docs/sources/` | `record` / `reference\|source` |
| 短期可玩原型（独立隔离） | `prototypes/<主题>/` | `index`（仅原型说明入工作台） |
| 本地审阅工作台与自动化校验器 | `workspaces/engineering-tools/{workbench,tools}/` | `spec` / `tool` |

## 2. 八大文档性质分类与统一结构门禁（新文档进场不乱）

全仓库所有 Markdown 文档必须声明以下 **8 个合法 `kind` 之一**，并优先从 `docs/templates/` 复制对应模板起草：

| `kind` | 中文分类 | 典型 `subtype` | 强制统一模板与结构门禁 |
| --- | --- | --- | --- |
| **`standard`** | **规范与契约** | `framework` / `decision` / `baseline` / `template` / `ui` | 明确适用范围、核心规范、红线边界与校验方式 |
| **`wiki`** | **设计 Wiki** | `overview` / `handbook` / `canon` | [wiki.md](../templates/wiki.md)：顶部导航、定型基线、分章正文与原子索引、自检表 |
| **`rule`** | **玩法规则** | `exploration` / `economy` / `combat` / `meta` | [rule.md](../templates/rule.md)：强制包含 `## 核心职责与边界`、`## 核心规则正文`、`## 关联系统与未决项` |
| **`content`** | **具体内容设计** | `item` / `recipe` / `location` / `demo-config` / `lexicon` / `lore` | **必填 `subtype`**；`item` 强制遵循 [content-item.md](../templates/content-item.md) 五大章节；`location` 遵循 [content-location.md](../templates/content-location.md) |
| **`spec`** | **视听与工程规格** | `ui` / `art` / `architecture` / `tool` | [spec.md](../templates/spec.md)；`spec/ui` 强制包含 `## 定位与适用范围`、`## 核心规格正文`、`## 状态与交互边界`、`## 关联资产与验收标准` |
| **`proposal`** | **提案与探索** | `rule-proposal` / `exploration` | [proposal.md](../templates/proposal.md) / [exploration.md](../templates/exploration.md)：明确问题、方案对比与待拍板清单 |
| **`record`** | **记录与登记** | `task` / `change-log` / `rehearsal` / `review-board` / `ticket` / `reference` / `source` | [task.md](../templates/task.md) / [record.md](../templates/record.md)：明确固定输入、登记明细、实际证据与局限 |
| **`index`** | **目录索引** | `root` / `workspace` / `section` | 纯目录导航，不承载规则或内容正文 |

### 双态阅读与元数据实时派生契约（原子单页 × Wiki 主线）

- **单点调用 × 主线连读**：核心设计文件各自保持独立原子文件供 AI Agent 低成本单点读取，同时在 YAML 顶部登记 `wiki_line`（`rules` / `content` / `world` / `audiovisual` / `demo`）与 `wiki_order`（数字权重），由工作台 `#wiki` 实时拼装为五条可连续翻页的人类主线 Wiki 书架，绝不复制第二份正文。
- **摘要与修改记录**：所有现行主要文档须在 YAML 顶部同步维护 `summary` 与 `recent_change`（**严格不超过 100 字**）及有效 `change_record`（如有）；`npm run map`（支持 `--area` / `--kind` / `--wiki` / `--review-notes` / `--archived` / `--json`）与工作台 `#map`、`#wiki` 完全同源派生。
- **自动校验**：`npm run check`（`check-workspace.mjs`）自动校验八大 `kind` 白名单、`content` 必填 `subtype`、核心模板必填章节、`recent_change` ≤100 字、任务 ID 唯一性与全仓零断链。
- **归档隔离**：移入 `archive/`（如 `docs/development/archive/tasks/`）的历史任务与归档记录默认在工作台折叠隔离，仍保留全量 `change_record` 溯源不断链。

## 3. 核心规则编写、资格审阅与冲突处理

- **核心 GDD 精简原则**：核心系统规则（`workspaces/gameplay-content/rules/`）只保留明确定型的常规核心规则，不靠“待补/默认沿用”暗中扩展行为。
- **资格、范围与审阅分离**：文档写完、用户采纳、代码实现、自动检查与真人体验分别记录；未知值写待定/Unknown，未运行检查写未运行。
- **改动同步与冲突处理**：改核心规则须核对相邻系统与活动任务；改框架须同步操作入口与检验；存在多个合理解释时保留冲突交用户拍板，不按“日期较新”或“已有实现”擅自定案。
- **基座依据**：基础结构决定见 [0001-workspace-foundation.md](decisions/0001-workspace-foundation.md) 与 [工作区日常流程](workspace-workflow.md)。
