---
title: 内容设计库 · 分区入口
kind: index
subtype: section
status: 生效
review: 待审阅
reviewed: 2026-12-08
updated: 2026-12-21
summary: 首批内容与退潮时分的器物、投放和正式说明基准。第 04 卷、29 个两字词条和 56 件效果说明已采纳。
recent_change: 登记 T-075 第三版文案正式采纳，关联写作规范、批次词条、逐件读稿及确认版本。
change_record: docs/development/tasks/T-075-item-wording/records/2026-12-21-adoption.md
---

# 内容设计库（`workspaces/gameplay-content/content/`）

## 退潮时分 · 器物说明与内容设计

**[查器物与投放](locations/ebb-tide.md)**　·　[写效果说明](wiki/04-item-wording.md)　·　[读卡面词条](lexicon/03-ebb-tide.md)　·　[看八组联动](rehearsals/2026-12-17-ebb-tide.md)　·　[跟一局收支](../../../docs/development/tasks/T-072-ebb-tide-library/records/2026-12-17-route.md)

| 入口 | 内容 |
| --- | --- |
| [56 件器物与心瓶候选](locations/ebb-tide.md) | 41 件容器、15 件圣物。另列 2 颗候选心脏、2 只候选瓶身。点击名称查实体卡 |
| [56 件效果连读 · 第三版](../../../docs/development/tasks/T-075-item-wording/records/2026-12-21-mechanics.md) | [撰写规范](wiki/04-item-wording.md)、[29 个两字词条](lexicon/03-ebb-tide.md)、[试摆查词条](../../../docs/development/tasks/T-066-scene-art/records/2026-12-18-ebb-tide-items/demo.html)、[按编号查验](../../../docs/development/tasks/T-066-scene-art/records/2026-12-18-ebb-tide-items/index.html)与[有声版](../../audiovisual-interaction/ui/audio/ebb-tide.html)。[第三版文案已采纳](../../../docs/development/tasks/T-075-item-wording/records/2026-12-21-adoption.md)，第 04 卷用于后续器物说明。玩法、平衡与投放另审 |
| [T-072 内容维护](../../../docs/development/tasks/T-072-ebb-tide-library/task.md) | [版本差异与来源](../../../docs/development/tasks/T-072-ebb-tide-library/records/2026-12-17-import.md)，包括母鹈鹕、催命马刺和新瓶刻度 |
| [T-073 游戏修改需求](../../../docs/development/tasks/T-073-ebb-tide-changes/task.md) | [工坊与战外选择](../../../docs/proposals/ebb-tide/run.md)、[战内结算与提示](../../../docs/proposals/ebb-tide/combat.md)。均待决定 |

首批卡仍在下方。两个批次独立，[首幕原型配置](locations/first-playable.md)仍用原输入。各稿状态以文件头为准。

## 目录职责

本目录承载 **主线二（`wiki_line: content`）** 全部内容设计方法论、词条原典、五类具体实体卡与纸面复摆验算记录（遵循 `T-003` 拍板框架 `C1`–`C7`）：

| 子目录 | 文档性质（`kind` / `subtype`） | 稳定编号 / 命名规范 | `wiki_order` | 对应模板 |
| --- | :---: | :---: | :---: | --- |
| `wiki/` | `wiki` / `handbook` | `01`–`04` 分卷手册 | `10`–`40` | [设计 Wiki 模板](../../../docs/templates/wiki.md) |
| `lexicon/` | `content` / `lexicon` | `01`–`02` 原典与 `03` 批次词条 | `50`–`70` | 核心词典与批次词条 |
| `items/hearts/` | `content` / `item` | `HRT-XXXX` | `100`–`199` | [统一物品模板](../../../docs/templates/content-item.md) |
| `items/bottles/` | `content` / `item` | `BTL-XXXX` | `200`–`299` | [统一物品模板](../../../docs/templates/content-item.md) |
| `items/vessels/` | `content` / `item` | `VSL-XXXX` | `300`–`499` | [统一物品模板](../../../docs/templates/content-item.md) |
| `items/relics/` | `content` / `item` | `RLC-XXXX` | `500`–`599` | [统一物品模板](../../../docs/templates/content-item.md) |
| `items/enemies/` | `content` / `item` | `ENM-XXXX` | `600`–`699` | [统一物品模板](../../../docs/templates/content-item.md) |
| `rehearsals/` | `record` / `rehearsal` | 日期与推演主题 | `900`–`999` | [过程与验证记录模板](../../../docs/templates/record.md) |

> `locations/` 分列首幕原型与退潮时分的配置，`recipes/` 仍预留。

## 首批内容清单（`wiki_line: content` · 共 33 篇）

### 一、内容设计方法论 Wiki（`content/wiki/` · 3 卷 · 均已通过）

1. [01 · 内容库架构边界与全局水力学数值标尺](wiki/01-content-architecture-and-balance-wiki.md)（`wiki_order: 10` · 已通过）
2. [02 · 三维收集实体设计与四大正交流派指南](wiki/02-three-dimensional-design-and-archetype-wiki.md)（`wiki_order: 20` · 已通过）
3. [03 · 单卡验收门槛与纸面复摆验算规程](wiki/03-qa-rehearsal-and-card-acceptance-wiki.md)（`wiki_order: 30` · 已通过）

### 二、核心词条与原语原典（`content/lexicon/` · 2 卷 · 均已通过）

1. [01 · 基础主效、合并词条钩子与水位生态标签](lexicon/01-effect-and-hook-lexicon.md)（`wiki_order: 50` · 已通过）
2. [02 · 攻心/攻瓶四原语落位模板与敌方预警词表](lexicon/02-interference-and-telegraph-templates.md)（`wiki_order: 60` · 已通过）

### 三、首批实体卡（Batch 1 · 共 26 张，后续修订状态见各卡）

- **心脏（`items/hearts/` · 3 张）**：
  - [HRT-0001 · 常搏凡心](items/hearts/HRT-0001-steady-heart.md)（`60 L` / 单口 `2.0 L/s`）
  - [HRT-0002 · 双瓣裂心](items/hearts/HRT-0002-bifid-heart.md)（`54 L` / 双口 `2.4 L/s`）
  - [HRT-0003 · 沉钟慢心](items/hearts/HRT-0003-bell-heart.md)（`72 L` / 单口 `1.6 L/s` + 每 `6s` 脉冲）
- **瓶身（`items/bottles/` · 3 张）**：
  - [BTL-0001 · 标准透明瓶](items/bottles/BTL-0001-standard-flask.md)（`5×5` / `10 L/行` / `50 L`）
  - [BTL-0002 · 宽腹圣坛瓶](items/bottles/BTL-0002-sanctum-belly-jar.md)（`7×4` / `14 L/行` / `56 L`）
  - [BTL-0003 · 细颈血漏瓶](items/bottles/BTL-0003-narrow-hourglass-vial.md)（`3×7` / `6 L/行` / `42 L`）
- **容器类器物（`items/vessels/` · 14 张）**：
  - *一档分流小杯与路由器*：[VSL-0001 分流血刃杯](items/vessels/VSL-0001-splitting-blood-blade.md) ｜ [VSL-0002 凝血护盾杯](items/vessels/VSL-0002-clotting-ward-cup.md) ｜ [VSL-0003 斜嘴导流皿](items/vessels/VSL-0003-spouted-funnel-dish.md) ｜ [VSL-0004 震响碎铃杯](items/vessels/VSL-0004-tremor-bell-cup.md)
  - *二档重型多格基底*：[VSL-0005 重击骨锤](items/vessels/VSL-0005-heavy-bone-maul.md) ｜ [VSL-0006 圣坝壁垒缸](items/vessels/VSL-0006-sanctum-bulwark-vat.md) ｜ [VSL-0007 倾渊浊罐](items/vessels/VSL-0007-abyssal-pour-urn.md)
  - *三档词条交融辅件*：[VSL-0008 嗜血獠牙杯](items/vessels/VSL-0008-vampiric-fang-cup.md) ｜ [VSL-0009 破甲骨锥皿](items/vessels/VSL-0009-piercing-awl-dish.md) ｜ [VSL-0010 漫溢血晶瓶](items/vessels/VSL-0010-overflow-crystal-vial.md) ｜ [VSL-0011 血壁琥珀杯](items/vessels/VSL-0011-bloodward-amber-cup.md)
  - *水位生态专精*：[VSL-0012 深渊骨爪](items/vessels/VSL-0012-abyssal-bone-claw.md) ｜ [VSL-0013 沉渊血锚](items/vessels/VSL-0013-sunken-blood-anchor.md) ｜ [VSL-0014 回心血泵](items/vessels/VSL-0014-mending-blood-pump.md)
- **非容器被动圣物（`items/relics/` · 3 张）**：
  - [RLC-0001 · 洁净圣徽](items/relics/RLC-0001-clean-sanctum-sigil.md)（`【洁净】`防疗 `+2`）
  - [RLC-0002 · 干涸戒律盘](items/relics/RLC-0002-parched-precept-disc.md)（`【洁净】`创击 `+2`）
  - [RLC-0003 · 沉底血祭碑](items/relics/RLC-0003-sunken-blood-stele.md)（`【浸血】`浸没触发 `+3` 创击）
- **敌方原型（`items/enemies/` · 3 张）**：
  - [ENM-0001 · 割喉狂血客](items/enemies/ENM-0001-slitthroat-fanatic.md)（`快攻竞速` · `脏血强灌`）
  - [ENM-0002 · 圣坛巨坝](items/enemies/ENM-0002-sanctum-dam-warden.md)（`高防圣坝` · `重炮预警`）
  - [ENM-0003 · 深渊巨潮兽](items/enemies/ENM-0003-abyssal-tide-behemoth.md)（`重炮预警` · `深渊浸潮`）

### 四、纸面复摆验算记录（`content/rehearsals/` · 2 份 · 均已通过）

1. [Batch 1 四大正交流派实战逐拍推演](rehearsals/2026-12-08-batch1-archetype-combat-rehearsal.md)（`wiki_order: 901` · 已通过）
2. [Batch 1 三重极端反证与守恒护栏压测](rehearsals/2026-12-08-batch1-extreme-antiproof-rehearsal.md)（`wiki_order: 902` · 已通过）

## 跨区关联

- 上级与规则入口：[玩法与内容工作区](../README.md) ｜ [主线一核心 GDD 总纲](../wiki/01-core-gdd-rules-wiki.md) ｜ [文档职责合同](../../../docs/governance/document-contract.md)
- 承接任务：[T-003 · 核心内容库方法论架构、词条原典与 Batch 1 实体建设](../../../docs/development/tasks/T-003-content-library-framework/task.md)
- [画面参考库 · 十二款实机的构图、光影与器物界面](visual-references/README.md)
