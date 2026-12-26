---
id: T-039
title: 六款重点实机的美术、界面与玩法设计卡
kind: record
subtype: task
status: 已完成
review: 不适用
owner: 美术设计
updated: 2026-12-13
stage: 六卡及离线对照页已交付，设计假设待审阅
summary: 复看用户指定的六款游戏，记录画面构成、操作与反馈，提取供 Bloodletting 审阅的设计方法。
recent_change: 交付六张设计卡、60 个时间点与八组对照，实测离线阅读，标明公开视频补样及两段长片覆盖边界。
change_record: docs/development/tasks/T-039-game-art-reference/task.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与本地战前构图、T-038 资料
branch: codex/first-playable
---

# T-039 六款重点实机的美术、界面与玩法设计卡

## 目标与范围

用户指定二维参考《古神的炼金术》《炼血魔瓶》《Dungeonbound》，像素参考《小丑牌》，空间参考《邪恶冥刻》《菇域幽城》。按用户分组研究视觉方法，不将此分组解释为渲染技术结论。成果落在视听工作区的独立参考卡目录，区分视频观察、设计解释及本作待试想法。只读使用共享库，不改既有规则、构图、风格首选或游戏原型。

## 输入与依赖

[共享库入口](../../../research/gameplay-library-ref.md) · [战斗契约](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md) · [战前母版](../../../../workspaces/audiovisual-interaction/art/composition/README.md) · [信息结构三稿](../../../../explorations/EXP-006-ui-directions/README.md)。

## 完成条件与进度

- [x] 逐款列明录像出处、时间、采样和证据边界。
- [x] 六张可独立审阅的设计卡，包含美术、UI、玩法与动态方法。
- [x] 对照本作相同决策，列明可借鉴之处与不能直接套用的条件。
- [x] 复核视频画面、文档和离线阅读入口。

## 过程记录

- 2026-12-13 开工时本分支有大量既有改动。共享库 G-025、G-030、G-002、G-016 对应四款，旧报告有些图来自商店，需区分版本。另两款在当前总表无独立条目。
- 2026-12-13 已将[六张设计卡](../../../../workspaces/audiovisual-interaction/art/reference-cards/README.md)与[离线研读页](../../../../workspaces/audiovisual-interaction/art/reference-cards/index.html)放入美术工作区，在[美术入口](../../../../workspaces/audiovisual-interaction/art/README.md)和[任务入口](../../README.md)各加导航。共享库只读，未改规则、视觉基准、首选或原型。

### 本次怎样看片

先查上述四篇的录像、玩法与版本，再从实机按操作前后抽看。两款公开补样单列来源。使用本地视频缓存、视频理解工具与 FFmpeg 按时间取帧。逐项核对光标、物件轮廓、文字读数、镜头切换与结果落点。保留 60 个互不相同的缩略画面，约 6 MB，未把原视频放入美术工作区。研究选择的时刻，不宣称全片逐帧审阅。未读音轨。

| 卡 | 录像与重点 | 限制 |
| --- | --- | --- |
| [V01](../../../../workspaces/audiovisual-interaction/art/reference-cards/V01-alchemortis.md) | G-025 · 04:58–05:07 炼金、17:10.5 跨阵 | Demo，具体版本未明。 |
| [V02](../../../../workspaces/audiovisual-interaction/art/reference-cards/V02-flask.md) | G-030 · 03:08.2–03:09.5 进店、14:00 三排、16:30 战斗 | 早期 Demo，后续灌注与连携标识不追认到旧画面。 |
| [V03](../../../../workspaces/audiovisual-interaction/art/reference-cards/V03-dungeonbound.md) | G-002 · P1 12:25–12:42 融合、P2 45:20 多路效果 | 库中标注 v1.0.5，四人局。 |
| [V04](../../../../workspaces/audiovisual-interaction/art/reference-cards/V04-balatro.md) | 公开补样 · 08:41.5–08:48 第一张 K 再次触发 | 保留 16∶10，无法由录屏还原原生像素尺寸。 |
| [V05](../../../../workspaces/audiovisual-interaction/art/reference-cards/V05-inscryption.md) | 公开补样 · 01:00–01:07 牌列到秤、03:09 与 07:07 翻书 | 第一幕剪辑，白色解说字幕排除在 UI 之外。 |
| [V06](../../../../workspaces/audiovisual-interaction/art/reference-cards/V06-shroom-and-gloom.md) | G-016 · P1 03:24–03:41.4 开锁与交战、P2 01:00 双门和 06:56 营地 | 两段录像缓存超时。P1 本地数据至约 29:58，P2 至约 29:28。所有选帧都在可解码段内，未分析后半程。 |

### 阅读、复核与边界

- [阅读页](../../../../workspaces/audiovisual-interaction/art/reference-cards/index.html)和文字卡共用本地数据。来源含视频号、分 P、CID 与作者，逐帧列出采样时间。页面的分区为主图人工估计，显示面积与按键热区不同。三组分类依照用户参考意图。
- [测量脚本](measure.py)用 Python、NumPy、Pillow 只读检查截帧，输出主图尺寸、明暗占比和色样，以及图 03 与 06 的分区差异。算法和阈值在每张卡的证据部分。压缩画面不能确定光照、着色器或画笔参数。分区差异不能替代眼动或玩家测试。
- [生成脚本](build.mjs)按记录模板输出六份文字卡。运行 `node docs/development/tasks/T-039-game-art-reference/build.mjs --check` 核验六份正文和源数据一致。60 张 JPG 均成功解码，SHA-256 无重复。
- 在本地 Edge 以文件方式打开，1366 和 390 CSS 像素宽各检查六卡、60 个时刻、30 处分区、8 组预设对照、独立选片、放大、灰阶、键盘、切换后刷新、返回单卡、本地链接与横向溢出。均通过。窄屏为浏览器视口测试，未验证真机触屏或小字辨认。
- `npm run map -- --kind record` 已列出 V01–V06 与 T-039。`npm run check` 文档、脚本、美术校验及 29 项测试通过。六卡待用户审阅，未做游戏实现与用户测验。工作区留有原先未提交内容，本次未提交、合并或推送。
