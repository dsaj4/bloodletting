---
title: 两个视觉专项的开工与分工
kind: record
subtype: ticket
status: 已完成
review: 不适用
updated: 2026-12-20
summary: 两项视觉探索的初始分工、共同试玩版本和独立工作树，以及血流接入范围的后续变更。
recent_change: 增加 12 月 20 日血流接入的交接入口，器物像素探索继续独立。
change_record: docs/development/tasks/T-076-demo-coordination/records/2026-12-20-flow-handoff.md
---

# 视觉专项开工登记

## 背景与固定输入

2026-12-19，用户委托总控按需开启对话、整理工作区，发现冲突风险或需求不清时主动询问。13:32 总控在本对话直接承接本批登记，核对 `codex/first-playable` 的 `8caa61a`、空暂存区和已有改动。仅维护本记录、两个任务页、两个探索入口及对应索引。

两项共用 T-076 的 12:34 器物有声试玩。在 `D:/bloodletting/` 下，`docs/development/tasks/T-076-demo-coordination/records/2026-12-19-1234.html` 为原版，旁边同名 `.zip` 为源件包。`.tmp/T-078-079/reference/` 是按包内 `manifest.json` 还原的只读副本。若副本失效，在自己的临时目录按清单还原。开发分支的 Git 提交本身不含这批场景源件。

## 执行过程与登记明细

| 对话与分支 | 用户确定的首轮方向 | 交界处的分工 |
| --- | --- | --- |
| [T-078 血流 3D](../../T-078-flow-3d/task.md) · `codex/flow-3d` | 放回现有双瓶构图，先看血流的立体感、入瓶冲击和遮挡 | 动态血流、溅落和液面反应归血流专项 |
| [T-079 器物像素与 2D](../../T-079-item-pixels/task.md) · `codex/item-pixels` | 挑几件有代表性的器物，保留骨白木刻气质，试不同轮廓和像素密度 | 器物轮廓、静态腔体和材质归器物专项 |

两边分别在独立工作树维护自己的任务页和探索目录。总控维护 [任务入口](../../../README.md)和[探索入口](../../../../../explorations/README.md)。T-066 场景、器物整局及两份音频派生页均不在本批写入范围内。

## 实际结果与证据

2026-12-19，两个对话均从 `1e4857e` 接手，已收到各自开工通知。两边申报的试玩摘要相同，产物目录无重叠。主工作区保留分派时的任务页，实时进展看下表所列工作树里的同路径任务页。

| 专项 | Codex 对话 ID | 本机工作目录 |
| --- | --- | --- |
| T-078 | `01a28ccd-afe4-7471-9acb-87cabd559f45` | `C:/Users/Administrator/.codex/worktrees/9376/bloodletting` |
| T-079 | `01a28ccd-bfa2-72d2-9a2a-2d3014570b69` | `C:/Users/Administrator/.codex/worktrees/cc93/bloodletting` |

`check-demo.mjs --snapshot` 核对试玩和源件包通过。Node.js 24 按清单独立重建 9 步，287 份源件和 11 份输出的 SHA-256 均吻合。试玩摘要前缀 `7bea36b97d487c83`，源件包 `fe92932b2cae93cd`。

`npm run map` 可查到两个任务、两个探索与本记录。`npm run check` 在主工作目录通过 27/33，规则 02 待审阅影响 6 项并行工具测试。隔离检出分派前后两个提交均通过 22/23，旧的 T-024 历史材料缺失仍使链接测试失败。新增入口和修改的索引链接均已核对。

## 局限与下一步

固定试玩早于后续场景迭代。各对话按[日常流程](../../../../governance/workspace-workflow.md)独立通知、验证及本地提交。遇到瓶口接口、输入版本或共享文件冲突，先隔离受影响部分，由总控说明影响并向用户确认。

2026-12-19 开工时两项仅限独立探索。2026-12-20 用户确认将第三轮血流接入现有 Demo，交界文件与本轮唯一写入人见[血流接入交接](2026-12-20-flow-handoff.md)。器物像素探索仍在独立工作树。
