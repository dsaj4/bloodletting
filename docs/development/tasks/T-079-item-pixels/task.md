---
id: T-079
title: 器物像素形态与 2D 渲染探索
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 器物美术试验对话（第六、七轮）
updated: 2026-12-20
stage: 第七轮五件同瓶墨绘简模待审阅
summary: 五件瓶内器物从木刻、精模到墨绘简模的造型、血腔与战斗实寸试验。
recent_change: 补齐鲸油长灯和鲸落，五件均可看侧转、血腔与七档底水，专项检查通过。
change_record: explorations/EXP-017-item-pixels/records/2026-12-20-ink-five.md
baseline: 8caa61a 与 T-076 固定试玩 7bea36b97d487c83，第五轮另用 4d67269aadb45a22 与 c24a8b8455a3f8dd，第六轮使用 899a382，第七轮使用 e7a9462
branch: codex/item-ink-depth
---

# T-079 器物像素形态与 2D 渲染探索

## 目标与范围

首轮以骨白木刻为试验方向。第四轮用户明确暂缓确定色系与风格，优先器物质量和血腔特色，参考《暗黑破坏神 4》的物品建模与出图流程。可画静态腔体和瓶内遮罩，不接管动态血流、器物效果、文案或正式图集。

第五轮按用户确认补齐同瓶五件，在现行战斗的独立副本中按引擎蓄血量更新腔体，并实测整备、实战与结算。共享入口保持原样。

第六轮以《暗黑地牢 2》的大块明暗与墨线为绘画参考。选小丧钟、断桅斧、白瓷寄居蟹，检视原创二维正面放在简单立体形状上时的遮挡、厚度和小图血腔。

第七轮用户要求沿用上一轮画法补齐鲸油长灯、鲸落，让瓶内五件都能做同格对照。输入为 `e7a9462`，战斗页与前版图集仍取自 `899a382`。

前五轮在 `codex/item-pixels`，第六、七轮在 `codex/item-ink-depth` 的独立工作树内，只写本任务目录和 [EXP-017](../../../../explorations/EXP-017-item-pixels/README.md)。样机和脚本输出放在该探索的 `prototypes/`，验证材料放 `records/`。总控负责公共索引，不改共享 Demo 或另一专项的文件。

## 输入与依赖

- [共同输入与分工](../T-076-demo-coordination/records/2026-12-19-visual-studies.md)。从固定源件的 `2026-12-18-ebb-tide-items/carvings.js` 选择原型，按图册核对器形和骨白木刻参考。
- 主工作区只读图册 `D:/bloodletting/docs/development/tasks/T-066-scene-art/records/2026-12-18-baseline/README.md`。

## 完成条件与进度

- [x] 交付[离线试样](../../../../explorations/EXP-017-item-pixels/prototypes/index.html)，含原版、候选轮廓及渲染差异。
- [x] 对照实机大小与像素放大图，记录[剪影、材质和隔着玻璃的辨识度](../../../../explorations/EXP-017-item-pixels/records/2026-12-19-review.md)。
- [x] 整理源件、验证证据和后续待决定项，仅提交本任务差异并复核本地提交。
- [x] 第二轮交付[三维检视](../../../../explorations/EXP-017-item-pixels/prototypes/reliquary.html)，同模对照块面与精绘，可看[转面、背包实寸和半浸审图](../../../../explorations/EXP-017-item-pixels/records/2026-12-19-reliquary.md)。
- [x] 第三轮沿用木刻精绘增加两件。交付[五件同瓶、双瓶对照和审图](../../../../explorations/EXP-017-item-pixels/records/2026-12-19-bottles.md)。
- [x] 第四轮交付[三维器物志](../../../../explorations/EXP-017-item-pixels/prototypes/foundry/index.html)与[三份模型、三档血腔、实寸审图及重建说明](../../../../explorations/EXP-017-item-pixels/records/2026-12-20-foundry.md)。
- [x] 第五轮补齐小丧钟与鲸落，交付[独立五器开战](../../../../explorations/EXP-017-item-pixels/prototypes/battle/index.html)及[实战、整备、血腔审图和重建说明](../../../../explorations/EXP-017-item-pixels/records/2026-12-20-battle.md)。
- [x] 第六轮交付[墨绘器物志](../../../../explorations/EXP-017-item-pixels/prototypes/ink-depth/index.html)、[可编辑简模](../../../../explorations/EXP-017-item-pixels/prototypes/ink-depth/ink-depth.blend)及[同格审图和复测记录](../../../../explorations/EXP-017-item-pixels/records/2026-12-20-ink-depth.md)。
- [x] 第七轮补齐鲸油长灯和鲸落，交付[五件检视](../../../../explorations/EXP-017-item-pixels/prototypes/ink-depth/index.html)、[同瓶实寸](../../../../explorations/EXP-017-item-pixels/records/ink-five-jar.png)及[源件与复测记录](../../../../explorations/EXP-017-item-pixels/records/2026-12-20-ink-five.md)。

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
- 2026-12-20 11:13（UTC+8）自干净的 `8c13995` 延续已报独占范围，输入、分工和分支不变。第四轮选鲸油长灯、白瓷寄居蟹、断桅斧，独立建模、打光并核对不同血量与瓶内实寸。
- 用户认可《暗黑地牢 2》的绘画思路与《暗黑破坏神 4》的物品流程，暂缓确定色系。本轮三件用 Blender 制作并复开重渲，检查 324 个转面及 24 组双瓶，均通过。待审阅蟹壳螺旋管和斧首分叉的辨识度，未接入试玩。
- 第四轮 `npm run check` 在 `8c13995` 和修改后均为 22/23。唯一失败仍为相对文档链接测试，15 个历史缺失引用完全相同，本任务和 EXP-017 的链接均可定位。
- 2026-12-20 11:54（UTC+8）向 T-076 总控 `01a28c88-12d8-7501-8ca5-556f9ea4dc5a` 送达第五轮开工补报。从干净的 `6c1b09b` 继续，用户确认只交付独立可玩的现行战斗版。只读当前有声器物版 `4d67269aadb45a22`，保留共享入口、第三轮血流及固定对照。写入范围仍为本页、EXP-017 和本树临时目录。计划补齐两件，复测五件实寸、真实战斗、交互与结算。
- 第五轮复开两份 Blender 模型，五件共 540 个转面与 24 组同瓶对照通过。两份独立战斗页均以鼠标操作打赢首战并进入战利品页，重放事件一致。另一次实战触发鲸落绝唱。轻量单页纳入分支，有声音库版仅在本工作树生成。待用户审阅小图血腔与浸没辨识度。
- 第五轮全仓 `npm run check` 为 22/23，仍仅相对文档链接测试失败。与 `6c1b09b` 比较，15 处历史缺失引用相同，T-079 与 EXP-017 的相对引用全部可定位。
- 2026-12-20 14:53（UTC+8）向 T-076 总控 `01a28c88-12d8-7501-8ca5-556f9ea4dc5a` 送达第六轮接手简报。独立工作树 `C:/Users/Administrator/.codex/worktrees/0aa2/bloodletting` 从干净的 `899a382` 新建 `codex/item-ink-depth`。只读第五轮战斗页 `aeb16bf57f6960a2` 与器物志，写本页、EXP-017 探索说明、`prototypes/ink-depth/`、本轮审图及本树临时目录。改前 22/23，15 处缺失引用，均与本专项无关。
- 第六轮复开 Blender 分件、重建离线图集，通过三件各 55 个角度的血腔检查和 45 幅瓶内定格对照。全仓检查仍为 22/23，15 处历史缺失与改前相同。待审阅蟹壳层次、浸水钟窗和斧眼。保留第五轮战斗页与共享入口，未接入玩法或确定色系。
- 2026-12-20 15:27（UTC+8）已向 T-076 总控 `01a28c88-12d8-7501-8ca5-556f9ea4dc5a` 补报五件范围。沿用干净的 `codex/item-ink-depth` 和 0aa2 独立工作树，仅写本页、EXP-017 说明、`prototypes/ink-depth/`、本轮审图和本树临时目录。改前检查为 22/23。
- 第七轮 Blender 复开重渲、五件各 55 个角度、63 幅瓶内定帧与六种窗口宽度复测通过。前三件抽查 81 幅与上轮逐像素一致。全仓检查仍为 22/23，原有 15 处失效引用无变化。待审阅鲸落半浸时的辨识度。未改玩法、动态血流或原战斗页。
