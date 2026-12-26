---
title: Bloodletting 第二版 · 单瓶视觉样机
kind: index
subtype: section
status: 待审阅
review: 待审阅
updated: 2026-12-12
summary: 可移动三件器物的单瓶水力试验，含实时程序心脏、像素器皿、守恒分流、合炉、浸没与离线启动。
recent_change: 交付第二版首个独立样机、便携单文件、实机录屏、测试与实现边界。
change_record: docs/development/tasks/T-028-pulse-v2/task.md
---

# Bloodletting · 单瓶视觉样机

双击 [Bloodletting-V2.html](Bloodletting-V2.html) 即可试玩。单文件可单独带走，Windows Edge 或 Chrome 可离线打开，无需服务器。使用 [index.html](index.html) 时需保留同目录 JS 和 CSS。右上角可切换音效与全屏。

[21 秒实机演示](demo.mp4) · [整备](prep.png) · [分流](flow.png) · [浸没](pool.png) · [任务](../../docs/development/tasks/T-028-pulse-v2/task.md)

## 先玩一轮

1. 保持默认摆法，点击「开始放血」或按空格。先等 6 秒，观察中心杯在第 2 秒装满后左右等分，随后两侧也满溢。保持满杯可持续给下游供水。
2. 点击发光的血刃杯。4 L 入底，中心重新接水，两侧暂时失去供给。点击护盾杯可在心脏外看到 3 秒护膜。战中按住右键查看详情，不暂停。右侧器物和数字键 1、2、3 也能触发。
3. 等液面漫过侧杯顶缘，再点击侧杯。原有蓄血直接消耗，新的蓄血从底池抽取。心血耗尽后重新整备，保留当前摆法。没有敌方，创击、凝血只记录输出，护盾显示时间，不结算对方反应。
4. 整备时拖到空格或另一杯上交换，也可点选后点目标或用方向键移动。右键斜嘴、按 R 或点 ⇆ 改方向。共边会合炉，斜嘴令整炉单向溢流。左下 ↺ 恢复初始布局。放血中点击「重新整备」会舍弃本轮状态。

## 样本与范围

以 [EXP-003](../../explorations/EXP-003-clean-render/README.md) 的程序建模和像素实验为起点。使用 [常搏凡心](../../workspaces/gameplay-content/content/items/hearts/HRT-0001-steady-heart.md)、[标准透明瓶](../../workspaces/gameplay-content/content/items/bottles/BTL-0001-standard-flask.md)、[分流血刃杯](../../workspaces/gameplay-content/content/items/vessels/VSL-0001-splitting-blood-blade.md)、[凝血护盾杯](../../workspaces/gameplay-content/content/items/vessels/VSL-0002-clotting-ward-cup.md)、[斜嘴导流皿](../../workspaces/gameplay-content/content/items/vessels/VSL-0003-spouted-funnel-dish.md)。

[流源与分流](../../workspaces/gameplay-content/rules/03-hydraulic-flow-and-conservation.md)、[合炉](../../workspaces/gameplay-content/rules/04-vessel-merging-and-synergy.md)、[底池与浸没](../../workspaces/gameplay-content/rules/05-water-level-and-submersion-ecology.md) 是水力依据。参考 [实时交互](../../workspaces/gameplay-content/rules/06-realtime-combat-and-cross-bottle-interference.md) 和 [信息层级](../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md) 的己方部分。未做双瓶、关卡、奖励、卡库、存档和胜负对抗。

仅用于该样机的约定如下。心脏以 2 L/s 恒定供水，搏动只影响外观。以每秒 120 步为最大积分步长，并在杯满时细分。浸没从空到满为 3 秒，按剩余比例折算。漫顶速率暂取 4 L/s，溢出 1 L 额外扣 1 L 心血。盾与凝血重复触发刷新时间。单轮最长约 30 秒。所有示例均不写回内容库。

## 实现与验证

- [heart.js](heart.js) 将自有 A 组距离场、贝塞尔血管和分区收缩移植到 WebGL 2，在运行时生成并缓存一个周期的 30 个姿态。无 WebGL 2 时降级到简化的程序曲面心脏。无外部图像素材。
- [art.js](art.js) 用 640×360 逻辑画布编绘建筑、透光瓶、杯面、金属、路径与液位。器皿为解析截面与二维像素绘制，不支持自由旋转视角。水流动画展示 [flow.js](flow.js) 的瞬时分流，飞溅不额外计量。[play.js](play.js) 连接交互、合成音效和状态。
- 本机 Edge 通过 file:// 完成拖动合并、拆分、旋转、音效切换、蓄满、三种触发、右键查阅、浸没后消耗、耗尽重开及禁用 WebGL 的备用路径。单文件另测启动、分流和触发。录像为离线浏览器按 20 fps 固定时钟采样，无声，未代表性能基准。未验证移动端、不同显卡与其他浏览器。
- 在本目录使用 Node.js 24 运行 `node --test test.cjs`，7 项通过，含 240 组随机布局与触发序列守恒。编辑源文件后使用 `node pack.cjs` 更新便携版，勿直接维护生成文件。
- 观察真机下分流是否能跟随视线、满杯是否易识别、水下是否仍能清楚操作。待用户确认视觉方向后再决定是否扩展为双瓶原型。
