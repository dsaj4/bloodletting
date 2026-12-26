---
title: 生图审阅 · 十种风格的心脏、宽口瓶与器物
kind: record
subtype: review-board
status: 待审阅
review: 待审阅
updated: 2026-12-11
summary: 汇总同一组三类对象的三十张模型生成原图，提供十种画风的同屏比较与来源回溯。
recent_change: 补齐 S02、S04、S05、S06、S07、S09、S10 共 21 张原图，和上一批九张组成三张对照板。
change_record: docs/development/tasks/T-020-complete-style-comparison/task.md
---

# 十种风格生图对照

## 背景与固定输入

沿用上一轮的心脏、宽口瓶、六件器物三个形体参照和各自的随机种子。对每个风格只调用对应卡的提示词及材质参考，保持本地引擎、模型、输出尺寸和采样设置一致。 [首轮生成记录](../2026-12-11-ai-style-studies/README.md) · [出图简报](../../ui/core-scene-visual-breakdown.md)

## 执行过程与登记明细

- [心脏十风格对照](heart-comparison.png)。观察结构高光、表面笔触和下方落血点如何形成风格差异。
- [宽口瓶十风格对照](bottle-comparison.png)。观察瓶口、透明壁、瓶底液面和风格装饰的明暗层级。
- [器物十风格对照](items-comparison.png)。按同一顺序看分流杯、斜嘴皿、骨锤、圣徽、深渊骨爪和护盾杯的材质、边缘与剪影。

| 卡片 | 主要对照点 | 生图原件 |
| --- | --- | --- |
| [S01 · 银白铜版蚀刻](../../art/style-cards/s01-silver-copperplate/README.md) | 银白排线、硬亮边和黑底留空 | [心脏](../../art/style-cards/s01-silver-copperplate/runs/t019-ai-style-study/heart.png) · [瓶身](../../art/style-cards/s01-silver-copperplate/runs/t019-ai-style-study/bottle.png) · [器物](../../art/style-cards/s01-silver-copperplate/runs/t019-ai-style-study/items.png) |
| [S02 · 冷石地牢像素](../../art/style-cards/s02-cold-stone-pixel/README.md) | 蓝灰硬边与冷白高光 | [心脏](../../art/style-cards/s02-cold-stone-pixel/runs/t020-ai-style-study/heart.png) · [瓶身](../../art/style-cards/s02-cold-stone-pixel/runs/t020-ai-style-study/bottle.png) · [器物](../../art/style-cards/s02-cold-stone-pixel/runs/t020-ai-style-study/items.png) |
| [S03 · 暗黑手绘厚玻璃](../../art/style-cards/s03-painted-thick-glass/README.md) | 焦褐厚涂、透光和宽反光 | [心脏](../../art/style-cards/s03-painted-thick-glass/runs/t019-ai-style-study/heart.png) · [瓶身](../../art/style-cards/s03-painted-thick-glass/runs/t019-ai-style-study/bottle.png) · [器物](../../art/style-cards/s03-painted-thick-glass/runs/t019-ai-style-study/items.png) |
| [S04 · 哥特铅条彩窗](../../art/style-cards/s04-gothic-stained-glass/README.md) | 黑铅条分色和宝石色玻璃 | [心脏](../../art/style-cards/s04-gothic-stained-glass/runs/t020-ai-style-study/heart.png) · [瓶身](../../art/style-cards/s04-gothic-stained-glass/runs/t020-ai-style-study/bottle.png) · [器物](../../art/style-cards/s04-gothic-stained-glass/runs/t020-ai-style-study/items.png) |
| [S05 · 红黑咒印](../../art/style-cards/s05-red-black-sigil/README.md) | 煤黑剪影、朱红断刻与放射纹 | [心脏](../../art/style-cards/s05-red-black-sigil/runs/t020-ai-style-study/heart.png) · [瓶身](../../art/style-cards/s05-red-black-sigil/runs/t020-ai-style-study/bottle.png) · [器物](../../art/style-cards/s05-red-black-sigil/runs/t020-ai-style-study/items.png) |
| [S06 · 故障监测档案](../../art/style-cards/s06-glitched-archive/README.md) | 扫描断线、网点和磷光刻度 | [心脏](../../art/style-cards/s06-glitched-archive/runs/t020-ai-style-study/heart.png) · [瓶身](../../art/style-cards/s06-glitched-archive/runs/t020-ai-style-study/bottle.png) · [器物](../../art/style-cards/s06-glitched-archive/runs/t020-ai-style-study/items.png) |
| [S07 · 血肉器械](../../art/style-cards/s07-organic-instrument/README.md) | 珊瑚轮廓和软组织包覆 | [心脏](../../art/style-cards/s07-organic-instrument/runs/t020-ai-style-study/heart.png) · [瓶身](../../art/style-cards/s07-organic-instrument/runs/t020-ai-style-study/bottle.png) · [器物](../../art/style-cards/s07-organic-instrument/runs/t020-ai-style-study/items.png) |
| [S08 · 烛光炼金像素](../../art/style-cards/s08-candlelit-pixel/README.md) | 琥珀亮簇、靛紫边与宝石红 | [心脏](../../art/style-cards/s08-candlelit-pixel/runs/t019-ai-style-study/heart.png) · [瓶身](../../art/style-cards/s08-candlelit-pixel/runs/t019-ai-style-study/bottle.png) · [器物](../../art/style-cards/s08-candlelit-pixel/runs/t019-ai-style-study/items.png) |
| [S09 · 剪纸影戏](../../art/style-cards/s09-cut-paper-shadow/README.md) | 材料叠片、镂空和薄层投影 | [心脏](../../art/style-cards/s09-cut-paper-shadow/runs/t020-ai-style-study/heart.png) · [瓶身](../../art/style-cards/s09-cut-paper-shadow/runs/t020-ai-style-study/bottle.png) · [器物](../../art/style-cards/s09-cut-paper-shadow/runs/t020-ai-style-study/items.png) |
| [S10 · 铆钉皮革仪表](../../art/style-cards/s10-riveted-leather-console/README.md) | 皮革、暗铜件、铆钉和铸接缝 | [心脏](../../art/style-cards/s10-riveted-leather-console/runs/t020-ai-style-study/heart.png) · [瓶身](../../art/style-cards/s10-riveted-leather-console/runs/t020-ai-style-study/bottle.png) · [器物](../../art/style-cards/s10-riveted-leather-console/runs/t020-ai-style-study/items.png) |

03 战前路线和 05 战中攻心的 S01 样图由首轮审阅页集中维护。 [交互样图](../2026-12-11-ai-style-studies/README.md)

在相近画风中，可用宽口瓶对比 S02 的冷白窄高光与 S08 的暖色亮簇，用心脏对比 S05 的放射刻纹与 S06 的扫描网点。S04 的黑铅条切开亮色面片，S09 以叠片和镂空表达体积。两种都适合用瓶内格区检验材质纹理与交互边界是否能区分。

## 实际结果与证据

新补 21 张模型原图，与 T-019 的 9 张以卡号合成三张对照。心脏、瓶身原图为 768 × 768，器物原图为 960 × 640。图板仅缩排原件并补标签。模型推理由本机 NVIDIA Vulkan 设备运行。S05、S06 的器物图经定向重跑，护盾杯改为带清楚开口的矮杯。 [提示词、参考来源及校验值](generation-record.json)

## 局限与下一步

出图用于判断视觉方向。内格、金属件、瓶口深度和器物局部形状会受模型重绘影响。选风格后，以灰度基准和交互规格校正 5×5 网格、液面和占格，相关规则以玩法文档为准。
