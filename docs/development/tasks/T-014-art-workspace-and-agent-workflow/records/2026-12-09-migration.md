---
title: 变更记录 · 美术工作区素材迁移
kind: record
subtype: change-log
status: 已完成
review: 不适用
updated: 2026-12-09
summary: 保存灰度稿、风格卡、成图和参考的迁移映射，登记经用户确认删除的单张探针与实际检查结果。
recent_change: 记录 44 项迁移的前后路径和哈希核对，登记 1 项授权删除及本地任务单检查。
change_record: docs/development/tasks/T-014-art-workspace-and-agent-workflow/task.md
---

# 美术工作区素材迁移

## 背景与固定输入

2026-12-09，基于 [T-013 的三稿和风格归类](../../T-013-grayscale-and-style-cards/task.md)执行重组。沿用 A「己方主位」为当前同构图比较底稿。B、C 和原三场景工程进入历史目录。

## 执行过程与登记明细

旧路径相对于 `workspaces/audiovisual-interaction/`。下表记录移动时的 SHA-256 前 12 位，图片完整校验值见各卡的 `assets.json`。迁移后，卡面文字和构图档案更新了链接。

| 旧路径 | 当前路径 | 迁移时 SHA-256 前 12 位 |
| --- | --- | --- |
| `art/four-style-comparison/sources/b-darkroom-etching.png` | [art/style-cards/s01-silver-copperplate/assets/b-darkroom-etching.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/assets/b-darkroom-etching.png) | `f3121b49704c` |
| `art/four-style-comparison/reference-studies/e-occult-ink-and-copper.png` | [art/style-cards/s01-silver-copperplate/assets/e-occult-ink-and-copper.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/assets/e-occult-ink-and-copper.png) | `bded580e6f75` |
| `art/pinterest-style-studies/03-gothic-engraving.png` | [art/style-cards/s01-silver-copperplate/assets/03-gothic-engraving.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/assets/03-gothic-engraving.png) | `c457d0791aae` |
| `art/probes/probe-B-copperplate.jpg` | [art/style-cards/s01-silver-copperplate/assets/probe-B-copperplate.jpg](../../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/assets/probe-B-copperplate.jpg) | `5b7bf4a9874a` |
| `ui/bottle-inventory/pixel-etching-preparation.png` | [art/style-cards/s01-silver-copperplate/assets/pixel-etching-preparation.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/assets/pixel-etching-preparation.png) | `4d3fbe3590e4` |
| `art/pinterest-style-studies/references/pin-04.jpg` | [art/style-cards/s01-silver-copperplate/references/pin-04.jpg](../../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/references/pin-04.jpg) | `3dbc6562115a` |
| `art/pinterest-style-studies/references/pin-08.png` | [art/style-cards/s01-silver-copperplate/references/pin-08.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/references/pin-08.png) | `800648fae0c7` |
| `art/style-cards/s01-silver-copperplate.md` | [art/style-cards/s01-silver-copperplate/README.md](../../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/README.md) | `2764f82e1986` |
| `art/four-style-comparison/sources/a-abyssal-pixel.png` | [art/style-cards/s02-cold-stone-pixel/assets/a-abyssal-pixel.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s02-cold-stone-pixel/assets/a-abyssal-pixel.png) | `ba7efe616cee` |
| `art/four-style-comparison/reference-studies/f-stone-and-faceted-glass.png` | [art/style-cards/s02-cold-stone-pixel/assets/f-stone-and-faceted-glass.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s02-cold-stone-pixel/assets/f-stone-and-faceted-glass.png) | `c671d7c3511d` |
| `art/four-style-comparison/reference-studies/g-dungeon-trajectory.png` | [art/style-cards/s02-cold-stone-pixel/assets/g-dungeon-trajectory.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s02-cold-stone-pixel/assets/g-dungeon-trajectory.png) | `e10aaf134e17` |
| `art/probes/probe-A-hibit-pixel.jpg` | [art/style-cards/s02-cold-stone-pixel/assets/probe-A-hibit-pixel.jpg](../../../../../workspaces/audiovisual-interaction/art/style-cards/s02-cold-stone-pixel/assets/probe-A-hibit-pixel.jpg) | `45d4a8011532` |
| `art/style-cards/s02-cold-stone-pixel.md` | [art/style-cards/s02-cold-stone-pixel/README.md](../../../../../workspaces/audiovisual-interaction/art/style-cards/s02-cold-stone-pixel/README.md) | `ef3f12569be6` |
| `art/four-style-comparison/sources/c-painted-reliquaries.png` | [art/style-cards/s03-painted-thick-glass/assets/c-painted-reliquaries.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s03-painted-thick-glass/assets/c-painted-reliquaries.png) | `f3c4d180344d` |
| `art/style-cards/s03-painted-thick-glass.md` | [art/style-cards/s03-painted-thick-glass/README.md](../../../../../workspaces/audiovisual-interaction/art/style-cards/s03-painted-thick-glass/README.md) | `da016ee8a193` |
| `art/four-style-comparison/sources/d-gothic-stained-glass.png` | [art/style-cards/s04-gothic-stained-glass/assets/d-gothic-stained-glass.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s04-gothic-stained-glass/assets/d-gothic-stained-glass.png) | `86b4fa4611f4` |
| `art/style-cards/s04-gothic-stained-glass.md` | [art/style-cards/s04-gothic-stained-glass/README.md](../../../../../workspaces/audiovisual-interaction/art/style-cards/s04-gothic-stained-glass/README.md) | `905811d3f7ff` |
| `art/pinterest-style-studies/01-red-black-sigil.png` | [art/style-cards/s05-red-black-sigil/assets/01-red-black-sigil.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s05-red-black-sigil/assets/01-red-black-sigil.png) | `af14bc6c9045` |
| `art/pinterest-style-studies/references/pin-01.jpg` | [art/style-cards/s05-red-black-sigil/references/pin-01.jpg](../../../../../workspaces/audiovisual-interaction/art/style-cards/s05-red-black-sigil/references/pin-01.jpg) | `34b875ee0759` |
| `art/pinterest-style-studies/references/pin-07.jpg` | [art/style-cards/s05-red-black-sigil/references/pin-07.jpg](../../../../../workspaces/audiovisual-interaction/art/style-cards/s05-red-black-sigil/references/pin-07.jpg) | `4e27b78e8658` |
| `art/style-cards/s05-red-black-sigil.md` | [art/style-cards/s05-red-black-sigil/README.md](../../../../../workspaces/audiovisual-interaction/art/style-cards/s05-red-black-sigil/README.md) | `b5ed22d911e0` |
| `art/pinterest-style-studies/02-glitched-archive.png` | [art/style-cards/s06-glitched-archive/assets/02-glitched-archive.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s06-glitched-archive/assets/02-glitched-archive.png) | `08f5c29708f4` |
| `art/pinterest-style-studies/references/pin-02.jpg` | [art/style-cards/s06-glitched-archive/references/pin-02.jpg](../../../../../workspaces/audiovisual-interaction/art/style-cards/s06-glitched-archive/references/pin-02.jpg) | `6235194c1500` |
| `art/pinterest-style-studies/references/pin-03.jpg` | [art/style-cards/s06-glitched-archive/references/pin-03.jpg](../../../../../workspaces/audiovisual-interaction/art/style-cards/s06-glitched-archive/references/pin-03.jpg) | `7acb4ea23d77` |
| `art/pinterest-style-studies/references/pin-05.jpg` | [art/style-cards/s06-glitched-archive/references/pin-05.jpg](../../../../../workspaces/audiovisual-interaction/art/style-cards/s06-glitched-archive/references/pin-05.jpg) | `0d77a0db665a` |
| `art/pinterest-style-studies/references/pin-09.jpg` | [art/style-cards/s06-glitched-archive/references/pin-09.jpg](../../../../../workspaces/audiovisual-interaction/art/style-cards/s06-glitched-archive/references/pin-09.jpg) | `2bb36a12bb58` |
| `art/pinterest-style-studies/references/pin-11.png` | [art/style-cards/s06-glitched-archive/references/pin-11.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s06-glitched-archive/references/pin-11.png) | `e41d92006dc0` |
| `art/style-cards/s06-glitched-archive.md` | [art/style-cards/s06-glitched-archive/README.md](../../../../../workspaces/audiovisual-interaction/art/style-cards/s06-glitched-archive/README.md) | `5f81f569187f` |
| `art/pinterest-style-studies/04-organic-instrument.png` | [art/style-cards/s07-organic-instrument/assets/04-organic-instrument.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s07-organic-instrument/assets/04-organic-instrument.png) | `4716d0d642c1` |
| `art/pinterest-style-studies/references/pin-06.png` | [art/style-cards/s07-organic-instrument/references/pin-06.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s07-organic-instrument/references/pin-06.png) | `ead129234b3f` |
| `art/style-cards/s07-organic-instrument.md` | [art/style-cards/s07-organic-instrument/README.md](../../../../../workspaces/audiovisual-interaction/art/style-cards/s07-organic-instrument/README.md) | `a27fcdbbf407` |
| `art/single-vessel-style-trial/a-candlelit-pixel.png` | [art/style-cards/s08-candlelit-pixel/assets/a-candlelit-pixel.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s08-candlelit-pixel/assets/a-candlelit-pixel.png) | `c13bc615bab2` |
| `art/pinterest-style-studies/05-candlelit-alchemy.png` | [art/style-cards/s08-candlelit-pixel/assets/05-candlelit-alchemy.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s08-candlelit-pixel/assets/05-candlelit-alchemy.png) | `65b456f35877` |
| `art/pinterest-style-studies/references/pin-10.jpg` | [art/style-cards/s08-candlelit-pixel/references/pin-10.jpg](../../../../../workspaces/audiovisual-interaction/art/style-cards/s08-candlelit-pixel/references/pin-10.jpg) | `c24e87920600` |
| `art/style-cards/s08-candlelit-pixel.md` | [art/style-cards/s08-candlelit-pixel/README.md](../../../../../workspaces/audiovisual-interaction/art/style-cards/s08-candlelit-pixel/README.md) | `982fd0ac2590` |
| `art/single-vessel-style-trial/b-cut-paper-shadow.png` | [art/style-cards/s09-cut-paper-shadow/assets/b-cut-paper-shadow.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s09-cut-paper-shadow/assets/b-cut-paper-shadow.png) | `cf5df7d1e589` |
| `art/style-cards/s09-cut-paper-shadow.md` | [art/style-cards/s09-cut-paper-shadow/README.md](../../../../../workspaces/audiovisual-interaction/art/style-cards/s09-cut-paper-shadow/README.md) | `37c6ef3b99d3` |
| `art/four-style-comparison/reference-studies/h-iron-and-leather-console.png` | [art/style-cards/s10-riveted-leather-console/assets/h-iron-and-leather-console.png](../../../../../workspaces/audiovisual-interaction/art/style-cards/s10-riveted-leather-console/assets/h-iron-and-leather-console.png) | `fafebcdd17ad` |
| `art/style-cards/s10-riveted-leather-console.md` | [art/style-cards/s10-riveted-leather-console/README.md](../../../../../workspaces/audiovisual-interaction/art/style-cards/s10-riveted-leather-console/README.md) | `de9a5aa16592` |
| `ui/grayscale-composition/README.md` | [art/archive/t013-composition/README.md](../../../../../workspaces/audiovisual-interaction/art/archive/t013-composition/README.md) | `bd6015e764c7` |
| `ui/grayscale-composition/b-balanced-comparison.png` | [art/archive/t013-composition/b-balanced-comparison.png](../../../../../workspaces/audiovisual-interaction/art/archive/t013-composition/b-balanced-comparison.png) | `8dc4127dbe91` |
| `ui/grayscale-composition/c-large-arena.png` | [art/archive/t013-composition/c-large-arena.png](../../../../../workspaces/audiovisual-interaction/art/archive/t013-composition/c-large-arena.png) | `42702c46b5af` |
| `ui/grayscale-composition/grayscale-compositions.blend` | [art/archive/t013-composition/grayscale-compositions.blend](../../../../../workspaces/audiovisual-interaction/art/archive/t013-composition/grayscale-compositions.blend) | `87d061a48206` |
| `ui/grayscale-composition/a-player-focus.png` | [art/composition/baseline.png](../../../../../workspaces/audiovisual-interaction/art/composition/baseline.png) | `957f261aa848` |

用户确认永久删除 `art/probes/probe-C-reliquary-glass.jpg` 一张。该图的主要器物在瓶外，辉光遮住主要结构，S03 已有更清楚的双瓶厚玻璃样张。删除前记录 SHA-256 `a37bf3d811f6db729a623504247b66dd82a19661e995a975979e2da44d5662a9`。

| 文件或入口 | 本轮变动及影响 |
| --- | --- |
| [视听与交互入口](../../../../../workspaces/audiovisual-interaction/README.md)、[美术入口](../../../../../workspaces/audiovisual-interaction/art/README.md) | 接入独立美术工作区，导航至当前灰度稿、风格卡和协作规格。 |
| [A 的独立 Blender 源件](../../../../../workspaces/audiovisual-interaction/art/composition/source.blend)、[构图清单](../../../../../workspaces/audiovisual-interaction/art/composition/manifest.json)、[基准说明](../../../../../workspaces/audiovisual-interaction/art/composition/README.md) | 从历史工程取出 A，登记唯一当前基准和四项构图锁定。 |
| [风格卡入口](../../../../../workspaces/audiovisual-interaction/art/style-cards/README.md)、[代表图总览](../../../../../workspaces/audiovisual-interaction/art/style-cards/style-overview.png) | 链接 10 张独立卡，更新成图、外部参考和历史探针的登记；各卡补齐提示词与素材清单。 |
| [本地生图协作规格](../../../../../workspaces/audiovisual-interaction/art/agent-workflow.md)、[任务单脚本](../../../../../workspaces/engineering-tools/tools/prepare-art-request.mjs)、[命令入口](../../../../../package.json) | 约定五种模式和生图交接，在 `art:request` 预检并编译任务单；`check` 增加素材一致性校验。 |
| [T-004](../../T-004-four-art-directions/task.md)、[T-006](../../T-006-pixel-reference-studies/task.md)、[T-007](../../T-007-bottle-inventory-ui/task.md)、[T-008](../../T-008-pinterest-pixel-concepts/task.md)、[T-010](../../T-010-single-vessel-style-trial/task.md)、[T-013](../../T-013-grayscale-and-style-cards/task.md) | 更新历史产出报告中的路径，保留各轮的过程和来源。 |

## 实际结果与证据

- 44 项通过迁移时的原文件与目标文件 SHA-256 比对。其中含 16 张成图、11 张外部参考、2 张探针、10 张卡面、3 张灰度图、1 个历史 Blender 工程和 1 份历史审图说明。
- Blender 4.5.5 回读 A 的独立场景、正交相机与五个分组，重新渲染得到的 1600 × 900 RGB 图与灰度基准逐像素一致。
- 本地任务单预检验证五种模式的七种有效输入组合，包括让 S01 与 S09 使用同一灰度稿、显式替换参考及给遮罩编辑绑定原图。成功拦截九种非法调用，包括跨卡引用、历史探针、第三方图用作身份或目标、遮罩尺寸错误和越界路径。
- `npm run check` 通过文档、素材与链接检查，工作台和治理测试 23 项均通过。

## 局限与下一步

这轮整理到任务单预检为止。本地生图引擎运行和生成效果验收未运行。美术风格及引擎选型待后续比较。
