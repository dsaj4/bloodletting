---
title: T-066 · 第一幕接手与实机审视
kind: record
subtype: review-board
status: 待审阅
review: 不适用
updated: 2026-12-16
summary: 对照仪式桌基准，审视第一幕 19 个单元，记录首战反馈、预警、战后转镜、器物辨认、结局误触与复测边界。
recent_change: 新增接手评估、首战与关底实机对照、结局误触复现和离线复测结果，列出待用户选择的调整方向。
change_record: docs/development/tasks/T-066-scene-art/task.md
---

# T-066 · 第一幕接手与实机审视

[整局试玩](../../../../../explorations/EXP-011-scenes/demo.html)　·　[离线画册](../../../../../explorations/EXP-011-scenes/review.html)　·　[现有整局录像](../../../../../explorations/EXP-011-scenes/demo/proofs/journey.mp4)　·　[任务进度](../task.md)

**最值得先打磨的是首战从摆杯到出手的几秒。** 挪开挡在上面的血刃杯，把护盾杯贴到骨锤旁。开闸，等金框亮起，点一下盾杯。骨刺扎入敌心，己方心脏同时浮起盾片。这一击让人明白摆放能改变战斗。可在摆杯松手的那一刻，只有一道细暗的边框告诉玩家，两件器物接下来会一起出手。

**技术上优先防止误离胜利页。** 开启减少动效时，关底最后几次点击可能直接落到「回到标题」。见下方同一位置的两帧对照。

## 背景与固定输入

- 2026-12-16 接手本地 `codex/first-playable`，HEAD 为 `a03c3fe94a93458a8fb99deac72d5a54ce563331`。两个任务目录均未被 Git 跟踪。以[交接](2026-12-16-demo-handoff.md)、[页面整理记录](2026-12-16-layout.md)和[当前 19 个单元](../../../../../explorations/EXP-011-scenes/README.md)为准。
- **用户已定方向**沿用 [T-041 美术基准](../../../../../workspaces/audiovisual-interaction/art/baseline.md)与[确认整桌](../../../../../workspaces/audiovisual-interaction/art/combat-atlas/plates/duel.png)。保留无人标题、竖向地图、触手交付与吞入锻造、血契背景的暗环、大背包构图、三维倾倒和简短回充。
- **本轮范围**为现状评估。逐页读设计并打开入口，对照战中图录的整桌、手、纵深、器物、血流、骨刺、盾片与骨爪。下文区分画面事实和我的体验判断。建议均待选择，本轮只更新任务与审视证据，现行设计、源件、构建产物和规则保持原样。

## 执行过程与登记明细

### 美术、交互与演出的优先顺序

| 顺序与类别 | 玩家需要作出的判断 | 本轮观察 | 建议的检验目标 |
| --- | --- | --- | --- |
| 1　交互 | 这两件器物现在会一起出手吗？ | 拖动时有合炉提示，松手移开后只留下细暗共边框。首战右下仍要求让骨锤接血，已经完成的动作看起来像没完成。 | 用同一布局对照单锤与合炉。移开鼠标后仍能从流路和共同轮廓认出两者，且不与可释放的金框混淆。 |
| 2　战斗信息 | 敌方还要多久出手？ | 战前手册把视线引向瓶间，实际数字贴在敌方炉上。查己方器物时，浮层还会遮住预警上沿。 | 说明与实景指向同一处。按住右键时预警数字完整、出手来源可见。 |
| 3　动态演出 | 刚打倒的那只瓶子发生了什么？ | 首战末帧的高血面到了转镜开头明显降低，敌心轮廓也变了。连续的动作中突然出现另一张桌子的感觉。 | 对照瓶口、液面、器物与心脏，让最后一击的状态延续到镜头推近，再随倾斜、碰桌和流出发生变化。 |
| 4　美术 | 这是刚在背包里摆过的那只盾杯吗？ | [背包](../../../../../explorations/EXP-011-scenes/pack/proofs/pack.png)和[精修](../../../../../explorations/EXP-011-scenes/forge/proofs/forge.png)的护盾杯宽口、深色、金色十字。[桌上](../../../../../explorations/EXP-011-scenes/prepare/proofs/prep.png)杯身较直，正面是一块亮白盾。 | 以已确认桌面为锚，比较缩略图里的杯口与盾徽。跨场景能一眼认出同件器物，同时保留各自光线。 |

### 单锤抢先出手，合炉兼顾格挡

在 1A 把上方血刃杯拖到左下，让心血直落骨锤。盾杯放右下时，骨锤独自承接 8 L，约 4 秒就能出手。另一局从初始位置把盾杯上移一格，贴到骨锤右侧，两件合计 12 L，约 6 秒点盾杯，实测同时触发创击 14、护盾 7。随后盾余 2，再到期消退。**多等约两秒换来格挡**，这就是第一局值得让玩家亲手发现的取舍。两种摆法都有用。

| [松手后看左瓶中层](../../../../../explorations/EXP-011-scenes/prepare/proofs/join.png) | [出手后看两颗心](../../../../../explorations/EXP-011-scenes/combat/proofs/ward.png) |
| --- | --- |
| ![松手后骨锤和盾杯共用细框，右下仍提示接血](../../../../../explorations/EXP-011-scenes/prepare/proofs/join.png) | ![敌心受击，己方护盾挡伤](../../../../../explorations/EXP-011-scenes/combat/proofs/ward.png) |

现有[战前提示](../../../../../explorations/EXP-011-scenes/prepare/ritual-controls.js)按首层与否选文案，[共边轮廓](../../../../../explorations/EXP-011-scenes/combat/table-flow.js)已经绘制。若优先做这一项，建议先比较两种反馈，一种让血线沿新路径走一次，另一种让两个杯沿同步亮一下再退回共同轮廓。比较松手后一秒、移开鼠标和灰度缩图，暂不增加教学弹窗。

### 关底的两个时间读数

[战前手册第三条](2026-12-16-field-notes.png)写着「看两瓶之间的倒计时」。在常规路线 8A，顶部中央的 8.2 s 是战斗已过时间，敌方中排红框左上角的 1.3 才是出手倒计时。约半秒后，按住右键查看己方骨锤，浮层右下角压住了 0.8 的上沿。战斗仍在继续。

| 8.2 秒，敌方中排正在蓄势 | 8.7 秒，按住右键查己方骨锤 |
| --- | --- |
| ![敌方预警剩余 1.3 秒](2026-12-16-telegraph.png) | ![浮层压住预警上沿](2026-12-16-check-telegraph.png) |

预警跟随[敌方器物](../../../../../explorations/EXP-011-scenes/combat/table-flow.js)，查阅框由[本地组装器](../../../../../explorations/EXP-011-scenes/tools/ritual-build.cjs)和[桌面样式](../../../../../explorations/EXP-011-scenes/combat/ritual.css)定位。后续可在 EXP-011 检查浮层避让与手册指引，保持上游原型只读。

### 首战末帧与倾倒开头

| 1A 战斗结束，敌方底水 20.5 / 50 L | 进入战利品，右瓶仍直立 |
| --- | --- |
| ![敌方血面贴近中层杯底](2026-12-16-last-table.png) | ![敌瓶血面已降至接近左瓶，敌心变成明亮的双瓣](2026-12-16-first-pour.png) |

[旅程](../../../../../explorations/EXP-011-scenes/demo/voyage.js)传入双方装备，[倾倒场景](../../../../../explorations/EXP-011-scenes/loot/fall.js)保存瓶种、心脏与摆放，[三维液面](../../../../../explorations/EXP-011-scenes/loot/mesh-shot.js)由预设曲线起步。入口缺少双方终局液面。上述变化发生在绘制层，己方 18.33 L 加 33 L 回到 51.33 L 的结算正确。倾倒后半段的触桌、出血、冒泡与[物件浮出](../../../../../explorations/EXP-011-scenes/loot/proofs/tone.png)有清楚的先后关系，值得保留。

### 技术优先项 · 关底结束后，原位再点会离开胜利页

西岸路线第一次跑到 8A，战报已判胜，检查胜利页时却发现它已关闭。同尺寸重跑能正常导出。随后单独验证了一个能产生同样结果的操作，首次失败当时的事件顺序没有记录。

| 西岸 8A，左瓶最左下的血刃杯 | 同一位置已落在「回到标题」的可点击区域 |
| --- | --- |
| ![关底 11.5 秒时左下角的杯子](2026-12-16-west-final-cup.png) | ![减少动效下立即可操作的胜利页](2026-12-16-west-exit.png) |

种子 24，1360 × 765，减少动效，沿西岸全 A 路线。在关底约 11.82 秒点左下杯，12 秒判胜。保持指针在原位，屏幕坐标约为 (220, 571)。此处刚好落在返回按钮图案右侧的可点击范围内。胜利页出现后再点一次，标题显示「开始游戏」，未能在本次操作中查看旅程记录。

[旅程交接](../../../../../explorations/EXP-011-scenes/demo/voyage.js)在减少动效时取消了末击停留，[结局](../../../../../explorations/EXP-011-scenes/src/ending.js)同时立即开放按钮。两次定向测试都能触发。**建议优先验证如何隔开战斗末尾的连点与主动离场**，保留减少动效和主动重开的速度。尚未证明普通动效下有同样的风险。

### 全程审视

**暗场里最有效的是局部高光。** 仪式桌的铁箍截住后方血线，瓶壁上断续的白光把玻璃厚度交代清楚，杯子仍然像放在里面。听潮则用灯笼照出水纹和指节，兜帽深处几乎全黑。两种镜头都让人先看见能碰的东西，再察觉背后有什么。保留这些暗部，把亮度变化留给刚接通的血路、即将出手的器物和玩家手里的物件。

| 单元与现有证据 | 画面与操作的长处 | 仍需留意 |
| --- | --- | --- |
| [第一幕完整 Demo](../../../../../explorations/EXP-011-scenes/demo/proofs/contact.png) | 从船上选路，到桌前摆杯，再回到同一张海图。回图短促，能立刻做下一个决定。 | 同一局连续四次精修时，按[动画设定](../../../../../explorations/EXP-011-scenes/src/app.js)每次 4.18 秒，完整播放共 16.72 秒。重复操作的等待值得单独计时，本次连续精修用的是减少动效模式。 |
| [标题主界面](../../../../../explorations/EXP-011-scenes/title/proofs/cover.png) · [仪式手册](../../../../../explorations/EXP-011-scenes/manual/proofs/leaf1.png) | 无人祭坛的悬心、开局印、书和铃构成清楚的操作顺序。纸页图解比继续叠字更适合这张桌。 | 标题书与战前手册是两套呈现，新玩家需要把书中示意认回实物。先核对战前指路。 |
| [分岔地图](../../../../../explorations/EXP-011-scenes/map/proofs/map-gray.png) | 去色后船与下一段连线仍醒目，[顶端](../../../../../explorations/EXP-011-scenes/map/proofs/summit.png)有路伸入暗处。 | 能找到能走的路，首次见双刃和盾牌时还要猜二者差别。可观察悬停时能否读出遭遇类型，维持远处航标暗度。 |
| [战前整备](../../../../../explorations/EXP-011-scenes/prepare/proofs/prep.png) · [双瓶实战](../../../../../explorations/EXP-011-scenes/combat/proofs/tone.png) | 两心、瓶口和血柱在缩图中依然清楚。金框与打击反馈已有力度。 | 最小的共边提示要和格架区分。战中查阅时预警仍要可见。 |
| [调流工坊](../../../../../explorations/EXP-011-scenes/workshop/proofs/shop.png) · [锻造与精修](../../../../../explorations/EXP-011-scenes/forge/proofs/forge.png) | [触手交付](../../../../../explorations/EXP-011-scenes/workshop/proofs/delivery.png)和[吞入、铭文、吐回](../../../../../explorations/EXP-011-scenes/forge/proofs/smith.png)让人感到炉里有东西在回应交易。 | 在 2A 持有 17 凝血。选骨锤后，价格 6、8、12 可见，左上只剩资源图标，必须记住余额。[选项层](../../../../../explorations/EXP-011-scenes/workshop/market.js)替换了数值。实付 12 后余 5，扣款正确。 |
| [血契奇遇 · 试刃](../../../../../explorations/EXP-011-scenes/blade/proofs/heart.png) · [血契奇遇 · 听潮](../../../../../explorations/EXP-011-scenes/tide/proofs/tide.png) | 阴影先聚，圆环微亮。试刃从单件器物引到血印，看不清环后有什么，悬念留到了确认时。 | 听潮两件分列，很像二选一。[托起](../../../../../explorations/EXP-011-scenes/tide/proofs/held.png)后才明确共用一份 7 L 血契。可观察玩家何时意识到两件同取。 |
| [养血庭](../../../../../explorations/EXP-011-scenes/court/proofs/options.png) · [器脏圣所](../../../../../explorations/EXP-011-scenes/temple/proofs/contrast.png) | 庭中先看对象和增量，圣所再看新旧器官，两个停顿各有用途。 | 圣所换心的外形差异强，回到战桌主要靠搏动、血线和小记号区分，初次换心的成果容易被低估。 |
| [背包与瓶内整备](../../../../../explorations/EXP-011-scenes/pack/proofs/tones.png) | 大包占据主视野，两边的器物大小接近，换成细颈瓶后仍能追踪血流。 | 同样的摆放动作，背包用 U 撤销，战前用 Z。值得观察玩家换页后会不会沿用上一个按键。 |
| [战利品](../../../../../explorations/EXP-011-scenes/loot/proofs/loot.png) · [精英馈赠](../../../../../explorations/EXP-011-scenes/bonus/proofs/bonus.png) · [回图与心血回充](../../../../../explorations/EXP-011-scenes/recharge/proofs/recharge.png) | 战利品从血泊长出，随后再给精英选择。回图只提示一次，保持行进节奏。 | 馈赠的 +6 表示心血上限，回图的 +33 L 表示已回充量。需看玩家会不会把两者都理解成即时回血。 |
| [胜利](../../../../../explorations/EXP-011-scenes/victory/proofs/victory.png) · [失败](../../../../../explorations/EXP-011-scenes/defeat/proofs/defeat.png) · [旅程记录](../../../../../explorations/EXP-011-scenes/ledger/proofs/bell-log.png) | 暖光通往圣堂，冷色向下沉。记录能核对敌名、时长、剩余心血和[败因](../../../../../explorations/EXP-011-scenes/ledger/proofs/loss-log.png)。 | 路径仅列节点编号，复盘时较难想起在哪换心、在哪里签契。优先排除误离结局的风险。 |

## 实际结果与证据

本机 Node.js 24.13.1，Edge 159.0.4402.55。用项目 Playwright 脚本断网打开实际 HTML，整局按实时战斗时钟发送鼠标和键盘输入。部分分景用可控时钟逐段检查。输出重定向到工具目录下临时位置，保留上面 7 张本轮截图，未覆盖现有代表帧、录像和导出。

| 核对项 | 本轮结果 |
| --- | --- |
| 画册与构建 | `node tools/pages.cjs --check` 通过 19 个目录和 73 条链接。`python tools/pages-check.py` 打开画册内 19 份设计及全部入口。`node tools/pages.cjs` 与 `node tools/demo-build.cjs` 仅在内存中组装并逐字节对比，通过。磁盘上的 Demo 仍为 807,380 字节，SHA-256 与[交接时](2026-12-16-layout.md)一致。 |
| 分岔与既有记录 | `node sample.cjs`、8 个 `*-snapshot.cjs` 和 `node tools/demo-replay.cjs` 通过。原有六局导出覆盖 18 个地点，19 场战斗匹配。 |
| 实跑完整 Demo | `python tools/demo-check.py` 分别走常规、双契、双精英、西岸、东岸、首战落败。五条通关路线和一条败局均完成过导出与重开，合计覆盖 18 个地点、19 场战斗。西岸有一次上述异常。双契用 `bell --film` 保留正常动效，另外五条用减少动效。整局测试宽度 960 至 1440 像素。 |
| 额外操作 | `table` 和 `motion` 用正常动效检查入场、图鉴、旋转撤销、单锤、合炉、倾倒、选取和回充。对照帧另加查看手册、按住鼠标右键和关底同位置点击，未直接写入游戏状态。 |
| 分景 | `python tools/check.py --book` 44 项通过。`pack`、`temple`、`tide`、`title` 专项分别通过 41、25、30、34 项。`mesh` 普通与精英各验 481 帧，`return` 覆盖 16 条回图路径。部分分景含 320 像素宽视口及模拟触控。 |
| 专项工具失效 | [loot-check.py](../../../../../explorations/EXP-011-scenes/tools/loot-check.py) 第 102 行和 [ending-check.py](../../../../../explorations/EXP-011-scenes/tools/ending-check.py) 第 19 行仍访问根目录旧文件，原命令均报 `ERR_FILE_NOT_FOUND`。在内存中仅改入口为 [普通](../../../../../explorations/EXP-011-scenes/loot/index.html)、[精英](../../../../../explorations/EXP-011-scenes/loot/elite.html)、[胜利](../../../../../explorations/EXP-011-scenes/victory/index.html)、[失败](../../../../../explorations/EXP-011-scenes/defeat/index.html) 并隔离输出，再跑原断言分别通过 37、43 项。脚本本身留待处理。 |
| 仓库根检查 | `npm run check` 退出码 1。文档、脚本和美术检查通过，33 项测试通过 27 项。6 项失败均为并行工具对[规则 02](../../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)的来源审阅检查，状态仍为「待审阅」，与此前记录相同。 |

## 局限与下一步

脚本可以复现点击、拖动和反应时序，不能证明首次接触游戏的人能读懂画面。没有进行真人盲测、长时间疲劳测试或跨硬件性能验收。当前评估以本地版本和种子 24 为主。

我建议把减少动效下的结局误触列为技术首项，把首战合炉与预警辨读列为体验首项。等待用户选定方向。未采纳新设计，未修改正式玩法、画面或工具。
