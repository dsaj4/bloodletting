---
id: T-068
title: 两只瓶子怎样打起来 · 核心玩法规则复审与创意探索
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 核心玩法规则架构师
updated: 2026-12-15
stage: 已交付核心规则复审、创意取舍和三组离线对照
summary: 逐卷核对玩法规则，记录制作人意见、同类研究和未采纳的提案，附原型复算与交互检查。
recent_change: 复现种子 8 两战反转及净耗时限反例，增加脚本骗盾和瓶顶来水演算，交付独立评审。
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与 2026-12-15 本地工作副本
branch: codex/first-playable
---

# T-068 两只瓶子怎样打起来 · 核心玩法规则复审与创意探索

## 目标与范围

回应本次用户委托。盘点清晰性、完整性和自洽性，给出替代方案与有取舍的制作人意见，重点探索能改变玩家选择的机制。仅写本任务与 `explorations/EXP-013-bloodletting-rules/`。不调整数值、不生产卡池、不改正式设计、原型或公共框架。

## 输入与依赖

- [玩法总纲与七卷](../../../../workspaces/gameplay-content/README.md)、[内容库](../../../../workspaces/gameplay-content/content/README.md)、[决策台账](../../../../explorations/EXP-001-core-gameplay-refinement/records/refinement-decision-ledger.md)。按单页审阅事实读，保留[项目基准](../../../governance/baseline.md)未登记的差异。
- [试跑约定](../../../../workspaces/demo-planning/01-first-playable.md)、[第一幕原型](../../../../prototypes/first-playable/README.md)和[旧研究结项](../../archive/tasks/T-065-research-closeout/task.md)仅供对照。独立任务，不续办历史委托。
- [共享玩法库只读指南](../../../research/gameplay-library-ref.md)与外部一手资料。仓库已有多项未提交修改，含本次引用的内容与历史研究，单独检出 HEAD 无法还原全部输入。

## 完成条件与进度

- [x] 覆盖七卷，区分已决、缺口、冲突和试跑值，给出可复核的场面。
- [x] 写出制作人会保留、删减、质疑的东西，以及玩家可能反驳的理由。
- [x] 查共享库与外部游戏，把借鉴落到行动、代价、适用边界和可证伪的试法。
- [x] 复查引用、登记各文件影响与实际检查结果。

## 过程记录

- 2026-12-15 核对 Git、项目入口、模板和单页审阅记录。查同类前先写下问题。留住上游能否成为主动出招？敌人的坏消息能否成为我一直在等的来水？能否让上一场的摆法改变下一次选路，同时保留战前自由重摆？
- 2026-12-15 先在自设局面找到两炉用水的相反收益，再回到首幕确认能实际取得阵型。样本按设计问题选取，种子复现与变速复查都不代表分布抽样。沿用 T-024 已识别的文档差异，另查空底泵、晚于满杯的淹顶、普通量级守势和诱敌水路。查询同类与跨类型游戏后提出备选。

| 本次新增文件 | 目的及影响范围 | 实际检查 |
| --- | --- | --- |
| [评审入口](../../../../explorations/EXP-013-bloodletting-rules/README.md) | 从完整战局与整幕收益给出制作人取舍，只供审阅 | proposal 地图收录，结论对回原记录 |
| [创意提案](../../../../explorations/EXP-013-bloodletting-rules/ideas.md) | 分别说明七个方向的操作、代价、授权边界和放弃条件 | proposal 地图收录，复查诱敌与来水的时间及去向 |
| [规则审计](../../../../explorations/EXP-013-bloodletting-rules/research/audit.md) | 七卷及内容交界处、待定口径、已有答复和反例 | record 地图收录，原典、脚本和卡片交叉核对 |
| [同类研究](../../../../explorations/EXP-013-bloodletting-rules/research/references.md) | 对照三份系统、两份单作与两张实机图、十二款外部公开资料 | record 地图收录，图文只读查阅。G-030 补丁未独立打开，采用游戏商店页核实排序 |
| [离线页](../../../../explorations/EXP-013-bloodletting-rules/prototypes/index.html) | 三组可拖动对照，只在本目录呈现 | Edge 本地文件测试，切换敌阵、起始水量、来水与心血，检查播放、键盘拖动和锚点。1366、1280、800、390 像素宽度查验 |
| [场面计算](../../../../explorations/EXP-013-bloodletting-rules/prototypes/scenes.js) | 只读调用原始引擎，两组复算与一组独立纸面算式 | Node 语法检查，运行时核对各场面数值 |
| [复算脚本](../../../../explorations/EXP-013-bloodletting-rules/prototypes/check.cjs) | 固定输入、跑通种子路线、校验反例与候选 | Node 语法与 8 组测试通过。纸面试验覆盖预警中 180 个开盾时刻及留满 |
| [本页](task.md) | 说明新增内容、检查和局限 | record 地图收录、任务编号唯一 |

复现命令在仓库根目录运行，Node.js 24.13.1。

```powershell
node --test explorations/EXP-013-bloodletting-rules/prototypes/check.cjs
npm run map -- --kind proposal
npm run map -- --kind record
npm run check
```

工作区检查含 33 项测试。三个页面场景依次为原型与去掉一项效果的对照、自设阵代按盾杯、单次来水纸面演算。页面依赖原仓库相对路径。未开展真人试玩、完整三幕验收、外部游戏实机试玩或新增机制的整局验证。仍待用户决定要澄清的条文与愿意试的方向。未修改原型、正式规则、框架、共享库或其他任务，未提交或推送。
