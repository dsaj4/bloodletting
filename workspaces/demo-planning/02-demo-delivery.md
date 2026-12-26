---
title: 第一幕 Demo · 试玩与协作交接
kind: record
subtype: ticket
wiki_line: demo
wiki_order: 20
status: 待审阅
review: 待审阅
updated: 2026-12-19
summary: 提供第一幕可复现的有声试玩、四份开发入口、场景与器物说明分工，以及版本复查和交接方法。
recent_change: 固定 12 月 19 日 12 时 34 分的退潮时分试玩，登记 12 时 43 分的场景同步与只读检查入口。
change_record: docs/development/tasks/T-076-demo-coordination/records/2026-12-19-validation.md
---

# 第一幕 Demo · 试玩与协作交接

**[打开本次固定试玩 · 退潮时分有声版](../../docs/development/tasks/T-076-demo-coordination/records/2026-12-19-1234.html)**　｜　[复测与恢复](../../docs/development/tasks/T-076-demo-coordination/records/2026-12-19-validation.md)　｜　[总控任务 T-076](../../docs/development/tasks/T-076-demo-coordination/task.md)

## 背景与固定输入

本次按 2026-12-19 12:34 的本地源件组装，标识 `7bea36b97d487c83`。用 Chrome 或 Edge 双击单文件即可离线试玩。选「开始游戏」走第一幕，选「器物试摆」查阅 56 件器物与 32 个词条。反馈时带上标识、所在节点和最后一步操作，能导出战报时一并保存。

这份试玩留作跨对话比较，包含当时的背包操作、选中详情、器物试用和配乐。之后的精英入场等场景修改另看开发稿。设计采纳查[版本基准](../../docs/governance/baseline.md)与各任务决定。[T-073 的待决定项](../../docs/development/tasks/T-073-ebb-tide-changes/task.md)仍按原状态保留。

## 执行过程与登记明细

### 正在开发的入口

| 想检查什么 | 普通版 | 有声版 | 来源 |
| --- | --- | --- | --- |
| 场景演出、整备和交互 | [场景整局](../../docs/development/tasks/T-066-scene-art/records/2026-12-18-pack/demo.html) | [场景有声](../audiovisual-interaction/ui/audio/demo.html) | [T-066](../../docs/development/tasks/T-066-scene-art/task.md) 的场景组装 |
| 新器物、词条、联动和场景结合后的表现 | [器物整局](../../docs/development/tasks/T-066-scene-art/records/2026-12-18-ebb-tide-items/demo.html) | [器物有声](../audiovisual-interaction/ui/audio/ebb-tide.html) | 共用场景源件和[器物组装器](../../docs/development/tasks/T-066-scene-art/records/2026-12-18-ebb-tide-items/build.cjs)，再由[音频组装器](../audiovisual-interaction/ui/audio/assemble.cjs)处理两个普通版 |

这四个地址会原地更新。器物组装器会重新读取场景源件，现有 HTML 的修改时间不能说明两版是否同源。[首幕原型](../../prototypes/first-playable/README.md)用于追查底层战斗与旅程，[单瓶样机](../../prototypes/pulse-v2/README.md)和 [EXP-011 原版](../../explorations/EXP-011-scenes/README.md)保留各自的试验用途。

### 同一轮谁改哪里

| 方向 | 本次写入范围 | 交接时重点核对 |
| --- | --- | --- |
| 场景 T-066 | `EXP-011-scenes` 和 T-066 场景源件、背包版与场景整局。器物子目录单列 | 布局、动效和选中状态。详情读取当局卡片，避免遮住数值、叠加两份详情或重复播放放置音 |
| 内容 T-075 | [卡面与词条](../gameplay-content/content/wiki/04-item-wording.md)、`2026-12-18-ebb-tide-items/` 内的说明接入 | 保留卡片编号和非文案参数。核对普通与有声的试摆、背包、战利品和工坊。场景公共源码由场景线维护 |
| 声音 T-074 | [声音源件与混音](../audiovisual-interaction/ui/audio/README.md) | `assemble.cjs` 每次重写两份有声 HTML。其他方向用 `--check` 复查。声音源件变动时一起核对两个普通版输入 |
| 总控 T-076 | 交付台账、固定试玩、恢复包和检查工具。T-075 交接后接管本次下游组装 | 先取同一批输入，隔离生成器物版、对战核对结果及两个有声版，核对写入目标仍为交接时版本，再同步开发稿。新一轮由任务页明确唯一组装人 |

跨任务交接在各自任务页给出**输入提交与本地摘要、改动文件、产物摘要、复测和未覆盖项**。同一文件需要双方修改时，保留现有负责人，由另一方写明需要改变的接口和可复现情形。新开代码并行工作按[工作区流程](../../docs/governance/workspace-workflow.md)隔离分支和目录。仅检出当前 HEAD 会缺少本地场景与内容。

## 实际结果与证据

在仓库根目录用 Node.js 24 运行[只读检查](../engineering-tools/tools/check-demo.mjs)。第一条检查正在开发的四个入口，第二条单独检查固定试玩与恢复包。

```powershell
node workspaces/engineering-tools/tools/check-demo.mjs
node workspaces/engineering-tools/tools/check-demo.mjs --snapshot docs/development/tasks/T-076-demo-coordination/records/2026-12-19-1234.json
```

开发检查返回非零时，先看首个出错的场景源件、器物组装位置或有声版来源。若检查期间仍有人写入，先保留本次固定试玩。`--json` 输出完整摘要，`--against` 接一份通过时的 JSON 可核对四个入口与指定批次是否相同。本次同步见[开发稿检查记录](../../docs/development/tasks/T-076-demo-coordination/records/2026-12-19-1243.json)。

## 局限与下一步

固定试玩通过一条八层路线。逐项结果、已知检查失败和恢复边界见[验证记录](../../docs/development/tasks/T-076-demo-coordination/records/2026-12-19-validation.md)。新一轮场景交接后，再复核精英进场、战后转镜与新器物详情。由总控登记下一份已验证试玩，原记录保留当时证据。
