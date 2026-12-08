---
title: 版本基准与验证登记
kind: standard
subtype: baseline
status: 基座已建立，游戏设计尚未定稿
review: 待审阅
updated: 2026-12-08
summary: 分别登记 Bloodletting 当前已认可设计、工作设计、内容基线、工程实现与验证状态，不以文档起草或工具检查替代采纳。
recent_change: 初始化 Bloodletting 空白版本基准，区分规范基座就绪与游戏设计/实现尚未定稿。
accepted_design: 未建立（待首个核心设计确认）
working_design: Bloodletting 立项与概念酝酿阶段
accepted_design_input: 尚未固定
content_version: 尚未建立
implementation_version: 尚未建立
validation: 工作区基座校验就绪；游戏实现与玩法验证尚未开展
---

# 版本基准与验证登记

本页是 **Bloodletting**（`dsaj4/bloodletting`）的唯一版本基准入口，用于分别登记**已认可设计**、**当前工作设计**、**内容与实现基线**以及**实际验证状态**。只更新工作区规范或工作台代码，不构成游戏设计、内容或实现版本升级。

## 当前项目状态

| 维度 | 当前登记 | 说明 |
| --- | --- | --- |
| **工作区基座** | 已初始化（待审阅） | 已完成实体工作区、八大性质契约、9 份模板、自动化检查与本地审阅工作台搭建 |
| **已认可设计（`accepted_design`）** | 未建立 | 待用户确认首个核心概念与核心规则文档后固定提交哈希 |
| **当前工作设计（`working_design`）** | 立项与概念酝酿阶段 | 后续按任务单开展定位、机制与世界观设计 |
| **内容基线（`content_version`）** | 尚未建立 | 物品、配方、关卡与叙事内容尚未起草 |
| **工程实现（`implementation_version`）** | 尚未建立 | 尚未选定引擎或创建可玩原型与正式工程 |
| **验证状态（`validation`）** | 仅工作区基座检查就绪 | 游戏实现与真人试玩验证尚未开展 |

## 版本沿革

- `2026-12-08`：建立 Bloodletting 项目基座（见[基座结构决定](decisions/0001-workspace-foundation.md)），排除既有项目的具体游戏内容，仅保留可复用治理规范、模板与本地工作台。

## 工作版本与切换原则

各任务在所属 `task.md` 中记录输入基准、拟改范围、工作分支或提交、审阅状态及检查证据。经用户审阅确认并集成后，再更新本页对应维度与提交标识。
