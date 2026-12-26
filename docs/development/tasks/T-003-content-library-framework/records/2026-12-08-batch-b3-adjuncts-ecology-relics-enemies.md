---
title: Batch B3 落盘记录 · 词条辅件、水位生态、圣物与敌方原型卡（13 张）
kind: record
subtype: change-log
status: 已完成
review: 不适用
updated: 2026-12-08
summary: 记录 T-003 Batch B3 落盘其余 13 张实体卡（4 词条辅件 VSL-0008–0011、3 水位专精 VSL-0012–0014、3 圣物 RLC-0001–0003、3 敌方 ENM-0001–0003）。
recent_change: 落盘 Batch B3 共 13 张实体卡，集齐首批 26 张实体配额并完成四流派与三敌方原型全覆盖。
change_record: docs/development/tasks/T-003-content-library-framework/task.md
---

# Batch B3 落盘记录 · 词条辅件、水位生态、圣物与敌方原型卡（13 张）

## 背景与固定输入

- **日期**：2026-12-08
- **承接任务**：[T-003 · 核心内容库方法论架构、词条原典与 Batch 1 实体建设](../task.md)
- **依据基准**：[内容 Wiki 01](../../../../../workspaces/gameplay-content/content/wiki/01-content-architecture-and-balance-wiki.md)、[内容 Wiki 02](../../../../../workspaces/gameplay-content/content/wiki/02-three-dimensional-design-and-archetype-wiki.md)、[词条原典 01](../../../../../workspaces/gameplay-content/content/lexicon/01-effect-and-hook-lexicon.md) 与 [词条原典 02](../../../../../workspaces/gameplay-content/content/lexicon/02-interference-and-telegraph-templates.md)。

## 执行过程与登记明细

| 稳定编号 | 实体路径 | 分类 / 档位 | `wiki_order` | 核心机制与预算核验摘要 |
| :---: | --- | --- | :---: | --- |
| `VSL-0008` | [VSL-0008-vampiric-fang-cup.md](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0008-vampiric-fang-cup.md) | 容器 · 三档辅件 | `401` | `1×1 / 4 L`｜单摆创击 `2` (`0.50 EV/L`) + 钩子 `嗜血转化 50%`｜合骨锤 `2.17 EV/L` |
| `VSL-0009` | [VSL-0009-piercing-awl-dish.md](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0009-piercing-awl-dish.md) | 容器 · 三档辅件 | `402` | `1×1 / 4 L`｜单摆创击 `3` (`0.75 EV/L`) + 钩子 `穿盾破甲`｜合骨锤 `17` 穿盾直伤 |
| `VSL-0010` | [VSL-0010-overflow-crystal-vial.md](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0010-overflow-crystal-vial.md) | 容器 · 三档辅件 | `403` | `1×1 / 4 L`｜单摆创击 `3` (`0.75 EV/L`) + 钩子 `漫溢倒灌 60%`｜合骨锤 `2.13 EV/L` |
| `VSL-0011` | [VSL-0011-bloodward-amber-cup.md](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0011-bloodward-amber-cup.md) | 容器 · 三档辅件 | `404` | `1×1 / 4 L`｜单摆护盾 `2`（含自转仅 `6` 盾弱于小盾杯）+ 钩子 `溢流护膜 100%`｜合炉 `1.90–2.06 EV/L` |
| `VSL-0012` | [VSL-0012-abyssal-bone-claw.md](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0012-abyssal-bone-claw.md) | 容器 · 浸血轻件 | `451` | `1×1 / 4 L`｜`【浸血】`｜活水 `2 伤` (`0.50`)；浸没 `3 伤 + 3 强灌` (`1.39 EV/L`) |
| `VSL-0013` | [VSL-0013-sunken-blood-anchor.md](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0013-sunken-blood-anchor.md) | 容器 · 浸血重件 | `452` | `1×2 / 8 L`｜`【浸血】`｜创击 `8` + 钩子 `潮涌增幅 +40%`｜单浸 `1.38` / 合炉 `1.53 EV/L` |
| `VSL-0014` | [VSL-0014-mending-blood-pump.md](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0014-mending-blood-pump.md) | 容器 · 抽水血泵 | `453` | `1×2 / 6 L`｜`【抽水】`｜基础 `2 回心` + 抽底水至多 `8 L`（每 `2 L` 转 `1 回心+1 盾`）｜满抽 `1.70 EV/L` |
| `RLC-0001` | [RLC-0001-clean-sanctum-sigil.md](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0001-clean-sanctum-sigil.md) | 圣物 · 洁净防疗 | `501` | `1×1` 非容器不合并｜`【洁净】`｜每次含盾/回心触发各 `+2`｜全战 `~15–20 EV` |
| `RLC-0002` | [RLC-0002-parched-precept-disc.md](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0002-parched-precept-disc.md) | 圣物 · 洁净增伤 | `502` | `1×1` 非容器不合并｜`【洁净】`｜每次含创击触发额外 `+2` 伤｜全战 `~16–20 EV` |
| `RLC-0003` | [RLC-0003-sunken-blood-stele.md](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0003-sunken-blood-stele.md) | 圣物 · 浸血增伤 | `503` | `1×1` 非容器不合并｜`【浸血】`｜浸没态触发额外 `+3` 创击｜全战 `~15–21 EV` |
| `ENM-0001` | [ENM-0001-slitthroat-fanatic.md](../../../../../workspaces/gameplay-content/content/items/enemies/ENM-0001-slitthroat-fanatic.md) | 敌方 · 快攻竞速 | `601` | `HRT-0002` + `BTL-0001`｜多小刃 + 倾渊浊罐高频压血与割裂自残竞速 |
| `ENM-0002` | [ENM-0002-sanctum-dam-warden.md](../../../../../workspaces/gameplay-content/content/items/enemies/ENM-0002-sanctum-dam-warden.md) | 敌方 · 高防圣坝 | `602` | `HRT-0003` + `BTL-0002`｜顶排双洁净圣物 + `12 L` 厚盾大坝 + 底层血泵 |
| `ENM-0003` | [ENM-0003-abyssal-tide-behemoth.md](../../../../../workspaces/gameplay-content/content/items/enemies/ENM-0003-abyssal-tide-behemoth.md) | 敌方 · 巨炮强灌 | `603` | `HRT-0001` (精英 `66 L`) + `BTL-0001`｜`12 L` 倒灌巨炮 `1.5s` 预警 + 死角骨爪 + 血祭碑 |

## 实际结果与证据

- **静态门禁校验**：已实际运行 `npm.cmd run check` —— 全部 26 张实体卡均通过八大性质白名单、`content:item` 五大强制章节门禁、`recent_change` ≤100 字与零断链检验，工作台测试 **23/23 通过（0 失败）**。
- **起草期主动排雷修正**：① 将 `VSL-0011` 血壁琥珀杯单件基础护盾由 `4` 回调至 `2`（单摆含钩子仅 `6` 盾），严防反超 `VSL-0002` 凝血护盾杯（`7` 盾）；② 将 `RLC-0003` 沉底血祭碑对齐 `rules/05` §2.2 顶缘启/底缘止浸没回差，消除底排容器抽水微降水位导致圣物在点击前瞬间熄灭的负反馈。

## 局限与下一步

- 本批次收齐 Batch 1 全部 `26` 张实体卡，随后立即进入 **Batch B4** 完成全流派逐拍复摆与双重极端反证验算并同步更新主线索引。
