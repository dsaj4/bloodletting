---
title: 玩法与内容 · 工作区入口
kind: index
subtype: workspace
status: 生效
review: 待审阅
updated: 2026-12-08
summary: Bloodletting 玩法体验总纲、核心 GDD、01–07 有序系统规则与内容设计实体库（content/）的统一入口。
recent_change: 同步用户 2026-12-08 审阅通过状态，主线一（wiki/01 与 rules/01–07）正式生效。
change_record: docs/development/tasks/T-001-core-gameplay-rules/records/2026-12-08-stage-b-rules-build.md
---

# 玩法与内容（`workspaces/gameplay-content/`）

## 目录职责

本工作区采用 **「主线 Wiki × 原子单页」** 双态结构组织全部玩法规则与游戏内容：人类审阅者可顺着 `rules` / `content` 两条主线 Wiki 连读，AI Agent 可按稳定路径单点精确调用。

| 子目录 | 文档性质 | 实际责任 |
| --- | --- | --- |
| `wiki/` | **设计 Wiki** | 完整游戏体验定位与核心 GDD 规则总纲（挂载 `wiki_line: rules`） |
| `rules/` | **玩法规则** | 按游戏流程顺序编号的权威系统规则（`NN-*.md`，使用[规则模板](../../docs/templates/rule.md)） |
| `content/` | **设计 Wiki / 具体内容** | 内容设计 Wiki 与物品、配方、关卡、原典等实体条目（见[内容库入口](content/README.md)） |

## 导航入口

### 主线一 · 核心玩法与系统规则全书（`wiki_line: rules` · 2026-12-08 审阅已通过）
- [01 · Bloodletting 体验定位与核心 GDD 总纲](wiki/01-core-gdd-rules-wiki.md)
- 原子系统规则（按流程与水力学因果顺序）：
  1. [01 · 单局循环与经典地图探索](rules/01-run-loop-and-map-exploration.md)
  2. [02 · 三维收集、替换强化与战外整备](rules/02-three-dimensional-progression.md)
  3. [03 · 心脏流源与水力学分流守恒](rules/03-hydraulic-flow-and-conservation.md)
  4. [04 · 纯几何共边合并与词条交融](rules/04-vessel-merging-and-synergy.md)
  5. [05 · 瓶底水位生态、浸没抽水与血沸终局](rules/05-water-level-and-submersion-ecology.md)
  6. [06 · 无暂停实时战斗与攻心/攻瓶对抗](rules/06-realtime-combat-and-cross-bottle-interference.md)
  7. [07 · 战斗信息可见性与交互硬约束](rules/07-combat-information-and-interaction-contract.md)

### 主线二 · 内容设计 Wiki 与实体内容库（`wiki_line: content`）
- [内容设计成果入口](content/README.md)

## 跨区关联

- 模板与规范：[设计 Wiki 模板](../../docs/templates/wiki.md) ｜ [规则模板](../../docs/templates/rule.md) ｜ [物品模板](../../docs/templates/content-item.md) ｜ [关卡模板](../../docs/templates/content-location.md)
- 跨工作区入口：[世界与叙事](../world-narrative/README.md) ｜ [视听与交互](../audiovisual-interaction/README.md) ｜ [版本基准](../../docs/governance/baseline.md)
