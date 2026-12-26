---
title: 暮祷 · 双瓶仪式桌
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-15
summary: 暮祷第八稿的离线回放、同帧证据和可编辑源件。用两侧烛光、厚壁玻璃和挂架整理双瓶对峙画面。
recent_change: 交付八轮试画中的第八稿，保留原稿、第七稿、第五稿失形证据和完整复绘入口。
change_record: docs/development/tasks/T-062-vespers/records/2026-12-15-review.md
---

# EXP-010 暮祷 · 双瓶仪式桌

**[打开第八稿](index.html)**　·　[29 秒无声短片](vespers.mp4)　·　[原稿与候选](proofs/r8/pair-duel.png)　·　[八轮图版](proofs/index.html)　·　[可编辑源件包](vespers-source.zip)

双击 `index.html` 即可离线看画。按 **A** 在同一帧切换原稿，**G** 看灰度，**F** 放大。可拖到指定时刻，按左右键逐帧看，或选择「连播五段」。装配和器物是新增观察视图，只有候选。审阅工具不进入战斗画面。

## 目标与核心假设

按 [T-062](../../docs/development/tasks/T-062-vespers/task.md) 从 [T-041 的原画](../EXP-008-ritual-table/README.md) 出发。先看心，再看它如何驱动整瓶。用枯枝般的拱肋和各自背后的冷暖暗面分开两颗心，让心肌、杯沿和流动的血珠承担最清楚的色彩。

## 已知结论与未决问题

| 建议停看的位置 | 第八稿的变化与代价 |
| --- | --- |
| [整桌及灰度](proofs/r8/read.png) | 连续白圈变成短反光，掌印退到瓶肩，玻璃下缘重新压住桌面。中缝的尖影比[第七稿](play/seventh.html)醒目。 |
| [挂心 4.04 秒](proofs/r8/pair-hook.png) · [汇流 6.21 秒](proofs/r8/pair-full.png) | 心肌黑沟与杯身刻面相接。铃杯和牙杯下方的血珠有暗托衬底，缩小后最细的落点仍需特写核对。 |
| [去壳](proofs/r8/rack0.png) · [六件剪影](proofs/r8/cups.png) | 每只杯都有伸回格壁的短叉。第五稿的[骨指藏进暗筋](proofs/index.html#5)，返工后骨节分开，但纯剪影仍近圆。 |
| [穿心 1.65 秒](proofs/r8/pair-bone.png) · [挡击 2.51 秒](proofs/r8/pair-block.png) · [召物 2.11 秒](proofs/r8/pair-call.png) | 三类阵纹共用镂空尖角。骨刺分前后，盾片只亮在接触处，琥珀阵伏在桌面。 |

下一阶段建议在同尺寸暗屏上比较 R7 与 R8，并请首次观看者指出触发杯、受击点与两支汇流的去向，优先检验骨爪辨形。详见[审画记录](../../docs/development/tasks/T-062-vespers/records/2026-12-15-review.md)与[检查依据](../../docs/development/tasks/T-062-vespers/records/2026-12-15-checks.md)。

### 编辑与复绘

仅观看时，用浏览器打开 index.html。修改画面时使用 Node.js 24，在本目录运行命令，不需要 npm 安装或服务器。

1. 修改 editable/battle-study.js（战斗、血流、装配）、editable/opening.mjs（开场）或 editable/ritual-fx.mjs（透明阵纹与盾片）。
2. 运行 `node tools/make.mjs edit`，打开 scratch/preview.html。命令读取现有编辑稿，交付的 index.html 和 original/ 保持原样。改共用实体时同时复看开场与战中，改阵纹时同时复看战中与透明图层。
3. 如需按过程复原，在 src/r1.mjs 至 src/r8.mjs 查逐轮绘法。`node tools/make.mjs 7` 可将第七稿展开到 scratch/。每次换编号会重写该处的临时源件。保留的第七稿也可直接打开 play/seventh.html。
4. `node tools/make.mjs play` 从 original/ 和 src/ 重建两份交付回放，读取的输入与 edit 命令不同。编辑稿可单独留作下一版，不会被 play 命令改写。

### 复核入口

网页美术由浏览器本地绘制，分层源件、灯光、深度和轮廓都可编辑。[检查记录](../../docs/development/tasks/T-062-vespers/records/2026-12-15-checks.md)列出复绘、播放器、短片与工作区命令。工具需要本机 Python、Playwright 及 Chrome，短片另用 FFmpeg。

## 退出与采纳条件

八轮已满，推荐第八稿，等待用户判断。未替换现行画稿、图录和玩法。召物本体、人物身份、换心手形、正式器物造型与 UI 仍未定。此处只验证画面和审阅回放。
