---
title: 生图审阅 · 三个首选方向的完整战前场景
kind: record
subtype: review-board
status: 待审阅
review: 待审阅
updated: 2026-12-11
summary: 对照 S01、S06、S08 各自的灰度稿风格化与场景和器物细节扩展版，并链接纯文字自由构图。
recent_change: 接入三个首选方向的 C 版纯文字原图及 A、B、C 同屏对照。
change_record: docs/development/tasks/T-022-preferred-text-scenes/task.md
---

# 三个首选方向的完整战前场景

## 背景与固定输入

用户将 S01 银白铜版蚀刻、S06 故障监测档案、S08 烛光炼金像素选为当前首选。六张图参考同一张完整 16:9 战前灰度稿，按整幅缩放后送入本机 FLUX.2 Klein 4B，与各卡登记的风格参考切片分开绑定。所有任务使用同一随机种子。 [首选风格卡](../../art/style-cards/README.md) · [完整灰度稿](../../art/composition/baseline.png) · [构图约束](../../art/composition/manifest.json)

## 执行过程与登记明细

- **A · 按灰度稿风格化**。优先顺着灰度稿的前视双瓶、心脏位置、瓶内格、悬停双格、两条溢流和底栏换成所选画风，使用低调底幕。
- **B · 场景与器物细节扩展**。在相同战前构图上向画面边缘发展场景，增加器物本身的材料和结构细节。优先保持中轴、格线、落位和流路的可读性。
- **C · 纯文字自由构图**。用战前场景与风格文字生成全景，构图由模型决定。 [C 版审阅与九图总对照](../2026-12-11-preferred-text-scenes/README.md)

| 首选 | A 灰度稿风格化 | B 场景与器物细节扩展 | C 纯文字自由构图 |
| --- | --- | --- | --- |
| **S01 · 银白铜版蚀刻** | [A 原图](../../art/style-cards/s01-silver-copperplate/runs/t021-full-scene/a-grayscale.png) | [B 原图](../../art/style-cards/s01-silver-copperplate/runs/t021-full-scene/b-enriched.png) | [C 原图](../../art/style-cards/s01-silver-copperplate/runs/t022-text-scene/c-text-only.png) |
| **S06 · 故障监测档案** | [A 原图](../../art/style-cards/s06-glitched-archive/runs/t021-full-scene/a-grayscale.png) | [B 原图](../../art/style-cards/s06-glitched-archive/runs/t021-full-scene/b-enriched.png) | [C 原图](../../art/style-cards/s06-glitched-archive/runs/t022-text-scene/c-text-only.png) |
| **S08 · 烛光炼金像素** | [A 原图](../../art/style-cards/s08-candlelit-pixel/runs/t021-full-scene/a-grayscale.png) | [B 原图](../../art/style-cards/s08-candlelit-pixel/runs/t021-full-scene/b-enriched.png) | [C 原图](../../art/style-cards/s08-candlelit-pixel/runs/t022-text-scene/c-text-only.png) |

B 版分别补入木柜、吊挂工具与纸卷组成的蚀刻工坊，带监测设备和网点纹理的诊断台，以及由石拱、木架和边缘烛光构成的像素炼金室。瓶内细节分别偏向银白玻璃壁与金属槽、红色网点杯与监测刻度、暖光金属杯与阶梯玻璃反光。

## 实际结果与证据

六张生成原图均为 1280 × 720。目检以左瓶的两格悬停、中缝、溢流分支和双瓶空间关系为主。模型、提示词、参考来源、裁切、种子、参数和校验值已逐图登记。 [六图总对照](comparison.png) · [生成回执](generation-record.json)

## 局限与下一步

这是两种绘制自由度的对照。逐图有右瓶预览水线、格内小物和后景亮度等偏移，底栏文字也有生成字形瑕疵。正式界面使用灰度稿与规则校正网格和交互叠层，最终视觉采纳待审阅。
