---
id: T-021
title: 三个首选方向与完整灰度场景出图
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: Codex
updated: 2026-12-11
stage: 六张全景交付
summary: 按用户选择登记 S01、S06、S08，基于完整战前灰度稿各生成灰度还原与细节扩展两版。
recent_change: 列出三个首选并交付六张全景原图、双版对照和生成回执。
baseline: ff032bd
branch: main
---

# T-021 三个首选方向与完整灰度场景出图

## 目标与范围

将用户选定的 S01、S06、S08 列为当前首选方向。每个方向做两张完整战前场景。第一张以灰度构图为准进行风格化，第二张保留同一战前状态和可读性要求，自主补充场景与器物细节。

## 输入与依赖

- [十风格生图对照](../../../../workspaces/audiovisual-interaction/reviews/2026-12-11-full-style-comparison/README.md)与[风格卡首选列表](../../../../workspaces/audiovisual-interaction/art/style-cards/README.md)。
- [当前灰度稿](../../../../workspaces/audiovisual-interaction/art/composition/README.md)及[构图清单](../../../../workspaces/audiovisual-interaction/art/composition/manifest.json)。

## 完成条件与进度

- [x] 记录并展示用户选择的三个首选方向。
- [x] 交付六张完整的本地生图原件及三组双版对照。
- [x] 核对输入角色、文件与画面关键读点。

## 过程记录

- 用户确认 S01 银白铜版蚀刻、S06 故障监测档案、S08 烛光炼金像素为首选。风格定稿和生产范围继续待审阅。
- [双版审阅与原图](../../../../workspaces/audiovisual-interaction/reviews/2026-12-11-preferred-style-full-scenes/README.md)。本机 RTX 使用 Vulkan 推理，六张原图 1280 × 720。
- 针对 A 版敌瓶内容和 B 版风格一致性做了定向重跑。左瓶双格悬停、流路分支和两瓶位置经目检，绘制偏移记录在审阅页。
- 六张原图、共同构图来源、参考图与输出 SHA-256 均已核对，审阅链接可定位。全仓测试 22 项通过、1 项失败，失败仍由 T-013 已缺失的历史构图入口触发。
