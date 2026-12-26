---
id: T-022
title: 三个首选方向的纯文字战前场景
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: Codex
updated: 2026-12-11
stage: C 版和九图对照交付
summary: 为 S01、S06、S08 各补一张完整战前场景，仅以玩法画面需求与风格文字驱动模型构图。
recent_change: 交付三个方向的 C 版原图和 A、B、C 同屏对照，登记无图输入与输出校验值。
baseline: ff032bd
branch: main
---

# T-022 三个首选方向的纯文字战前场景

## 目标与范围

给每个首选方向补充 C 版自由构图。使用同一份文字化战前需求，由模型选择镜头、物件摆法、瓶身造型与环境细节。三张 C 版均用纯文字推理，可与前一轮 A、B 版比较。

## 输入与依赖

- [首选风格卡](../../../../workspaces/audiovisual-interaction/art/style-cards/README.md)的风格提示词及 [核心战斗画面拆解](../../../../workspaces/audiovisual-interaction/ui/core-scene-visual-breakdown.md)的战前画面需求。
- [A、B 版](../../../../workspaces/audiovisual-interaction/reviews/2026-12-11-preferred-style-full-scenes/README.md)用于交付后的并排审阅。

## 完成条件与进度

- [x] 三个方向各交付一张纯文字生图原件。
- [x] 出图回执可核对空的图像绑定和模型参数。
- [x] 提供 C 版对照及 A、B、C 同屏审阅入口。

## 过程记录

- 用 `art:request --mode text` 发出任务单，检查所需能力为文生图、图像输入为空，再交本地模型。
- 按首轮出现的瓶口与心脏重叠问题，仅调整文字重跑。选定的三张保留清楚的悬挂关系和瓶中器物，在原图中目检场景构图及风格。
- [三个首选方向的纯文字 C 版审阅](../../../../workspaces/audiovisual-interaction/reviews/2026-12-11-preferred-text-scenes/README.md)。
- 三张原图和六张既有原图的校验值、两张对照板与本轮链接均通过核对。生成命令没有图像输入参数。全仓测试仍为 22 项通过、1 项失败，失败项是 T-013 已缺失的历史构图归档入口。
