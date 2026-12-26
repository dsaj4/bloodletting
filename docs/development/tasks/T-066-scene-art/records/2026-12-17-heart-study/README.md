---
title: T-066 · 三颗心脏在圣所与实战中的辨识
kind: record
subtype: review-board
status: 待审阅
review: 不适用
updated: 2026-12-17
summary: 对照三颗心脏的圣所模型和战中实画，检查双口来源、沉钟重搏与受击，区分内容卡要求和待讨论的造型建议。
recent_change: 首轮讨论心脏。补充三心同帧、沉钟同一收缩姿势下的三帧和离线审阅入口。未采纳新造型。
change_record: docs/development/tasks/T-066-scene-art/task.md
---

# 三颗心脏在圣所与实战中的辨识

[离线对照](index.html) · [三颗心](hearts.png) · [沉钟三帧](pulse.png) · [整桌](../2026-12-17-in-glass/woodcut.png) · [受击与格挡](../2026-12-17-combat-ui/impact.png)

## 背景与固定输入

**设计采纳**　用户确认的[整体画法](../2026-12-17-painting.md)、[战中 UI](../2026-12-17-combat-ui/README.md)和[器物骨白木刻](../2026-12-17-in-glass/README.md)继续有效。心脏遵循 [T-041 的悬挂、心肌、血流与受击](../../../../../../workspaces/audiovisual-interaction/art/baseline.md)。本轮为现状评估，尚未确认新的心脏美术基准。

**玩法与形象依据**　[规则 03](../../../../../../workspaces/gameplay-content/rules/03-hydraulic-flow-and-conservation.md)规定供血同步消耗心血。以下基础流速不含战中修正。内容卡已有形象要求，右栏为本轮建议。

| 已通过内容 | 战中观察 | 待讨论的处理 |
| --- | --- | --- |
| [常搏凡心](../../../../../../workspaces/gameplay-content/content/items/hearts/HRT-0001-steady-heart.md)　温热，中央玻璃嘴，2.0 L/s | 心尖、上方血管弓和单柱关系清楚 | 保留当前三维心肌为母型。让偏斜的肌束在下端收向一支短玻璃嘴。 |
| [双瓣裂心](../../../../../../workspaces/gameplay-content/content/items/hearts/HRT-0002-bifid-heart.md)　双锐口，急促双拍，各 1.2 L/s | 两股血在同一尖端处分开。闭闸时难凭心体判断双路 | 上端共用一束血管，下段沿深沟分成两尖。双拍有主次，两路持续并流。 |
| [沉钟慢心](../../../../../../workspaces/gameplay-content/content/items/hearts/HRT-0003-bell-heart.md)　厚壁阔口，平时 1.6 L/s，洪峰 2.8 L/s | 圣所的钟沿与垂球很醒目。战中轮廓接近凡心，未见峰前半秒的暗金脉纹 | 用下坠的肌腹、受力的支架和中央阔口表达重量。峰前半秒先绷紧心壁，暗金沿肌束露出，重搏后回松。 |

## 执行过程与登记明细

**美术观察**　[圣所](../../../../../../explorations/EXP-011-scenes/temple/temple.js)使用[三套模型](../../../../../../explorations/EXP-011-scenes/src/objects.js)。[战中绘制](../../../../../../explorations/EXP-011-scenes/combat/table-live.js)沿用同一心肌，区分搏动频率和小金属标记。[血路](../../../../../../explorations/EXP-011-scenes/combat/table-flow.js)从心尖出发。先比较剪影和出口，再检查收缩、流量与受力。血液的红要比心壁更鲜，亮痕顺着心肌转折走。器物骨白、玻璃白光和操作金框各自留在原位。

**技术实现**　用 Node.js 24.13.1 执行 `node build.cjs`。[组装脚本](build.cjs)只读复用[器物确认稿](../2026-12-17-in-glass/index.html)内的模型、引擎和桌面绘制，另接[审阅控件](study.html)。上排为圣所模型同角度静置，未带场景光效。下排统一使用标准瓶、同一组摆放与 8A 对手，不主动释放。截取己方心脏及瓶口的原画布，旁注显示实时总流量。此处的试摆与时间轴仅用于取景。选择「沉钟对照」可并看同一收缩姿势。切回三心后可播放、拖动、隐藏名称与流速、转灰度。

## 实际结果与证据

- Chrome 159 离线执行 [`python -B render.py`](render.py) 通过。三心各九个时间点的 240 × 158 像素局部与整桌原画布逐像素相同。验证 960 × 540、1280 × 720、1600 × 900 的布局，检查播放、定位、隐藏标注、灰度和 9.50 秒的受击事件。`--check` 仅验证。
- [沉钟三帧](pulse.png)在第 4.25、5.45、6.70 秒分别为 1.6、2.8、1.6 L/s。局部画布内从 (60, 2) 开始的 120 × 111 像素相同，心尖以下血流有变化。该比较控制了搏动姿势，播放时心体仍在搏动。
- EXP-011 的 `node tools/pages.cjs --check`、`node tools/demo-replay.cjs` 与 `python -B tools/pages-check.py` 通过。覆盖 19 个单元、73 条媒体链接、6 条路线和 19 场战斗。未修改 EXP-011、原型、规则或公共美术基准，未重新组装 Demo 与画册。
- 根目录 `npm run check` 文档、脚本与美术校验通过。33 项测试中 27 项通过，6 项并行工具测试因[规则 02](../../../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)既有审阅状态失败，退出码 1。

## 局限与下一步

图中只有现有画面。心肌形态、金属装配及搏动的调整建议都未试作。观察结果来自画面和代码核对，未进行真人盲测。下一步先讨论心脏的变异幅度与异质材料所占比例。
