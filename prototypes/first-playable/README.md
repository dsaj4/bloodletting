---
title: Bloodletting 第一幕 · 赤潮圣堂
kind: index
subtype: section
status: 待审阅
review: 待审阅
updated: 2026-12-15
summary: Windows 第一幕离线试玩、键鼠操作、双瓶整备与圣物照射预览，附战报重放和检查入口。
recent_change: 同步四向圣物预览，区分新旧战报，补充圣物范围测试入口。
change_record: docs/development/tasks/T-071-relic-range/records/2026-12-15-relic-range.md
---

# Bloodletting · 赤潮圣堂

**双击 [index.html](index.html) 或 [启动游戏.cmd](启动游戏.cmd)。** 若 Windows 把网页关联到了编辑器，请右键选择用 Edge 或 Chrome 打开。保留同目录下的 `assets` 和 `src`。便携包先完整解压。无需联网、安装依赖、启动 Node.js 或审阅工作台。

打开后，两尊雕像之间有一颗滴血的悬心。选「开始游戏」，从地图最下方两个亮起的地点中选一个。顶部可切换全屏和声音。关页退出，刷新会清掉本局进度。战后和结局可导出战斗记录，记录用来复盘，不能读档续玩。

![关底实机，护盾接住部分创击，紫色强灌越过护盾](evidence/impact.png)

## 第一场可以这样试

1. 把骨锤右下方的盾杯往上挪一格。松手前观察两路水怎样汇入同一座炉。按 Z 撤回，比较两种摆法。
2. 开闸后先让最上面的血刃杯留满。等下面的炉亮起金框，点其中任何一格。提早点掉顶杯会截断下游来水。
3. 瓶底水没过器物顶缘后，看青色进度。遇到巨炮预警时，试着用碎铃杯打断，或在它出手前打开护盾。
4. 战后悬停贡献条，看这座炉在瓶里的位置和在心血曲线上的出手时刻。离开战斗后，在「手册」里可查 26 张卡的图鉴。

拿到圣物后，悬停或拖动它查看[四向照射预览](evidence/relic-range.png)。细线遇到第一炉就停。亮框标出能受益的整炉，虚框表示还要等圣物点亮。图中右侧盾杯挡住了更远的刃杯，底排两件合炉一起受益。开战后照射线收起。

| 操作 | 键鼠 |
| --- | --- |
| 移动、取下或放回 | 左键拖放到格子或底栏暂存仓。点仓内器物可选熔解，确认后无法撤销 |
| 旋转、撤回、取消 | 右键或 R 旋转，Z 撤回摆放，Esc 取消拖动或关弹窗 |
| 释放、查阅 | 左键释放已满的炉，按住右键查详细数值，松手即隐。交锋中时钟持续运行 |
| 图鉴、声音、全屏 | 图鉴内用左右方向键翻页，M 切换声音，右上角切换全屏 |

## 实机画面

全部来自本机离线浏览器，未在截图上另加图层。详细路线和时间见[复测记录](../../docs/development/tasks/T-024-playable-build/records/2026-12-12-validation.md)。

- [标题](evidence/title.png) · [分支地图](evidence/map.png) · [器物与生灵](evidence/book.png) · [拖起试摆](evidence/preview.png)
- [调流工坊](evidence/shop.png) · [换瓶退仓](evidence/narrow.png) · [听潮奇遇](evidence/pact.png) · [圣坛巨坝](evidence/elite.png)
- [巨炮预警](evidence/warn.png) · [震断](evidence/break.png) · [盾挡与强灌](evidence/impact.png) · [悬停回亮](evidence/contribution.png)
- [关底复盘](evidence/report.png) · [通关](evidence/end.png) · [首战落败](evidence/loss.png)

## 工程、输入与复现

[开发任务 T-024](../../docs/development/tasks/T-024-playable-build/task.md)验证 S01 双瓶在实时操作中的可读性、同源预览与水量守恒、一幕构筑和续航。按 [T-023 蓝图](../../workspaces/demo-planning/01-first-playable.md)和[节点配置](../../workspaces/gameplay-content/content/locations/first-playable.md)实现。输入含未跟踪文件，固定提交和 66 份 SHA-256、26 张源卡路径见[输入清单](qa/inputs.json)。试玩回充取心血上限的 55%，原草案为 25%，详见[续航对照](evidence/attrition.json)。这些试配只在本目录生效。

| 入口 | 内容 |
| --- | --- |
| [卡表](src/cards.js) · [战斗](src/engine.js) · [旅程](src/run.js) | 实体编号、几何与敌阵，120 Hz 仿真、出手与水量账、节点及经济 |
| [交互](src/game.js) · [界面](src/game.css) | 页面、引导、键鼠、图鉴和结算。逻辑画幅 1600×900，窗口等比适配 |
| [场景](src/art.js) · [本地图版及提示词](assets/prompts.json) · [声音](src/sound.js) | 图版切片、玻璃前后遮挡、流线、波纹与弹道，Web Audio 实时合成 |
| [战斗测试](qa/engine.test.cjs) · [旅程测试](qa/run.test.cjs) · [圣物范围](qa/relics.test.cjs) · [极端试摆](qa/extremes.cjs) | 首战分流、合炉、浸没、巨炮两种结算、战败与经济边界 |
| [浏览器复测](qa/browser.py) · [解压复测](qa/portable.py) | 实时时钟、鼠标与按键、断网请求检查、截图和导出 |

在本目录用 Node.js 24 复核。只有源件校验需要仓库里的本地输入。

```powershell
node qa/sources.cjs
node --test qa/*.test.cjs
node qa/routes.cjs
node qa/extremes.cjs
node qa/replay.cjs evidence/relic-range.json evidence/steady.json evidence/elite.json evidence/bell.json evidence/loss.json
```

界面复测另用 Python、Playwright 及已安装的 Edge、Chrome。仅运行游戏时不需要这些测试工具。按键时刻受机器调度影响，精确复现请用上面的记录重放。

```powershell
python qa/browser.py steady
python qa/browser.py elite --width 1280
python qa/browser.py bell --channel chrome
python qa/browser.py loss --channel chrome --width 1280
```

直接打开时随机抽取种子。在文件地址后加 `?seed=24` 可复现相同选择顺序下的货架和奖励。每战重放使用入场阵型与真实点击时间，逐项比较终局、账目和事件序列。[T-071](../../docs/development/tasks/T-071-relic-range/task.md) 起采用四向照射。新战报带有 `relicRange` 标识。重放更早的战报时沿用旧版全瓶范围。

## 验证与移交边界

本机测试涵盖完整通关、失败重开和两种目标画幅，详见[实际结果与未验证项](../../docs/development/tasks/T-024-playable-build/records/2026-12-12-validation.md)。尚未做外部真人两秒读图、听感评审或第二台 Windows 设备兼容性测试。保留到 T-024 审阅和试玩反馈完成，再决定移交。三幕、联机、局外成长及正式工程不在本次范围。
