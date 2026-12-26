---
title: Batch B2 落盘记录 · 心脏、瓶身与基础活水容器实体卡（13 张）
kind: record
subtype: change-log
status: 已完成
review: 不适用
updated: 2026-12-08
summary: 记录 T-003 Batch B2 落盘首批 13 张实体卡（3 心脏 HRT-0001–0003、3 瓶身 BTL-0001–0003、7 基础活水容器 VSL-0001–0007）及门禁验证。
recent_change: 落盘 Batch B2 共 13 张核心流源、画布与活水容器卡，全部核验 EV/L 预算与五大强制章节。
change_record: docs/development/tasks/T-003-content-library-framework/task.md
---

# Batch B2 落盘记录 · 心脏、瓶身与基础活水容器实体卡（13 张）

## 背景与固定输入

- **日期**：2026-12-08
- **承接任务**：[T-003 · 核心内容库方法论架构、词条原典与 Batch 1 实体建设](../task.md)
- **依据基准**：[内容 Wiki 01 架构与标尺](../../../../../workspaces/gameplay-content/content/wiki/01-content-architecture-and-balance-wiki.md)、[内容 Wiki 02 三维设计与流派](../../../../../workspaces/gameplay-content/content/wiki/02-three-dimensional-design-and-archetype-wiki.md)、[词条原典 01](../../../../../workspaces/gameplay-content/content/lexicon/01-effect-and-hook-lexicon.md) 与 [词条原典 02](../../../../../workspaces/gameplay-content/content/lexicon/02-interference-and-telegraph-templates.md)。

## 执行过程与登记明细

| 稳定编号 | 实体路径 | 分类 / 档位 | `wiki_order` | 核心数值与预算核验摘要 |
| :---: | --- | --- | :---: | --- |
| `HRT-0001` | [HRT-0001-steady-heart.md](../../../../../workspaces/gameplay-content/content/items/hearts/HRT-0001-steady-heart.md) | 心脏 · 基准流源 | `101` | `60 L`｜单口居中｜`2.0 L/s`（底线 `1.2 L/s`）｜自然流干 `30.0s` |
| `HRT-0002` | [HRT-0002-bifid-heart.md](../../../../../workspaces/gameplay-content/content/items/hearts/HRT-0002-bifid-heart.md) | 心脏 · 双口快流 | `102` | `54 L`｜双口对称｜`2×1.2 = 2.4 L/s`（底线 `1.2 L/s`）｜自然流干 `22.5s` |
| `HRT-0003` | [HRT-0003-bell-heart.md](../../../../../workspaces/gameplay-content/content/items/hearts/HRT-0003-bell-heart.md) | 心脏 · 厚血脉冲 | `103` | `72 L`｜单口居中｜平时 `1.6 L/s` + 每 `6s` 脉冲 `1.5s` (`+1.2 L/s`)｜均流 `1.90 L/s` |
| `BTL-0001` | [BTL-0001-standard-flask.md](../../../../../workspaces/gameplay-content/content/items/bottles/BTL-0001-standard-flask.md) | 瓶身 · 标准平衡 | `201` | `5×5` (`25 格`)｜`10 L/行`｜`V_max = 50 L` |
| `BTL-0002` | [BTL-0002-sanctum-belly-jar.md](../../../../../workspaces/gameplay-content/content/items/bottles/BTL-0002-sanctum-belly-jar.md) | 瓶身 · 宽腹圣坛 | `202` | `7×4` (`28 格`)｜`14 L/行`｜`V_max = 56 L` |
| `BTL-0003` | [BTL-0003-narrow-hourglass-vial.md](../../../../../workspaces/gameplay-content/content/items/bottles/BTL-0003-narrow-hourglass-vial.md) | 瓶身 · 细颈血漏 | `203` | `3×7` (`21 格`)｜`6 L/行`｜`V_max = 42 L` |
| `VSL-0001` | [VSL-0001-splitting-blood-blade.md](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0001-splitting-blood-blade.md) | 容器 · 一档路由 | `301` | `1×1` / `4 L`｜双劈｜创击 `5`｜`1.25 EV/L` |
| `VSL-0002` | [VSL-0002-clotting-ward-cup.md](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0002-clotting-ward-cup.md) | 容器 · 一档抓拍 | `302` | `1×1` / `4 L`｜双劈｜护盾 `7` (`3.0s`)｜`1.17 EV/L` |
| `VSL-0003` | [VSL-0003-spouted-funnel-dish.md](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0003-spouted-funnel-dish.md) | 容器 · 一档斜嘴 | `303` | `1×1` / `4 L`｜单侧斜嘴 `1.0×Q_in`｜创击 `2` + 轻凝血 `-0.4 L/s` (`4s`)｜`1.10 EV/L` |
| `VSL-0004` | [VSL-0004-tremor-bell-cup.md](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0004-tremor-bell-cup.md) | 容器 · 一档打断 | `304` | `1×1` / `4 L`｜双劈｜创击 `2` + 轻震荡 `3 L` (`3s` 防连震)｜`1.13 EV/L` |
| `VSL-0005` | [VSL-0005-heavy-bone-maul.md](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0005-heavy-bone-maul.md) | 容器 · 二档基底 | `351` | `1×2` / `8 L`｜双劈｜创击 `14`｜`1.75 EV/L` |
| `VSL-0006` | [VSL-0006-sanctum-bulwark-vat.md](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0006-sanctum-bulwark-vat.md) | 容器 · 二档基底 | `352` | `2×1` / `8 L`｜双劈｜护盾 `17` (`3.0s`) + 抽水 `4 L`｜`1.67 EV/L` |
| `VSL-0007` | [VSL-0007-abyssal-pour-urn.md](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0007-abyssal-pour-urn.md) | 容器 · 二档基底 | `353` | `1×2` / `8 L`｜双劈｜强灌 `10 L` + 割裂 `+0.8 L/s` (`4s`)｜`1.66 EV/L` |

## 实际结果与证据

- **静态门禁校验**：已实际运行 `npm.cmd run check` —— 13 张新建实体卡（`kind: content` / `subtype: item`）全部通过五大强制章节校验、`recent_change` ≤100 字与零断链检验，工作台测试 **23/23 通过（0 失败）**。

## 局限与下一步

- 全部 13 张卡均标为 `review: 待审阅`、尚未进行纸面复摆实演；门禁通过后立即推进 **Batch B3**（落盘 `4` 词条辅件、`3` 水位生态器物、`3` 非容器圣物与 `3` 敌方原型）。
