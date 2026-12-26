---
id: T-008
title: Pinterest 看板驱动的单心脏血瓶像素概念图
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: Codex
updated: 2026-12-09
stage: 概念图交付
summary: 下载 Bloodletting Pinterest 看板的 11 张参考原图，用固定单心脏滴血场景对比五种像素美术方向。
recent_change: 迁入美术工作区的新目录并同步历史路径，保留原任务、图片及其来源关系。
baseline: ff032bd
branch: main
change_record: docs/development/tasks/T-014-art-workspace-and-agent-workflow/task.md
---

# T-008 Pinterest 看板驱动的单心脏血瓶像素概念图

## 目标与范围

用同一段描述生成五张 Bloodletting 像素游戏概念图。每张图以一个悬挂的解剖式心脏、一只敞口玻璃血瓶和两者之间的血滴为焦点。源图和成图现归入 S01、S05、S06、S07、S08 风格卡。视觉方向待用户审阅。 [美术风格卡](../../../../workspaces/audiovisual-interaction/art/style-cards/README.md)

## 输入与依赖

[Bloodletting Pinterest 看板](https://www.pinterest.com/shengchendemc/bloodletting/)公开页列出 11 张图。依看板显示顺序编号，下载其发布的原尺寸图像。用内置 ImageGen 分五组实际传入下列原图，各组同时传入同一共用段及对应风格段。

| 本地参考 | 尺寸（像素） | 观察 | 来源 |
| --- | --- | --- | --- |
| [pin-01.jpg](../../../../workspaces/audiovisual-interaction/art/style-cards/s05-red-black-sigil/references/pin-01.jpg) | 736 × 736 | 黑底、居中红色旋纹与浅灰细线 | [Pinterest 原图](https://i.pinimg.com/originals/9c/fd/16/9cfd1616158ca7887c2877d77d31e40b.jpg) |
| [pin-02.jpg](../../../../workspaces/audiovisual-interaction/art/style-cards/s06-glitched-archive/references/pin-02.jpg) | 1224 × 1632 | 暗红网点与横向画框 | [Pinterest 原图](https://i.pinimg.com/originals/5c/cf/ab/5ccfab8e01fb1f47c0d1a18ca50666d7.jpg) |
| [pin-03.jpg](../../../../workspaces/audiovisual-interaction/art/style-cards/s06-glitched-archive/references/pin-03.jpg) | 1200 × 1600 | 大色块、信号红与橙黄亮点 | [Pinterest 原图](https://i.pinimg.com/originals/df/e3/78/dfe378bc1105caaff449ef8ff8c85380.jpg) |
| [pin-04.jpg](../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/references/pin-04.jpg) | 1080 × 1447 | 黑白排线与局部红色轮廓 | [Pinterest 原图](https://i.pinimg.com/originals/59/c3/03/59c3032423e6dc0da3379ac48d62a907.jpg) |
| [pin-05.jpg](../../../../workspaces/audiovisual-interaction/art/style-cards/s06-glitched-archive/references/pin-05.jpg) | 1080 × 1920 | 高饱和红色细框与深黑留白 | [Pinterest 原图](https://i.pinimg.com/originals/c6/e9/22/c6e9228067c8125e2d1b27a320cdbd75.jpg) |
| [pin-06.png](../../../../workspaces/audiovisual-interaction/art/style-cards/s07-organic-instrument/references/pin-06.png) | 640 × 1584 | 蓝灰底、酒红外轮廓、肉粉和珊瑚红阶梯明暗 | [Pinterest 原图](https://i.pinimg.com/originals/c5/97/90/c597902f203c045d3d27a91d73a11d94.png) |
| [pin-07.jpg](../../../../workspaces/audiovisual-interaction/art/style-cards/s05-red-black-sigil/references/pin-07.jpg) | 1440 × 1920 | 红黑剪影与外扩尖角 | [Pinterest 原图](https://i.pinimg.com/originals/1a/7f/6d/1a7f6d0cf82097d8f24a111598868ab5.jpg) |
| [pin-08.png](../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/references/pin-08.png) | 896 × 1344 | 旧纸白细线、哥特花角与少量朱红 | [Pinterest 原图](https://i.pinimg.com/originals/69/38/3d/69383d7fb3c0966475ba34bdced6d6f2.png) |
| [pin-09.jpg](../../../../workspaces/audiovisual-interaction/art/style-cards/s06-glitched-archive/references/pin-09.jpg) | 1440 × 1800 | 灰绿网点与老屏幕质感 | [Pinterest 原图](https://i.pinimg.com/originals/04/b0/c1/04b0c1a6c5b00bcabfdee577fe374ced.jpg) |
| [pin-10.jpg](../../../../workspaces/audiovisual-interaction/art/style-cards/s08-candlelit-pixel/references/pin-10.jpg) | 1024 × 1024 | 炼金室暖光、木台与靛紫阴影 | [Pinterest 原图](https://i.pinimg.com/originals/96/32/42/96324261f875b95048842b209c9d85fe.jpg) |
| [pin-11.png](../../../../workspaces/audiovisual-interaction/art/style-cards/s06-glitched-archive/references/pin-11.png) | 1080 × 1782 | 窄红线、琥珀刻度与闪断像素 | [Pinterest 原图](https://i.pinimg.com/originals/da/13/a7/da13a74611567f8d34f1cfc07fa61bba.png) |

## 完成条件与进度

- [x] 下载看板列出的全部 11 张原尺寸参考，并逐张解码核对。
- [x] 按五组参考和风格概括生成五张独立 PNG，统一使用下方场景描述。
- [x] 逐张核对一个心脏、一只开口玻璃瓶、对准瓶口的血滴、瓶底可见液位和近 16:9 构图。

## 过程记录

### 成图与风格概括

| 成图 | 实际传入的参考编号 | 风格概括 |
| --- | --- | --- |
| [红黑咒印](../../../../workspaces/audiovisual-interaction/art/style-cards/s05-red-black-sigil/assets/01-red-black-sigil.png) | 01、07 | 大面积煤黑，朱红断环和放射刻线衬出红边心脏。冷灰玻璃高光让血瓶从黑底里显出来。 |
| [故障档案](../../../../workspaces/audiovisual-interaction/art/style-cards/s06-glitched-archive/assets/02-glitched-archive.png) | 02、03、05、09、11 | 信号红、灰绿印刷网点和琥珀色刻度组成带干扰的监测画面。边缘横线把注意力引回居中的读数对象。 |
| [哥特版画](../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/assets/03-gothic-engraving.png) | 04、08 | 旧象牙白以像素排线刻出支架、心脏和玻璃。朱红集中在心脏、血滴及液面，留白接近纯黑。 |
| [血肉器械](../../../../workspaces/audiovisual-interaction/art/style-cards/s07-organic-instrument/assets/04-organic-instrument.png) | 06 | 蓝灰底配酒红粗轮廓，肉粉高光和珊瑚色卡扣让瓶身读起来像一件有机设备。 |
| [烛光炼金](../../../../workspaces/audiovisual-interaction/art/style-cards/s08-candlelit-pixel/assets/05-candlelit-alchemy.png) | 10 | 琥珀色侧光、靛紫阴影和暖木纹用较大的像素块塑造玻璃与心脏的体积。 |

五张成图均为 1672 × 941 像素。烛光炼金的第一版出现额外药瓶，复生成时改用画外暖光与空桌面，交付复生成版本。五张使用相同的构图指示，画面内主体占比、瓶形和支撑构件由各次生成决定。

本地 11 张参考和 5 张成图均可完整解码。`npm run check` 通过，23 项测试全部通过。

### 实际提示词

以下共用段与各自风格段一同提交，烛光炼金另附单瓶校正段。

#### 共用场景

> Bloodletting pixel-game concept. Front view, wide 16:9. One anatomical heart hangs above one open glass bottle and drips blood into it. The blood level is visible in the lower third of the bottle. Center the pair in the frame. Keep the scene simple.

#### 共用画面要求

> Create one original full-bleed image as a readable 2D video game scene. Render on a coherent low-resolution square-pixel grid, crisp hard pixels, selective dithering, clear silhouettes at thumbnail size. The clear gap and blood drip between heart and bottle should read at small scale. The heart and the bottle together occupy about two thirds of the image height. Use the supplied image(s) solely as visual style reference for this new scene: translate their palette, value structure, textures and visual rhythm. No typography, logos, watermarks, additional hearts or vessels, characters, split panels, or reused reference motifs or compositions.

#### 红黑咒印

> A severe black-and-scarlet ritual game scene. Use sooty near-black, two reds from deep carmine to hot vermilion, and sparse chalk-gray highlights. Borrow thin graven pixel strokes and radiating tension, expressed as abstract broken rings and angled scratch marks far behind the silhouette. Draw fat solid shadow clusters within the heart and crisp little diagonal highlight steps. The bottle stays transparent with red accents. Let near-black negative space dominate; keep the handheld-era pixel grid visible. Omit eyes, hands and tattoo imagery.

#### 故障档案

> A damaged clinical monitor rendered as 2D pixel game art. Use near-black, intense signal red, a few amber registration pixels and extremely muted gray-green. Fracture the negative space with sparse horizontal red dividers, isolated cropped telemetry ticks, clustered print dither and tiny broken scan edges. Treat the heart and bottle as a single live readout; their solid forms are foreground sprites in one continuous central view. Put glitch and dither density at the margins; maintain legible uninterrupted central shapes. No headings, letters, numbers or montage.

#### 哥特版画

> A Gothic black-and-aged-ivory pixel engraving with a single blood-red accent family. Use deliberate one-pixel hatching, stair-stepped contours and reserved paper-white chips where the heart vessels and bottle glass catch light. Use asymmetrical, fine ivory metalwork like an instrument stand and restrained sparse Gothic corner cutwork. Keep the void matte black. Red appears primarily in the heart shadow, drip and visible liquid, whose hard shape remains the sharpest red block. Original silhouette and border geometry.

#### 血肉器械

> An organic hardware game screen in chunky late-16-bit pixels. Use desaturated slate-blue and bruised violet-gray for the background, burgundy red for thick silhouette contours, subdued pink for flesh and sharp coral highlights. Borrow the visual grammar of molded organic UI and ridged red trims, expressed as a simple chitin-like cradle around the bottle base and two small ribbed clamps at the sides. Large opaque shade clusters, stepped glass speculars, and a transparent liquid-level silhouette. The well-spaced central object pair remains the whole concept. Leave corners open and quiet.

#### 烛光炼金

> A warm candlelit alchemy game scene in rich but controlled 16-bit pixel clusters. Use deep indigo and violet ambient shadows, warm walnut wood, amber specular pixels and a few dusky lilac reflections in the glass. A plain wooden bench and a shallow timber alcove are enough to convey the setting. Catch a little amber light on the heart and rim; preserve ruby red for the drip and liquid so the bottle is transparent and clear. The scene has local pools of hard pixel light, warm-cool depth and simple stepped edges. Keep the room sparse, with lighting sources implied off-screen.

#### 烛光炼金单瓶校正

> Single-vessel check: the central open blood bottle is the only vessel, only glass object and only prop in the entire frame. The wooden bench is completely empty to the left and right. Leave out shelves, side flasks, candles, flowers, container silhouettes, and any glass or ceramic props. Convey candlelight solely through warm light from an unseen source. Use clean, uncluttered space around the subject.
