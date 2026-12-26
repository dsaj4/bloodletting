---
title: 游戏核心设计长期探索
kind: proposal
subtype: exploration
status: 探索中
review: 待审阅
updated: 2026-12-26
summary: 核心设计探索入口。第一幕自动研究与离线短样已验证，等一次首玩反馈来区分构筑判断、信息可读性与点击负担。
recent_change: 汇总首幕建议、反例和未采纳项。无声短样可离线试玩 3 至 5 分钟，仍缺真实选择理由。
change_record: docs/development/tasks/T-084-core-design/records/2026-12-26-stage1.md
---

# EXP-021 游戏核心设计长期探索

**第一次试玩**请先用浏览器打开本工作树 `.tmp/t084-r1/Bloodletting-T084.html`。两名敌人各打一场即可，约 3 至 5 分钟。[操作与复建](../../docs/development/tasks/T-084-core-design/records/2026-12-26-trial.md#给试玩者)在同一页。下方研究结果含答案。

## 目标与核心假设

[任务与用户确认的体验取向](../../docs/development/tasks/T-084-core-design/task.md)。首阶段要回答一个问题。玩家已经打得很轻松，下一份奖励为什么还值得期待？

我的假设是，好的成长既能让玩家享受眼前的优势，也能让他在下一处岔路承担原本不敢承担的风险。例如，多挡住一轮伤害，让下一站从必补变为能投资。若所谓的新选择在所有已测局面中都不及老办法，就要继续查它究竟带来哪种收益。

| 长期方向 | 要保留的对照 |
| --- | --- |
| 优秀游戏原理 | 两代尖塔分版记录机制、玩家正负评价、设计者说法与推断，背包乱斗类另看空间和联动 |
| 成长与经济 | 同一笔资源立即保命或投资，跟到下一次可花费、能生效的节点 |
| 器物与构筑 | 去掉一件、换等体积件、拆炉、换位，检查不同搭配是否真的改变打法 |
| 敌人和难度 | 普通战教会什么，精英检验什么，关底前是否值得再成长，保留少见的碾压局 |
| 实时战斗 | 固定延迟换判断，固定判断换延迟，再加点击间隔和漏点，寻找靠手速跨过的门槛 |
| 随机与重玩 | 同起手追目标、途中转向、随手拼装，分开看能见到、能装下和来得及生效 |
| 玩家体验 | 先记录玩家的预测、选择理由和败因，再换局面看能否自行调整。模拟不能证明爽感 |

## 已知结论与未决问题

[第一阶段结论与待验证问题，含答案](../../docs/development/tasks/T-084-core-design/records/2026-12-26-stage1.md)。建议先让成长改变下一次决定，允许成熟阵容轻松取胜。当前机制已经能区分一部分摆放、时机与敌方威胁。还不能从程序判断人是否看懂、是否愿意为此亲自操作。

| 问题 | 结论与证据入口 |
| --- | --- |
| 为什么参考两代尖塔 | [战报、设计者和玩家分歧](../../docs/development/tasks/T-084-core-design/records/2026-12-26-spire.md)提示要让敌人影响投资意愿。先固定资源，再替换威胁 |
| r1 本身有什么问题 | [首例](../../docs/development/tasks/T-084-core-design/records/2026-12-21-rest.md)与[首幕基准和复跑](../../docs/development/tasks/T-084-core-design/records/2026-12-26-r1.md)。只带起手三件，一种摆法在 300 ms 下过完 35 路 |
| 怎么判断拿新件还有用 | [独立起手、持续投资与预约](../../docs/development/tasks/T-084-core-design/records/2026-12-26-tide.md)、[提前拿到同件](../../docs/development/tasks/T-084-core-design/records/2026-12-26-advance.md)、[首领前的选择](../../docs/development/tasks/T-084-core-design/records/2026-12-26-late.md)。一件东西能使原本必须回血的人改选淬炼，也可能挤掉一次发动 |
| 几个流派值得追 | [五组搭档](../../docs/development/tasks/T-084-core-design/records/2026-12-26-roles.md)分别看能遇、能拿、能摆、能发动和拆开后的得失。[抽水更正](../../docs/development/tasks/T-084-core-design/records/2026-12-26-bilge.md)用实抽整升核对，多抽了水也可能没多打伤害 |
| 哪一战应该难 | [首个精英与前路](../../docs/development/tasks/T-084-core-design/records/2026-12-26-ascent.md)区分首次见机制和后续检验。[成型后的压制](../../docs/development/tasks/T-084-core-design/records/2026-12-26-ceiling.md)分列余血、重炮和打断，不用过关代替体验 |
| 哪些操作值得保留 | [按炉次追漏点](../../docs/development/tasks/T-084-core-design/records/2026-12-26-resilience.md)、[错开供水与原有换位](../../docs/development/tasks/T-084-core-design/records/2026-12-26-delta.md)。少按可以不改变结果，额外指令与重排有大量重合 |
| 为什么需要真人 | [初筛](../../docs/development/tasks/T-084-core-design/records/2026-12-26-turns.md)后按[实际出手与到达机会](../../docs/development/tasks/T-084-core-design/records/2026-12-26-reach.md)纠正。现用[第二版短样](../../docs/development/tasks/T-084-core-design/records/2026-12-26-cove.md)，不再采用第一版样品。需要首次体验者描述自己的判断 |

研究脚本使用本树忽略目录保存数据，均从仓库根目录执行。按[短样复建](../../docs/development/tasks/T-084-core-design/records/2026-12-26-trial.md#执行过程与登记明细)准备核对过的 r1 页面。每份记录列出该批脚本、种子、输入和复跑顺序。原版战斗、A2 研究配置、短样和三幕代理要分开理解。

## 退出与采纳条件

每轮先固定输入、主要问题、保护项和能推翻假设的结果。用同一入场只改一项，再从出发点复走，保留失败回放和稀有反例。读未来或精确到帧只用于诊断。新增路线和独立样本重复改善且守住保护项才推荐替换候选。差异不能改变选择就留简单方案。若重复测试不改变排序，转向下一风险。

只剩可读性、乐趣或挫折感等真人问题时，准备一次短试玩，先不提示预期。输入不足则登记缺口。探索与正式采纳分开，本目录不接入共享构建。
