---
title: 实机记录 · 退潮时分战斗特效
kind: record
subtype: rehearsal
status: 已完成
review: 不适用
updated: 2026-12-19
summary: 第一幕 56 件器物的战斗特效、实机录像及早期录像版与现行说明版的战斗一致性核对。
recent_change: 保留录制版本摘要，另存本次效果说明版本的 432 局对照。
change_record: docs/development/tasks/T-075-item-wording/records/2026-12-19-wording.md
---

# 退潮时分 · 战斗特效

**[从标题试玩](../demo.html)**　·　**[60 段实机选段](index.html)**　·　[18 组状态对看](index.html#states)　·　[四组同帧对照](index.html#compare)　·　[连续视频](battle-fx.mp4)　·　[56 件逐件登记](../index.html#list)

## 背景与固定输入

原先开炉时，无论哪件强力器物，玩家大多看到相近的阵纹和飞刺。用户要求强力道具有专属特效，同件的不同状态也应明显可辨，具体分配交给制作方。

- 遵照[第一幕图册](../../2026-12-18-baseline/index.html)第 03、05、06 章与[实体与法术的画法](../../../../../../../workspaces/audiovisual-interaction/art/combat-rendering.md)。保留立体器物、悬心、瓶身和六角盾。在器物背后印阵，把同一枚刻记带到效果发生处。所有本轮法术和光痕都画在战斗原有的像素画面里。
- 分类来自[地点工作卡](../../../../../../../workspaces/gameplay-content/content/locations/ebb-tide.md)。本轮选 D 池的 17 件容器优先做专属动作，24 件 C 池容器共享若干攻击、护盾、回心和水位动作，另画断流、震断、抽满、猎潜等变化。15 件圣物区分照射、准备和实际触发。分配与画法是本次 Demo 的取舍。
- 玩法口径沿用[器物接入记录](../README.md)，包括提案中仍属试用的部分。没有修改正式规则、内容工作卡、心脏和瓶身设计，也没有新增音效。场景在组装时读取[背包版](../../2026-12-18-pack/demo.html)的可编辑输入。
- [恢复包](before-effects.zip)在改前保留本目录 45 个文件及逐件摘要。改前整局 SHA-256 前 16 位为 `23f6f3a94bccb577`。[核对工具](checkpoint.py)只将旧整局读到临时目录，不覆盖任何公共源件。录制时的器物整局为 `9d2366c685724603`，读取的场景整局为 `c9820d92069c9a91`。

## 执行过程与登记明细

### 怎样看出不同状态

1. 进入[选段页](index.html)，点「状态对看」。拖动时间轴、按左右箭头单步或用「同步慢放」。两边按各自末次点击对齐。点「灰阶」和「近看」核对动作及轮廓。点状态名回到完整片段，点「试摆」进对应背包。各片段也能单独调速、循环或连播。
2. 自己打时，从标题的「退潮时分 · 器物试摆」选组合，进背包勾印。走第一幕就按录像标出的 1A 或 1B 进战，选直战重炮会直接进 8A。时间从可开炉开始算，入场可按空格跳过。战中按住右键查看当前效果。按标记行动比掐秒更稳。
3. 以[最后一拍](../demo.html?seed=24&desk=1&kit=last)为例，走 1A。约 5.34 秒开鲸落打 15。另开一局，保留鲸落和续命脐带都满，心血降到 14 L 以内，见到金冠再点，约 13.16 秒打 25。此时敌心只剩 22.4 L，实际扣到零。致命一击也会放完收尾，不能再点第二次。
4. [屏息听炮](../demo.html?seed=24&desk=1&kit=watch&trial=1)直接打 8A。先看[满炉](lung-ready.png)，等[重炮预警](lung-alert.png)再点肺。平时回 1 L，预警时回 4 L，两次都给 9 盾。换成[钟响不碎](../demo.html?seed=24&desk=1&kit=echo&trial=1)，等底水淹过舌套、预警余约半秒点钟，震断炮后仍挂两钟。
5. [红嘴借镜](../demo.html?seed=24&desk=1&kit=nest)走 1A。牙在约 9 秒蓄满时已断流，镜光仍能折火，点牙打 13。要看有水时打 7，另选「灯火与断流」。想看二次取火，等约 11.1 秒先开右下钟炉，再开左牙。看灯芯、剪刃、镜面和牙依次亮起。只有原有血流在送水。

### 17 件强力容器

下表编号统一加前缀 `VSL-`，点击名称可看实战。合炉中每件器物都在自己的位置起阵，冲向同一目标的主动作会合并，避免多个大轮廓互相遮挡。

| 编号与器物 | 独有动作与状态区别 |
| --- | --- |
| 0018 [鲸油长灯](index.html#lamp) | 送出点燃的灯芯，在敌心下沿起短焰。借出的火只画一颗行进的火星。 |
| 0021 [母鹈鹕](index.html#states-choice) | 分食时短羽回 2 L，择食时偏喙、展长羽，回 4 L。 |
| 0023 [左舵骨](index.html#helm) | 骨舵在悬心后转，舵柄向左扫过。 |
| 0027 [水手的第二副肺](index.html#states-breath) | 平时四根短肋轻开，预警时六根肋骨外张、金色骨节亮起。 |
| 0028 [断桅斧](index.html#axe) | 旋斧落向敌心，斜劈留下刻痕。比目鱼化石双照时，眼纹跟随刃口。 |
| 0029 [铁棺盖](index.html#coffin) | 两块铆钉铁板合闩，退去后由六角片和数字表示剩余护盾。 |
| 0030 [撞船木](index.html#ram) | 捆木梁横撞，敌侧刻线抬升表示实际强灌。 |
| 0031 [破甲锥](index.html#states-spike) | 金环在盾外张开，锥尖穿入，7 盾保留，实伤 3。 |
| 0032 [吻合钳](index.html#states-block) | 钳口夹击，己心缝合。全挡时碎片止于盾外，敌心不受伤，基础回心仍生效。 |
| 0036 [守灵人的长椅](index.html#bench) | 烛台在两侧升起，己心得 12 盾，敌瓶口挂四钟。 |
| 0040 [龙骨风箱](index.html#pump) | 风箱压合。抽尽时，溺童的乳牙在回心处亮起。 |
| 0042 [过船虹吸管](index.html#siphon) | 拱管两端的短刻向相反方向走。实抽和强灌各按各自的量显示。 |
| 0047 [白瓷寄居蟹](index.html#states-shed) | 持盾时瓷钳内抱。借新盾剥壳时外翻，留下三钟，海蝎弩升至 10。 |
| 0049 [破冰船首](index.html#states-ice) | 平时冰棱护心，剥壳后船首冲碎冰面，留 5 盾、强灌 10 L。 |
| 0051 [催命马刺](index.html#spur) | 敌心被齿轮击中，创击 9。己心两侧转轮持续四秒，流速加 0.8 L/s。 |
| 0053 [鲸落](index.html#states-requiem) | 尾鳍、脊骨、胸鳍和下颚分拍摆动。绝唱时骨架放大，亮金冠和青肋。 |
| 0055 [散场号](index.html#states-twice) | 平时吹号挂两钟。绝唱时号口冒火、当手连敲。普通出手后对方稍晚开炉也会引起钟声。 |

### 共用动作与圣物

- 接血时短刻沿器边提起，蓄满沿用金框和亮点，开炉后露出空腔。浸没有冷色角标与气泡。[压舱铅](index.html#states-sub)直接蓄满打 2，从底水抽满才亮青印打 3。[猎潜叉](index.html#states-hunt)平时打 3，敌炉正抽血时张开倒刺打 8。[接舷钩](index.html#states-hook)在预警前只有盾，钩住后的实际截水要等敌炉发动。
- [旱鲨牙](index.html#states-mirror)随水路用三齿或七齿。红牙标断流，金火标借火。分芯剪在第二次借火合拢，鱼眼灯镜在折返点点亮，扑灯蛾等盾破后飞回换芯。锯齿船旗伴穿盾，对枕鸥在双满时展翼，比目鱼化石在双照时开眼。
- 悬钟总数以敌瓶口原有一排钟为准。听到一拍对应的画面时，鲸须舌套留青环，石像的耳朵造成穿盾的那一声有红刺。[石耳选段](index.html#ear)中敌人当时无盾，穿盾开关已生效，实际穿过有盾目标见[破甲锥](index.html#spike)。
- 含卤以晶痕标记，水退可用时花瓣打开，摘花后收起。刀叶盐菊在敌心开红刃，白蟹兰在己心展冷白花，倒挂钟萼在钟架开金萼。乳牙对应见底，软壳胎对应借新盾，罗盘看实际较快一侧，遗嘱抬高门槛时才在绝唱中显印。
- 同时出手时，较早的主体淡出，原阵、数字、可点金框和预警保留。心尖正下方留供血通道，抛射物避开背包格，水面只留短刻，光效不接收鼠标。战后利用既有的 1.08 秒切镜空档完成致命一击，结算时间与战报停在原处。系统减少动态效果时省去飞行和收尾，保留短印与数字。对照可用[同版关闭特效](../demo.html?seed=24&fx=off)。

### 源件

| 文件 | 作用 |
| --- | --- |
| [组装器](../build.cjs)、[战斗接入](attach.cjs)、[取样](witness.js) | 通过唯一锚点接入。开炉前记录水路、灯芯、预警、护盾和受益圣物，弱引用附在原事件外。不会写入正式战报。 |
| [组合](score.js)、[短印](seals.js)、[绘制工具](tools.js)、[器边状态](marks.js) | 使用同一个时钟、图层、视角与色阶。只在通往本轮器物开炉的点击中合并一次重复绘制，保留原来的事件读取、音效调用和致死检查。 |
| [飞行](flight.js)、[命中](impact.js)、[防护](defence.js)、[水位与钟](wake.js)、[圣物](patrons.js)、[收尾](finish.js) | 区分起阵、飞行、接触和消散。数字随接触出现，心血和盾值即时更新。绝唱鲸骨按关节逐段摆动。 |
| [状态文字](../signals.js)、[试摆](../voyage.js) | 钟架按实际新增和余量落位、摆动。原有 10 组试摆保留，增加屏息听炮、破冰开路、铅沉舱底、守灵与摘钟、钟响不碎。 |
| [选段组装](review.cjs)、[模板](review.html)、[样式](review.css)、[播放](review.js)、[片段说明](names.cjs) | 回放记录中的每次实际点击，校验录像、整局和对照截图，再生成本地审阅页。[名册](../index.html#list)的 56 行都有对应演出。 |
| [状态组合](states.cjs)、[同步播放](states.js)、[双画面](states.html)、[布局](states.css) | 以两场实战的末次点击为同一零帧，取双方时间范围的交集。慢放等待两边都解码后再走下一帧。 |

## 实际结果与证据

- [四组同帧对照](index.html#compare)使用种子 24，1280 × 720，分别核对改前、同版关闭与开启。鲸落取点击后 292 毫秒，借镜、铁棺、剥壳取 360 毫秒。输入、事件摘要、心血、护盾、底水完全相同。四组「同版关闭」的 PNG 与改前逐字节相符，详见[参数与文件摘要](comparisons.json)。
- [录像版对战一致性](parity.json)保留录制版本。[器物说明版对照](wording-parity.json)由[独立脚本](verify.cjs)直接读取恢复包和当前离线整局。仅退潮时分 56 件的正文、分段、补充和释义按现行工作卡核对，其余字段、战斗摘要和操作序列仍按旧版核对。详见[说明更新记录](../../../../T-075-item-wording/records/2026-12-19-wording.md)。旧开局、15 组试摆及 56 种逐件组合，共 72 份摆法，分别对 1A、1B、8A，按两套点击顺序跑到战斗结束。432 局、25,639 条事件、2,455 次输入，含逐时轨迹与战报数值，改前改后相同。这组只自然触发了四种圣物，余下圣物另由指定条件实操。
- [录像记录](actions.json)中有 60 段、69 次鼠标开炉。41 件容器均有实际开炉，15 件圣物均有触发记录。每段单开试局，有的包含两次出手和多件合炉。录像的 `art` 字段用于对照瞬时取样，游戏导出的战报无此字段。录像按受控的浏览器时钟逐帧采集游戏画面，无游戏状态注入、补帧或后加特效。1280 × 720，24 帧每秒，3,082 帧，约 128.4 秒，无声。这是片源帧率，实际游玩取决于设备。
- [连续操作](controls.json)在 960 宽 Chrome、1440 宽减少动态效果的 Chrome、1280 宽 Edge 复现约 0.34 秒开三炉，中间[按住右键查母鹈鹕](overlap-960.png)，三次创击 7、13、4。另核对浸没前后和致命一击后的点按，额外点按不增战报。手动拆掉过船虹吸管后[单开浮标钟](buoy.png)只灌 4 L、挂一钟。[重炮下的猎潜](hunt.png)与预警肺见[追加操作](variants.json)。
- 从标题进入种子 24，沿 A 路线走八站，1A、3A、6A、8A 四胜。见[1440 宽结局](whole-run-1440-end.png)、[战后](whole-run-1440-handoff.png)、[倾倒](whole-run-1440-pour.png)、[合炉](whole-run-1440-join.png)、[导出战报](whole-run-1440-battle.json)和 [1280 宽战报](run-1280-battle.json)。前者保留正常演出，结局按空格略过字幕，后者减少动态效果。
- [旧卡五组](classic.txt)复走开场、常规路线、双精英、败局和超仓。开始复测时，旧操作脚本等待已移除的单击购买和连续精修入口，结尾第一次点击也只跳了字幕。已在本目录的[试玩脚本](../play.py)、[旧卡脚本](../regression.py)和[整局记录工具](journey.py)按现行双击、继续精修和字幕操作调整，未改工坊和结局实现。

- [状态对看](states.png)和[局部灰阶](closeup.png)能直接检查平潮与绝唱的剪影。[预警前后](breath.png)在 960 宽并排，390 宽改为上下排列。Chrome 对 60 个时间点逐个解码，18 组对看的开炉帧、关键帧均相符。Chrome 与 Edge 从选段进入「钟响不碎」并开战。名册检查了 294 处页面和媒体引用，无参数开局首击为 7。
- [试摆入口复测](entries.json)遍历 60 段对应的 41 个不同链接，960 宽逐个进入背包，核对在场实例、编号、位置，点勾印后确认地图航标可用或直接进入 8A。[核对日志](verification.txt)还包括八个源件输出的重组、改前存档、全部工作卡、14 组条件、100 组抽取种子及两级选段页的生成检查。

- [实时采样](cadence.json)用[本机无头 Chrome](cadence.py)在红嘴借镜约 9.6 秒点牙。真实时钟下，960 和 1440 宽开启特效分别捕捉到 5、6 次飞行时段的不同战斗时刻，命中时段各 7 次。开炉后一秒的更新数依次为 15、17，关闭特效时为 17、16。页面保留原画幅和色阶，省去点击时一张不会显示的重复全桌绘制。这是单机观测，不代表其他设备能稳定达到该帧数。

- 仓库根目录运行 [`npm run check`](workspace-check.txt)。文档、脚本和美术检查通过，测试 33 项中 27 项通过，6 项并行工具测试失败。逐条报错都指向既有的[规则 02](../../../../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)待审阅，和[首轮检查](../workspace-check.txt)一致。本轮没有改动其审阅状态。

### 复跑

使用 Node.js 24、已有 Python Playwright、Chrome 和 Edge。重录视频需要 FFmpeg 和 FFprobe。在器物目录 `2026-12-18-ebb-tide-items` 运行。只核对已有成品可用带 `--check` 的命令，浏览器操作会更新本目录证据。

```powershell
python -B effects/checkpoint.py --page
node ../2026-12-18-iteration/verify.cjs
node build.cjs --check
node test.cjs
node effects/verify.cjs --check
node effects/review.cjs --check
node review.cjs --check
python -B effects/browse.py
python -B effects/entries.py
python -B verify-review.py
python -B effects/controls.py
python -B effects/variants.py
python -B effects/journey.py run 1280 chrome
python -B effects/journey.py run 1440 chrome --animated
python -B effects/journey.py motion 1440 chrome
foreach ($mode in 'motion','steady','elite','loss','overflow') { python -B regression.py $mode --width 960 }
python -B effects/cadence.py
```

从源码更新成品时，按下列顺序重建整局、取样记录和两级审阅页。视频脚本只复用整局与片段校验均一致的缓存。[实机时钟与鼠标](stage.py)、[片段次序与操作](takes.py)、[录制和关键帧](reel.py)、[同帧比较](compare.py)、[播放器检查](browse.py)均在此目录。

```powershell
node build.cjs
node effects/verify.cjs
python -B effects/compare.py
python -B effects/controls.py
python -B effects/variants.py
python -B effects/reel.py --resume
node effects/review.cjs
node review.cjs
```

## 局限与下一步

- 同步对看是两局不同局面或时机的实战。对比同一输入下的绘制差异，使用「同帧对照」。所有录像和检查覆盖列出的场景，未穷举混合炉、每个敌阵与连续多灯的排列。实际伤害、回心和新增盾仍受敌方余血、盾与上限影响。
- 复现时保留 `demo.html` 即可独立玩整局。看选段页请保留整个目录，使用支持 H.264 的浏览器。录像无声，游戏保留原来的声音开关。
