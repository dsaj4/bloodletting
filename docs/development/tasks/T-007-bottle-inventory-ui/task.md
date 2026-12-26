---
id: T-007
title: 铜版像素风瓶形背包整备界面
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: Codex
updated: 2026-12-09
stage: 整备界面概念图交付
summary: 把用户参考图的银白蚀刻风格转化为双瓶像素游戏 UI，重点验证瓶内网格与拖放落位的可读性。
recent_change: 迁入美术工作区的新目录并同步历史路径，保留原任务、图片及其来源关系。
baseline: ff032bd
branch: main
change_record: docs/development/tasks/T-014-art-workspace-and-agent-workflow/task.md
---

# T-007 铜版像素风瓶形背包整备界面

## 目标与范围

交付一张供美术审阅的横屏整备界面概念图。以瓶身直接承载背包网格，用拖放中的器物表达占格、旋转入口和落位反馈。成果现归入 S01。 [银白铜版蚀刻卡](../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/README.md)

## 输入与依赖

- 用户附图提供暗底、蚀刻玻璃、悬挂心脏与红紫金专色。使用内置 ImageGen 进行参考图转化。
- [战前自由排阵与旋转](../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)与[战前实时预览、双瓶布局约束](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)提供界面状态和交互依据。
- [标准瓶](../../../../workspaces/gameplay-content/content/items/bottles/BTL-0001-standard-flask.md)提供己瓶 5×5 有效网格依据。

## 完成条件与进度

- [x] 保留近黑底、银白蚀刻瓶缘、红心脏、白圣物、紫电和液下金环，落实硬边像素风。
- [x] 目检左瓶网格为 5 列 × 5 行，确认为双格落点高亮，已摆放物品和空格仍可区分。
- [x] 核对底栏暂存仓、占格点阵、旋转提示、开战按钮与红色虚线路径。
- [x] 原始 PNG 可完整解码，1672 × 941 像素，接近 16:9。

## 过程记录

- `npm run check` 通过，23 项测试全部通过。
- [铜版像素风瓶形背包整备界面](../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/assets/pixel-etching-preparation.png)。
- 瓶颈保留为进液区，等距格线只绘在瓶腹与瓶底。底部液位层保留透明度，能看见浸没器物与格线。
- 玩家拖持 2×1 玻璃槽时，淡绿高亮只覆盖两格落点，红色虚线展示预计流路。右侧敌瓶降低亮度。底栏以暂存仓、`R` 旋转提示和开战按钮收口。
- 图面中的流速、血量数值、占格点阵和两侧陈列为概念示意。应用到游戏时以实际器物数据和规则计算驱动显示。静态画面只演示合法落位与流路，其他整备预览状态见规则 07。

### 实际提示词

Edit the attached reference into ONE polished wide 16:9 front-facing gameplay UI concept screenshot for the original dark alchemy strategy roguelike Bloodletting. Use the attachment as the style and motif anchor. Preserve the nearly black charcoal field, restrained symmetrical perimeter line frame, pale silver / bone-ivory engraved glass rims and stepped stippled hatch shading, the glowing red anatomical heart suspended directly above each bottle, clean white sacred crosses and two antique gold ring relics visible below the dark ruby fluid, and restrained violet static in the narrow gap between them. Translate EVERYTHING into genuine sharp 2D sprite pixel art, a unified low-resolution logical grid nearest-neighbor enlarged, stepped edges and a few carefully placed pixels in highlights. Avoid smooth photoreal glass, vector strokes, blurry scanning effects, heavy architecture, thick interface chrome. Favor black negative space and crisp small pale details. Reorganize the reference composition so a player can play this interface: show the prebattle arrangement screen during a drag, left player bottle larger and brighter, right opponent bottle slightly dimmer and read-only, each red heart immediately above its own bottle with small integrated blood and flow readouts next to it. Place both entirely above the bottom HUD. Keep plenty of visual distinction between the inner square cells and the engraved glass wall. The two bottles ARE the inventories, with a muted square-cell grid etched INSIDE each transparent bottle; no outside rectangular bag. The left bottle's playable rectangle is exactly FIVE columns and FIVE rows of equal square cells contained below the shoulders; the neck and curved shoulders are outside the playable rectangle, with room in the glass contour to fit the five-by-five. Make the left grid very obvious and useful, with 6 clear EMPTY squares and only a few sprites. Individually recognizable single-cell ivory bony components and luminous white sacred cross, 1x1 miniature silver flask, and horizontally long rectangular 2x1 glass troughs. Each sprite has its footprint, with clear bounding edges lying on the actual grid lines. DO NOT place a whole skeleton in a bottle. Dark red transparent pool in the bottom row and part of row above, make the grid and two small antique gold rings still visible through the liquid. Main focal interaction: a prominent pixel mouse pointer overlapping the edge of a ghosted pale glass 2x1 horizontal trough preview that snaps to exactly two side-by-side previously empty squares in the upper-middle of the LEFT grid. Outline precisely those two legal target cells in MUTED PALE MINT with translucent green fill that leaves the underlying square line visible. A few small scarlet dashes show the falling blood preview from the neck to the mouth of the trough and continued falling path in an adjacent free column, behind rather than over the placement indicator. Opponent grid and ghosted violet static visually recessed behind the operation. Below both bottles add only a compact 4-position STASH tray, not a second inventory board, with two silhouetted spare sprites paired with their tiny grid footprint dots, and a single clear START BATTLE button at bottom right. Along the tray include the readable small keycap R and the word ROTATE. A short top caption PREPARE. All three labels should be small restrained bitmap lettering. Clear usable spacing, crisp archeological print palette, charcoal and off-white with scarce ruby, violet and antique gold. This is a screenshot of an in-game state, no multi-panel sheet, mockup perspective, titles, character art, logos or watermarks.
