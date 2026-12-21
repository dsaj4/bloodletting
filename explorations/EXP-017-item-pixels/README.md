---
title: 器物像素形态与 2D 渲染探索
kind: proposal
subtype: exploration
status: 探索中
review: 待审阅
updated: 2026-12-21
summary: 《退潮时分》物品墨绘简模基准、56 件图鉴、第一幕 r2 旧物补绘及心脏暂缓决定。
recent_change: 补齐第一幕 14 件旧容器与 3 件圣物，交付 54 像素审图、试刃付血前后转面、图集和内嵌贴图的模型。
change_record: explorations/EXP-017-item-pixels/records/2026-12-21-ink-legacy.md
---

# EXP-017 器物像素形态与 2D 渲染探索

**[第一幕 r2 · 17 件补绘](records/2026-12-21-ink-legacy.md)**　·　[同格审图与试刃](records/ink-legacy.png)　·　[满腔模型](records/ink-legacy-models.png)　·　[Blender 源件](prototypes/ink-depth/series/legacy/legacy.blend)　·　[接入图集](prototypes/ink-depth/series/legacy/legacy-plates.json)

**[心脏造型提案与暂缓决定](records/2026-12-21-ink-hearts.md)**　·　[三套方案对照](prototypes/ink-depth/hearts/index.html)　·　[正面稿](records/heart-proposals.png)　·　[战斗定帧](records/heart-compare.png)

**[正式物品美术基准 · 2026-12-21](../../docs/development/tasks/T-079-item-pixels/records/2026-12-21-art-baseline.md)**　·　[八件正样](records/ink-eight.png)

**[物品图鉴 · 全 56 件](prototypes/ink-depth/series/library/catalog.html)**　·　[独立试玩](prototypes/ink-depth/series/library/index.html)　·　[战利品 · 32 组](prototypes/ink-depth/series/library/loot.html)　·　[48 件新作整板](records/ink-48.png)　·　[实战](records/ink-library-fight.png)　·　[源件、图条提取与复测](records/2026-12-21-ink-library.md)

**[战利品预览 · 五组三选一](prototypes/ink-depth/series/loot.html)**　·　[首屏](records/ink-loot.png)　·　[展开铭牌](records/ink-loot-plaque.png)　·　[预览与复测记录](records/2026-12-20-ink-loot.md)

**[母鹈鹕、双钟与双灯 · 新器开战](prototypes/ink-depth/series/index.html)**　·　[三件分层模型](records/ink-siblings-model.png)　·　[八件审图](records/ink-eight.png)　·　[同格对照](records/ink-siblings-grid.png)　·　[实战与源件](records/2026-12-20-ink-siblings.md)

**[修订五器 · 标题左上角切换](prototypes/ink-depth/series/index.html)**　·　[功能对照](records/ink-function.png)　·　[量产样张](records/ink-standard.png)　·　[制作与验证](records/2026-12-20-ink-standard.md)

**[美术基准采纳前评估](records/2026-12-20-art-review.md)**　·　[五种画法同格对照](records/ink-comparison.png)　·　[三档血腔](records/ink-fill-review.png)　·　[转向接血口](records/ink-ports.png)

**[墨绘五器 · 开战](prototypes/ink-depth/demo/index.html)**　·　[实战](records/ink-live.png)　·　[释放与浸水](records/ink-live-release.png)　·　[整备](records/ink-live-turned.png)　·　[第八轮验证与重建](records/2026-12-20-ink-live.md)

**[墨绘器物志 · 灯与鲸](prototypes/ink-depth/index.html)**　·　[五器同览](records/ink-five-group.jpg)　·　[五件同瓶](records/ink-five-jar.png)　·　[浸水对照](records/ink-five-battle.png)　·　[第七轮审图与源件](records/2026-12-20-ink-five.md)

第六轮　·　[钟、斧与蟹](records/ink-trio.jpg)　·　[半满](records/ink-half.jpg)　·　[素模](records/ink-mesh.jpg)　·　[瓶内实寸](records/ink-battle.png)　·　[审图记录](records/2026-12-20-ink-depth.md)

**[五器开战 · 独立试玩](prototypes/battle/index.html)**　·　[三维器物志](prototypes/foundry/index.html)　·　[实战截图](records/battle.png)　·　[五件合照](records/five.jpg)　·　[第五轮审图与重建](records/2026-12-20-battle.md)

第四轮　·　[三件合照](records/foundry.jpg)　·　[血腔九格](records/chambers.jpg)　·　[86 px](records/foundry-86.png)　·　[62 px](records/foundry-62.png)　·　[审图与源件](records/2026-12-20-foundry.md)

[第三轮 · 五件木刻检视](prototypes/reliquary.html)　·　[两件新作对照](records/lamp-crab.gif)　·　[86 px 浅浸](records/bottles-86.png)　·　[62 px 半浸](records/bottles-62.png)　·　[第三轮审图](records/2026-12-19-bottles.md)

第二轮　·　[三件转面](records/turntable.gif)　·　[背包](records/rack-3d-86.png)　·　[瓶内](records/whale-3d-62.png)　·　[审图](records/2026-12-19-reliquary.md)

[首轮 · 二维轮廓](prototypes/index.html)　·　[同瓶预览](records/axe-86.png)　·　[半浸对照](records/whale-62.png)　·　[审图](records/2026-12-19-review.md)

## 目标与核心假设

小丧钟、断桅斧、母鹈鹕、鲸落分别占一格、横两格、竖两格、横三格。改变外轮廓、像素密度和刻线后，哪些特征能在小尺寸和玻璃后保留下来？原版取自 [T-079](../../docs/development/tasks/T-079-item-pixels/task.md) 指定的 T-076 固定试玩 `7bea36b97d487c83`。

保留 `prototypes/` 内的相邻文件，双击相应 HTML 即可，无需联网、安装依赖或启动工作台。看实寸时建议浏览器缩放 100%。

### 新器开战 · 母鹈鹕、双钟与双灯

在[离线试玩](prototypes/ink-depth/series/index.html)点“新器开战”。两钟满后，点左边的小丧钟或右边的浮标钟，观察母鹈鹕的[左](records/ink-siblings-left.png)、[右](records/ink-siblings-right.png)择食提示。点“先行整备”可旋转和试流。标题左上切回修订五件，下方“原画对照”沿用同一开局。

### 第八轮 · 墨绘五器实战

在[独立 Demo](prototypes/ink-depth/demo/index.html) 的标题页点“五器开战”进入第一幕首战。按住右键看词条，金边亮起后左键释放。先等蟹、灯、钟三件都亮，再依次点蟹、灯、钟，斧满后补击。想观察鲸落蓄满，可让上游三件保持满腔。

“先行整备”可改摆位、右键旋转并试流。“原画对照”用相同五件重开原画版。普通版是可单独打开的离线 HTML，本机完整音库版为同目录 `play.html`。

### 第六、七轮 · 墨绘与厚度

在[检视页](prototypes/ink-depth/index.html)横拖转面，切“素模”看真实厚度。点器物进入大图，再点可放大拖看。按 Esc 返回。“逐件对照”可并排看前版精模、纯平墨绘和墨绘加厚。

“灯与鲸”展示新增两件。“五器同览”可同步转动本瓶五件。打开[五件简模](prototypes/ink-depth/ink-depth.blend)时请保留同目录的 `art/`。第六轮的三件版保留在 `e7a9462`。

“瓶内实寸”用第五轮战斗页绘制的定帧对比三种画法。点任一件放大格内像素，切血量和底水时保留焦点。选“浸至鲸”或“浸至灯”，可分别看水线经过长血囊和梨形灯胆。窄屏原位切换画法。

### 第五轮 · 五器开战

打开[独立战斗版](prototypes/battle/index.html)，点“五器开战”进入第一幕首战。待金边亮起，左键点器物释放，按住右键可查看容量和效果。试着先等钟、蟹和长灯都亮起，再依次点蟹、灯、钟，斧满后补击。

“先行整备”可调整摆位、右键旋转并试流。“原画对照”可用相同开局查看现行器物画法。页面沿用原有敌人、战斗引擎、流路和战利品。带完整声音资源的本地版为同目录下的 `play.html`，重建方式见[第五轮记录](records/2026-12-20-battle.md)。

### 第四、五轮 · 三维实物与血腔

暂缓统一色系和风格，先看器物质量和血腔特色。检视页使用 Blender 离线渲染的正面和转面图。

- 横拖任一件可转面。点一下打开大图，按左右键转动，点放大镜后拖动查看细节。按 Esc 返回。
- “血腔对照”纵向比较空腔、半满和蓄满。点十五格中的任意一格，可打开对应器物和液位。
- “瓶内实寸”保持格位、血量和底水相同，左瓶为第三轮木刻，右瓶为五件三维精绘。可看 [62 px 半满](records/five-62.png)和 [86 px 蓄满](records/five-86.png)。
- 在检视页内下载半满模型，或直接打开 [长灯](prototypes/foundry/lamp.blend)、[寄居蟹](prototypes/foundry/crab.blend)、[断桅斧](prototypes/foundry/axe.blend)、[小丧钟](prototypes/foundry/bell.blend)及[鲸落](prototypes/foundry/whale.blend)。

### 第三轮 · 双瓶对照

打开 `reliquary.html`，默认显示鲸油长灯和五件同瓶的浅浸效果。点瓶中部的白瓷寄居蟹可检视螺壳、钳口和腹腔。

点“双瓶对照”，左侧看试玩原版，右侧看木刻精绘。窄屏上下排列。两瓶共享血量、格宽与水线。浅浸淹至底排中线，半浸淹至整瓶格区中线，选另一件时水位不动。点 × 或按 Esc 返回检视。

### 第二轮起 · 转动时看厚度，静置时认形

用户希望兼顾空间感和《Dungeonbound》的小图清晰度。第二轮的三件模型与第三轮的两件共用以下操作。

- 拖动大图或按方向键转动，也可以点“自动旋转”。双击大图、按 Home 或点“复位”回到初始朝向。
- 在“明暗块面”和“木刻精绘”之间切换，保持模型、角度和血量相同。“原版”为取自固定试玩的静帧。
- 背包把新画法与原版按相同格宽试排，点任一件可检视。瓶内显示当前版本，水线独立于腔内血量。两种实寸场景均保留器物静置朝向。

### 首轮 · 四件器物的二维轮廓

| 想看什么 | 操作 |
| --- | --- |
| 先认形 | 选择器物，在“轮廓”下开“剪影”。原版、甲、乙占格一致。 |
| 再看细节 | “像素密度”固定甲或乙，对比每格 27 和 54 像素。“刻纹”固定器形和密度，对比块面与排线。点放大图可翻看三幅，方向键切换，Esc 关闭。 |
| 最后回瓶里 | 切 86 或 62 像素格，点瓶内任一件切换焦点。腔体选空腔、半满、蓄满，底水另选无底水、半浸、浸没。窄屏用图上方三键原位切换。 |

## 已知结论与未决问题

用户确认首轮保留骨白木刻气质。实看时，钟口和斧刃在粗像素下仍能辨认，长喙和肋间红腔更依赖留白。各件取舍与局限见[审图记录](records/2026-12-19-review.md)。

第二轮[审图记录](records/2026-12-19-reliquary.md)包含两种画法和视角稳定性。第三轮[双瓶审图](records/2026-12-19-bottles.md)记录两件新作在实寸和半浸时的辨识度。

可选复测使用 Node.js 24 与可解析的 Playwright。在 `prototypes/` 运行 `node ink-depth/check.cjs`、`node foundry/check.cjs`（这两项另需 sharp）、`node battle/check.cjs`、`node check-reliquary.cjs` 和 `node check.cjs`，可用环境变量 `CHROMIUM` 指定本机 Chromium 可执行文件。检查仅打开本地样机。

## 退出与采纳条件

2026-12-21 用户正式采纳墨绘简模作为《退潮时分》物品美术基准。各版试验及功能调整保留用于溯源，项目公共入口、玩法和血流仍由相应负责人维护。
