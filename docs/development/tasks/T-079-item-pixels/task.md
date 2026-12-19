---
id: T-079
title: 器物像素形态与 2D 渲染探索
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 器物像素与 2D 专项对话
updated: 2026-12-19
stage: 第三轮两件新作与五件同瓶已交付，待审阅
summary: 以五件器物探索立体模型的像素画法、背包辨识度与同瓶遮挡。
recent_change: 新增鲸油长灯和白瓷寄居蟹，完成双瓶同步对照、两档实寸与四档水线验证。
change_record: explorations/EXP-017-item-pixels/records/2026-12-19-bottles.md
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

- [x] 交付[离线试样](../../../../explorations/EXP-017-item-pixels/prototypes/index.html)，含原版、候选轮廓及渲染差异。
- [x] 对照实机大小与像素放大图，记录[剪影、材质和隔着玻璃的辨识度](../../../../explorations/EXP-017-item-pixels/records/2026-12-19-review.md)。
- [x] 整理源件、验证证据和后续待决定项，仅提交本任务差异并复核本地提交。
- [x] 第二轮交付[三维检视](../../../../explorations/EXP-017-item-pixels/prototypes/reliquary.html)，同模对照块面与精绘，可看[转面、背包实寸和半浸审图](../../../../explorations/EXP-017-item-pixels/records/2026-12-19-reliquary.md)。
- [x] 第三轮沿用木刻精绘增加两件。交付[五件同瓶、双瓶对照和审图](../../../../explorations/EXP-017-item-pixels/records/2026-12-19-bottles.md)。

## 过程记录

- 2026-12-19 总控直接登记范围。专项接手时在本分支记录通知时间、送达情况、实际输入提交和工作目录。后续结果以专项分支为准。
- 2026-12-19 13:37（UTC+8）已向 T-076 总控对话 `01a28c88-12d8-7501-8ca5-556f9ea4dc5a` 送达开工通知。在 `C:/Users/Administrator/.codex/worktrees/cc93/bloodletting` 核对独立工作树及空暂存区，挂接同一提交 `1e4857e` 的 `codex/item-pixels`。仅写本任务与 EXP-017，临时文件限本树 `.tmp/`。主目录及固定输入只读，不重写共享产物。
- 2026-12-19 交付小丧钟、断桅斧、母鹈鹕和鲸落的首轮试样。专项断网检查通过。全仓 `npm run check` 改前和改后均为 22/23，仅相对文档链接测试失败。全量比对均为相同的 15 处历史缺失，首处为 T-024 验证记录指向未纳入基线的 T-023 任务页。本批未改这些引用。
- 2026-12-19 14:46（UTC+8）用户要求参照《Dungeonbound》尝试三维转二维。自本分支干净的 `6a5cdd8` 连续推进同一专项，沿用已通知的独占范围、固定输入及静态腔体分工。首轮造型仅作参考，尚未采纳。
- 2026-12-19 第二轮完成断桅斧、小丧钟和鲸落的立体建模与像素渲染。首轮与本轮断网检查均通过。待用户审阅同模两种画法，以及窄格半浸时的红腔辨识度。未批量替换器物或接入试玩。
- 第二轮 `npm run check` 改前、改后均为 22/23。对比 `6a5cdd8`，相对链接门禁涉及的 15 处历史缺失相同，本任务和 EXP-017 的相对链接均可定位。
- 2026-12-19 17:09（UTC+8）用户希望沿用木刻精绘再做两件并给出瓶内效果。自干净的 `7ebe6af` 继续同一专项，沿用已报范围与固定输入。选鲸油长灯、白瓷寄居蟹补齐三列三行。
- 第三轮已在离线检视页完成两件新模型及原版对照。60 张实寸图与 360 个角度的专项检查通过。待用户审阅两件在窄格半浸时的辨识度，未接入试玩。
- 第三轮 `npm run check` 在 `7ebe6af` 和修改后均为 22/23。仍只有相对链接测试失败，15 处历史缺失无变化，专项链接完整。
