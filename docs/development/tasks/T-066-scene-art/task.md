---
id: T-066
title: 战外场景美术与 UI
kind: record
subtype: task
status: 进行中
review: 不适用
owner: 战外场景美术 Agent
stage: 现行整局已接入背包动作和声音、器物原文、精英露面及战后转镜，十五景共用条文待确认
summary: 跟踪第一幕现行整局和 18 个页面的场景美术、背包手感、器物说明、进战与战后演出，以及源件和复测。
recent_change: 按参考视频优化拿放声画，选中时并列图标和原文。精英先露面，瓶底落定再生影，胜利接续当局血位和破碎。
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 及本地 T-041 已确认画面、原型只读示例
branch: codex/first-playable
updated: 2026-12-19
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-19-handling/README.md
---

# T-066 战外场景美术与 UI

**[最新整局](records/2026-12-18-pack/demo.html)**　·　**[拿放、精英、碎瓶与验货，35 秒实录](records/2026-12-19-handling/handling.mp4)**　·　[十三组画面对照](records/2026-12-19-handling/index.html)　·　[参考片段、验证与源件](records/2026-12-19-handling/README.md)

[上轮四项调整，34 秒实录](records/2026-12-18-scene-controls/scenes.mp4)　·　[八组改前与改后](records/2026-12-18-scene-controls/index.html)　·　[操作与验证](records/2026-12-18-scene-controls/README.md)

**[落瓶挂心到首次出手，11 秒实录](records/2026-12-18-arrival/arrival.mp4)**　·　[进战演出与复测](records/2026-12-18-arrival/README.md)

**[退潮时分 · 56 件器物试玩整局](records/2026-12-18-ebb-tide-items/demo.html)**　·　[60 段演出与状态对看](records/2026-12-18-ebb-tide-items/effects/index.html)　·　[按编号试摆与实机对照](records/2026-12-18-ebb-tide-items/index.html)　·　[红嘴借镜实录](records/2026-12-18-ebb-tide-items/mirror.mp4)　·　[覆盖与试用口径](records/2026-12-18-ebb-tide-items/README.md)

[灯船、炉火与航迹，八组同帧对照](records/2026-12-18-scene-pass/index.html)　·　[工坊实录 17 秒](records/2026-12-18-scene-pass/workshop.mp4)　·　[场景取舍与复测](records/2026-12-18-scene-pass/README.md)

**[第一幕美术基准图册](records/2026-12-18-baseline/index.html)**　·　[文字基准与出处](records/2026-12-18-baseline/README.md)　·　[自主迭代交接与启动语](records/2026-12-18-iteration/README.md)

[直接试背包](records/2026-12-18-pack/index.html)　·　[预演实录](records/2026-12-18-pack/flow.mp4)

[接手评估与实机对照](records/2026-12-16-first-look.md)　·　[EXP-011 原版整局](../../../../explorations/EXP-011-scenes/demo.html)　·　[离线画册](../../../../explorations/EXP-011-scenes/review.html)　·　[页面目录](../../../../explorations/EXP-011-scenes/README.md)　·　[12.16 原版交接](records/2026-12-16-demo-handoff.md)

## 目标与范围

让玩家离开双瓶后依然认得同一世界。每页通过具体器物组织决策，以暗场、像素笔触和实物反馈保持连续。用户要求淘汰旧版本，整体 Demo 与各页并列维护。具体方向、设计与验收以[各页文档](../../../../explorations/EXP-011-scenes/README.md)为准。

写入仅限 T-066 和 EXP-011。原型、战中源件、现行规则与美术基准只读。不得自行派工、提交、推送或合并。

## 输入与依赖

- [根入口](../../../../README.md)、[任务入口](../../README.md)、[美术基准](../../../../workspaces/audiovisual-interaction/art/baseline.md)、[实体与特效分工](../../../../workspaces/audiovisual-interaction/art/combat-rendering.md)与[确认整桌](../../../../workspaces/audiovisual-interaction/art/combat-atlas/plates/duel.png)。暮祷第八稿仍为候选。
- 读取[本地第一幕原型](../../../../prototypes/first-playable/README.md)和 [EXP-008 仪式桌](../../../../explorations/EXP-008-ritual-table/battle-study.js)。分岔状态由[样本](../../../../explorations/EXP-011-scenes/sample.cjs)复核。

## 完成条件与进度

以下按时间记录。早期的「完整 Demo 未改动」指当时的 EXP-011 原版，当前直战与背包版已接入后续确认的战中 UI、八件骨白木刻器物、三心和背包预演。

- [x] 从标题、地图、普通与精英战、工坊、血契、养血庭、圣所、背包及战后流程走到胜败结局。
- [x] 按 T-041 重组双瓶实战，六局导出覆盖 18 个地点，19 场回放匹配。
- [x] 同级管理整局与 18 个页面或状态，保留当前源件、代表性关键帧与复测方式。
- [x] 对照战中图录审视 19 个单元，实跑第一幕并记录操作、读图与转场问题。评估建议尚未采纳，未改画面与玩法。
- [x] [整体绘画方向](records/2026-12-17-painting.md)已确认。用户偏好[工坊 B](records/2026-12-16-charcoal/workshop-b.png)的画面密度。
- [x] [通用 UI 基准](records/2026-12-17-ui/README.md)已确认。工坊用于观察选购与按需查阅，战斗用于判断实时操作中的信息密度。
- [x] [战中设计](records/2026-12-17-combat-ui/README.md)已确认。以[离线试打中的确认稿](records/2026-12-17-combat-ui/index.html)为后续战中 UI 参考。完整 Demo 仍使用原版 UI。
- [x] 用户确认[八件器形](records/2026-12-17-vessels/index.html)及方向。功能决定形态，血液贯穿结构，保留隐性生物感，用剪影和入瓶试打检查辨识。
- [x] 用户确认器物以 [A 骨白木刻](records/2026-12-17-in-glass/woodcut.png)为基础设定和基准，[B 铜绿珐琅](records/2026-12-17-in-glass/duel.png)留作后续参考。[独立试打](records/2026-12-17-in-glass/index.html)默认打开 A，保留[四稿同步短片](records/2026-12-17-in-glass/flow.mp4)。完整 Demo 未改动。
- [x] 核对[圣所与战中三颗心脏](records/2026-12-17-heart-study/index.html)，记录双口来源和[沉钟重搏前后](records/2026-12-17-heart-study/pulse.png)的辨识问题。
- [x] 用户认可心脏基础气质，允许自由改造，提出玻璃心的设想。[三心独立审阅与试打](records/2026-12-17-heart-forms/index.html)和[动态短片](records/2026-12-17-heart-forms/hearts.mp4)已备妥。[裂心材质对照](records/2026-12-17-heart-forms/glass.png)为试稿，未接入完整 Demo。
- [x] 用户确认[三颗悬心的造型方向](records/2026-12-17-heart-forms/README.md)，希望扩大心脏，形成瓶主心辅的两个视觉中心。沿用血肉裂心，保留玻璃材质参考。
- [x] 用户确认 [B 档战中心瓶比例基准](records/2026-12-17-heart-scale/README.md)。标准双瓶战斗中，常态心高约为瓶高四成，瓶主心辅。见[基准图](records/2026-12-17-heart-scale/duel.png)、[离线试打](records/2026-12-17-heart-scale/index.html)与[战斗短片](records/2026-12-17-heart-scale/scale.mp4)。完整 Demo 未改动。
- [x] 战前整备[离线试摆与开闸](records/2026-12-17-preparation/index.html)已验证。用[两种流路](records/2026-12-17-preparation/methods.png)、[单锤与合炉](records/2026-12-17-preparation/choice.png)和[连续操作短片](records/2026-12-17-preparation/prepare.mp4)比较首战决策。
- [x] 用户提出点战斗航标直接进战并开打，结束独立整备 A、B 选稿。以[12.17 整合版](records/2026-12-17-demo-edition/README.md)组装[直战版第一幕](records/2026-12-18-direct/demo.html)，见[首战实录](records/2026-12-18-direct/direct.mp4)。EXP-011 原版及正式玩法未改。
- [x] [背包与瓶中试摆](records/2026-12-18-pack/index.html)可切换原貌、固定侧栏和就地读数。[合炉对照](records/2026-12-18-pack/choice.png)及[进战短片](records/2026-12-18-pack/join.mp4)已复核松手前预演与首击效果。
- [x] 用户确认[背包 B 的构图与 UI，结合主动开启的动态血流预演](records/2026-12-18-pack/README.md)。默认[静态试摆](records/2026-12-18-pack/near.png)，主动开启后查看[蓄满与分流](records/2026-12-18-pack/flow.png)。离线整局复核首战、双精英及失败重开，EXP-011 原版与正式玩法未改。
- [x] 用户要求背包整备使用大心脏。按战中 B 档统一[三颗心脏的高度](records/2026-12-18-pack/hearts.png)，查阅时右侧只保留信息。复核预演的血流出口与心瓶点击区，重新组装[独立第一幕](records/2026-12-18-pack/demo.html)并离线通关。
- [x] 用户要求其余场景共用一套简要基准，已整理[十五景审阅](records/2026-12-18-scenes/index.html)和[两组对照](records/2026-12-18-scenes/compare.png)。
- [x] 备妥[自主迭代交接](records/2026-12-18-iteration/README.md)及[已验证的源件恢复点](records/2026-12-18-iteration/iteration-source.zip)。该恢复点保留自主迭代开始前的源件。
- [x] 汇总[第一幕美术基准](records/2026-12-18-baseline/README.md)，在[离线图册](records/2026-12-18-baseline/index.html)按图标明适用范围。旧画面只为相应专项提供参考，转镜问题按待修实拍展示。
- [x] 按用户指定范围开始持续迭代，排除具体器物、心脏和瓶子。保留[地图灯船与选路](records/2026-12-18-scene-pass/new-route.png)、[工坊交货](records/2026-12-18-scene-pass/new-carry.png)与[精修报价](records/2026-12-18-scene-pass/new-upgrade.png)试作，原版与直战版已重新组装。
- [x] [账页可逐站查看入场资源](records/2026-12-18-scene-pass/new-tide.png)，实跑西线末战同位置连点和结局导出，补查窄屏、双精英、落败、回充及超额整备。[新源件恢复点](records/2026-12-18-scene-pass/scene-source.zip)与当前八项组装结果已核对。
- [x] 用户要求现行 Demo 恢复入场，继续省略独立整备。已接回[双手落瓶挂心](records/2026-12-18-arrival/README.md)，演出结束或跳过后才计时开战。复核原版九帧、背包预演和两场精英至关底的进战。[恢复进战时的源件](records/2026-12-18-arrival/arrival-source.zip)已核对。
- [x] 用户要求统一钟与手册质感、战利品原大入箱、取消渡船定位，购买与精修改为单击选中、双击确认。已在[现行整局](records/2026-12-18-pack/demo.html)和 EXP-011 共用场景落实。留存[八组画面对照](records/2026-12-18-scene-controls/index.html)、[四项复测](records/2026-12-18-scene-controls/README.md)与[源件恢复点](records/2026-12-18-scene-controls/controls-source.zip)。
- [x] 复看 Dungeonbound 实机后调整背包的拿起、跟手、回弹与动作声。器物选中时保留简写，加上当局卡片原文。已复测[七处选中画面](records/2026-12-19-handling/README.md)、触屏、静音和重复操作。
- [x] 进入节点立即切到战桌。精英先露面，保留对白时机，双瓶各自触桌后才投影。胜利先裂后碎。普通和精英的[转镜](records/2026-12-19-handling/index.html#seam)沿用当局血位、器物与悬心。实跑两次精英到关底，另测落败和跳过。[源件恢复点](records/2026-12-19-handling/handling-source.zip)。
- [ ] 继续审看听潮到回图的交代是否清楚。地图、工坊与账页保留为待审阅试作，未转为公共基准。
- [ ] [其余十五景共用一套基准](records/2026-12-18-scenes/README.md)的方向已定，具体条文待确认。真人读图及跨硬件性能验证仍待开展。

## 过程记录

- [背包拿放、器物原文、精英露面、触桌后显影和战后碎瓶](records/2026-12-19-handling/README.md)
- [标题铜钟与手册、入箱、当前位置、工坊操作和同局验证](records/2026-12-18-scene-controls/README.md)
- [恢复进战演出、自动开打、跳过及计时验证](records/2026-12-18-arrival/README.md)
- [灯船、炉火与航迹，首批场景试作与结局连点验证](records/2026-12-18-scene-pass/README.md)
- [第一幕美术基准汇总、图版出处与审阅验证](records/2026-12-18-baseline/README.md)
- [首次自主迭代准备、源件核对与战后转镜同局实拍](records/2026-12-18-iteration/README.md)
- [其他场景共用美术基准讨论与十五景对照](records/2026-12-18-scenes/README.md)
- [背包 B 基准、大心脏、主动血流预演与试摆进战验证](records/2026-12-18-pack/README.md)
- [点击即战的设计边界、完整试玩与验证](records/2026-12-18-direct/README.md)
- [战前整备试摆、两种预演与首战开闸验证](records/2026-12-17-preparation/README.md)
- [战中心瓶比例 B 档基准、四档对照与试打验证](records/2026-12-17-heart-scale/README.md)
- [三种悬心与玻璃裂心的设计范围、试作及验证](records/2026-12-17-heart-forms/README.md)
- [心脏首轮讨论、三心实画与沉钟同姿势对照](records/2026-12-17-heart-study/README.md)
- [器物骨白木刻基准、铜绿珐琅参考与瓶内验证](records/2026-12-17-in-glass/README.md)
- [器物方向、八件新形与瓶内辨识验证](records/2026-12-17-vessels/README.md)
- [战中设计确认与试打验证](records/2026-12-17-combat-ui/README.md)
- [通用 UI 基准确认与工坊同帧对照](records/2026-12-17-ui/README.md)
- [整体画法确认与工坊 B 参考范围](records/2026-12-17-painting.md)
- [第一幕接手评估与实机对照](records/2026-12-16-first-look.md)
- [工作区整理与复测](records/2026-12-16-layout.md)
- [仪式桌接入与六局实测](records/2026-12-16-ritual.md)
- [12.16 原版 Demo 调整交接](records/2026-12-16-demo-handoff.md)
