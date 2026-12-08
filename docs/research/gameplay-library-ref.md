---
title: 游戏玩法调研参考库 · 跨仓库只读引用与调用指南
kind: record
subtype: reference
status: 生效
review: 待审阅
updated: 2026-12-08
summary: 直接只读引用 yanzhou 工作区维护的共享玩法收集库（22 款游戏、18 份系统原型 Wiki 与实机截图），提供三层按需拉取规范与速查路由表。
recent_change: 建立对共享玩法收集库的跨仓库只读引用入口与系统 Wiki 路由表，避免重复拷贝与版本分叉。
---

# 游戏玩法调研参考库 · 跨仓库只读引用与调用指南

> **为什么采用直接引用而非复制？**
> 1. **单一事实来源**：共享玩法收集库统一维护于 `D:/yanzhou/docs/research/gameplay-library/`（现含 22 款游戏深度拆解、18 份 `SYS-*` 系统原型 Wiki 与百余张实机截图，约 47 MB）；直接引用可确保后续在源库新增游戏或更新 Wiki 时，**Bloodletting** 始终读取最新全量成果，零同步分叉。
> 2. **保持本仓库轻量且零断链**：不在 `dsaj4/bloodletting` 中重复提交大体积截图，也不破坏源库既有内部结构与链接。
> 3. **只读红线**：在 Bloodletting 对话中调用该库时，**仅限只读查阅**，严禁在 Bloodletting 的打磨或设计任务中修改 `D:/yanzhou/` 下的任何文件。

## 一、源库核心入口路径（只读）

| 用途 | 本地绝对路径（只读查阅） |
| --- | --- |
| **玩法参考库总入口** | `D:/yanzhou/docs/research/gameplay-library/README.md` |
| **构思与打磨调用规范（三层漏斗）** | `D:/yanzhou/docs/research/gameplay-library/ideation-lookup-guide.md` |
| **四维正交分类词表（`L-*` / `SYS-*` / `LIKE-*` / `VIS-*`）** | `D:/yanzhou/docs/research/gameplay-library/taxonomy.md` |
| **系统原型 Wiki 总目（18 份）** | `D:/yanzhou/docs/research/gameplay-library/systems/README.md` |
| **已拆解游戏总台账（`G-001`～`G-022`）** | `D:/yanzhou/docs/research/gameplay-library/games/README.md` |
| **视频分析 Agent 执行规程（V2 SOP）** | `D:/yanzhou/docs/research/gameplay-library/agent-protocol.md` |

## 二、打磨期三层按需拉取漏斗（严禁批量通读 `games/`）

```mermaid
flowchart LR
    T0["第 0 层 · 路由定位<br/>扫下方路由表 / systems/README<br/>锁定 1–2 个目标系统"] --> T1["第 1 层 · 系统 Wiki（主力层）<br/>只读 1–3 份 systems/SYS-*.md<br/>看核心旋钮 + 差异矩阵 + 共性陷阱"]
    T1 -->|"大部分打磨问题在此破局"| OUT["转化为 Bloodletting 概念优化方案"]
    T1 -->|"仅细化交互/UI/实图时下钻"| T2["第 2 层 · 单款定点 + 实机图<br/>读 1–2 份 games/G-NNN-*.md 指定章<br/>并查看 1–2 张 evidence/ 截图"]
    T2 --> OUT
```

| 概念打磨阶段 | 正确调用方式 | 严禁动作 |
| --- | --- | --- |
| **1. 概念锁定与自检期** | **先以 Bloodletting 自身概念为锚点**，写清核心假设与卡点，再去对应 `SYS-*` 查“我们究竟拨动了哪个差异化旋钮” | 禁止未明确自身概念骨架前先通读竞品，避免把原概念洗成缝合怪 |
| **2. 机制卡壳 / 深度破局期** | 带着具体瓶颈（如代价不够痛、循环空转、组合天花板低），按路由表直读 1–3 份 `SYS-*.md` 的「核心设计旋钮」与「差异化矩阵」 | 禁止以“某游戏很火所以照搬”替代自身概念的逻辑自洽论证 |
| **3. 交互细化 / 压测排雷期** | 直查对应 `SYS-*.md` 的「共性陷阱与解法」+ 1–2 款代表作第 4/5 章与 `evidence/` 真实截图，提前排掉信息过载与操作摩擦 | 禁止只凭文字脑补界面层级，涉及交互与 UI 参考时须实看截图 |

## 三、打磨问题 → 系统原型 Wiki 速查路由表

> 以下路径统一位于 `D:/yanzhou/docs/research/gameplay-library/` 下。

| 当前概念打磨卡点 | 优先查阅的系统原型 Wiki（第 1 层） | 下钻观察重点（第 2 层） |
| --- | --- | --- |
| **空间画布 / 占格 / 邻接与覆压** | `systems/SYS-spatial-inventory.md` · `systems/SYS-slot-board.md` | 区域归属、暂存周转、占格与生效分离、位置触发链 |
| **组件编程 / 触发链 / 节拍与归因** | `systems/SYS-spellcraft-programming.md` · `systems/SYS-realtime-cooldown-auto.md` | 触发顺序可视化、手动接管与自动托管、密集触发复盘 |
| **合成蜕变 / 词缀改造 / 装备驱动** | `systems/SYS-crafting-fusion.md` · `systems/SYS-diablo-loot-affix.md` | 融合继承规则、词缀锁定语义、产物落位与垃圾过滤 |
| **风险收益 / 贪婪止损 / 探索拓扑** | `systems/SYS-risk-reward-pushluck.md` · `systems/SYS-tile-map.md` | 分档损失边界、中途保全、压力预警、撤离/推进抉择 |
| **牌库手牌 / 商店经济 / 异步日程** | `systems/SYS-card-deck-hand.md` · `systems/SYS-shop-reroll-econ.md` · `systems/SYS-bazaar-async-auto-shop.md` | 稀释控制、留牌与改费、刷新保底、日程节奏控制 |
| **回合意图 / 动作手感 / 队列消除 / 组队支援** | `systems/SYS-turn-tactics-intent.md` · `systems/SYS-action-combat-feel.md` · `systems/SYS-moving-chain-match.md` · `systems/SYS-team-matchup-assist.md` | 意图明牌可读性、动作供能装配、序列插入连锁、多路协防 |
| **鉴定经营 / 生物养成 / 跨局认知成长** | `systems/SYS-retail-appraisal.md` · `systems/SYS-creature-collection.md` · `systems/SYS-meta-unlock-knowledge.md` | 实物取证、捕获与岗位调拨、权限解锁 vs 数值膨胀 |
| **核心交互流 / UI 布局 / L1–L3 信息分层** | 先查 `games/README.md` 的 `VIS-*` 标签 | 定点读 `games/G-NNN-*.md` 第 4、5 章并实看 `games/evidence/` 截图 |

## 四、极简引用纪律

1. **只读不回写**：绝不在 Bloodletting 任务中修改 `D:/yanzhou/docs/research/gameplay-library/` 内任何文件。
2. **行内轻标注，不搬运长文**：在打磨稿或决策记录中引用调研库时，统一使用 **`[借鉴 / 反用 / 避坑 · 来源编号]`**（例：`[反用 · SYS-risk-reward-pushluck 旋钮3 / G-016]`），只写 1 句针对 Bloodletting 的转化结论。
3. **调研不等于采纳**：外部样本只作对照与排雷依据，Bloodletting 的任何机制定型仍须满足自身概念灵魂与用户拍板。
