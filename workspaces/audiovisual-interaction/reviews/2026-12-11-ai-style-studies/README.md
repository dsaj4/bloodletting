---
title: 生图审阅 · 心脏、宽口瓶与器物的三种风格
kind: record
subtype: review-board
status: 待审阅
review: 待审阅
updated: 2026-12-11
summary: 并排审阅本地扩散模型生成的铜版蚀刻、暗黑手绘与烛光像素设计，并记录 S01 的战前战中样图。
recent_change: 交付三类对象共九张风格原图、三张对照板及两张 S01 互动气氛稿。
change_record: docs/development/tasks/T-019-diffusion-style-studies/task.md
---

# 核心美术生图与风格对照

## 背景与固定输入

沿用 [造型板](../2026-12-11-s01-core-plates.md) 和[巨心宽口瓶灰度稿](../../art/composition/README.md)提取共同的构图与形体参考。每类对象在三种风格中使用同一构图参考和随机种子，再换用所选风格的局部材质参考及提示词。 [出图简报](../../ui/core-scene-visual-breakdown.md)

## 执行过程与登记明细

| 对象 | 同屏对照 | S01 银白铜版蚀刻 | S03 暗黑手绘厚玻璃 | S08 烛光炼金像素 |
| --- | --- | --- | --- | --- |
| 心脏 | [三风格对照](heart-comparison.png) | [生成原图](../../art/style-cards/s01-silver-copperplate/runs/t019-ai-style-study/heart.png) | [生成原图](../../art/style-cards/s03-painted-thick-glass/runs/t019-ai-style-study/heart.png) | [生成原图](../../art/style-cards/s08-candlelit-pixel/runs/t019-ai-style-study/heart.png) |
| 宽口瓶 | [三风格对照](bottle-comparison.png) | [生成原图](../../art/style-cards/s01-silver-copperplate/runs/t019-ai-style-study/bottle.png) | [生成原图](../../art/style-cards/s03-painted-thick-glass/runs/t019-ai-style-study/bottle.png) | [生成原图](../../art/style-cards/s08-candlelit-pixel/runs/t019-ai-style-study/bottle.png) |
| 器物 | [三风格对照](items-comparison.png) | [生成原图](../../art/style-cards/s01-silver-copperplate/runs/t019-ai-style-study/items.png) | [生成原图](../../art/style-cards/s03-painted-thick-glass/runs/t019-ai-style-study/items.png) | [生成原图](../../art/style-cards/s08-candlelit-pixel/runs/t019-ai-style-study/items.png) |

- **S01** 用密细排线塑造玻璃与心室。黑底隔开轮廓，窄高光把注意力留给瓶口与边框。
- **S03** 用焦褐透光、厚涂色块和宽而断续的反光塑造材料。旧金属束件显得立体，瓶内结构线与反光的层级需要留意。
- **S08** 用琥珀侧光、靛紫阴影和阶梯状边缘组织大块面。轮廓收束最明显，适合先看缩略图是否还能区分器物。

另两张交互图用于看 S01 材料进全景后的表现。[03 战前路线生成稿](../../art/style-cards/s01-silver-copperplate/runs/t019-ai-style-study/prep.png) · [05 战中攻心生成稿](../../art/style-cards/s01-silver-copperplate/runs/t019-ai-style-study/combat.png)

## 实际结果与证据

FLUX.2 Klein 4B 通过 stable-diffusion.cpp 在 NVIDIA Vulkan 设备推理。保存每张的模型、提示词、种子、实际参考、参数与 SHA-256。对照板只缩排模型原图并加版式标签。S01 器物用生成瓶身的玻璃局部作风格参考重跑，保留右斜嘴与骨爪更清楚的一版。 [生成回执](generation-record.json)

## 局限与下一步

生成稿用于选取轮廓、材料和绘制语言。模型有重画瓶内格数和器物细节的情况。03 的背景在中轴生成了额外纹理，05 表现攻心弧线和护盾相撞的单帧，内部器物和网格简化为示意。两张是静态气氛样图，网格热区、准确水路、战中帧序列以及数值字形需用规则和 UI 叠层校验。三种风格和素材仍待选定。
