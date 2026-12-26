---
id: T-057
title: 宽瓶多出的两列能换来哪一次行动
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-15
stage: 两批原型比较与离线演练完成，设计判断待审阅
summary: 在 101 个首奖有副锤的开局中验证宽瓶双炉、第一击水位、操作时机及标准瓶的低成本替代。
recent_change: 完成宽瓶演练、印记互换、精修与巨炮强灌对照，保留玩家能否自主发现的未决问题。
change_record: explorations/EXP-009-content-generation/research/width-results.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与当前第一幕原型、EXP-009 工作副本
branch: codex/first-playable
---

# T-057 宽瓶多出的两列能换来哪一次行动

## 目标与范围

承接[幕间选择委托](../../../../explorations/EXP-009-content-generation/milestone.md)，检查玩家凭手头已有的物品能否预见一个值得选宽瓶的具体动作。仅写 [EXP-009](../../../../explorations/EXP-009-content-generation/README.md)、本页和[任务入口](../../README.md)。不改变正式内容、规则、原型或其他任务的改动。不派工、不推送。

## 输入与依赖

- [宽腹圣坛瓶](../../../../workspaces/gameplay-content/content/items/bottles/BTL-0002-sanctum-belly-jar.md)、[水位规则](../../../../workspaces/gameplay-content/rules/05-water-level-and-submersion-ecology.md)、[原型战斗](../../../../prototypes/first-playable/src/engine.js)。
- [原型流程](../../../../prototypes/first-playable/src/run.js)、[幕间复查](../../../../explorations/EXP-009-content-generation/research/milestone-results.md)。

## 完成条件与进度

- [x] 先写出真实获取途径、摆法、预期出手与可推翻的判断。
- [x] 比较同库存的不同瓶身，区分放得下、形成水路、触发以及换来实际行动。
- [x] 给标准瓶重摆、等待、换盾和少带物品的机会，复查适用条件。
- [x] 交付可操作复盘、设计判断、后续委托和复现检查。

## 过程记录

- 2026-12-14 核对 Git 状态、任务编号、项目入口、上一轮证据、原型、规则与宽瓶内容。已有工作副本保持原样。
- 先写事前登记。中空摆法不稳定，追加收盾等水、分炉几何、印记互换、洁净、整幕时长及精修比较。编号为脚本开局，原型与正式规则未改。
- 2026-12-15 追加撤去巨炮强灌的复查。常搏在浸没后足够供满两炉，已修订最初归因。
- [设计判断和下一次试玩](../../../../explorations/EXP-009-content-generation/width.md)待审阅。已确认可执行的分炉打法，尚未验证真人能否发现或喜欢。

### 逐文件范围与检查

| 文件 | 改动与作用范围 | 实际检查 |
| --- | --- | --- |
| [research/width-plan.md](../../../../explorations/EXP-009-content-generation/research/width-plan.md) | 固定初始猜测、首奖与替代范围 | 原文件 SHA-256 与登记一致 |
| [research/width-references.md](../../../../explorations/EXP-009-content-generation/research/width-references.md) | 三款游戏的玩家讨论与比较办法 | 核对讨论原文、用途和项目链接，按个案使用 |
| [research/width-results.md](../../../../explorations/EXP-009-content-generation/research/width-results.md) | 时点、替代、整幕与边界 | 按两批输出复核避爪、余血、成本、成对结果和反例 |
| [width.md](../../../../explorations/EXP-009-content-generation/width.md) | 设计判断与下一轮委托 | 核对 1605 与 1752，分开脚本结果和玩家判断 |
| [prototypes/width.cjs](../../../../explorations/EXP-009-content-generation/prototypes/width.cjs) | 按路线取得首奖并试摆 | 跑两批首奖、三种圣所操作和首批缸、罐初筛 |
| [prototypes/width-clock.cjs](../../../../explorations/EXP-009-content-generation/prototypes/width-clock.cjs) | 比较首击限制、换盾、合炉和精修 | 两批重复运行输出一致，复查避爪 58/68 |
| [prototypes/width-fit.cjs](../../../../explorations/EXP-009-content-generation/prototypes/width-fit.cjs) | 枚举两炉形状和接血类 | 检查两瓶共 9,260 种，通过 158,688 次标准瓶关底试算 |
| [prototypes/width-route.cjs](../../../../explorations/EXP-009-content-generation/prototypes/width-route.cjs) | 整幕比较和固定间隔试算 | 复查前战、21 局新增、1 局反向和水位前后各一步 |
| [prototypes/width-pair.cjs](../../../../explorations/EXP-009-content-generation/prototypes/width-pair.cjs) | 固定时点，互换行容量 | 202 场核对三秒双满与双爪前两次机会，实际容量与原图一致 |
| [prototypes/width-rest.cjs](../../../../explorations/EXP-009-content-generation/prototypes/width-rest.cjs) | 休整与工坊精修的真实替代成本 | 两批各跑 23 组，检查胜负、余血和凝血 |
| [prototypes/width-flood.cjs](../../../../explorations/EXP-009-content-generation/prototypes/width-flood.cjs) | 独立战斗对象只撤去巨炮灌水 | 404 次战斗与两批临界水量断言通过，等水打法的结算一致 |
| [prototypes/width-clean.cjs](../../../../explorations/EXP-009-content-generation/prototypes/width-clean.cjs) | 实际购入洁净圣物，检查触发 | 67 个可买开局分别试四种配置，核对实际加成 |
| [prototypes/width-cases.cjs](../../../../explorations/EXP-009-content-generation/prototypes/width-cases.cjs) | 生成和复算五份离线案例 | 默认命令重算并逐字核对一致 |
| [prototypes/width-data.js](../../../../explorations/EXP-009-content-generation/prototypes/width-data.js) | 保存关底入口与操作表 | 核查 65 条路线、75 种定时输入及印记互换 |
| [prototypes/width-ui.js](../../../../explorations/EXP-009-content-generation/prototypes/width-ui.js) | 调用原战斗代码，绘制水位和两份战报 | Edge 每次初始化校验 140 份结算和 5 份容量互换。复现 1605 与 1752，切换到休整精修 |
| [prototypes/width.html](../../../../explorations/EXP-009-content-generation/prototypes/width.html) | 离线演练入口，引用本地图和战斗脚本 | Edge 在 1280、390、320 像素各遍历 255 个展示状态，未见脚本错误、横向溢出 |
| [README.md](../../../../explorations/EXP-009-content-generation/README.md) | 增加第十五轮入口 | proposal 地图与链接通过 |
| [任务入口](../../README.md) | 加入 T-057 | index 地图与 Git 空白检查通过 |
| [本页](task.md) | 过程与验证范围 | 检查编号唯一，record 地图收录 |

`npm run map` 按性质收录七份文档，`node --check` 检查本轮 11 个脚本和数据文件，`npm run check` 通过全部 29 项。仓库检查不代替原型试跑。未派工、提交、合并或推送。
