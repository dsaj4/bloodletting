---
title: EXP-011 · 双瓶实战
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-16
page_order: 6
page_group: 战斗
summary: 让悬心驱动当局器物，沿真实血流读懂蓄满、施法与受击。
recent_change: 单列双瓶实战的设计、交互边界、实现入口与验收依据，按当前仪式桌版管理。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-16-layout.md
---

# 双瓶实战

[打开首层实战入口](index.html)　·　[当前画面](proofs/ward.png)　·　[全部页面](../README.md)

## 目标与核心假设

让悬心驱动当局器物，沿真实血流读懂蓄满、施法与受击。

### 构图与材质

遵循 T-041 的正对暗木桌构图，左己右敌。瓶、心、器物使用三维体积和像素色阶。骨刺、盾片、阵纹采用分层手绘效果，瓶口铁箍遮住后方血流。

### 操作与反馈

本入口从真实第一层双刃进入，整备后点开闸。金框可释放，按住右键查阅。起阵在器物后方，回应出现在受影响的悬心或瓶身。

## 已知结论与未决问题

用户指定沿用已确认的仪式桌。共用壳体按瓶种调整宽度，尚未为每种瓶心独立雕模。

水路按当局分流和底水绘制，实战事件触发骨刺、格挡、召唤与抓痕。战斗由原型推进，最后一次受击留在转场前。

- **编辑源件**　[table-models.js](../combat/table-models.js) · [table-flow.js](../combat/table-flow.js) · [table-live.js](../combat/table-live.js) · [ritual.css](../combat/ritual.css) · [ritual-build.cjs](../tools/ritual-build.cjs) · [voyage.js](../demo/voyage.js)
- **画面与记录**　[关键动作](proofs/performance.png) · [灰度](proofs/tone.png) · [骨刺](proofs/bone.png) · [骨爪](proofs/claw.png) · [关底](proofs/boss.png)
- **关联页面**　[战前整备](../prepare/README.md) · [战利品](../loot/README.md) · [胜利 · 潮落无声](../victory/README.md) · [失败 · 心跳止息](../defeat/README.md)

## 退出与采纳条件

确认攻守合炉一次产生创击与护盾，挡伤和到期时盾片同步消退。换瓶、移动、旋转后点击位置应准确。普通胜利走倾倒，关底或失败进入对应终章。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/demo-check.py table`](../tools/demo-check.py)　[`python tools/demo-check.py motion`](../tools/demo-check.py)
