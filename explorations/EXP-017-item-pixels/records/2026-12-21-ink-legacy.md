---
title: 第一幕 r2 旧物补绘 · 14 件容器与 3 件圣物
kind: record
subtype: review-board
status: 已完成
review: 不适用
updated: 2026-12-21
summary: 第一幕 17 件旧物的原寸审图、分层源件、接入图集、试刃付血前后与战斗图条验证。
recent_change: 补齐第一幕 17 件旧物，向总控交付 40 条 WebP，复测两种环境下的血腔、转向入口和试刃满血转面。
change_record: docs/development/tasks/T-079-item-pixels/task.md
---

# 第一幕 r2 旧物补绘 · 14 件容器与 3 件圣物

[原寸审图](ink-legacy.png)　·　[模型整板](ink-legacy-models.png)　·　[接入图集](../prototypes/ink-depth/series/legacy/legacy-plates.json)　·　[内嵌贴图的 Blender 文件](../prototypes/ink-depth/series/legacy/legacy.blend)

## 背景与固定输入

第一幕 r2 的旧物另用一套模型。T-076 转交补绘，T-079 按用户已采纳的[物品墨绘简模基准](../../../docs/development/tasks/T-079-item-pixels/records/2026-12-21-art-baseline.md)制作。先看试刃里的破甲骨锥皿，以及听潮里的深渊骨爪和沉底血祭碑。心脏沿用[原方案](2026-12-21-ink-hearts.md)。

分支从 `f1e69b4` 继续，沿用 `105298f` 的[原 56 件](2026-12-21-ink-library.md)规格。只读 `D:/bloodletting/prototypes/first-act/release-20261221-r2/dist/public/index.html` 的卡表和原器形。输入 SHA-256 为 `def20e25cea007e59688a4a27918375c720ca52dc9b2d47a084963663747877e`。原图鉴、共享页面、血流和玩法未改动。

## 执行过程与登记明细

![17 件满腔模型与圣物](ink-legacy-models.png)

[墨线与材质](../prototypes/ink-depth/series/legacy/ink.cjs)按每格 100 单位绘制矢量轮廓、切面反光、局部刻线和血窗。每件分 3 至 4 层，给前后遮挡部位单独设深度、厚度与侧壁。[构建脚本](../prototypes/ink-depth/series/legacy/build.cjs)沿用[轮廓切边](../prototypes/ink-depth/series/library/relief.cjs)及[格口装配](../prototypes/ink-depth/series/library/build.cjs)，从同一模型生成战斗和检视图条。

| 可编辑原稿 | 对应器物 |
| --- | --- |
| [试刃与听潮](../prototypes/ink-depth/series/legacy/encounters.cjs) | VSL-0009 破甲骨锥皿、VSL-0012 深渊骨爪、RLC-0003 沉底血祭碑 |
| [单格器皿](../prototypes/ink-depth/series/legacy/cabinet.cjs) | VSL-0001 至 0004 分流血刃杯、凝血护盾杯、斜嘴导流皿、震响碎铃杯。VSL-0008 嗜血獠牙杯、0010 漫溢血晶瓶、0011 血壁琥珀杯 |
| [双格器皿](../prototypes/ink-depth/series/legacy/wide.cjs) | VSL-0005 至 0007 重击骨锤、圣坝壁垒缸、倾渊浊罐。VSL-0013 沉渊血锚、0014 回心血泵 |
| [圣徽与戒律盘](../prototypes/ink-depth/series/legacy/relics.cjs) | RLC-0001 洁净圣徽、RLC-0002 干涸戒律盘 |

[图集](../prototypes/ink-depth/series/legacy/legacy-plates.json)共 2,778,327 字节，SHA-256 为 `84fd0cfe83a0820f63176992742195d7c3cdb7d1cde85a949001dbe4563b4362`。按完整 ID 取值，图片都是不含网址前缀的 WebP base64。

| 字段 | 使用方式 |
| --- | --- |
| `rack[0]` | 正摆。单格 54 × 108，双格 108 × 108。上空下满，圣物两帧相同 |
| `rack[1]` | 仅上述五件双格器皿提供。顺时针转向，54 × 216，接血口重新安装于上方 |
| `orbit` | 每件 19 帧，自上而下 −27° 至 +27°，步长 3°。单格每帧 108 像素见方，双格 136 像素见方 |
| `full` | 仅 VSL-0009 提供。付血后改用满腔图条，保持角度索引不变 |

## 实际结果与证据

![试刃付血前后与容器、圣物原寸对照](ink-legacy.png)

- [图条检查](../prototypes/ink-depth/series/legacy/check.cjs)核对 17 个完整 ID、22 条战斗图与 18 条检视图。14 件容器共 19 种摆向，每种在干燥和浸水下各检查 55 档。上沿入口与格心对齐，轮廓不变、可见增红量递增、释放复位一致。半满相对满腔为 44.20% 至 53.19%，第 49 档为 86.22% 至 90.52%。三件圣物各档无变化。
- 试刃的空、满两条图各有 19 个不同姿态。同角度付血前后逐像素透明度一致，全部角度可见增红。听潮的骨爪前指遮住部分玻璃，在 54 像素下半满主要看下缘与指缝。祭碑红石是固定镶嵌，无接血口或蓄血变化。
- [断网 Chromium 审图](../prototypes/ink-depth/series/legacy/board.cjs)使用原[液面绘制](../prototypes/ink-depth/series/liquid.js)，解码全部 40 条 WebP，复测两种环境、所有档位及复位。图集和审图板各生成两次，文件分别逐字节一致。
- [模型导出](../prototypes/ink-depth/series/legacy/models.cjs)与[Blender 脚本](../prototypes/ink-depth/model.py)共用本批分件和贴图。[重开检查](../prototypes/ink-depth/series/legacy/verify.py)确认 17 张贴图已打包，58 个网格均有 UV、封闭边和正体积，共 205,884 个三角面。另在临时目录复建首五件、新三件和上一批 48 件，逐组对比顶点、面、UV 与摆位，均与各自原件一致。

## 局限与下一步

T-076 负责共享页面的接入和整体验证。建议在听潮的正式背景和水线下再看骨爪半满及祭碑红石。图条全解码约 18.4 MiB，未计页面缓存。Blender 供分件查看与编辑，图集自动构建使用矢量原稿和参数，直接改 Blender 不会回写原稿。

在 `prototypes/ink-depth/series/legacy/` 下运行。实测 Node.js 24.13.1、sharp 0.35.5、@napi-rs/canvas 0.1.100、Playwright 1.62.1、Chromium 与 Blender 4.5.5。可用 `CHROMIUM` 指定执行文件。首条命令校验本地 r2 输入，省略路径即可使用脚本内固定清单。设置 `VECTORS` 为临时目录可另存分层 SVG。

```powershell
node build.cjs D:/bloodletting/prototypes/first-act/release-20261221-r2/dist/public/index.html
node check.cjs
node board.cjs
blender --background --factory-startup --python-exit-code 1 --python ../../model.py -- --legacy
blender --background legacy.blend --python-exit-code 1 --python verify.py -- --sheet
```
