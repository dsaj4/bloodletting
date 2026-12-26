---
title: EXP-011 · 第一幕 Demo
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-19
page_order: 1
page_group: 全程
summary: 第一幕原版整局串联标题、法阵选路、战斗和战后结算，标明现行直战版与独立分景的边界。
recent_change: 补背包拿放、选中器物读原文、精英前奏和胜利转镜的适用版本。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-19-handling/README.md
---

# 第一幕 Demo

[打开整局](index.html)　·　[当前画面](proofs/contact.png)　·　[全部页面](../README.md)

## 目标与核心假设

从无人圣堂出发，经过八层航线，直至胜利或败北。用同一局资源验证所有节点的衔接。

### 构图与材质

标题、纵向地图、仪式桌与两幕结局保持各自镜头。以悬心、厚玻璃、暗木和局部金属高光延续世界感。画外审阅工具不进入试玩。

### 操作与反馈

战外按 B 试摆，S 切换动作声。单击器物后，原有图标和卡片原文同时出现。任务入口的现行整局在精英战开头先露出上身，触桌后显影，战胜后带入当局血位与器物，倾倒时玻璃从裂口崩落。

从红色法阵上方的双刃或盾牌起步。工坊买货与精修都用单击选中、双击确认。地图可回标题继续，战斗由当局装备开闸。普通战取物后回图，精英战另取馈赠，结局可逐站回顾、导出记录或重开。减弱动效时，若战末点击恰好落在结局出口，先挡住同一位置的连点。移向其他位置、键盘操作与翻看记录照常响应。

## 已知结论与未决问题

用户要求按 T-041 基准重组战斗。整局仍待试玩审阅。首次组装使用的旧战斗图版已退出。

这里的原版整局有战前整备。任务入口的现行整局保留落瓶挂心演出，演出结束或跳过后自动开战。两版均由 demo/voyage.js 在节点间传递同一个 BL.Run。结算使用原始数值，界面显示才舍入。页面刷新会清空进度。

- **编辑源件**　[demo-build.cjs](../tools/demo-build.cjs) · [ritual-build.cjs](../tools/ritual-build.cjs) · [voyage.js](../demo/voyage.js) · [voyage.css](../demo/voyage.css) · [castings.js](../demo/castings.js) · [demo-check.py](../tools/demo-check.py) · [demo-replay.cjs](../tools/demo-replay.cjs)
- **画面与记录**　[实机录像](proofs/journey.mp4) · [录像抽帧](proofs/film-samples.png) · [常规记录](proofs/steady.json) · [双血契记录](proofs/bell.json) · [双精英记录](proofs/elite.json) · [西岸记录](proofs/west.json) · [东岸记录](proofs/east.json) · [首战失败](proofs/loss.json)
- **关联页面**　[标题主界面](../title/README.md) · [分岔地图](../map/README.md) · [双瓶实战](../combat/README.md) · [旅程记录](../ledger/README.md)

## 退出与采纳条件

重建后把 demo.html 单独复制并断网打开。五条通关路线与一条首战落败应覆盖全部 18 个地点。导出后核对事件、资源、胜负和重开清零。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`node tools/demo-replay.cjs`](../tools/demo-replay.cjs)
