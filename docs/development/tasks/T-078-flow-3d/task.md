---
id: T-078
title: 血流 3D 效果打磨
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 血流 3D 专项对话
updated: 2026-12-20
stage: 已确认格心只约束判定，第三轮分流样机待审阅
summary: T-078 双瓶血流的立体感、遮挡、分流落点与排血冲击，附离线样机、逐轮对照和实测。
recent_change: 按已确认方向分开格心判定与血滴轨迹，加入就近承接、错峰滴落和暂停悬停核对。
change_record: docs/development/tasks/T-078-flow-3d/records/2026-12-20-branches.md
baseline: 8caa61a 与 T-076 固定试玩 7bea36b97d487c83
branch: codex/flow-3d
---

# T-078 血流 3D 效果打磨

## 目标与范围

用户选定现有双瓶构图，优先看血流的立体感、入瓶冲击和前后遮挡。打磨运动中的血液，从离开出口到落入容器。器物外形、流路规则和结算时序沿用输入，瓶口几何只作遮挡参考。

第二轮用户要求减弱两侧分流的导轨感，让血沿器物流下。器物触发时要看得出一大片血液落下，瓶内液面随冲击产生不同程度的震荡。

第三轮用户确认只有判定需要遵循格心。支流可从器物边缘脱落，按实际形状就近承接，空处向下滴入池中。保留分流目标、流量和结算。此次确认针对表现方向，样机效果仍待审阅。

在 `codex/flow-3d` 的独立工作树内，只写本任务目录和 [EXP-016](../../../../explorations/EXP-016-flow-3d/README.md)。样机和脚本输出放在该探索的 `prototypes/`，验证材料放 `records/`。总控负责公共索引，不改共享 Demo 或另一专项的文件。

## 输入与依赖

- [共同输入与分工](../T-076-demo-coordination/records/2026-12-19-visual-studies.md)。从固定源件的 `2026-12-18-pack/flow.js`、`liquid.js` 和 `EXP-008-ritual-table/battle-study.js` 核对已有流路。
- 主工作区只读图册 `D:/bloodletting/docs/development/tasks/T-066-scene-art/records/2026-12-18-baseline/README.md`。

## 完成条件与进度

- [x] 提供[可重播的双瓶样机](../../../../explorations/EXP-016-flow-3d/prototypes/index.html)与同构图原版对照，标明 3D 实现方式。
- [x] 实看出流、入瓶、停流，核对落点、前后遮挡与流畅度，保留[首轮实录](../../../../explorations/EXP-016-flow-3d/records/duel.webm)和[首轮实测](records/2026-12-19-flow.md)。
- [x] 按反馈修订分流和触发反馈，保留[第二轮实录](../../../../explorations/EXP-016-flow-3d/records/release.webm)和[落血实测](records/2026-12-19-release.md)。
- [x] 让格心只约束判定，分开核对轨迹和规则，保留[两轮并排慢放](../../../../explorations/EXP-016-flow-3d/records/branches.webm)和[第三轮实测](records/2026-12-20-branches.md)。
- [x] 整理源件、验证证据和后续待决定项，仅提交本任务差异并复核本地提交。

## 过程记录

- 2026-12-19 13:38（UTC+8）血流 3D 专项开工通知已发至 T-076 总控 `01a28c88-12d8-7501-8ca5-556f9ea4dc5a`，通道返回接收轮次。独立目录 `C:/Users/Administrator/.codex/worktrees/9376/bloodletting`，干净起点 `1e4857e`，挂接空闲同提交分支 `codex/flow-3d`。范围仅 T-078 和 EXP-016，自有临时目录 `.tmp/`。固定试玩前缀 `7bea36b97d487c83` 一致。改前 `npm run check` 22 通过、1 失败，T-024 的历史链接指向缺失的 T-023 任务页。
- 2026-12-19 [首轮制作和检查](records/2026-12-19-flow.md)。只读核对源件清单与双瓶战斗脚本，组装只生成 EXP-016 下的 `prototypes/index.html`。下一步由用户审阅高光、冲击幅度和读图效果。未改动主目录、共享 Demo 或 T-079。
- 2026-12-19 从首轮提交 `0c64b2f` 继续同一范围的[第二轮制作与检查](records/2026-12-19-release.md)。沿用原触发事件与结算，只在立体版绘制时把尚未落下的血留在空中。单次落血、双件先后入水和回波幅度待用户审阅。
- 2026-12-20 从 `1c23abe` 继续同一范围的[第三轮制作与检查](records/2026-12-20-branches.md)。立体版按原器物上缘取接触点，两侧错开脱落。暂停后悬停分流器物可独立核对判定。仍在独立探索目录内，未改动共享试玩或器物源件。
