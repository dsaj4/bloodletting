---
title: 四向照射 · 规则、阵型与首幕复核
kind: record
subtype: change-log
status: 已完成
review: 不适用
updated: 2026-12-15
summary: 记录首批圣物作用范围的用户决定、原位敌阵差异、首幕预览和战斗实现，分列历史证据与本轮核验。
recent_change: 用户采纳②，否决①。核对原位巨坝与巨潮兽、整备画线、四场新战报及十一场旧战报。
change_record: docs/development/tasks/T-071-relic-range/task.md
---

# 四向照射 · 规则、阵型与首幕复核

## 背景与固定输入

- 2026-12-15 用户决定先加入[方案②](../../../../../explorations/EXP-014-rule-tuning/decision.md)。①会增加判断水流的难度，不采纳。③④⑤仍是候选。没有批准重摆敌阵、改造斜嘴、重定数值或更改战利品。
- 工作副本基于 `a03c3fe94a93458a8fb99deac72d5a54ce563331`。规则 02 的上次正文在 `ff032bd0109555d7e866c650877055fae5862114`，04、05、07 在 `217d1246a395127fac9cb901067a638bc13f3bcd`。保留上次 `reviewed` 日期 2026-12-08，修订文稿待审阅。决定、文稿、实现和验证分开登记。
- 10 张源卡原为本地未跟踪文件，改前内容与上述工作副本基准提交中的 `prototypes/first-playable/qa/inputs.json` 的 SHA-256 全部相符。没有可读取的源卡提交，不填虚构的 `review_base`。改前 66 项中唯一差异为[内容库入口](../../../../../workspaces/gameplay-content/content/README.md)已由其他任务补入画面参考。未改该文件。

## 执行过程与登记明细

| 文件 | 变化、原因与核对 |
| --- | --- |
| [04](../../../../../workspaces/gameplay-content/rules/04-vessel-merging-and-synergy.md) | 统一定义几何覆盖与去重，区分第一炉遮挡和实际受益。检查空格、其他圣物、拐角、非主格和同炉多向。 |
| [02](../../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md) | 整备与成长条目引用覆盖规则，保留格位与工坊约束。 |
| [05](../../../../../workspaces/gameplay-content/rules/05-water-level-and-submersion-ecology.md) | 区分明灭与覆盖。原有淋水、浸没和回差条件不变。 |
| [07](../../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md) | 明确选中预览、试摆和收线，检查水路与照射的区分。 |
| [RLC-0001](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0001-clean-sanctum-sigil.md) | 仅照到的炉增幅已有盾与回心。检查血泵兼得两项、纯刃不凭空生盾。 |
| [RLC-0002](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0002-parched-precept-disc.md) | 仅增强照到的炉已有的创击。检查无创击盾杯挡住远端刃杯。 |
| [RLC-0003](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0003-sunken-blood-stele.md) | 保留激活与浸没双条件，对齐明灭说明。检查水下非攻击炉也能附伤。 |
| [ENM-0002](../../../../../workspaces/gameplay-content/content/items/enemies/ENM-0002-sanctum-dam-warden.md) | 原位圣徽仅增幅血泵，戒律盘仅增幅顶刃。按两种水位和敌我两侧验算。 |
| [ENM-0003](../../../../../workspaces/gameplay-content/content/items/enemies/ENM-0003-abyssal-tide-behemoth.md) | 原位碑照双爪和巨炮，顶刃被挡。巨炮活水触发无附伤。 |
| [VSL-0002](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0002-clotting-ward-cup.md) | 盾杯由 7 升至 9 须受生效圣徽照射。 |
| [VSL-0006](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0006-sanctum-bulwark-vat.md) | 合坝示例区分原位 31 盾与获圣徽加成的 33 盾。 |
| [VSL-0011](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0011-bloodward-amber-cup.md) | 琥珀杯联用例补圣徽照射条件，保留原始数值冲突，见下文。 |
| [VSL-0012](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0012-abyssal-bone-claw.md) | 骨爪联用例须被点亮的碑照到并满足浸没触发条件。 |
| [VSL-0014](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0014-mending-blood-pump.md) | 满抽血泵在圣徽照到时才从回心 6 L、4 盾升到 8 L、6 盾。 |

| 首幕文件 | 变化、原因与核对 |
| --- | --- |
| [engine.js](../../../../../prototypes/first-playable/src/engine.js) | 分炉后计算四条射线，按炉去重。战斗只在原有被动加成处筛选覆盖对象。水路函数不变。 |
| [cards.js](../../../../../prototypes/first-playable/src/cards.js) | 改三张圣物与巨坝介绍，核对敌阵数组及基础参数未改。 |
| [art.js](../../../../../prototypes/first-playable/src/art.js) | 只在整备选中时画线。竖线偏开落水箭头，未点亮用虚框，无法受益的挡路炉只标终点。 |
| [game.js](../../../../../prototypes/first-playable/src/game.js) | 悬停、点选和拖动共用预览，显示照到与可受益炉数。新导出带 `relicRange` 标识。 |
| [relics.test.cjs](../../../../../prototypes/first-playable/qa/relics.test.cjs) | 新增六组测试，覆盖两侧、旋转、合拆、明灭、遮挡、重叠与上限。 |
| [replay.cjs](../../../../../prototypes/first-playable/qa/replay.cjs) | 仅在回放旧格式时恢复全瓶覆盖，未知范围标识报错。 |
| [inputs.json](../../../../../prototypes/first-playable/qa/inputs.json) | 逐项刷新 4 卷、10 卡与上述既有入口差异的指纹，保留其他 51 项及全部编号映射。未扩大输入目录。 |
| [试玩说明](../../../../../prototypes/first-playable/README.md) | 增加圣物预览、测试和新旧重放入口。 |
| [预览截图](../../../../../prototypes/first-playable/evidence/relic-range.png) | 用临时指定阵型检查三炉被照、两炉可受益。没有改开局。 |
| [新战报](../../../../../prototypes/first-playable/evidence/relic-range.json) | 保存离线首幕实际导出的四场记录，核验新格式重放。 |

[原任务](../../../../../docs/development/tasks/T-069-rule-tuning/task.md)、[提案入口](../../../../../explorations/EXP-014-rule-tuning/README.md)、[前稿](../../../../../explorations/EXP-014-rule-tuning/clauses.md)和[决定页](../../../../../explorations/EXP-014-rule-tuning/decision.md)同步裁决。保留原有证据。[变体脚本](../../../../../explorations/EXP-014-rule-tuning/prototypes/variants.cjs)复核首幕卡表与引擎指纹，[旧图表数据生成](../../../../../explorations/EXP-014-rule-tuning/prototypes/samples.cjs)与[试摆脚本](../../../../../explorations/EXP-014-rule-tuning/prototypes/packing.js)在复算旧数据时局部使用原范围。[图表](../../../../../explorations/EXP-014-rule-tuning/prototypes/index.html)和[试摆台](../../../../../explorations/EXP-014-rule-tuning/prototypes/packing.html)标明旧版。这些探索脚本不被首幕加载。

## 实际结果与证据

- 双圣物洁净时，巨坝中坝从 `33` 盾降为 `17 + 2 + 12 = 31` 盾，底刃从 `7` 降为 `5` 伤。顶刃仍为 `7`，血泵满抽仍回心 `8 L`、得 `6` 盾。巨潮兽的碑照到两只爪，点亮后两爪浸没触发各 `6` 伤。未移动器物。
- 对照改前提交与当前首幕，在内存中用固定种子 71 生成 3 种心脏 × 3 种瓶身 × 20 份合法摆位。180 份的合炉分组、水路与圣物明灭逐项一致。按同行同列候选距离排序独立核对 540 件圣物、2,160 条射线，终点与去重结果一致。5 套敌方器物数组也与原版相同。
- 首幕目录内 `node qa/sources.cjs` 通过 66 份输入与 26 个编号，`node --test qa/*.test.cjs` 通过 25 项，`node qa/extremes.cjs`、`node qa/routes.cjs` 均跑完。没有覆盖历史对局文件。
- Edge 离线检查 1600×900。用测试阵型核对悬停、点击、取消、拖动、淋湿、撤回、碑等待淹顶、敌方双圣物及战中收线。用 `python qa/browser.py elite --width 1280` 实走含两场精英的路线，1A、3B、6B、8A 通过。用 `node qa/replay.cjs` 逐事件复放新 4 场和旧 11 场，全部匹配。
- EXP-013 8 项与 EXP-014 22 项通过。后者含旧图表 1,476 个值的复算和试摆台历史结果。主线文件与地图检查见[任务页](../task.md)。
- 全仓 6 项并行工具测试在当前待审阅输入下未通过。另在临时目录校验[示例清单](../../../../../docs/proposals/parallel-development/inputs.example.json)全部 16 项的原始 SHA-256，4 份已改规则取自清单提交，盾杯按改前文本复原，其余沿用相同输入。复制未改动的并行工具和工作台运行 `node --test workspaces/engineering-tools/parallel/lab.test.mjs`，6 项通过。这只说明原输入可用，当前正文仍须审阅。

## 局限与下一步

- [VSL-0011](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0011-bloodward-amber-cup.md) 基础主效栏仍写 4 盾，原有校准结论、效果文本、巨坝配置与运行代码使用 2 盾。本轮只沿用后者核对圣徽范围，未另作基础数值决定。
- 三件圣物单次加成与原有效果上限不变。整战收益取决于实际覆盖与触发次数。未进行真人识读、构筑趣味或平衡验收，旧版全瓶收益估计不能用作新范围的验证。
