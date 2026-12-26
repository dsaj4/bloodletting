---
title: 第一幕 r4 听潮候选 1 与同帧对照
kind: record
subtype: rehearsal
status: 已完成
review: 不适用
updated: 2026-12-26
summary: 基于已发布 r4 接入通过的听潮断阶构图，记录离线候选、同帧对照及回归验证。
recent_change: 核对新旧各 14 帧、两档交互、四战事件和 132 个起点，线上继续使用 r4。
change_record: docs/development/tasks/T-076-demo-coordination/task.md
---

# 第一幕 r4 听潮候选 1 与同帧对照

## 背景与固定输入

用户通过 T-082 的远灯、三块断阶和骨爪居中构图，指定先交本地候选与快速审阅，线上保留 [r4](2026-12-25-act1-r4.md)。总控在 `codex/first-playable` 的 `d903a0a` 上接手本批。T-083 战后演出继续暂缓，平衡研究独立推进。

- 游戏输入为 `act1-20261225-r4`，SHA-256 为 `ece40f0d3a6a9e4ccb56e40fd65840546f30efc04e9c69c3c3437b42e96e7633`。
- 美术输入为 `codex/outside-scenes` 的 `2cc681f`，通过记录在 `a58731e`。专项 `play.html` 的 SHA-256 为 `531c2330327e630ff698dabef1f57dc0b3b962f80b37c6d441a40bc39f04867f`，对照须加 `?seed=24&tide=causeway`。无参数专项页保留旧并列画面。

## 执行过程与登记明细

1. [候选构建](../../../../../prototypes/first-act/candidate-20261226-tide/build.py)读取锁定的 r4，在独立目录内使用通过稿的 `stag.js`、`causeway.js` 及 `Tide.paint` 绘制片段 `projection.js`。断阶默认生效，收取动画从新位置出发。校验其余字节时只排除这两段绘制和版本标记。保留原热区、支付、掉落、战斗、字体和声音。
2. [快速审阅](../../T-085-review-switch/task.md)默认打开 5C。按 K 暂停，按 V 或点「断阶 ⇄ 并列」切换，英文句号逐帧。`#tide` 从收取动画开始。刷新或重播保留所选构图，复制定位带上候选名和起点。常规 r4 审阅单独保留，校正标题、目录与反馈版号。
3. `act1-20261226-r4-tide-rc1` 的两份单页位于 `prototypes/first-act/candidate-20261226-tide/dist/`，完整摘要见 [SHA-256 清单](../../../../../prototypes/first-act/candidate-20261226-tide/sha256.json)。生成页不纳入 Git。

| 本地文件 | 字节 | SHA-256 前 16 位 |
| --- | ---: | --- |
| `public/index.html`，标题进入整局 | 31,808,149 | `fefaf6d4f5925e0c` |
| `review/index.html`，直达听潮 | 31,923,993 | `5232fa3c3c00c4c0` |
| `prototypes/first-act/review/dist/index.html`，常规 r4 目录 | 31,906,206 | `87034e0b29047ee2` |

## 实际结果与证据

同一时刻的 [候选断阶](2026-12-26-tide/causeway.png) 与 [r4 并列](2026-12-26-tide/parallel.png)。[专项检查](../../../../../prototypes/first-act/candidate-20261226-tide/check.py)在离线 Chrome 中执行。仓库根目录复建命令如下。

```powershell
python -B prototypes/first-act/candidate-20261226-tide/build.py
python -B prototypes/first-act/candidate-20261226-tide/check.py
python -B prototypes/first-act/review/check.py --tide
python -B prototypes/first-act/review/check.py --tide --all
python -B prototypes/first-act/review/build.py
python -B prototypes/first-act/review/check.py
```

- 另将专项 `play.html` 路径作为候选检查的首个参数。待机、托起及收取过程采样 14 帧，游戏画布像素摘要与专项通过稿完全一致。并列对照的 14 帧均与 r4 一致。比对排除浏览器工具栏和游戏画布外的界面。
- 1280 × 720 鼠标、1024 × 576 模拟触控均验证 7 L 无法支付且可离开，31 L 托起、放回、重新托起后确认，只扣 7 L，取得编号 12 和 17，回到地图。复用 r4 的 `check_rites.py` 检查两档各 45 个共享状态。
- 新旧切换前后核对游戏时间、动画进度、心血和背包，切回后画布一致。候选 132 个起点全部进入，两个审阅页均通过基础交互检查。复制内容通过测试替身截取，未改系统剪贴板。
- 73 件器物、92 种摆向通过。四战重放事件依次为 35、42、30、46 条，共 153 条，逐条与原战报一致。独立从 Git 源件重建三份单页，摘要与工作区对应产物相同。

## 局限与下一步

未做实体触屏验收。工作区 `npm run check` 改前改后均为 27/33，六项既有并行工具测试受成长规则来源审阅或格式检查阻塞。干净检出均为 22/23，既有 Markdown 断链从 T-024 指向 T-023 的记录开始。未改这些文件。候选仅供本地审阅，本批未推送、部署或切换服务器。
