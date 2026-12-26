---
title: 实机记录 · 退潮时分器物与第一幕
kind: record
subtype: rehearsal
status: 已完成
review: 不适用
updated: 2026-12-19
summary: 第一幕 41 件容器和 15 件圣物，含 15 组试摆、战斗专属动作、18 组状态对看、逐件验收与效果词条。
recent_change: 更新器物效果说明、试摆与局内词条查阅。先前录像和逐件断言保留原版信息。
change_record: docs/development/tasks/T-075-item-wording/records/2026-12-19-wording.md
---

# 退潮时分 · 第一幕器物试用

**[从标题开始](demo.html)**　·　**[实机比对和逐件试摆](index.html)**　·　[战斗演出](effects/index.html)　·　[18 组状态对看](effects/index.html#states)　·　[改前红嘴借镜，10 秒](mirror.mp4)　·　[56 件器形](casts.png)　·　[任务进度](../../task.md)

**2026-12-19　[器物效果说明与实测记录](../../../T-075-item-wording/records/2026-12-19-wording.md)**　标题页点“器物试摆”，按词条搜索，悬停、聚焦或点选正文中的词。背包选中器物后点放大镜，再点“查词条”。战利品放大后、工坊选中后，可直接点高亮词。战中按住右键可对照本炉预估和单件效果。[写作规范](../../../../../../workspaces/gameplay-content/content/wiki/04-item-wording.md)与[有声整局](../../../../../../workspaces/audiovisual-interaction/ui/audio/ebb-tide.html)已同步。本轮复测的整局 SHA-256 前 16 位为 `cee0c910164c6afd`。

此前的[战斗特效记录](effects/README.md)列出 17 件强力器物的动作、60 段实录、开关对照与组装步骤。首次看可以从[鲸落的两种状态](effects/index.html#states-requiem)开始，再点「试摆」进背包。录像对应整局 SHA-256 前 16 位为 `9d2366c685724603`。下文的首轮截图、录像和旧版摘要保留作对照。

## 背景与固定输入

用户要求在第一幕可玩 Demo 里接入刚入库的器物。打开 [整局](demo.html) 即可离线玩，无需本地服务。[标题底部](title.png)「退潮时分 · 器物试摆」可按编号、名称、效果搜索，带单件或联动摆法进背包。选「试摆后走第一幕」走地图，选「试摆后直战重炮」则勾印后只打 8A。试摆会新开一局。底栏保留旧卡开局。[原场景版](../2026-12-18-pack/demo.html) 仍可单独使用。

- 用户已确认的范围取自[第一幕基准](../2026-12-18-baseline/index.html)第 03、05、06 章。八件器形给出开口和支承的画法，配色用骨白木刻 A，桌沿承载查阅，背包预演共用实战器形。本批 56 件的造型及下述战内取舍均为试作，未代用户确认。
- 按[地点表](../../../../../../workspaces/gameplay-content/content/locations/ebb-tide.md)逐件读入工作卡，核对[卡面词条](../../../../../../workspaces/gameplay-content/content/lexicon/03-ebb-tide.md)、[联动算例](../../../../../../workspaces/gameplay-content/content/rehearsals/2026-12-17-ebb-tide.md)和[入库记录](../../../T-072-ebb-tide-library/records/2026-12-17-import.md)。母鹈鹕平时回 2 L，择食回 4 L。催命马刺创击 9。
- 场景依赖从 [EXP-011](../../../../../../explorations/EXP-011-scenes/README.md) 经[背包版](../2026-12-18-pack/README.md)及[落瓶挂心](../2026-12-18-arrival/README.md)组装。保留 6.4 秒入场，空格可跳。敌阵、心脏和瓶身沿用现行版本。候选心脏、瓶身、红绳换货及战外改案均未接入。正式规则、库卡、场景上游和公共美术基准未改。
- 改前[恢复点](before.zip)含 112 份组装输入，另记 9 份上游及 8 份产物的 SHA-256。[核对工具](snapshot.py)从压缩包读回八个输出，逐字节摘要一致，原整局前 16 位为 `5ee3fcfb59e9bf35`。同伴后续更改了背包版组装器，重组时已包含新的入场。检查只读，共享源件不得整包回填。

## 执行过程与登记明细

### 如何复现

1. 点击标题的开始按钮。在地图按 B 开包，点血滴或按 P 预演，空格暂停。点选器物后点格或拖放，放大镜读铭牌，U 撤回。勾印回图。进入 1A，金框亮起可点，战中按住右键查当前数值。预演只跑单瓶的前 12 秒，不扣心血，不代替对战。
2. 默认首战，约 6 秒点牙，借灯打 7。约 10 秒锤与牙都满时依次点锤、灯、牙，打 14、得 4 盾、断流打 9。[实走战报](run-1280-battle.json)固定种子 24，在[对照页](index.html)点「种子 24 整局」。拿袖叉，在第 1 列第 3 行与牙合炉。2A 精修袖叉两次，再把灯移至第 1 列最上行，袖叉放正中最上行。后续优先点满袖叉，战利品领钱，5A 再精修两次，7A 回充。这条路线走过八个节点，包含四场实战。
3. 从标题试摆选「红嘴借镜」，走第一幕点 1A。约 9.5 秒观察水都流向右侧，牙断流，鱼眼灯镜横照。点牙打 13，约 12 秒点母鹈鹕回 4 L。另一种次序是等右下合炉也满，约 11.1 秒先点钟、再点牙，分芯剪让同根灯芯给两炉。[联动记录](index.html#trials)列出十次操作和各自的入口、截图及实际事件。
4. 另一路在 1A 取袖叉，背包退回暂存再熔解，合计 16 凝血。到 2A 选第 4 盘[倒挂钟萼](buy-960-shop.png)，买入后在第 1 列底格[落位查看](buy-960-placed.png)。[购入记录](buy-960.json)保留物价、实例与坐标。

### 源件与口径

| 所属文件 | 修改与影响 | 核对 |
| --- | --- | --- |
| [build.cjs](build.cjs) | 在内存重放现行八步组装，按源件锚点接入，只写本目录的 demo.html。 | 八项源件重组、脚本解析、成品字节复核 |
| [catalog.cjs](catalog.cjs)、[voyage.js](voyage.js) | 从 56 张入库卡读取编号、占格、需水、朝向、卡面和票数。[基础参数](base.cjs)独立于中文，按[句式检查](wording-check.cjs)核对。[共用显示](wording.js)供各界面使用。运行时序号接在原 17 件之后，实例保留独立 uid。战报逐战列出对应编号。 | 编号全集、关键修订、100 组种子及逐件获取 |
| [carvings.js](carvings.js)、[casts.js](casts.js) | 逐件建模。新器形复用雕刻、材质和血腔渲染，在转向后安装朝上接血口。货架、战利品、背包、战斗和倒瓶交付共用造型。已确认的旧八件也复用到交付。 | [原向与旋转的血腔差分](depth.json)、[三格鲸落](shelf-960-long.png)、[转向](shelf-960-turn.png)、[拖动试摆](pump-960-hover.png) |
| [combat.js](combat.js) | 在试用局的原战斗时钟内实现分流、取火、悬钟、接舷、盐花、剥壳、心速与绝唱。旧卡对旧卡仍走原结算。 | [独立战斗断言](checks.json)和[十组鼠标操作](index.html#trials) |
| [label.js](label.js)、[signals.js](signals.js)、[signals.css](signals.css) | 背包读数、亮星、择食方向、镜光和罗盘方向，战斗显示可取火、断流、挂钟、截水和预计漫顶等。标志不占点击区。 | [预演](nest-960-red.png)、[镜光](nest-960-mirror.png)、[开炉前读数](nest-960-thirteen.png) |
| [cabinet.js](cabinet.js)、[cabinet.css](cabinet.css) | 标题可选试摆、检索和旧卡，战利品与工坊出示新卡铭牌。 | [全部选择记录](all-1280.json)、[工坊](run-1280-shop.png) |
| [review.html](review.html)、[review.cjs](review.cjs) | 用实测 JSON 生成离线审阅页。逐行校验编号和实机实例，列出断言和额外操作。 | [入口检查](verify-review.py)及浏览器实看 |

原型的共边合炉、实际血流、地图、敌阵、工坊交易、回充和通关流程继续使用。为让本批在旧第一幕里可获得，暂用灯、牙和原骨锤起步。普通战利品抽两件 C，第三件从 D 或 S 抽取，精英各抽一件 D、S、C。工坊前四盘 C、C、D、S 依次 8、8、14、16 凝血，末盘 C 为 7 L。池内按工作卡票数抽，战利品同批去重。新卡可精修已有创击或盾，暂不另装斜嘴或穿盾。这些为演示配置。

按[战内提案](../../../../../proposals/ebb-tide/combat.md)与 [T-073](../../../T-073-ebb-tide-changes/task.md)试用以下分歧。未改各卷现行裁定。

- 直送和借镜共用每盏灯的芯，剪最多允许两座不同炉。钟声击破最后一层盾也可触发扑灯蛾。择食改变真实流路，镜光只折火。
- 有效预警下先分截水再排，震断脱钩。稳固挡住原目标时不另找目标。先摘旧钟、挂新钟，再结主动敲、震断和敌人自己发动招来的钟声。
- 剥壳先花旧盾，软壳胎可拿本手新盾补差，拾盾在后。只在浸没抽满时触发压舱铅。绝唱按点前满炉重读，遗嘱取最大一笔。
- 同手回心共用总需水减 1 L 的上限，混合炉亦然。分步向下取整。排水漫顶即时扣血，致死即停。以上未获正式采纳。

## 实际结果与证据

- [逐件登记](index.html#list)覆盖 VSL-0015 至 VSL-0055、RLC-0004 至 RLC-0018。可查卡面、尺寸、容量、朝向或激活条件、实例、具体断言及入库原件。56 件均在离线浏览器从标题试摆进入背包，查看详情、退回暂存、撤回。27 件另列了专项鼠标操作或通关记录。浏览器操作没有写游戏状态。
- [独立测试](test.cjs)逐件构造奖励，走领取、移动、确认和开战，41 件容器逐件单独接血、蓄满并排空，另设 14 组条件断言覆盖全部编号。部分局面直接设置水位、预警、满炉、敌盾和心血，专测触发次序。没有把这些结果算作自然掉落或鼠标通关。
- [器形检查](proof.py)用实机模型抽取空、半、满、浸没和排空状态，在有方向的多格件上加测转向。每件容器各阶段都有像素差，排空回到空腔。最小满腔差为破甲锥的 138 个红通道变化像素，按 54 像素单位的原始渲染统计。
- Chrome 离线 1280 × 720 [通关](run-1280-end.png)、[战斗输入](run-1280.json)。1440 × 810 常规动效实走首次落瓶挂心、[战后切镜](motion-1440-handoff.png)、[倾倒](motion-1440-pour.png)、[领取](motion-1440-lens.png)和[合炉](motion-1440-join.png)。960 × 540 检查试摆、鼠标拖动、转向与战内触发，Edge 另复走红嘴借镜。旧卡[五组回归](classic.txt)通过，含动效、常规路线、双精英、败局与超仓。
- [同条件比对](index.html#compare)的旧卡五次输入时刻、胜负、三个奖励编号[完全一致](compare.json)。[改前](before-loot.png)奖励仍按杯形展示，[改后](after-loot.png)沿用战斗中的骨白器形。灯镜对照用同一局同一帧切换提示层，不改水路。看过整图、缩略、灰度、局部和 10 秒连续动作。采用炉边火记、红向标和独立星记，去掉新卡局切镜时器物下端悬空的固定红线。
- 接入特效前的对照页复查 232 处链接与媒体引用，按编号搜到[左舵骨](helm-960.png)并进入对应背包。无参数从标题开始，在 960 × 540 首战点牙打 7。当时器物整局 SHA-256 前 16 位为 `23f6f3a94bccb577`，共享场景版为 `ee805804fd80162b`。
- 首轮全仓 [`npm run check`](workspace-check.txt) 的文档、美术和脚本检查通过。测试 33 项中 27 通过、6 失败，失败均由既有规则 02 待审阅触发。未改审阅状态。
- [新增演出与验证](effects/README.md)覆盖 15 组试摆、17 件专属动作、18 组状态对看和四组同条件比对。[实战选段](effects/index.html)与[名册](index.html#list)互通。[最新完整战报](effects/whole-run-1440-battle.json)保留至 8A 的路径和四战结果。下方为首轮操作步骤，演出与本轮整局复跑见新增记录。

### 复跑

使用 Node.js 24 和已有 Python Playwright。录像还需要 FFmpeg 和 FFprobe。下列命令在本目录复跑。全仓检查另在仓库根运行 `npm run check`。

```powershell
python -B snapshot.py --page
node ../2026-12-18-iteration/verify.cjs
node build.cjs
node build.cjs --check
node test.cjs
python -B proof.py
python -B compare.py
python -B studies.py all 1280
foreach ($mode in 'shelf','buy','nest','split','ember','bloom','shell','pump','last','bell','hook','needle') { python -B studies.py $mode 960 }
python -B play.py run 1280
python -B play.py motion 1440
foreach ($mode in 'motion','steady','elite','loss','overflow') { python -B regression.py $mode --width 960 }
python -B reel.py
node review.cjs
node review.cjs --check
python -B verify-review.py
```

## 局限与下一步

56 件工作卡均有对应行为和检查。本轮未逐件验证所有敌阵、随机掉落和混合炉排列。工坊与战利品仅将新批次映射到原有槽位。预演使用空对手，罗盘、敌盾、反击和预警要进战看。战后器形和终局充量取自原实例，镜头里的瓶身、悬心缩放和血池水面仍沿用场景演出，不能据该镜头读取精确升数。该问题留给场景方向。
