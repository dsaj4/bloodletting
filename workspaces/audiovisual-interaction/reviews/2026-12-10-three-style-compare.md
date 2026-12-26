---
title: 同构图多风格对比审阅 · S01 / S03 / S04 / S08（巨心宽口瓶基准）
kind: record
subtype: review-board
status: 待审阅
review: 待审阅
updated: 2026-12-10
summary: 基于已通过的巨心宽口瓶 1600×900 灰度基准，累计完成 S01、S03、S04、S08 四张同构图概念稿（S06/S09 待服务端容量恢复补全）。
recent_change: 新增 S04 哥特铅条彩窗成图（cmp-wide-v4-s04）并入四风格同屏对比，登记 S06/S09 服务端 503 阻塞状态。
change_record: workspaces/audiovisual-interaction/art/composition/candidate-duel-grayscale.md
---

# 同构图多风格对比审阅（已成图：S01 · S03 · S04 · S08）

> **快捷交互对比页**：[2026-12-10-three-style-compare.html](2026-12-10-three-style-compare.html)（支持 2×2 四风格同屏、快捷键 `0/1/2/3/4/G` 切换全图对照与 20% 缩略图横向检视）

## 背景与固定输入

- **已确认灰度基准**：[baseline.png](../art/composition/baseline.png)（`1600 × 900`，`prep-a-wide`，SHA-256 `ac7ab35a70d9...`，[构图清单](../art/composition/manifest.json)）。
- **协作规范**：严格按 [本地生图协作规格](../art/agent-workflow.md) 的 `compare` 模式，为每张选中风格卡生成独立 `request.json`，共用同一灰度底稿、同一场景简报、正面 16:9 机位与战前悬停（`PREPARE`）交互状态。
- **执行与参数口径**：已成图的 4 张方向均由同一内置生图工具（`generate_image`，底层经服务端回执确认为 `gemini-nano-banana-3`，`AspectRatio: "16:9"`，实出 `1344 × 756` JPEG）生成，均绑定 `[baseline.png (composition), <defaultStyleReference> (style)]`；未暴露的种子与采样器参数在各 `result.json` 中均如实登记为「未暴露」。

## 执行过程与四卡已成图对比明细

| 风格卡 | Run ID 与任务单 / 回执 | 构图锁定与可读性验收 | 风格贴合度与后续若采纳需收口项 |
| --- | --- | --- | --- |
| **S01 · 银白铜版蚀刻** | `cmp-wide-v1-s01`<br>[request.json](../art/style-cards/s01-silver-copperplate/runs/cmp-wide-v1-s01/request.json) · [result.json](../art/style-cards/s01-silver-copperplate/runs/cmp-wide-v1-s01/result.json) | **全项通过**：双宽口瓶、巨心、5×5 格、`50L–10L` 刻度、`(R2, C3–C4)` 双格中缝、朱红双劈流路、中轴净空与退景敌瓶均精准对齐；黑底高反差下 20% 缩略图读数最快。 | 银白排线与黑底留白非常纯正，玻璃肩部与液面排线极有版画手工感；若采纳，后续需将底栏框体与字体统一为铜版蚀刻饰边。 |
| **S03 · 暗黑手绘厚玻璃** | `cmp-wide-v1-s03`<br>[request.json](../art/style-cards/s03-painted-thick-glass/runs/cmp-wide-v1-s03/request.json) · [result.json](../art/style-cards/s03-painted-thick-glass/runs/cmp-wide-v1-s03/result.json) | **全项通过**：厚玻璃搁架、手绘金饰巨心、双格高亮中缝、流路与沉底金环/石碑均清晰无误；暖暗焦褐背景压得足够沉稳，未遮挡格线。 | 材质表现与厚玻璃体积感最强，器物最有真实圣物箱质感；若采纳，需把底栏按钮与流路虚线的现代平滑感融入暗铜/羊皮纸手绘风格。 |
| **S04 · 哥特铅条彩窗** | `cmp-wide-v4-s04`<br>[request.json](../art/style-cards/s04-gothic-stained-glass/runs/cmp-wide-v4-s04/request.json) · [result.json](../art/style-cards/s04-gothic-stained-glass/runs/cmp-wide-v4-s04/result.json) | **通过（含 3 处极小 UI 数字字形瑕疵）**：双宽口铅条瓶、巨型红金彩窗心脏、5×5 格、双格淡绿高亮与中缝、守恒双劈红流均精准锁定；教堂暗彩窗被克制压至最左右两侧暗边，中轴保持纯黑净空。 | 粗黑铅条与背光宝石红/熔金切面极具教堂彩窗辨识度且未切碎网格；生成图己侧小字出现 `60/6B`、`2.8/s`、`48L` 微瑕，不影响方向判断，采纳后由程序字体接管。 |
| **S08 · 烛光炼金像素** | `cmp-wide-v1-s08`<br>[request.json](../art/style-cards/s08-candlelit-pixel/runs/cmp-wide-v1-s08/request.json) · [result.json](../art/style-cards/s08-candlelit-pixel/runs/cmp-wide-v1-s08/result.json) | **全项通过**：巨型像素心脏、宽口瓶暖琥珀侧光、木台底座、双格淡绿中缝、宝石红双劈流路与沉底圣物完整对齐；靛紫暗壁有效压住背景。 | 像素簇体积、冷暖光影与炼金木台氛围非常出众，天然衔接仓库既有像素量化脚本；若采纳，需将顶/底栏文字和心侧数值收口为严格对齐的像素位图字。 |

### 第二轮其余两卡当前状态（待补全）

- **S06 · 故障监测档案**（`cmp-wide-v4-s06`）：`status: "blocked"`，因 `gemini-nano-banana-3` 服务端返回 `HTTP 503 UNAVAILABLE` 暂未出图；任务单与阻塞回执已保留于 [request.json](../art/style-cards/s06-glitched-archive/runs/cmp-wide-v4-s06/request.json) · [result.json](../art/style-cards/s06-glitched-archive/runs/cmp-wide-v4-s06/result.json)。
- **S09 · 剪纸影戏**（`cmp-wide-v4-s09`）：`status: "blocked"`，同因服务端 `HTTP 503 UNAVAILABLE` 暂未出图；任务单与阻塞回执已保留于 [request.json](../art/style-cards/s09-cut-paper-shadow/runs/cmp-wide-v4-s09/request.json) · [result.json](../art/style-cards/s09-cut-paper-shadow/runs/cmp-wide-v4-s09/result.json)。

## 实际结果与证据

- **S01 · 银白铜版蚀刻**：[output-s01.jpg](../art/style-cards/s01-silver-copperplate/runs/cmp-wide-v1-s01/output-s01.jpg)（`1344 × 756`，SHA-256 `3d1423628bda...`）
- **S03 · 暗黑手绘厚玻璃**：[output-s03.jpg](../art/style-cards/s03-painted-thick-glass/runs/cmp-wide-v1-s03/output-s03.jpg)（`1344 × 756`，SHA-256 `4dc907d6385b...`）
- **S04 · 哥特铅条彩窗**：[output-s04.jpg](../art/style-cards/s04-gothic-stained-glass/runs/cmp-wide-v4-s04/output-s04.jpg)（`1344 × 756`，SHA-256 `028e54eb05cf...`）
- **S08 · 烛光炼金像素**：[output-s08.jpg](../art/style-cards/s08-candlelit-pixel/runs/cmp-wide-v1-s08/output-s08.jpg)（`1344 × 756`，SHA-256 `112b9c6fe3cd...`）

## 用户采纳记录（待拍板）

- **用户选择方向**：`待定`（可在已成图的 `S01 / S03 / S04 / S08` 中直接选定，或待服务端容量稳定后补齐 `S06 / S09` 再最终拍板）
- **采纳范围与是否入库生产**：`待用户确认`（目前全部成图均保留在各卡 `runs/` 内，未迁入 `assets/` 也未修改 `assets.json`）
