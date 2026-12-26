---
title: 生图审阅 · 三个首选方向的纯文字自由构图
kind: record
subtype: review-board
status: 待审阅
review: 待审阅
updated: 2026-12-11
summary: 交付 S01、S06、S08 的 C 版完全纯文字战前构图，并与既有 A、B 版同屏评审。
recent_change: 新增三张无需图像输入的本地全景原图、C 版对照和 A、B、C 总对照。
change_record: docs/development/tasks/T-022-preferred-text-scenes/task.md
---

# 三个首选方向的纯文字自由构图

## 背景与固定输入

C 版三张共用文字化的战前场景需求和各卡风格文字。玩法文字要求两颗心脏分别悬于左、右透明瓶上方，左瓶呈现拖放、水路和瓶内器物，底部保留整备空间。具体比例、器物外观、场景和布局由模型生成。调用使用 `art:request` 的 `text` 模式，三个任务的图像输入均为空。 [首选列表](../../art/style-cards/README.md) · [画面拆解与规则来源](../../ui/core-scene-visual-breakdown.md)

## 执行过程与登记明细

| 方向 | C 版原图 |
| --- | --- |
| S01 · 银白铜版蚀刻 | [纯文字自由构图](../../art/style-cards/s01-silver-copperplate/runs/t022-text-scene/c-text-only.png) |
| S06 · 故障监测档案 | [纯文字自由构图](../../art/style-cards/s06-glitched-archive/runs/t022-text-scene/c-text-only.png) |
| S08 · 烛光炼金像素 | [纯文字自由构图](../../art/style-cards/s08-candlelit-pixel/runs/t022-text-scene/c-text-only.png) |

三张都自行采用两组分开的台面和直壁玻璃外形。S01 将雕刻台和器皿压进大片黑场，S06 让两组器官成为带刻度的监测画面，S08 用烛光书架和蓝紫砖墙包住中轴留空。壶口、心脏与器物比例由模型重新组织。

## 实际结果与证据

三张原图以 FLUX.2 Klein 4B 在本机推理，尺寸为 1280 × 720。回执保存最终文字、种子、命令参数、空的图像输入和原图 SHA-256。A、B 只出现在后期审阅拼版中。 [C 版三风格对照](text-comparison.png) · [A、B、C 同屏对照](abc-comparison.png) · [生成回执](generation-record.json)

## 局限与下一步

C 版用于观察自由构图。三张图均有不同程度的格线简化，模型也把部分虚线画到了瓶外，底栏没有完整表达整备操作。精确格数、跨格托盘、双劈流路和控制区以玩法规则及灰度基准校验。 [已有 A、B 版](../2026-12-11-preferred-style-full-scenes/README.md)
