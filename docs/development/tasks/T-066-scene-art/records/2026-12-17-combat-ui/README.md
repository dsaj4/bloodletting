---
title: T-066 · 双瓶实战 UI 设计确认与同帧对照
kind: record
subtype: review-board
status: 已完成
review: 不适用
updated: 2026-12-17
summary: 记录用户确认的双瓶实战 UI，用关底、初战和窄瓶三场实录说明信息取舍、独立试打与完整 Demo 的实现范围。
recent_change: 用户确认 UI 基准和战中设计。标明对照页的确认稿，保留原版对照、画面与试打证据，暂未接入完整 Demo。
change_record: docs/development/tasks/T-066-scene-art/task.md
---

# 双瓶实战 UI 设计确认与同帧对照

[打开离线对照与试打](index.html) · [通用 UI 基准与工坊参考](../2026-12-17-ui/README.md) · [任务进度](../../task.md)

## 背景与固定输入

**用户确认**　2026-12-17，用户回复「确认，目前UI基准和战中设计很好。」后续战中 UI 以[常态](duel.png)、[主动查阅](inspect.png)、[受击与格挡](impact.png)和离线试打中的「确认稿」为准。对照页的「现行」展示完整 Demo 仍在使用的界面。外层回放、灰度和试打控件仅用于审阅。

**取景**　读取[双瓶实战说明](../../../../../../explorations/EXP-011-scenes/combat/README.md)、[规则 07](../../../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)与[现行战中美术基准](../../../../../../workspaces/audiovisual-interaction/art/baseline.md)。使用 [bell 关底](../../../../../../explorations/EXP-011-scenes/demo/proofs/bell.json)、[steady 初战](../../../../../../explorations/EXP-011-scenes/demo/proofs/steady.json)、[elite 窄瓶](../../../../../../explorations/EXP-011-scenes/demo/proofs/elite.json)的摆放和输入。保留心脏、瓶体、器物、活水、弹道及实际判定。

## 执行过程与登记明细

**已确认的战中设计**　常态省去说明文字，桌沿留空。关底第 11.10 秒，玩家要同时看见碎铃杯和骨锤合炉都能释放，敌人还剩 0.5 秒出手。按住右键查阅骨锤时，倒计时与两处可点击的金框仍须完整可见，战斗继续。

| 玩家要判断的事 | 确认稿处理 | 画面 |
| --- | --- | --- |
| 哪里可点，哪几件一起动 | 一炉一圈，金色细线与尖角提示可释放。蓄积中只留一条进度，水下用青色。敌炉用落刃与剩余秒数 | [现行](before.png) · [简约稿](duel.png) |
| 这次能打多少，能否挡住下一击 | 按住右键，桌沿出现名称、合炉件数、蓄量、流向和效果。骨锤与护盾杯合计创击 14、护盾 7。松开即收 | [现行查阅](before-inspect.png) · [简约稿查阅](inspect.png) |
| 盾挡住了多少，强灌去了哪里 | 敌方创击 17，盾挡 7，心脏旁显示实际损失 10。强灌 10 显示在受方水线旁 | [格挡](impact.png) |
| 同时命中怎样读 | 同一时刻、同一目标的同类数值求和。两爪各造成创击 6、强灌 3，显示心血 −12、底水 +6。保留各自的弹道和手部演出 | [连击](double.png) · [浸没](wet.png) |

心脏旁常驻心血当前值、比例线和流速，底水读数跟随水线移动。空白处按住右键看上限和总计时，血沸临近时计时自行出现。曾试过总计时与双侧上限常驻，缩小后两个计时会争夺注意力。

**技术实现**　[装配脚本](build.cjs)调用[原有仪式桌装配器](../../../../../../explorations/EXP-011-scenes/tools/ritual-build.cjs)，在内存中连接原型引擎、命中测试、事件和右键资料。两种显示共享同一场战斗。试稿复用[工坊符号](../2026-12-17-ui/study.js)，另有[图形与数值](ink.js)、[排版](ink.css)、[回放及输入](study.js)、[审阅页模板](review.html)和[审阅控件](review.js)。本目录内以 Node.js 24 执行 `node build.cjs` 生成独立的 `index.html`。完整 Demo、画册、原型和基准都未改动。

## 实际结果与证据

- 确认后更新了对照页标题、控件说明和「确认稿」标签，重新运行 `node build.cjs`。逐字比对生成文件，只有上述三处文案变化，内嵌战斗代码相同。再次运行 `python -B render.py --check` 通过。确认画面、完整 Demo 和画册的校验值未变。
- 打开对照页默认定位在「双满」。按住空格看现行，松开返回，支持灰度、拖时间和跳到指定瞬间。「自己出手」从相同摆放开闸，左键释放，右键按住查阅。试打时持续计时，外层时间轴仅供回放使用。
- 在本目录用 [render.py](render.py) 生成七张 1280 × 720 的实机截图，`python -B render.py --check` 在 Chrome 离线复核。1600 × 900、1280 × 720、960 × 540 三种尺寸下，三场战例的输入、全部战斗事件、结局、时长与剩余心血均与实录相符。逐个检查 15 个取景点的信息层边界，并查看灰度和 640 × 360 缩略图。实测试打时按住右键查碎铃杯，敌方预警可见，时间继续推进，松开后左键成功震断。
- 在 EXP-011 执行 `node tools/pages.cjs --check`、`node tools/demo-replay.cjs` 和 `python -B tools/pages-check.py` 通过。覆盖 19 个单元、73 个媒体链接和 6 条路线共 19 场战斗。将未改动的 Demo 与专项脚本复制到本记录内的临时目录，运行 `python -B tools/demo-check.py table` 与 `python -B tools/demo-check.py motion` 均通过，临时目录已清理，保留原页面证据。完整 Demo 与画册的 SHA-256 校验值未变。
- 仓库根目录在 Node.js 24.13.1 下运行 `npm run check`，文档、脚本与美术校验通过。测试共 33 项，通过 27 项，失败 6 项，退出码 1。六项均为并行工具读取[规则 02](../../../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)时遇到已有的审阅状态问题。未更改该规则。

## 局限与下一步

独立试打只覆盖三个开闸后的战例，到胜负为止，不回写旅程。设计已确认，完整 Demo 尚未接入。合炉链节、分流方向和震断图形的初见辨识度仍需真人判断。未验证全部词条组合、长时间血沸和跨硬件表现。后续继续讨论器物、心脏与各主要界面，最后统一整理基准。
