---
title: EXP-011 · 战利品
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-19
page_order: 14
page_group: 战后
summary: 从最后一击接到三维倾倒与瓶壁碎裂，选物可读完整效果，原大入箱。
recent_change: 加入分叉裂纹、缺口、碎片翻转和回弹。现行整局带入原血位和器物，领取前可直接看原文。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-19-handling/README.md
---

# 战利品

[打开独立样本](index.html)　·　[当前画面](proofs/inscription.png)　·　[全部页面](../README.md)

## 目标与核心假设

从最后一次受击接到敌桌，展示胜因留下的物件并完成一次领取。

### 构图与材质

镜头聚焦敌瓶。三维瓶身倾倒，血从瓶口接入桌面，气泡上浮，战利品从血泊里依次长出。升起前不露选择控件。

### 操作与反馈

选中后图标与效果原文同时出现。现行整局从最后一击带入两侧的血位、器物与悬心，敌瓶倾倒撞桌后碎片沿破口飞出、回弹并停在桌上。分景没有上场战斗，使用固定样本。

选中一件后点箱子，或直接拖进箱子。器物保持确认或拿起时的大小、朝向，落到前沿后方逐渐被遮住。也可放弃器物改取凝血。点画面、空格或 Esc 可跳过倾倒。数字键可选，B 查看背包。

## 已知结论与未决问题

用户确认倾倒与冒泡长出的方向，并要求载入真实战斗瓶体。瓶身、瓶口与血线接触关系需要一起检查。

普通战领取后返回地图，精英战进入馈赠。关底胜利与落败直接进入相应终章。单页与整局默认都使用三维瓶体。

- **编辑源件**　[fracture.js](fracture.js) · [item-text.js](../src/item-text.js) · [item-text.css](../src/item-text.css) · [loot.js](../loot/loot.js) · [fall.js](../loot/fall.js) · [spill.js](../loot/spill.js) · [upwell.js](../loot/upwell.js) · [mesh-shot.js](../loot/mesh-shot.js) · [combat-body.js](../loot/combat-body.js) · [studies.html](../loot/studies.html)
- **画面与记录**　[选中原文](proofs/inscription.png) · [此前画面](proofs/entry.png) · [血面出物](proofs/loot.png) · [早期普通与精英](proofs/model.mp4) · [倾倒](proofs/spill.png) · [明度](proofs/tone.png) · [宽瓶出血](proofs/wide-stream.png)
- **关联页面**　[双瓶实战](../combat/README.md) · [精英馈赠](../bonus/README.md) · [回图与心血回充](../recharge/README.md)

## 退出与采纳条件

检查两种瓶的触桌位置、瓶口遮挡和跳过动作。点取、提起途中确认和拖放都要保持尺寸与朝向，确认后只入仓一次，回图心血只提示一次。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/mesh-check.py`](../tools/mesh-check.py)　[`python tools/loot-check.py`](../tools/loot-check.py)
