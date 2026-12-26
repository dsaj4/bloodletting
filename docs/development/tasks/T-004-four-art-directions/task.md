---
id: T-004
title: 双瓶对战画面四方向美术风格对比
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: Codex
updated: 2026-12-09
stage: 概念图交付
summary: 用同一双瓶对战场景测试高精像素、铜版蚀刻、哑光手绘与哥特彩窗四种美术表现。
recent_change: 迁入美术工作区的新目录并同步历史路径，保留原任务、图片及其来源关系。
baseline: ff032bd
branch: main
change_record: docs/development/tasks/T-014-art-workspace-and-agent-workflow/task.md
---

# T-004 双瓶对战画面四方向美术风格对比

## 目标与范围

交付四张独立的 16:9 横屏纯 2D 对战界面概念图，供用户审阅美术表现。资产现归入视听与交互工作区的 S01 至 S04 风格卡。美术方向由用户审阅决定。 [美术风格卡](../../../../workspaces/audiovisual-interaction/art/style-cards/README.md)

## 输入与依赖

输入为用户提供的双瓶场景、四种画风及 16:9 横屏要求。每种画风单独使用内置 imagegen，输入为文字描述。

## 完成条件与进度

- [x] 四个画风分别生成一张图。
- [x] 逐张目检确认双瓶、双心脏、液流、瓶内器物、白色圣徽、液下发光器物和中央红紫轨迹可辨。
- [x] 四个 PNG 可解码，原始尺寸均为 1672 × 941 像素，按整像素取整接近 16:9。
- [x] 提供原图和实际提示词供审阅。

## 过程记录

- 工作区校验 `npm run check` 通过，23 项测试全部通过。
- [A · 幽渊炼金高精像素](../../../../workspaces/audiovisual-interaction/art/style-cards/s02-cold-stone-pixel/assets/a-abyssal-pixel.png)。冷石板底色、锐利像素高光与高饱和鲜红液流。
- [B · 暗室铜版解剖与琉璃秘仪](../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/assets/b-darkroom-etching.png)。银白和象牙色排线勾勒瓶身，细金线光环与红紫专色点亮黑底。
- [C · 暗黑手绘圣物箱与厚玻璃工艺](../../../../workspaces/audiovisual-interaction/art/style-cards/s03-painted-thick-glass/assets/c-painted-reliquaries.png)。厚玻璃瓶口的折射、风化骨与氧化黄铜分别可辨。
- [D · 圣堂彩窗与熔金血仪](../../../../workspaces/audiovisual-interaction/art/style-cards/s04-gothic-stained-glass/assets/d-gothic-stained-glass.png)。粗黑铅条切分红宝石色、烟灰与熔金色玻璃，器物轮廓呈几何圣像。

### 实际提示词

每次调用把下面的共用段与对应画风段拼接为一条纯文字提示词。四次调用各自生成一张原图。

#### 共用段

Create ONE original full-bleed 16:9 landscape 2D video game battle-screen concept illustration for Bloodletting, a dark alchemical hydraulics strategy roguelike. Render at exact 16:9, ideally 2048 x 1152. Use a straight-on game-screen view. In a nearly black alchemical setting show exactly two separate large transparent alchemical glass vessels, one on the left, one on the right, with their full silhouettes visible. Immediately above each open vessel hovers exactly one vivid crimson beating heart, depicted as a stylized magical heart reliquary with pulsing red contours, pouring a continuous narrow bright red stream of enchanted liquid straight down into its respective vessel. Inside BOTH jars, clearly distinguish several unusual hollow transparent glass implements, carved ivory-white bone artifacts, a brilliant clean WHITE holy sigil, and an illuminated artifact visible beneath a pool of dark ruby red liquid at the bottom. Keep the two glass silhouette rims, vertical flows, liquid surface lines, and submerged forms legible. In the central gap show intersecting thin, directional scarlet and deep violet arcs of magical energy, designed to read as opposing trajectories. The alchemical systems and negative space dominate. One complete scene, no poster typography, no lettering, no logo, no watermark, no human figures or graphic injury. Compose freely within these scene requirements.

#### A · 幽渊炼金高精像素

Modern high-end hand-placed pixel art. Make the actual pixels, clipped diagonal stair steps, clean clusters, hard 1- to 3-pixel highlights and deliberate pixel dithering immediately apparent. Cool near-black slate ground with very subtle stone motifs, bottle highlights in cold white and blue-gray. The bright liquid pops in hot scarlet with carefully stepped highlights. Small sharply defined pixel glints, concise silhouettes and a mysterious restrained dark-fantasy atmosphere. Integrate the jar interiors like thoughtfully arranged game sprites. Sharp unfiltered edges throughout. Avoid soft bloom, blurry scan lines, a big purple backdrop, vector linework, and smooth painterly gradients. Violet only in the narrow central trajectories.

#### B · 暗室铜版解剖与琉璃秘仪

A darkroom copperplate etching and finely drawn anatomical atlas in the spirit of a forbidden 16th-century folio. Ink-black ground. Define the glass, bone, sigils, mysterious mechanisms and heart talismans with engraved fine silver-white and aged ivory lines, delicate packed crosshatching and ample deep black untouched by ink. Heart talismans have a refined schematic engraving rhythm with no exposed flesh. Keep the image largely achromatic. Only the flowing scarlet liquid, very fine stamped gold halos above the vessels and deep violet energy gain spot colors. Cool, austere, exceptionally fine and poised. Foreground forms separated by measured engraved white accents and black space. No parchment background, text, pixelation, painterly modeling, or faux 3D.

#### C · 暗黑手绘圣物箱与厚玻璃工艺

High-craft 2D dark-fantasy matte hand painting of medieval apothecary relic cabinets. Both jars are irregular very thick hand-blown glass with optically convincing curved edges, subtle trapped bubbles, transparent interior and lovely layered refraction. Gather tactile weathered bone, etched oxidized brass fittings, and legible small vessels of several profiles inside. The crimson flows are clear vivid translucent ruby-red, the pools rich and dark with lit submerged relics showing through. Stone nearly disappears in a dim cellar. Restrained warm edge light reveals aged materials, with visible painted brush texture on hardware and the dark stone. Visually rich and brooding with dry, controlled surfaces. Elegant sacred artifacts, cool white sigils. No wet-looking flesh, grease, photoreal 3D rendering, stark monochromatic line drawing, or modern device panels.

#### D · 圣堂彩窗与熔金血仪

Backlit Gothic cathedral stained glass, pure flat 2D with bold black lead cames and extremely crisp hard edges. Transform EVERY visible object into an iconic geometry of panel-cut glass: large clear or smoky bottle panes outlined in black lead, angular ruby heart icons with pulse-shaped rays, segmented red streams, ivory bone silhouettes and radiant pure white geometric sacred emblems. A boundary between deep crimson and transparent smoky panes marks the liquid level and inset gold glints reveal relics underneath. Molten gold seams and a few small facets originate close to the hearts or in the joints, accented by scarlet and amethyst leaded arcs crossing the center. Dramatic cutouts of backlight against vast near-black fields. Concentrate detail into bold distinct silhouettes, spare geometric patterns and visual rhythm; the image feels like a sacred rite being played through a window. No soft brushwork, rounded 3D reflections, line-art hatching, or pseudo medieval text.
