---
id: T-065
title: Bloodletting 肉鸽设计研究阶段盘点
kind: record
subtype: task
status: 已完成
review: 不适用
owner: 总设计与策划
updated: 2026-12-15
stage: 研究结束，材料留供独立审查
summary: 索引评价校准五项工作与内容设计二十轮研究，区分实验、推断、假设及未验证事项，标明反例和适用范围。
recent_change: 按用户决定在 T-064 后结束研究，保留全部原稿、任务与证据，登记盘点和完整性检查。
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与 2026-12-15 本地工作副本
branch: codex/first-playable
---

# T-065 Bloodletting 肉鸽设计研究阶段盘点

## 目标与范围

原目标是在[既有玩法](../../../../../workspaces/gameplay-content/README.md)下，从同类游戏评价与本作原型中提炼“有趣、丰富、平衡”的判断依据，让 Agent 能独立提出、比较和修正内容与规则方案。实际工作从评价校准推进到第一幕内容试验，部分延伸到模拟的幕间选择。

**用户决定于 2026-12-15 结束本阶段研究。** 截止点为第二十轮 T-064。原稿中的“下一轮”和委托只保留为历史记录，停止执行。独立审查与整合另属后续阶段。本次结项不代表采纳设计、改动正式规则或通过游戏验收。

## 输入与依赖

**交接以本地工作副本为准。** 收尾时两组探索的 293 个文件均未纳入 Git，单独检出上述提交会遗漏材料。试验依赖[第一幕原型](../../../../../prototypes/first-playable/README.md)。下表编号通往原任务，题名通往主稿或事前判断。原记录保留参照出处、试验条件、脚本与复算入口，演练页供离线查看。

## 完成条件与进度

- [x] 核对 T-064 的四项交付均已完成，无在途专项。
- [x] 索引 25 份原任务及对应研究材料，保留原路径和待审阅状态。
- [x] 记录证据边界、失败及相反结果，核对原件完整性与文档入口。

## 过程记录

### 一、评价校准 · EXP-005

| 任务与主稿 | 证据及演练 | 内容与用途 |
| --- | --- | --- |
| [T-033](../../../tasks/T-033-quality-calibration/task.md) · [评价六问](../../../../../explorations/EXP-005-quality-calibration/README.md) | [个案](../../../../../explorations/EXP-005-quality-calibration/research/cases.md) · [原型](../../../../../explorations/EXP-005-quality-calibration/research/prototype.md) | 从 19 条评测和开发资料筛选 20 个候选维度，用第一幕反例检查区分度。 |
| [T-035](../../../tasks/T-035-evaluation-method/task.md) · [如何评价](../../../../../explorations/EXP-005-quality-calibration/evaluation.md) | [记录](../../../../../explorations/EXP-005-quality-calibration/research/decision-tests.md) · [自动记录](../../../../../explorations/EXP-005-quality-calibration/research/evidence/upper.json) · [观察方案](../../../../../explorations/EXP-005-quality-calibration/playtest.md) | 先写预期、竞争解释和改判条件，再对首战、补救、通关及战报。 |
| [T-036](../../../tasks/T-036-reference-calibration/task.md) · [参照校准](../../../../../explorations/EXP-005-quality-calibration/research/predictions.md) | [参照](../../../../../explorations/EXP-005-quality-calibration/research/reference-check.md) · [奖励](../../../../../explorations/EXP-005-quality-calibration/research/reward-check.md) | 对照预先写下的判断与实际讨论，复查兼用、熔解和换摆。 |
| [T-037](../../../tasks/T-037-player-model/task.md) · [玩家模型](../../../../../explorations/EXP-005-quality-calibration/player-model.md) | [记录](../../../../../explorations/EXP-005-quality-calibration/research/player-results.md) · [演练](../../../../../explorations/EXP-005-quality-calibration/prototypes/diagnosis.html) | 用条件策略与换局题分开检查照做、记忆和迁移。 |
| [T-042](../../../tasks/T-042-design-tradeoffs/task.md) · [设计取舍](../../../../../explorations/EXP-005-quality-calibration/tradeoffs.md) | [记录](../../../../../explorations/EXP-005-quality-calibration/research/tradeoff-results.md) · [演练](../../../../../explorations/EXP-005-quality-calibration/prototypes/trade-window.html) | 比较预警、供给和同价强化，分别记录获益者与受损者。 |

### 二、内容试验 · EXP-009 第 1 至 8 轮，构筑、投资与供给

| 任务与主稿 | 证据及演练 | 内容与用途 |
| --- | --- | --- |
| [T-043](../../../tasks/T-043-content-generation/task.md) · [第一声铃](../../../../../explorations/EXP-009-content-generation/README.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/bell.html) | 从想挡住的那次震击反推时点，先查旧件能否做到。 |
| [T-044](../../../tasks/T-044-build-ecosystem/task.md) · [构筑与供给](../../../../../explorations/EXP-009-content-generation/builds.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/build-results.md) · [供给](../../../../../explorations/EXP-009-content-generation/research/build-offers.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/builds.html) | 满血单战的优势可能被前战损耗逆转，连查三战与到货顺序。 |
| [T-045](../../../tasks/T-045-investment/task.md) · [投资时机](../../../../../explorations/EXP-009-content-generation/investment.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/invest-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/invest.html) | 区分拿到有用、值得主动找、值得为它绕路。 |
| [T-046](../../../tasks/T-046-replay/task.md) · [熟手复玩](../../../../../explorations/EXP-009-content-generation/replay.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/replay-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/replay.html) | 用便宜的提前精修挑战为抢先出手设计的敌阵。 |
| [T-047](../../../tasks/T-047-competing-choices/task.md) · [同笔支出](../../../../../explorations/EXP-009-content-generation/choices.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/choice-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/choice.html) | 追到营地和巨炮，核对第二次精修及额外补款的贡献。 |
| [T-048](../../../tasks/T-048-keep-or-melt/task.md) · [骨锥去留](../../../../../explorations/EXP-009-content-generation/retirement.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/retire-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/retire.html) | 对照过渡、保留、熔解再买，分开购买与临战换摆。 |
| [T-049](../../../tasks/T-049-reward-offers/task.md) · [奖励三选一](../../../../../explorations/EXP-009-content-generation/rewards.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/offer-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/offer.html) | 把旧件和放弃放回比较，撤下新件后出手可能完全相同。 |
| [T-050](../../../tasks/T-050-reward-paths/task.md) · [奖励与路线](../../../../../explorations/EXP-009-content-generation/paths.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/path-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/path.html) | 在 240 个局面中区分能走通、值得改道和同价替代。 |

### 三、第 9 至 14 轮，失败、复用与跨幕价值

| 任务与主稿 | 证据及演练 | 内容与用途 |
| --- | --- | --- |
| [T-051](../../../tasks/T-051-upgrade-trust/task.md) · [升级与追击](../../../../../explorations/EXP-009-content-generation/growth.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/growth-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/growth.html) | 复现更高精修提前引来追击而败的局面，查操作余量。 |
| [T-052](../../../tasks/T-052-learning-from-defeat/task.md) · [败局归因](../../../../../explorations/EXP-009-content-generation/lesson.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/lesson-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/lesson.html) | 对照相同战报和 43 个失败位置。记录能显示漏放，无法断定原因。 |
| [T-053](../../../tasks/T-053-next-opportunity/task.md) · [再次遇敌](../../../../../explorations/EXP-009-content-generation/return.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/return-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/return.html) | 比较固定带盾、临场调整和换阵，核对旧经验何时仍有用。 |
| [T-054](../../../tasks/T-054-fixed-plan/task.md) · [固定打法](../../../../../explorations/EXP-009-content-generation/habit.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/habit-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/habit.html) | 用两套底排合炉遍查 35 条路线，分开看通关、余血和操作压力。 |
| [T-055](../../../tasks/T-055-carryover/task.md) · [跨幕积累](../../../../../explorations/EXP-009-content-generation/carry.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/carry-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/carry.html) | 比较钱、心血、器物与上限在回充和下一次交易后的价值。 |
| [T-056](../../../tasks/T-056-milestone/task.md) · [幕间选择](../../../../../explorations/EXP-009-content-generation/milestone.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/milestone-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/milestone.html) | 用代用遭遇检查路况、底座与旧盾能否改变换心的理由。 |

### 四、第 15 至 20 轮，操作、奖励与精修

| 任务与主稿 | 证据及演练 | 内容与用途 |
| --- | --- | --- |
| [T-057](../../../tasks/T-057-wide-bottle/task.md) · [宽瓶双炉](../../../../../explorations/EXP-009-content-generation/width.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/width-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/width.html) | 查首击水位和等待收益，允许标准瓶重摆或合炉。 |
| [T-058](../../../tasks/T-058-first-hit/task.md) · [首击读数](../../../../../explorations/EXP-009-content-generation/first-hit.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/first-hit-results.md) · [实战](../../../../../explorations/EXP-009-content-generation/prototypes/first-hit.html) · [复盘](../../../../../explorations/EXP-009-content-generation/prototypes/first-hit-review.html) | 第 839 和 840 步同显 7.0 秒、2.0 L，只有后者达到启动线。 |
| [T-059](../../../tasks/T-059-release-timing/task.md) · [出手时机](../../../../../explorations/EXP-009-content-generation/timing.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/timing-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/timing.html) | 跨两战比较连按、停手与免费换阵，区分少操作和多留血。 |
| [T-061](../../../tasks/T-061-four-clicks/task.md) · [只按四次](../../../../../explorations/EXP-009-content-generation/four.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/four-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/four.html) | 追查工坊、巨坝与战前重摆，标记看完结果才选的营地方案。 |
| [T-063](../../../tasks/T-063-fang-and-amber/task.md) · [獠牙与琥珀](../../../../../explorations/EXP-009-content-generation/amber.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/amber-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/amber.html) | 同一份奖励换库存，分开看领取、上阵、精修和回充。 |
| [T-064](../../../tasks/T-064-first-upgrade/task.md) · [第一次精修](../../../../../explorations/EXP-009-content-generation/early.md) | [记录](../../../../../explorations/EXP-009-content-generation/research/early-results.md) · [演练](../../../../../explorations/EXP-009-content-generation/prototypes/early.html) | 同价早买、晚买与零投入对照，追到可出手时段、营地和首领。 |

### 核心发现与证据边界

- **参照与经验推断。**《杀戮尖塔》《小丑牌》《背包乱斗》的评价与反例支持把问题拆开。看有趣，问期待何时兑现、玩家能否认出自己的贡献。看丰富，问打法是否改变、局内能否得到并尝试。看平衡，问强法何时让位、压力前能否知情应对。六问是策划试用稿，个案不能代表玩家比例或决定权重。
- **原型实验。** 下列数字均来自原记录中的脚本对照，仅适用于所列目标、样本、摆法和输入。留出复查、看过结果后追加的比较、逐局事后择优须分开读。事后最优值不代表玩家当时能采取的策略。
- **可复用的比较办法。** 先写下预期和推翻条件，固定同局状态与预算，逐项替换。退回上一个可自由选择的节点，补回旧件、免费调整和同价替代。再追到下一次行动与回充，分别报告胜负、余血、耗时和操作次数。
- **设计假设与未验证事项。** 更宽的出手时段、可读反馈、因库存而改选可能让玩家更愿意尝试。自动记录和演练页没有验证真人能否察觉、归因、学会或觉得有趣。复玩意愿、完整多幕平衡及全局最优均无定论。

### 失败、相反结果与适用限制

- **校准失准。** T-036 未找到指定的方尖碑日评。另取咖啡滤杯讨论前 12 条可见发言，三项频次预测均未达预设门槛，不能据此给六问加权。
- **局部改善可能伴随损失。** T-042 将预警从 1.20 秒延至 1.50 秒，29,568 对中 49 对败转胜、178 对胜转败。打断增加不能直接解释胜负。
- **通关掩盖差异。** T-054 两套底排方案在各自 4,480 个复查组合中全过，改休整策略后出现失败。T-055、T-056 用代用战斗估计跨幕价值，未覆盖正式第二幕。
- **奖励判断依赖前提。** T-061 的 33 局事后择营地都偏向獠牙。T-063 另筛 32,768 个编号，74 局两次同现，扩大备选后仅 19 局按回充前余血严格支持随库存改选。样本、库存和允许的选择不同，不能合并成固定排名。
- **新增机会未必值得用。** T-064 的 384 局中，28 局仅早买能让淬炼方案通关。若营地可改静养，早晚买均全过，且逐局余血更高。该优势只在限定后续动作时成立。

### 收尾检查

本记录仅新增盘点。[任务总入口](../../../README.md)登记结项，[探索入口](../../../../../explorations/README.md)标明两组研究停止。`npm run map -- --archived` 可定位本记录，全部 107 处链接有效，覆盖 25 份原任务和 23 个演练页。

收尾前后按相对路径与 SHA-256 比对，两组探索 293 个文件、25 份任务及原型 273 个文件共 591 个，全部一致。`npm run check` 通过，仓库测试 33 项全部通过。本次未重跑研究实验。
