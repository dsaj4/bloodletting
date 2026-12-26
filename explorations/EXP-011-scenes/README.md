---
title: EXP-011 · 赤潮圣堂页面目录
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-19
summary: 第一幕原版、18 个分景和现行整局入口，收录背包操作、验器、战斗前后镜头和各页复测。
recent_change: 更新七处选中原文的分景封面，链接背包拿放、精英、战后倒瓶与碎片的整局对照。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-19-handling/README.md
---

# EXP-011 赤潮圣堂

**[离线画册](review.html)**　·　[单文件试玩](demo.html)　·　[分岔样本](index.html)　·　[整局实录](demo/proofs/journey.mp4)　·　[调整交接](../../docs/development/tasks/T-066-scene-art/records/2026-12-16-demo-handoff.md)

[背包、精英与战胜实录](../../docs/development/tasks/T-066-scene-art/records/2026-12-19-handling/index.html)　·　[此前四项调整](../../docs/development/tasks/T-066-scene-art/records/2026-12-18-scene-controls/index.html)　·　[直战与背包版](../../docs/development/tasks/T-066-scene-art/records/2026-12-18-pack/demo.html)是现行整局。落瓶挂心演出结束或跳过后自动开战。上方原版整局保留战前整备。

## 目标与核心假设

整体 Demo 验证旅程和结算。其余页面各自负责构图、交互与状态。它们在这里同级管理。点击页面名查看设计，或在画册中点「设计」直接阅读。

| 范围 | 设计与验收 | 打开 | 画面 |
| --- | --- | --- | --- |
| 全程 | [第一幕 Demo](demo/README.md) | [整局](demo/index.html) | [看图](demo/proofs/contact.png) |
| 起航 | [标题主界面](title/README.md) | [分景](title/index.html) | [看图](title/proofs/binding.png) |
| 起航 | [仪式手册](manual/README.md) | [分景](manual/index.html) | [看图](manual/proofs/leaf-1.png) |
| 起航 | [分岔地图](map/README.md) | [分景](map/index.html) | [看图](map/proofs/sigil.png) |
| 战斗 | [战前整备](prepare/README.md) | [首层双刃](prepare/index.html) | [看图](prepare/proofs/prep.png) |
| 战斗 | [双瓶实战](combat/README.md) | [首层双刃](combat/index.html) | [看图](combat/proofs/ward.png) |
| 战外节点 | [调流工坊](workshop/README.md) | [分景](workshop/index.html) | [看图](workshop/proofs/inscription.png) |
| 战外节点 | [锻造与精修](forge/README.md) | [分景](forge/index.html) | [看图](forge/proofs/inscription.png) |
| 战外节点 | [血契奇遇 · 试刃](blade/README.md) | [分景](blade/index.html) | [看图](blade/proofs/inscription.png) |
| 战外节点 | [养血庭](court/README.md) | [分景](court/index.html) | [看图](court/proofs/inscription.png) |
| 战外节点 | [器脏圣所](temple/README.md) | [分景](temple/index.html) | [看图](temple/proofs/temple.png) |
| 战外节点 | [背包与瓶内整备](pack/README.md) | [分景](pack/index.html) | [看图](pack/proofs/inscription.png) |
| 战外节点 | [血契奇遇 · 听潮](tide/README.md) | [分景](tide/index.html) | [看图](tide/proofs/inscription.png) |
| 战后 | [战利品](loot/README.md) | [分景](loot/index.html) | [看图](loot/proofs/inscription.png) |
| 战后 | [精英馈赠](bonus/README.md) | [分景](bonus/index.html) | [看图](bonus/proofs/bonus.png) |
| 战后 | [回图与心血回充](recharge/README.md) | [分景](recharge/index.html) | [看图](recharge/proofs/recharge.png) |
| 终章 | [胜利 · 潮落无声](victory/README.md) | [分景](victory/index.html) | [看图](victory/proofs/victory.png) |
| 终章 | [失败 · 心跳止息](defeat/README.md) | [分景](defeat/index.html) | [看图](defeat/proofs/defeat.png) |
| 终章 | [旅程记录](ledger/README.md) | [分景](ledger/index.html) | [看图](ledger/proofs/route.png) |

## 已知结论与未决问题

### 如何试玩

- 单独复制 `demo.html` 即可用桌面 Edge 或 Chrome 离线试玩。标题进入第一层，选择双刃或盾牌。可在地址末尾加 `?seed=24` 复现抽取。页面刷新会清空旅程。
- 原版整备时把上方的血刃杯拖到左下角，再将护盾杯上移一格。开闸后点击金框炉。普通战后领取或改拿凝血，精英战有额外馈赠。战外按 B 打开背包。
- 战外按 B 查看背包，单击器物同时显示图标与效果原文，S 切换声音。现行整局里 3B 和 6B 的敌人先靠近战桌，放瓶挂心后自动开打。普通与精英战胜时，镜头沿用当局的器物与液面再转入倾倒。
- 地图在当前位置的图标下显示红色法阵。工坊单击商品验货、双击购买。锻造先选器物，单击精修效果预览，双击同一效果开炉。
- `review.html` 和各目录的 `index.html` 依赖工作区文件。战前和实战从真实首层进入，其他分景用固定状态。地图样本从 1A 之后开始，工坊只演示固定货架与旧器。另有[精英战后](loot/elite.html)、[满血养血庭](index.html#full)和[换瓶整备](index.html#refit)。

### 页面维护

每个目录的 `README.md` 是本页设计依据。各页用相同章节说明目的、构图与材质、操作与反馈、当前边界和验收方法。专用绘制代码就近保存，`proofs/` 保存当前画面、录影与测试证据。共用交互、材料和样本放在 `src/`，共用工具放在 `tools/`。同一段运行逻辑只维护一份，瞬时状态从设计页链接到实际负责的源件。

- 调整单页时先看该页的设计、当前画面和编辑源件。新建页面可沿用[地图页](map/README.md)的结构，设置相邻的 `page_order` 和 `page_group`，提供本目录入口与封面。同步上表和[离线检查](tools/pages-check.py)。
- [画册生成器](tools/pages.cjs)从各目录设计文档生成 `src/page-index.js`，供离线查看。[试玩组装器](tools/demo-build.cjs)读取页面源件、本地原型和 EXP-008，生成 `demo.html`。直接修改生成物会在重建时丢失。
- 美术沿用[仪式桌基准](../../workspaces/audiovisual-interaction/art/baseline.md)和[确认画面](../../workspaces/audiovisual-interaction/art/combat-atlas/plates/duel.png)。分景可独立取景，统一暗场、粗像素、玻璃、心肌与器物身份。按用户要求保留竖向地图、无人标题、实物操作与简短提示。

## 退出与采纳条件

在本目录使用 Node.js 24。设计改动运行前两行，画面或交互改动还需重建试玩并做对应实机检查。浏览器检查使用 Python、Playwright 与本机 Edge。

```powershell
node tools/pages.cjs
node tools/pages.cjs --check
node tools/demo-build.cjs
python tools/pages-check.py
node sample.cjs
node tools/demo-replay.cjs
```

如需重出背包、听潮或战利品图版，先运行对应的 `python tools/pack-check.py --capture`、`python tools/tide-check.py --capture` 或 `python tools/loot-check.py --capture`。随后运行 `python tools/plates.py`，听潮加 `--tide`，战利品加 `--loot`。`proofs/frames/` 是这一步的临时输入。需要分发整套画册时用 `python tools/review-pack.py` 生成并断网复验 `review.zip`，日常维护只保留源件和现行画面。

[整局复验](demo/README.md)读取现有导出，不能代替新一轮浏览器操作。逐页核对整图、缩略、明度和动态，连走前后节点，核对状态与资源。最后在仓库根运行 `npm run check`，将结果登记到 [T-066](../../docs/development/tasks/T-066-scene-art/task.md)。用户审阅后再决定采纳范围。
