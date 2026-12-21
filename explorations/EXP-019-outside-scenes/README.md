---
title: 战外场景调整 · 第一幕对照
kind: proposal
subtype: exploration
status: 探索中
review: 待审阅
updated: 2026-12-21
summary: 从地图、整备、战利品的实机操作比较选中反馈，试验用金色水纹标出可走节点。
recent_change: 新增 J 键原位切换、两档同状态截图和首战领取回图回归，保留发布版玩法。
change_record: docs/development/tasks/T-082-outside-scenes/task.md
---

# EXP-019 战外场景调整

## 目标与核心假设

[T-082 任务范围与开工记录](../../docs/development/tasks/T-082-outside-scenes/task.md)。整备选中引航灯后有亮框和右侧铭牌，战利品拿起后会放大并出现确认印。地图上，同样的交叉剑会同时出现在近处与远处。查阅未开放的赤潮圣堂也会出现浮动、夹角和水波。玩家可能把查阅反馈理解成可以前往。

首轮只试地图。保留当前位置的红色印记，在每个可走节点脚下加一圈断开的金色水纹，两端留亮点。未开放节点降低亮度，查阅时提亮并保留地名和路线，取消抬升、水波与选路夹角。希望玩家在触屏上无需先悬停，就能找到下一步。没有更改文字、字体、布局、文字框宽高、热区和航行转场。

## 已知结论与未决问题

打开本目录生成的 play.html，开始游戏后在地图静止时按 **J** 切换，默认显示试验版。V 仍是原版声音面板。可在地址后加 ?seed=24 固定本局，或用 ?seed=24&view=original 从原画面开始。触屏可分别打开这两个地址。试着先点上方红色圣堂，观察名称，再点左侧双剑。取胜领取后，刚才那座圣堂现在可以前往。

| 种子 24，同状态实机截图 | r1 | 试验 |
| --- | --- | --- |
| 1280 × 720 开局 | [原图](evidence/1280-r1.png) | [金色水纹](evidence/1280-lit.png) |
| 1024 × 576 点按未开放的圣堂 | [原图](evidence/1024-locked.png) | [仅查阅](evidence/1024-inspect.png) |
| 1280 × 720 首战领取器物返回 | [原图](evidence/1280-returned-r1.png) | [圣堂开放](evidence/1280-returned.png) |

### 复测

从仓库根目录用 Python、Playwright 和 Chrome 运行。若已有通过摘要的 .tmp/r1，可跳过前两条 Python 命令。生成页仅本地使用，提交保留增量与证据。

~~~powershell
$r = 'prototypes/first-act/release-20261221'
$d = 'explorations/EXP-019-outside-scenes'
python -B "$r/build.py" .tmp/r1
python -B "$r/smoke.py" .tmp/r1 docs/development/tasks/T-076-demo-coordination/records/2026-12-21-act1-battle.json
python -B "$d/build.py" .tmp/r1
python -B "$d/check.py" .tmp/r1
~~~

[构建脚本](build.py) 核验有声页完整摘要后，仅在 Estuary 内插入[水纹绘制与切换](landing.js)并调整节点状态。生成页 SHA-256 为 cf09ce928d1ecec7fdcab8bcd954739e57feeacc31cd2ce9c61f7d27993b7fec。

[离线检查](check.py) 使用 Chrome 159。两档对照启用减少动态效果，J 切回后的首屏 PNG 与原版逐字节相同，按钮位置、大小、标签相同。两边都可查阅 2B，路径保持为空。整备选中、放大查阅、移入空袋、撤回、合包，再进 1A。鼠标另测无效拖放复位。战斗按首战记录推进原引擎并比对事件，战外操作用页面点击或模拟点按。另测候选 1B 进入战斗。

首战掉落编号均为 25、38、43，结算 12 凝血，心血 52.08。放大查看再取消选择后，1280 × 720 鼠标领取第一件，仓内为 25，资金仍为 12。1024 × 576 模拟触控改领凝血，空仓，资金 17。均返回 1A，可走 2A、2B。候选另跑正常动效的鼠标流程。未做真机触屏、手动战斗计时或玩家辨识速度测试。

## 退出与采纳条件

建议先看不移动鼠标时能否说出两处落点，再看远处的工坊、圣堂和双剑是否还能辨认。若远景偏暗，下一轮只回调未开放图标亮度，保留水纹作对照。首轮未定案，采纳后由总控协调接入。
