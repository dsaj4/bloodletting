---
title: 玩法与内容 · 工作区入口
kind: index
subtype: workspace
status: 生效
review: 待审阅
updated: 2026-12-08
summary: Bloodletting 玩法体验总纲、核心 GDD、系统规则（rules/）与内容设计实体库（content/）的统一入口。
recent_change: 初始化玩法与内容工作区目录骨架（wiki/rules/content），等待起草核心玩法与规则文档。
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

- 主线一（`wiki_line: rules`）：（待建立核心体验定位与系统规则总纲）
- 主线二（`wiki_line: content`）：[内容设计成果入口](content/README.md)

## 跨区关联

- 模板与规范：[设计 Wiki 模板](../../docs/templates/wiki.md) ｜ [规则模板](../../docs/templates/rule.md) ｜ [物品模板](../../docs/templates/content-item.md) ｜ [关卡模板](../../docs/templates/content-location.md)
- 跨工作区入口：[世界与叙事](../world-narrative/README.md) ｜ [视听与交互](../audiovisual-interaction/README.md) ｜ [版本基准](../../docs/governance/baseline.md)
