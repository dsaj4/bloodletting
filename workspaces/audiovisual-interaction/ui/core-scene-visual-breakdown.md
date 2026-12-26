---
title: UI 规格草案 · 核心战斗画面拆解与首批出图
kind: spec
subtype: ui
wiki_line: audiovisual
wiki_order: 40
status: 初稿
review: 待审阅
updated: 2026-12-11
summary: 从玩法定案拆出双瓶主体、器物、水路整备、水位生态和战中决策五组设计图。
recent_change: 核对当前灰度稿与规则，定义每组画面的信息优先级、状态对照、风格化边界与审图问题。
change_record: docs/development/tasks/T-017-core-scene-visual-breakdown/task.md
---

# 核心战斗画面拆解与首批出图

## 定位与适用范围

首批设计图要让玩家能沿同一画面读出「心血从心脏流出 → 瓶内器物蓄满 → 选择时机点按 → 瓶底水位和敌我状态随之变化」。战前重点是摆位如何改变路径，战中重点是看见何处可点、对手要做什么，以及点击后的因果。以已通过的 `prep-a-wide` 为战前母版，沿用巨心、宽口厚壁玻璃、左己右敌和中轴走廊。 [核心 GDD](../../gameplay-content/wiki/01-core-gdd-rules-wiki.md) · [当前灰度基准](../art/composition/README.md) · [战斗信息与交互契约](../../gameplay-content/rules/07-combat-information-and-interaction-contract.md)

## 核心规格正文

### 首批独立设计稿

| 优先级与出图项 | 拆画方式 | 一眼必须读懂 |
| --- | --- | --- |
| P0 · 01 心脏与宽口瓶 | 一张正视主体设定板。画标准心、宽口前后唇、透明内腔、瓶底与格区，给出合成、无器物净底和口沿局部。保留左右尺度关系及相同照明方向。 | 心血从各自的心脏流进自己的瓶口。心侧心血与流速、器物内液面、整瓶水位各有清楚的归属。 |
| P0 · 02 器物与圣物 | 做一张同格尺度的器物板。画分流血刃杯 `1×1`、斜嘴导流皿、重击骨锤 `2×1 / 1×2`、洁净圣徽和深渊骨爪。可在战中示例另补凝血护盾杯。 | 从杯口、斜嘴、宽槽、空腔有无和占格识别用途。标准杯能左右劈流，斜嘴能定向导流，洁净圣徽是被动圣物。 |
| P0 · 03 战前拖放与水路 | 一张基准整备图和一组局部对照。基准保持双格悬停、中缝、左路接续、右路泄底。用同一取景另做「共边合并 / 留一格独立泄水」「圣徽安全 / 预览淋血」两组对照。 | 松手前看清占哪两格、如何接水、何处直落瓶底、哪些容器会共边合并，以及哪件圣物会被淋失效。 |
| P0 · 04 双液面与浸没生态 | 瓶底局部用连续帧表达「活水件点按泄洪 → 瓶底液面漫过骨爪顶缘 → 骨爪抽底水且进度推进 → 蓄满可点」。另做洁净圣徽的干态、生效标记熄灭的沾血态。 | 容器蓄量与整瓶液面彼此可辨。浸没抽取会消耗底水，整体净水位仍由进出流量决定。圣物见血即失效，容器要被没过顶缘才启动抽水。 |
| P0 · 05 战中预警与点击回执 | 保持同一对峙机位。用「敌炉起手、己方可点 → 玩家点下护盾杯 → 攻心命中并消耗护盾」三帧表达出手时机。另做攻瓶强灌命中局部，以及合并炉成员逐格回亮再合流的短序列。 | 玩家在 `1.2–1.5s` 核心预警窗口内知道敌方威胁与己方可点件。攻心以深红弧线走中轴上轨，攻瓶以暗紫波浪线走中下轨，持续放血发生在顶部注水口。敌方高额防护可另补一张预警样式。 |
| P1 · 信息与流程补齐 | 心侧数值签、暂存仓占格点阵、旋转提示、开战入口和一张 L2 卡片可随 P0 灰盒搭建，详版另做。随后画战后归因、路线敌方情报、奖励或工坊。 | 战前查机制，战中看行动，战后看哪个器物立功、为什么赢或输。 |

建议先做 01、02 与 03，把主体轮廓、器物功能和网格空间对齐，再用 04、05 验证这些设计叠到实战信息上是否仍可读。04 与 05 可先用同一组主体与器物素材合成灰盒。若需要继续选风格，给各候选先做相同的 03、05 样板，固定语义、状态、镜头与读图尺寸，比较材质变化对可读性的影响。

### 美术出图与界面叠层

| 图层 | 生图或绘制任务 | 合成时维护的内容 |
| --- | --- | --- |
| 场景与主体 | 低对比背景、解剖轮廓、玻璃材质、瓶壁反光、器物外观、空器皿版。 | 心尖、瓶口、瓶内有效区、格界及中轴位置以灰度稿和状态小稿对齐。瓶口前唇与外壁独立遮挡水流及内容物。 |
| 玩法反馈 | 为流线、融框、就绪脉冲、警示、攻心/攻瓶轨迹画风格样张。 | 将格位、热区、液面、流粗、可点状态、预警时序与命中目标保留为可独立调整的图层。用位置、形状和明度共同区分信号。 |
| 文本与操作 | 为心侧数据签、按钮、格槽与详情卡画框样。 | 心血、流速、容量、物品名、占格点阵和按钮字形用程序或矢量排版。战斗精简界面优先保全 L1 信号。 |

## 状态与交互边界

- `prep-a-wide` 的 `5×5` 与四槽暂存仓用于当前画面样板。换瓶的几何和暂存仓容量随各自规则和内容实体变化。基准里的中轴净空属于战前帧，战中样板可按规则使用这条通道。 [替换与整备](../../gameplay-content/rules/02-three-dimensional-progression.md)
- 共边才合并，斜对角接触或隔一格保持独立。合并后的充能、就绪与点击面积按整座炉表达。保留玻璃融框，同时保留玩家能读出原有格位的结构线。 [活水流路](../../gameplay-content/rules/03-hydraulic-flow-and-conservation.md) · [共边合并](../../gameplay-content/rules/04-vessel-merging-and-synergy.md)
- 瓶底半透明暗液应留出水下高反差进度。活水容器点按泄洪入底，浸没容器点按消耗蓄血。洁净圣物可因水位碰底缘或上方活水直接淋中而失效。漫顶是单瓶状态，`40s` 阶梯血沸是双方终局压力，单独做后续状态样张。 [水位生态](../../gameplay-content/rules/05-water-level-and-submersion-ecology.md)
- 战中常驻层 `L1` 要显示可点件、血量与流粗、瓶底水位、充能和意图。战前可自动悬停查 `L2`，战中仅按需查看（默认按住右键，松手即隐）。长说明、路线情报和复盘归 `L3`。攻心与攻瓶分轨，也应和己方持续放血的注水回执分辨开。 [实时战斗](../../gameplay-content/rules/06-realtime-combat-and-cross-bottle-interference.md) · [信息分层](../../gameplay-content/rules/07-combat-information-and-interaction-contract.md)
- [现有生图工具](../art/agent-workflow.md)的 `compare` 任务单只绑定战前母版。器物板、瓶底局部和战中序列各先确定自己的构图和状态，再引用同一张候选风格卡，沿用本地生成流程。

## 关联资产与验收标准

- 主体可用 [常搏凡心](../../gameplay-content/content/items/hearts/HRT-0001-steady-heart.md) 与 [标准透明瓶](../../gameplay-content/content/items/bottles/BTL-0001-standard-flask.md)。器物参照 [分流血刃杯](../../gameplay-content/content/items/vessels/VSL-0001-splitting-blood-blade.md)、[斜嘴导流皿](../../gameplay-content/content/items/vessels/VSL-0003-spouted-funnel-dish.md)、[重击骨锤](../../gameplay-content/content/items/vessels/VSL-0005-heavy-bone-maul.md)、[洁净圣徽](../../gameplay-content/content/items/relics/RLC-0001-clean-sanctum-sigil.md) 和 [深渊骨爪](../../gameplay-content/content/items/vessels/VSL-0012-abyssal-bone-claw.md)。
- 可用 [凝血护盾杯](../../gameplay-content/content/items/vessels/VSL-0002-clotting-ward-cup.md) 和 [深渊巨潮兽](../../gameplay-content/content/items/enemies/ENM-0003-abyssal-tide-behemoth.md) 的重炮预警做战中抓拍对照。预警版式可查 [干扰与预警词典](../../gameplay-content/content/lexicon/02-interference-and-telegraph-templates.md)。
- 每版在 `1600×900` 看占格、锚点和标签，在 `480×270` 看双格中缝、流向、液面和可点件。并排测试同一局部的两种状态，确认无需读长说明就能辨认分流方向、整体水位、满溢可点、圣物熄灭和敌方意图。2 秒扫读与预警响应待动效或可玩原型验证。
- [风格卡目录](../art/style-cards/README.md)提供各方向的参考约束，[已有同构图审阅](../reviews/2026-12-10-three-style-compare.md)提供对照样本。风格采纳、实际出图和成图验收分别登记。
