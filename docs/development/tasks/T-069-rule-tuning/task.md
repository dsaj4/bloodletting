---
id: T-069
title: 既有玩法规则优化与配套系统设计分工
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 核心玩法规则架构师
updated: 2026-12-15
stage: ①不采纳，②由 T-071 落实，③④⑤待确认
summary: 汇总背包构筑的五条修订、用户对水路和圣物的决定，以及各自的证据与边界。
recent_change: 用户否决落点导流，采纳圣物四向照射，转交 T-071 落实。折现、双取与圣所明牌待决定。
change_record: docs/development/tasks/T-071-relic-range/records/2026-12-15-relic-range.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与 2026-12-15 工作副本
branch: codex/first-playable
---

# T-069 既有玩法规则优化与配套系统设计分工

## 目标与范围

本轮用户委托我深入优化既有玩法，并准备给其他 Agent 的创意任务提示词，由用户自行开新会话。本任务只写本目录及 `explorations/EXP-014-rule-tuning/`。不派工，不替用户决定采纳，不修改主线和现有原型，不替其他设计者预设配套系统答案。

用户后续明确游戏属于背包类自走棋的变体，决策张力主要来自构筑选择和背包搭配，无需详算最优点击时刻。这一定位作为本任务的评审依据。战斗自动化、改变已审交互和具体规则采纳均未授权。

## 输入与依赖

- [主线总纲、规则与内容](../../../../workspaces/gameplay-content/README.md)、[已决边界](../../../../explorations/EXP-001-core-gameplay-refinement/records/refinement-decision-ledger.md)、[首幕试跑口径](../../../../workspaces/demo-planning/01-first-playable.md)、[第一幕](../../../../prototypes/first-playable/README.md)。
- [T-068](../T-068-core-rule-review/task.md) 是上轮分析与候选。原型、未提交材料和候选均不替代已审规则。
- 既有工作树含多项未提交工作。与独立创意方向只交接稳定输入和规则依赖。

## 完成条件与进度

- [x] 给出可独立启动的创意提示词和写入范围。
- [x] 对既有战斗、整备与跨战规则给出可裁决的修订草案和取舍。
- [x] 复算关键动作及反例，核验优势与副作用，标明代码与纸面边界。
- [x] 确认改动归属、引用和校验情况。

- [x] 固定操作，复摆同一奖励在不同阵型和对手下的得失，更新建议优先级和创意委托。

- [x] 按用户要求直接给出可确定的新增与修订条文，说明玩法理由、代价、互斥旧稿与不采纳时的行为。

## 过程记录

**最新决定**　2026-12-15 用户认为①增加水流判断难度，不采纳。②已采纳，仅圣物四向照射转入[正式任务 T-071](../T-071-relic-range/task.md)。③④⑤待确认。下文为提案阶段记录。

- 2026-12-15 核对状态、项目入口、T-068、第一幕验证和协作范围。先交付提示词，未自动启动任何创意任务。
- 2026-12-15 从初始三件的保护与断流关系出发，比较三种盾的到期方式。复查固定起手的最差损失后，缩小对分层护盾的建议，增加只改敌方来流的反事实。另分开试了回心、血沸、浸没归属和既有地图操作。
- 2026-12-15 任务进入待审阅。原型只读，草案不替代权威规则。没有修改现有规则、工程、公共索引、共享参考库或其他任务，未提交或推送。

- 2026-12-15 依用户补充的品类定位复审同一任务。原时序实验保留在独立记录，撤下用最优首手区分敌人、分层盾和提前刻线的优先建议。修订探索入口、草案 A 与共用创意约定。只动本任务与 EXP-014，不操作另一个会话的 T-070。新结论以战前试摆和同一操作习惯下的对照为据。

- 2026-12-15 用户要求继续优化，直接提交可确定的改动。沿用本任务输入和写入范围，核对三维底座、合炉几何、圣物范围、待遇不同的奖励选项和首幕路线，复用既有证据，不新增战斗模拟与点击时机搜索。配套系统按独立提案处理。

| 本任务文件 | 目的及影响范围 | 实际检查 |
| --- | --- | --- |
| [五条裁决稿](../../../../explorations/EXP-014-rule-tuning/decision.md) | 本轮仅提交①–⑤，各自可拒绝，没有批准旧稿其余部分 | 静态核对入水列、三炉容量、三组分流、圣物受益集合、3B 出口及回收价，查文档引用与地图 |
| [第四件试摆台](../../../../explorations/EXP-014-rule-tuning/prototypes/packing.html) | 选一份首战奖励，在固定主炉旁移动、旋转、留缝或收仓 | Edge 本地加载，1280、810、390、320 像素宽度，检查重选、点击、拖放、旋转、仓储、三战切换与结果 |
| [试摆计算](../../../../explorations/EXP-014-rule-tuning/prototypes/packing.js) | 直接读取首幕原型，用统一操作对照摆法，不引入自动战斗规则 | 语法、战斗结果与路线事件核对 |
| [背包回归](../../../../explorations/EXP-014-rule-tuning/prototypes/packing-check.cjs) | 复走种子 8，验证留仓、分炉、翻转与换件 | 4 项通过。消除路线携带的心血浮点尾差影响，按小数点后八位比对事件 |
| [本任务](task.md) | 划分责任，登记输入与结果 | 任务身份与 record 地图 |
| [创意委托](records/creative-brief.md) | 用户可分发综合或 A/B/C 方向的完整提示词 | 核对读写范围、共用输入、路径与地图。未代用户派工 |
| [探索入口](../../../../explorations/EXP-014-rule-tuning/README.md) | 制作人建议、本轮入口和放弃条件 | proposal 地图，核对两战反转及旧试摆范围 |
| [候选条文](../../../../explorations/EXP-014-rule-tuning/clauses.md) | 七卷前稿，标出新旧导流方案互斥 | proposal 地图，逐项区分试算与纸面条款 |
| [复算记录](../../../../explorations/EXP-014-rule-tuning/research/measurements.md) | 数据、比较方法与适用限制 | record 地图，与试验输出逐组核对 |
| [试验开关](../../../../explorations/EXP-014-rule-tuning/prototypes/variants.cjs) | 仅读取已固定的首幕三文件，在内存中改写 | 指纹、唯一锚点与 30 组无改动对照 |
| [战斗与路线](../../../../explorations/EXP-014-rule-tuning/prototypes/trials.cjs) | 初始三件、备用锤、泵、双獠牙和慢心测试 | 命令执行及各条路线复算 |
| [数据生成](../../../../explorations/EXP-014-rule-tuning/prototypes/samples.cjs) | 生成同目录页面的本地快照 | 执行成功，独立重建与比对 |
| [数据快照](../../../../explorations/EXP-014-rule-tuning/prototypes/samples.js) | 离线显示 1476 次结果 | 全量重算相同，Node 语法检查 |
| [首手对照页](../../../../explorations/EXP-014-rule-tuning/prototypes/index.html) | 只展示受控结果，不接入首幕 | Edge 本地打开，320、390、660、820、920、1366 像素宽度检查。试选六种敌阵条件、双摆法、点柱、预设与键盘滑杆 |
| [回归检查](../../../../explorations/EXP-014-rule-tuning/prototypes/check.cjs) | 保护反例、对照与边界 | 18 项通过。新增换心用例先进入节点再读取节点印记，修正用例自身的初始化遗漏 |

仓库根目录下，Node.js 24.13.1。实际执行含脚本语法、原始项目检查和本轮独立检查。

```powershell
node --test explorations/EXP-014-rule-tuning/prototypes/packing-check.cjs
node --test explorations/EXP-014-rule-tuning/prototypes/check.cjs
npm run map -- --kind proposal
npm run map -- --kind record
npm run check
```

前几轮背包补充 4 项、既有隔离 18 项、项目 33 项测试通过，文档和美术工作区校验通过。仍待真人盲试、用户裁决和采纳后的工程验证。未完成三幕经济验收。四种提示词只交付给用户，其他会话的成果不归本任务采纳。

本轮以工作副本中的既有卡、地图和静态阵型进行核对。在内存里读取首幕器物和排阵，用独立直线查找核对巨潮兽、巨坝原位置和两个调整位置、戒律盘换角及被前炉遮挡。核对原卡双口流量与三种分法、奖励三张单件回收和 3B 可达性。复查 proposal 与 record 地图并执行仓库检查。未调用战斗模拟验证新提案。上述静态比对无法评价趣味或数值强弱。未改权威规则、首幕代码、T-070 或公共框架。
