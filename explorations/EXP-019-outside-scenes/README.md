---
title: 战外场景调整 · 第一幕对照
kind: proposal
subtype: exploration
status: 探索中
review: 待审阅
updated: 2026-12-21
summary: 保持原版地图，在战斗节点正式踏入时复用移光与红色法阵，亮起后停留再进入战桌。
recent_change: 按用户反馈撤回常亮水纹。战斗节点试用 1.65 秒踏入，增加进战时序检查和实机录像。
change_record: docs/development/tasks/T-082-outside-scenes/task.md
---

# EXP-019 战外场景调整

## 目标与核心假设

[用户决定与任务记录](../../docs/development/tasks/T-082-outside-scenes/task.md)。保留原地图，延长玩家正式踏入节点时的法阵动画。r1 对普通地点播放 0.96 秒移光，对战斗节点则在可进入且背包未超额时直接调用 Journey.pass。此次只处理会直接开战的节点。

[打开实机录像](evidence/entry.webm)（无声，约第 4 秒开始踏入） · [左路双剑](evidence/1280-seal.png) · [右路盾牌](evidence/1024-seal.png)

打开本目录生成的 play.html，开始游戏后点击双剑或盾牌。与 .tmp/r1/public/index.html 对照时均可加 ?seed=24。原地图无需切换，首轮 J 键和常亮试验已撤下。系统开启减少动态效果时沿用直接进入，体验动画需启用动态效果。

## 已知结论与未决问题

[构建脚本](build.py) 校验 r1 有声页完整摘要。试验沿用原版航线和红色法阵，在原动画进度 70% 时多停留 0.69 秒。水面与火星照常运动，不添加划桨声。时间取地图动画时钟。

| 点击后 | 画面与状态 |
| --- | --- |
| 0 至 0.672 秒 | 光沿选中路径移动，法阵在 0.432 秒后逐渐点亮。 |
| 0.672 至 1.362 秒 | 法阵亮足，保持原节点选择。此时仍在地图，战斗未开始。 |
| 1.362 至 1.65 秒 | 按原速度淡出。结束时只调用一次原进场逻辑。 |

不动战桌、字体、文字框、热区、掉落、战斗计时与判定。生成页 SHA-256 为 a554a58ddc7df5e1cbe93ca131a21604dd4dba3381b667e26ca1bb6f3d7251d3。

### 复测

仓库根目录使用 Python、Playwright 和 Chrome。已有经校验的 .tmp/r1 时可跳过前两条 Python 命令。生成页仅本地使用。

~~~powershell
$r = 'prototypes/first-act/release-20261221'
$d = 'explorations/EXP-019-outside-scenes'
python -B "$r/build.py" .tmp/r1
python -B "$r/smoke.py" .tmp/r1 docs/development/tasks/T-076-demo-coordination/records/2026-12-21-act1-battle.json
python -B "$d/build.py" .tmp/r1
python -B "$d/check.py" .tmp/r1
~~~

[离线检查](check.py) 在 Chrome 159 观测正常动效。1280 × 720 鼠标点 1A、1024 × 576 模拟触控点 1B，均在约 1.65 秒后进入战斗。中途点另一侧及按 B 不改目标。首战回图后进入 2A 仍为 0.96 秒。

减少动态效果下，两档开局、查阅 2B、领奖回图截图分别与 r1 逐字节相同。整备移入空袋、撤回、器物查阅与鼠标无效拖放通过。种子 24 首战按战报推进原引擎并比对事件，掉落均为 25、38、43。领取第一件后 12 凝血，改领凝血后 17，均回到 1A，心血 52.08。另跑正常动效鼠标领取。未测真机触控或逐个打通后续战斗节点。

## 退出与采纳条件

1.65 秒是本轮建议值，待用户判断法阵亮起后是否停留得当。后续调节只需改变 holdSeconds。未合并或部署。
