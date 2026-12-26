---
id: T-006
title: 四款游戏实机图驱动的双瓶像素美术对比
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: Codex
updated: 2026-12-09
stage: 概念图交付
summary: 从共享调研库八张实机截图提取四种像素美术表现，生成 Bloodletting 双瓶对战概念图。
recent_change: 迁入美术工作区的新目录并同步历史路径，保留原任务、图片及其来源关系。
baseline: ff032bd
branch: main
change_record: docs/development/tasks/T-014-art-workspace-and-agent-workflow/task.md
---

# T-006 四款游戏实机图驱动的双瓶像素美术对比

## 目标与范围

沿用[第一轮双瓶场景](../T-004-four-art-directions/task.md)，按四款真实游戏截图中的像素、配色、材质和信息层次，各生成一张原创横屏概念图。成图现归入 S01、S02 和 S10 风格卡。方向采纳待用户审阅。 [美术风格卡](../../../../workspaces/audiovisual-interaction/art/style-cards/README.md)

## 输入与依赖

通过[共享调研库只读入口](../../../research/gameplay-library-ref.md)查看原图。下表截图路径相对于 `D:/yanzhou/docs/research/gameplay-library/games/evidence/`。逐张核对实机素材后，把观察转写为文字提示词，交给内置 ImageGen 分别生图。

| 来源 | 逐张查看的实机图 | 转化到双瓶画面 |
| --- | --- | --- |
| 《古神的炼金术》 · 紫黑秘仪 | `G-025-alchemortis/02-alchemy-workspace.jpg`、`G-025-alchemortis/03-combat-feedback.jpg` | 紫黑大留白，靛紫的低亮度边饰，薄荷绿与象牙色高光。交锋轨迹采用亮头、锯齿拖尾和断续火星。 |
| 《掠宝旅团》 · 冷石琢面 | `G-024-lootbound/02-inventory-aura-hover.jpg`、`G-024-lootbound/04-guardian-combat-feedback.jpg` | 背包与战斗图都使用冷灰、烟青和少量旧金。将石质斜切面和分块阴影转成底座与厚瓶肩，让红液成为高饱和焦点。 |
| 《回弹深渊》 · 地牢轨迹 | `G-021-ricochet-abyss/01-bounce-aim-and-layout.jpg`、`G-021-ricochet-abyss/03-combat-trigger-and-grade.jpg` | 低饱和灰绿方砖、深黑边缘、亮点组成的瞄准折线。转成同屏红紫虚线、离散菱形点和中心转折标记。 |
| 《Rogues & Fate》 · 铆钉与皮革 | `G-023-rogues-and-fate/01-dual-board-and-rewards.jpg`、`G-023-rogues-and-fate/03-cooldowns-and-combat.jpg` | 凹陷物件槽、划伤金属和棕色底材。转成带铆钉的双瓶控制台，以定位托架、液位刻度和小段亮刻线表达物件状态。 |

## 完成条件与进度

- [x] 核对四款游戏各两张实机图，登记观察与转化。
- [x] 交付四张独立可解码的 PNG，原始尺寸均为 1672 × 941 像素，接近 16:9。
- [x] 逐张目检双瓶、心脏液流、透明器皿、骨器、圣徽、浸没发光器物和红紫交锋轨迹。
- [x] 登记最终提示词。

## 过程记录

- `npm run check` 通过，23 项测试全部通过。
- [E · 《古神的炼金术》｜紫黑秘仪](../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/assets/e-occult-ink-and-copper.png)。紫黑留白最多，珊瑚红弹头和薄荷色玻璃边缘形成冷暖对照。
- [F · 《掠宝旅团》｜冷石琢面](../../../../workspaces/audiovisual-interaction/art/style-cards/s02-cold-stone-pixel/assets/f-stone-and-faceted-glass.png)。复生成后石底更暗，冷色瓶壁与石座的大切面清楚，红紫轨迹在画面中央明确交汇。
- [G · 《回弹深渊》｜地牢轨迹](../../../../workspaces/audiovisual-interaction/art/style-cards/s02-cold-stone-pixel/assets/g-dungeon-trajectory.png)。中部留白最大，分段菱形弹道与折点在低对比灰绿地牢中最醒目。
- [H · 《Rogues & Fate》｜铆钉与皮革](../../../../workspaces/audiovisual-interaction/art/style-cards/s10-riveted-leather-console/assets/h-iron-and-leather-console.png)。铆接框、瓶内托架、液位刻度和局部白色刻线让画面更像一套可操作的炼金设备。

### 实际提示词

使用以下共用段与对应风格段生成 E、G、H。F 使用本节末尾的完整提示词。

#### 共用段

Generate a single wide 16:9 full-bleed ORIGINAL 2D strategy roguelike gameplay screen concept for Bloodletting, dark alchemical hydraulics. Aim for an authentic pixel-art in-game screenshot with a consistent pixel grid, legible sprites as game pieces, and a playable scale, framed with breathing room. Straight-on front elevation with two large clear glass blood vessels facing each other left and right. Each vessel has exactly one suspended crimson pumping heart immediately above its mouth, pouring a bright narrow vertical blood stream into its own vessel. Within BOTH vessels keep 4-6 clearly separate modules: peculiar clear glass laboratory wares, one ivory bone instrument, a bright white holy seal, and a brightly lit relic visibly submerged below the dark red liquid surface. Independently vary the silhouettes of the two bottles and how their modules are distributed. At least one vivid scarlet and one deep violet energy trajectory visibly cross in the open central battle lane. Use tiny in-world game information marks only where the direction below calls for them. No characters, readable writing, copied game assets, real-world branding, watermarks, poster typography, film grain, bloom-heavy art, or blurry scanlines.

#### E · 《古神的炼金术》｜紫黑秘仪

An occult 2D pixel game with a deliberately restricted, strong color ramp. The field is almost uniform warm ink black like #190f18. Place each silhouette in a sparse ritual alcove made of dark aubergine and iris-blue ornamental lines, mostly confined to the margins. Use coral and pale apricot for hot copper edges and blood glints, mint verdigris and ivory only for the cold glass facets and bone. Treat the two jars as pixel clusters with thick irregular highlights and flickering stepped projectiles made of a bright tip and a jagged fading trail. Give the left bottle a low balloon body with a narrow lip and right bottle a cylindrical neck and pear-shaped bottom. Arrange little icon-like vessels inside as if each is a prized inventory sprite, leaving clear gaps. Original rootlike accents, flat silhouettes, sharp raw individual pixels, narrow palette. Resist grand brass architecture or a saturated purple wash.

#### G · 《回弹深渊》｜地牢轨迹

Bleak, gameplay-first, small-grid pixel art in mostly soot black and smoky gray-green. The two vessels are compact, simple silhouette sprites treated as bright interactive instruments in a near-dark rectangular instrument chamber. Put low contrast modular cracked basalt tilework on the back wall and on a shallow floor strip; almost-black margins. Use crisp two- or three-value dither only in shadow patches. Left flask a tall pharmacy bell, right a smaller hexagonal retort, interiors carefully separated with cream edge pixels and dim blood surface. Make the red and violet crossfire the defining hook: chains of discrete sharp lozenges and dashed bent segments through the empty middle, a clearly legible change of direction at a single small ring marker, nearly white shot heads with scarlet and deep violet colored trails. Two very small warm pin lights embedded in the stone. Leave generous negative space, like a tactical preview paused at the moment of launch. No clutter of stats or large emblems outside the glass. No painterly torches or hazy ornate scenery.

#### H · 《Rogues & Fate》｜铆钉与皮革

Dense tactile dark fantasy pixel art, with the feel of an old equipment board constructed from scuffed cast iron, brushed gray stone, reddish brown hide and charcoal cloth. Build TWO ORIGINAL recessed hydraulic stations across the screen within a shared asymmetric riveted chassis. Each glass bottle is the station's large open viewport (left a faceted sloping carafe, right a double-shouldered round flask). Leave transparent open areas. In each bottle, set two or three short rails or clamps for compact independent object sprites, a segmented liquid-level gauge etched into the outside of the glass, and a few tiny horizontal off-white charge ticks close to active objects. Put subdued red/brown brackets and slate metal joins around the edges, distinctly separate from the contents. Put short bright scarlet and violet impact tracks with crisp pixel stars across the exposed middle gap. Compartments feel tactile and inset, glowing objects feel active in a dark mechanical cabinet. Clean sharp pixel rendering, no portrait panes, inventory grid, genre-standard health bar or text.

#### F · 《掠宝旅团》｜冷石琢面

One original Bloodletting 16:9 landscape 2D in-game battle screen concept. Use high-craft crisp pixel art, matte, with bold facets and clear stepped highlights like carved stone fantasy game sprites. Straight-on front elevation. Two large transparent vessels with different silhouettes, a broad square-shouldered bottle at left and a tall chamfered oval at right, on heavy beveled basalt bases. Exactly two original red beating hearts, fixed overhead, each pouring a continuous bright ruby stream into the open mouth directly below. Inside BOTH glass vessels, clearly separated small transparent distillation wares, carved ivory-white bone instruments, a glowing paper-white holy sigil, and an illuminated relic submerged visibly in the dark ruby pool filling the lower third. Center is an empty combat lane: two trajectories visibly CROSS at the center to make an X, a scarlet bolt travels from lower-left to upper-right and a violet bolt from lower-right to upper-left, with a tiny spark at the intersection. Very dark matte charcoal/slate/petrol forge backdrop, with only subtle blue-green shaped planes and limited light on the glass. Matte chiseled stone, slate-gray bevels and a few square ochre-brass fittings, large deliberate pixel color planes, low visual noise, grounded mineral craft, muted moss-gray stone under cast blue-green shadows, largely dark. No waterfall or bright sky. Limited small teal and ochre indicators. An uncluttered gameplay view, no portraits, no text, no logo, no blur, no fuzzy scanlines. Composition fills a wide 16:9 screen with margin at the top.
