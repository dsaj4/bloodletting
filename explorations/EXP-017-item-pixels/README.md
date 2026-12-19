---
title: 器物像素形态与 2D 渲染探索
kind: proposal
subtype: exploration
status: 探索中
review: 待审阅
updated: 2026-12-19
summary: 离线并排比较四件器物的原版和两种骨白木刻轮廓，可切换密度、刻纹与背包实寸。
recent_change: 交付四件八形的首轮样机、两档实寸截图及审图意见，保留静态试排边界。
change_record: explorations/EXP-017-item-pixels/records/2026-12-19-review.md
---

# EXP-017 器物像素形态与 2D 渲染探索

**[打开离线样机](prototypes/index.html)**　·　[同瓶预览](records/axe-86.png)　·　[半浸对照](records/whale-62.png)　·　[审图记录](records/2026-12-19-review.md)

## 目标与核心假设

小丧钟、断桅斧、母鹈鹕、鲸落分别占一格、横两格、竖两格、横三格。改变外轮廓、像素密度和刻线后，哪些特征能在小尺寸和玻璃后保留下来？原版取自 [T-079](../../docs/development/tasks/T-079-item-pixels/task.md) 指定的 T-076 固定试玩 `7bea36b97d487c83`。

保留 `prototypes/` 内的相邻文件，直接双击 `index.html`。无需联网、安装依赖或启动工作台。建议浏览器缩放 100%。

| 想看什么 | 操作 |
| --- | --- |
| 先认形 | 选择器物，在“轮廓”下开“剪影”。原版、甲、乙占格一致。 |
| 再看细节 | “像素密度”固定甲或乙，对比每格 27 和 54 像素。“刻纹”固定器形和密度，对比块面与排线。点放大图可翻看三幅，方向键切换，Esc 关闭。 |
| 最后回瓶里 | 切 86 或 62 像素格，点瓶内任一件切换焦点。腔体选空腔、半满、蓄满，底水另选无底水、半浸、浸没。窄屏用图上方三键原位切换。 |

## 已知结论与未决问题

用户确认首轮保留骨白木刻气质。实看时，钟口和斧刃在粗像素下仍能辨认，长喙和肋间红腔更依赖留白。各件取舍与局限见[审图记录](records/2026-12-19-review.md)。

可选复测使用 Node.js 24 与可解析的 Playwright。运行 `node explorations/EXP-017-item-pixels/prototypes/check.cjs`，可用环境变量 `CHROMIUM` 指定本机 Chromium 可执行文件。检查仅打开本地样机。

## 退出与采纳条件

本轮到离线对照和审图为止。由用户决定要继续的器形与刻法，或暂缓探索。动态血流、整库替换及接入现行 Demo 均未纳入。
