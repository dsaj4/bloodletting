---
title: 退潮时分第一幕 · 字体、战外与战斗演出分工
kind: record
subtype: ticket
status: 已完成
review: 不适用
updated: 2026-12-21
summary: 记录字体、战外场景和战斗演出的独立对话、工作树、r1 输入和转场分工。完成状态仅指启动登记。
recent_change: 核对三个新对话均已启动，工作树从 205b0f6 检出，恢复包和版本摘要一致。
change_record: docs/development/tasks/T-076-demo-coordination/records/2026-12-21-three-studies.md
---

# 第一幕三个专项的共同输入与交接

## 背景与固定输入

2026-12-21，用户明确三个方向并要求各新建对话。T-076 总控从 `codex/first-playable` 的 `2ebdb78` 直接承接登记，暂存区为空。总控维护本记录、总控页、任务与探索索引，建立三组任务页和探索入口。后续对话安排见[总控任务页](../task.md)。

统一取[已部署的集中试玩](2026-12-21-act1-release.md) `act1-20261221-r1`，代码提交 `87cae61`。保留 56 件墨绘、原心脏、第三版说明、血流、声音和现行玩法。四个开发入口尚未组合这批墨绘，不作本轮视觉对照。

## 执行过程与登记明细

| 任务 | 独立分支 | 接口与交接 |
| --- | --- | --- |
| [T-081 · 游戏字体统一](../../T-081-game-type/task.md) | `codex/game-type` | 字号和行高由本专项提出，文本框尺寸与位置交对应场景处理。不要全局替换字号或改写器物文案。 |
| [T-082 · 战外场景调整](../../T-082-outside-scenes/task.md) | `codex/outside-scenes` | 负责进战前的地图和战后可操作的战利品页。进战、碎瓶、转镜归 T-083。字体沿用底版，布局变化列出可用文字宽高。 |
| [T-083 · 战斗演出和动画调整](../../T-083-battle-motion/task.md) | `codex/battle-motion` | 只消费既有事件，保持战斗时钟、点击窗口、血流轨迹和音频触发不变。转镜从当局终态接到战利品输入恢复，和 T-082 共享首尾帧。 |

三边各写本树的任务目录和探索目录，脚本从不可变的 r1 读取输入，只生成自己的样机。主树保存启动时的任务卡，专项进度以各自分支为准。总控协调公共接入和声音组装。具体首轮切入点是建议，专项可按用户反馈调整。

## 实际结果与证据

2026-12-21 17:27（北京时间），总控核对三个新对话均已启动，各自从 `205b0f6` 检出。三份 `inputs.zip` 和 `sha256.json` 与主工作树逐字节相同。下列路径相对于本机 `C:/Users/Administrator/.codex/worktrees/`。开工补报和制作进度由各对话记在自己的任务页。

| 专项 | 对话 ID | 工作树 | 实时任务页 |
| --- | --- | --- | --- |
| T-081 | `01a297ec-a3e0-7842-bef5-2baf02e7d632` | `6c25/bloodletting/` | `docs/development/tasks/T-081-game-type/task.md` |
| T-082 | `01a297ec-bafb-7800-8ac7-229dcf4914a3` | `042f/bloodletting/` | `docs/development/tasks/T-082-outside-scenes/task.md` |
| T-083 | `01a297ec-c96e-7e51-a492-5c88e02083f9` | `7fdf/bloodletting/` | `docs/development/tasks/T-083-battle-motion/task.md` |

任务和探索入口可从工作台地图查阅。本批登记前后主工作区检查均为 27/33，六项并行工具测试停在规则 02 的审阅检查。独立检出均为 22/23，T-024 到 T-023 的历史引用仍缺失。

已核对[两版完整摘要](../../../../../prototypes/first-act/release-20261221/sha256.json)。有声页前缀 `1d76ce4dde04af8f`，普通页 `04e291ada07c6f33`。[种子 24 战报](2026-12-21-act1-battle.json)共四战 153 条事件。新检出不包含生成页，可在各自树根使用未占用的临时输出目录。

```powershell
$release = 'prototypes/first-act/release-20261221'
python -B "$release/build.py" .tmp/r1
python -B "$release/smoke.py" .tmp/r1 docs/development/tasks/T-076-demo-coordination/records/2026-12-21-act1-battle.json
```

普通页和有声页分别在输出目录的 `plain.html` 与 `public/index.html`。代码与资源在 `inputs.zip` 内，临时解包到自己的工作树。原版检查会锁定摘要，候选另测，不用更新原版摘要来通过检查。

## 局限与下一步

先做同尺寸、同状态对照，再在组合版复测。首轮建议 1280 × 720 和 1024 × 576。涉及文字的交接保留最长说明和最窄框，涉及转镜的交接保留最后战斗帧、第一帧可交互画面与当局战报。若改动交叉，先向总控补报。专项交付不自动更新服务器。
