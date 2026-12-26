---
id: T-010
title: 单血瓶场景像素与剪纸风格试做
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: Codex
updated: 2026-12-09
stage: 概念图交付
summary: 用单心脏滴入单血瓶的同一场景，试做烛光像素和剪纸影戏两种造型与材质表现。
recent_change: 迁入美术工作区的新目录并同步历史路径，保留原任务、图片及其来源关系。
baseline: ff032bd
branch: main
change_record: docs/development/tasks/T-014-art-workspace-and-agent-workflow/task.md
---

# T-010 单血瓶场景像素与剪纸风格试做

## 目标与范围

直接试用已安装的 `pixel-art` 场景技能，并用剪纸影戏做另一种风格候选。保留同一组心脏、液滴和开口血瓶，比较材质、轮廓、明暗和负空间。试做结果现归入 S08 和 S09，由用户审阅。 [烛光炼金像素](../../../../workspaces/audiovisual-interaction/art/style-cards/s08-candlelit-pixel/README.md) · [剪纸影戏](../../../../workspaces/audiovisual-interaction/art/style-cards/s09-cut-paper-shadow/README.md)

## 输入与依赖

- 采用 [T-008 单血瓶场景](../T-008-pinterest-pixel-concepts/task.md)和 [T-009 已安装技能](../T-009-pixel-art-tool-setup/task.md)的工作副本作为场景与工具输入。
- 两张图各调用一次内置 `imagegen`，以文字描述为输入。烛光像素版使用项目安装的 `pixel-art` 场景模板和 `scripts/quantize.py`。剪纸影戏版使用内置工具的场景生成流程。

## 完成条件与进度

- [x] 交付两张独立的横屏 PNG，均可辨认单心脏、下落液滴、瓶口和液面。
- [x] 逐张目检风格差异与构图，验证两张 PNG 解码尺寸和像素版方格。
- [x] 登记实际提示词、像素色板和试做发现。

## 过程记录

- [A · 烛光炼金](../../../../workspaces/audiovisual-interaction/art/style-cards/s08-candlelit-pixel/assets/a-candlelit-pixel.png)。琥珀左侧光、淡紫冷反光和瓶身暗部共同表现玻璃。心脏体积由相连色块构成，弱抖动留在背景。384 × 216 逻辑栅格以最近邻放大四倍，1536 × 864，实际使用 47 色。初次自动取色压暗了少量玻璃高光，交付版换用带有琥珀与淡紫亮阶的固定色板。
- [B · 剪纸影戏](../../../../workspaces/audiovisual-interaction/art/style-cards/s09-cut-paper-shadow/assets/b-cut-paper-shadow.png)。镂空和红纸交叠使心脏呈火焰形，象牙白剪边与半透明青灰纸层表现瓶身。1672 × 941，接近 16:9，与内置工具原始 PNG 的 SHA-256 一致。
- 两张均检查了完整轮廓、液滴间隙、瓶口和液面。主体高度比提示词的约 72% 更大，像素版心脏特别靠近上缘。构图相近，视窗内主体占比仍由各次生成决定。

### 实际提示词

#### A · 烛光炼金

```text
Create ONE original full-bleed 16:9 landscape game-scene concept for Bloodletting. Straight-on 2D view, locked square-on to a simple horizontal bench. The only subject is a pair on the vertical centerline: one stylized red anatomical heart suspended above one squat open glass flask with a broad shoulder, short neck and wide elliptical mouth. There is a clean, legible gap between the heart and the mouth. Two or three discrete red drops fall in that gap, aligned to the mouth. The flask rests on the bench, with one clearly defined deep red liquid surface in its lower third. Show the full silhouettes with margin above and below. The heart and flask together occupy about 72% of frame height, centered horizontally. Generous quiet space on each side, empty bench, no other vessels, props, candles, characters, blood splatter, lettering, logos, watermark, frames, or multi-panel layout. The heart is a sculptural magic object, no wounds or graphic injury.

[STYLE] High-density hand-placed 2D pixel art with an offscreen amber side light, deep cool shadows, and local material contrast. Glass is defined by interrupted pale gold and lilac pixel clusters following the lip, shoulder and heel, with clear dark negative space through the body above the ruby liquid. The heart has heavy broad shapes in burgundy and brick-red, clipped coral lit edges, sculptural curved bands of muscle suggested by interlocking colored pixel clusters rather than tiny outlines everywhere.
[PALETTE] Indigo soot #151325, aubergine #332244, walnut #4c3027, amber #d89c51, dusty lilac #a78cb8, and ruby #a92345 with small vermilion highlights. Keep amber off the liquid except at the glass edge, and keep the red drips much more saturated than the background.
[COMPOSITION] Bare worn walnut bench in foreground, suspended heart and flask in midground, with a nearly unlit timber alcove as two broad blocks on the back plane. Local light near the bottle mouth draws the eye to the drip. Full horizontal frame.
[LIGHTING] Out-of-frame warm key from the upper left, cool indigo reflected fill on the right. Glass highlights are short and hard, contrast designed to survive small game size. A subtle dark-violet wall separates the outer silhouette.
[DENSITY] Modern high-density handcrafted game pixel art on a single consistent square grid. Crisp visibly stepped diagonals and deliberate connected pixel clusters, nearest-neighbor look. Reserve restrained ordered dithering for background shadow transitions; leave the vessel silhouette and the liquid meniscus clean and unbroken. 
[MOOD] Intimate, nocturnal, tactile, restrained.
[NEGATIVE] Avoid blur, bloom, smooth airbrushed ramps, photoreal texture, random specks, scanlines, and faux 3D. No text.
```

#### B · 剪纸影戏

```text
Create ONE original full-bleed 16:9 landscape game-scene concept for Bloodletting. Straight-on 2D view, locked square-on to a simple horizontal bench. The only subject is a pair on the vertical centerline: one stylized red anatomical heart suspended above one squat open glass flask with a broad shoulder, short neck and wide elliptical mouth. There is a clean, legible gap between the heart and the mouth. Two or three discrete red drops fall in that gap, aligned to the mouth. The flask rests on the bench, with one clearly defined deep red liquid surface in its lower third. Show the full silhouettes with margin above and below. The heart and flask together occupy about 72% of frame height, centered horizontally. Generous quiet space on each side, empty bench, no other vessels, props, candles, characters, blood splatter, lettering, logos, watermark, frames, or multi-panel layout. The heart is a sculptural magic object, no wounds or graphic injury.

Render this as a handmade layered cut-paper shadow theater, composed of bold continuous scissor-cut shapes. Design the heart as a compact asymmetrical flame-like silhouette built from three interlocking crimson, vermilion and oxblood paper pieces. Incised curves and small cut-out voids suggest the heart's anatomy. The glass flask is expressed by a pair of sweeping cool ivory cutouts on its sides, a single turquoise-gray vellum layer, and a clean elliptical rim, so it still reads as transparent. The dark wine liquid is one vermilion paper silhouette with one broad meniscus curve. Make the falling drops sharply elongated red paper teardrops. Use Prussian blue and ink-teal paper for two broad background depth planes, deep navy negative space, and a single broad ink-dark bench shape. Give only the closest cut edges a delicate paper-fiber edge and narrow cast shadow. Let the negative space between the heart and the bottle act as the main visual tension. Art direction: austere theatrical silhouette, largely flat matte fields, asymmetrical internal cuts, crisp continuous curves. No pixelation, dithering, etched crosshatching, stained glass, painted gradients, decorative icons, or geometric border. One resolved 2D scene as a finished raster.
```

### 像素量化参数

使用 `--grid 384 --scale 4`，固定色板通过 `--ramp` 传入。

```text
#151322,#191420,#1d1627,#22182b,#281b2f,#301e32,#372338,#412943,#4d3455,#614271,#775587,#9170a2,#aa86b9,#c49bcd,#20202f,#2f2029,#341c20,#412625,#503025,#61362a,#75452f,#925437,#ab6442,#c4774c,#d89456,#e8aa67,#f4bc7b,#ffd999,#ffe4b5,#351020,#401027,#4e102e,#5d112e,#70132d,#84172c,#9b1c31,#b02237,#c82a37,#dd393e,#f15547,#481d31,#562039,#67273e,#7d3144,#98404a,#b95652,#d36c5a,#ec8670
```
