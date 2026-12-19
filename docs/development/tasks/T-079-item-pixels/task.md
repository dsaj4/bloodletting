---
id: T-079
title: 器物像素形态与 2D 渲染探索
kind: record
subtype: task
status: 待开始
review: 不适用
owner: 器物像素与 2D 专项对话
updated: 2026-12-19
stage: 已登记首轮方向，进度由专项工作树维护
summary: 用代表性器物对照像素轮廓和二维材质，检验实机尺寸下的辨识度。
recent_change: 用户选定保留骨白木刻气质，挑几件有代表性的器物试不同轮廓和像素密度。
change_record: docs/development/tasks/T-076-demo-coordination/records/2026-12-19-visual-studies.md
baseline: 8caa61a 与 T-076 固定试玩 7bea36b97d487c83
branch: codex/item-pixels
---

# T-079 器物像素形态与 2D 渲染探索

## 目标与范围

用户选定保留骨白木刻气质，挑几件有代表性的器物试不同轮廓和像素密度。探索器物外形、像素密度、线面与材质。可画静态腔体和瓶内遮罩，不接管动态血流、器物效果、文案或正式图集。

在 `codex/item-pixels` 的独立工作树内，只写本任务目录和 [EXP-017](../../../../explorations/EXP-017-item-pixels/README.md)。样机和脚本输出放在该探索的 `prototypes/`，验证材料放 `records/`。总控负责公共索引，不改共享 Demo 或另一专项的文件。

## 输入与依赖

- [共同输入与分工](../T-076-demo-coordination/records/2026-12-19-visual-studies.md)。从固定源件的 `2026-12-18-ebb-tide-items/carvings.js` 选择原型，按图册核对器形和骨白木刻参考。
- 主工作区只读图册 `D:/bloodletting/docs/development/tasks/T-066-scene-art/records/2026-12-18-baseline/README.md`。

## 完成条件与进度

- [ ] 交付可离线比较的 2D 试样，含原版、候选轮廓及渲染差异。
- [ ] 对照实机大小与像素放大图，记录剪影、材质和隔着玻璃的辨识度。
- [ ] 整理源件、验证证据和后续待决定项，仅提交本任务差异并复核本地提交。

## 过程记录

- 2026-12-19 总控直接登记范围。专项接手时在本分支记录通知时间、送达情况、实际输入提交和工作目录。后续结果以专项分支为准。
