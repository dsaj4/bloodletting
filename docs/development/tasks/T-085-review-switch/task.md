---
id: T-085
title: 第一幕快速审阅版
kind: record
subtype: task
status: 已完成
review: 不适用
owner: T-076 开发总控与 T-085 审阅专项
updated: 2026-12-26
stage: r4 常规审阅与听潮候选对照均已本地验收
summary: 从 r4 或听潮候选直接打开地图各站、演出、器物和联动，支持重播、逐帧、复制定位与听潮对照。
recent_change: 听潮候选直达 5C，按 V 切换同一时刻的两种构图。修正常规审阅标题和反馈中的旧版号。
change_record: docs/development/tasks/T-076-demo-coordination/records/2026-12-26-tide-candidate.md
baseline: 第一幕 r4 · ece40f0d3a6a9e4 · r3 回滚 c04309234be316fc
branch: codex/first-playable
---

# T-085 第一幕快速审阅版

## 目标与范围

让反馈者跳过重复游玩，直接进入需要审阅的段落。两个入口都可以离线打开。

- [听潮候选 1](../T-076-demo-coordination/records/2026-12-26-tide-candidate.md) 位于 `prototypes/first-act/candidate-20261226-tide/dist/review/index.html`。默认进入 5C 断阶版。在听潮和收取动画里按 K 暂停，按 V 或点「断阶 ⇄ 并列」原位对照。`#5C~r4` 和 `#tide~r4` 分别从旧构图的待机与收取起点进入。重播保留当前构图。
- r4 常规目录位于 `prototypes/first-act/review/dist/index.html`。见[目录截图](records/review-menu.png)和[听潮暂停画面](records/review-5C.png)。

- 点「切换场景」打开目录，输入名称或编号，按回车进入首项。地图站点直接进入对应场景。看完整入场可选「落瓶挂心」或「精英入场」。
- 点「上次」或按 J 往返最近两个起点。方括号切换前后项，反斜杠重播，反引号开关目录。打开目录会暂停，关闭可继续。切换或刷新会从所选起点重新开始。
- K 暂停，英文句号前进 1/60 秒，F2 收起或恢复工具栏。画面支持半速、原速和两倍速，音频保持原速。听音效请用原速。
- 「复制定位」附起点、路线、状态和时间。链接只复现起点，本机文件路径仅适用于同一路径。后续手动操作需要另行描述。例子有 `#2B` 试刃、`#5C` 听潮、`#break` 碎瓶与倾倒、`#VSL-0009` 破甲骨锥皿。
- 器物目录覆盖 73 件，直接选中对应的整备详情。原版「器物试摆」保留退潮时分 56 件及联动试战。整备内可打开血流预演拖动时间线。

## 输入与依赖

[线上 r4](../T-076-demo-coordination/records/2026-12-25-act1-r4.md) 和听潮候选沿用 [r3 实际通关战报](../T-076-demo-coordination/records/2026-12-21-r3/journey-battle.json)。种子固定为 24。[场景脚本](../../../../prototypes/first-act/review/scenes.js)按预定路线用引擎结算前站，战后取凝血，优先回血，圣所和祝福强化心脏。选中节点后可继续游玩。胜利和账本使用已验收战报，失败按首战不操作生成。审阅起点采用固定样本，不能代替平衡试验。

[构建](../../../../prototypes/first-act/review/build.py)核验版本，嵌入[界面](../../../../prototypes/first-act/review/shell.html)、[操作](../../../../prototypes/first-act/review/desk.js)和[审阅时钟](../../../../prototypes/first-act/review/clock.js)，仅生成独立目录下的 dist。不同起点重建内嵌页面，避免旧计时器、战斗或弹窗干扰。未改线上文件、发布脚本和规则。

## 完成条件与进度

- [x] 离线 Chrome 逐项进入 132 个不同起点。36 个常用入口与 18 站有 10 处重复，再加 73 件器物与 15 套联动。
- [x] 实测试刃领取和重播、听潮刷新、圣物检索、上次切换、暂停逐帧、战斗内快捷键、碎瓶转场中切换、领取战利品及精英祝福、导出账本、试摆直战和连续切换。模拟触屏检查跳站与切换器物。未做手机真机验收。
- [x] [检查脚本](../../../../prototypes/first-act/review/check.py)与证据随本批源件整理。仓库根目录复建使用 Python 及 Node 24，检查另需 Playwright 和 Chrome。

```powershell
python -B prototypes/first-act/review/build.py
python -B prototypes/first-act/review/check.py
python -B prototypes/first-act/review/check.py --all
python -B prototypes/first-act/candidate-20261226-tide/build.py
python -B prototypes/first-act/review/check.py --tide
python -B prototypes/first-act/review/check.py --tide --all
```

## 过程记录

2026-12-26 总控为听潮候选增加同帧对照，实测暂停、逐帧、切换、刷新、重播、反馈文字和收取。常规审阅仍读 r4，校正目录、标题与反馈版号。候选页的 132 个起点逐项进入通过。

2026-12-25 总控将审阅版输入从 r3 切换到本地 r4，保留原有快速跳转和固定起点逻辑。离线基础交互与 --all 132 个起点复测通过。审阅页单独处理旧圣物没有容器部件的详情显示，保留稳定版原件。
2026-12-22 08:30 总控在原对话直接承接并登记。T-085 对话只读盘点入口。T-076 在 D:/bloodletting 主树独占审阅目录、本任务、任务入口及总控登记，测试输出留在 .tmp/T076-review。保留任务入口和总控页原有未提交行。审阅版单独处理旧圣物没有容器部件的详情显示，保留 r3 原件。
从暂存文件独立复建，输出与本地验收页逐字节一致，共 28,809,036 字节，SHA-256 前缀为 `9385a8df27c57b86`。全仓检查改前改后均为 27/33，规则 02 的审阅状态仍影响六项并行工具检查。
