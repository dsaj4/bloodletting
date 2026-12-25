---
title: 第一幕稳定试玩 r4
kind: spec
subtype: release-build
status: 生效
review: 待审阅
updated: 2026-12-25
summary: 固定 r3 为输入，重建包含 T-082 已交付战外内容的单页 r4。
recent_change: 增加标题切换、战外画面与圣所施咒集成，战后演出留待后续版本。
change_record: docs/development/tasks/T-076-demo-coordination/records/2026-12-25-act1-r4.md
---

# 第一幕稳定试玩 r4

## 固定输入

- 上一稳定版为 [r3](../../../docs/development/tasks/T-076-demo-coordination/records/2026-12-21-act1-r3.md)，单页 SHA-256 为 c04309234be316fcee1adc7b801998e43ff49edcca9c5337640447037406d4b3。
- 战外内容取自 codex/outside-scenes 的 d8cc5fe。该提交恢复听潮并列稳定构图，并保留提灯中器物、灯芯和倒影对齐。
- r3 已含 T-075 文案、T-079 全部 73 件器物、T-081 字体与现行血流。此版沿用 r3 输入和战斗计算。

## 本版纳入范围

- T-082 标题页场景切换与已交付标题场景。
- 地图节点正式踏入时的法阵停留时长。
- 养血亭、听潮、工坊和圣所场景调整，包含已经确认的圣所施咒及转印交互。
- T-082 听潮回归并列稳定构图。已撤回的放大、共台重排试稿不进入 r4。

## 暂缓范围

- T-083 战后凝物与鬼影演出均未纳入。
- T-080 与 T-084 平衡研究留在研究目录，不写入玩法数据。
- 未更改 T-079 图集与 T-081 字体基准。

## 重建

运行以下命令会校验 r3 输入和 r4 预期摘要，然后由 src/build.py 应用固定 T-082 源件。

    python -B prototypes/first-act/release-20261225-r4/build.py

默认生成 dist/public/index.html。输出摘要见 sha256.json。src/ 保存本版构建所需的源件和专项检查，dist/ 是本机重建产物，不进入 Git。

## 复核入口

在仓库根目录运行 T-082 浏览器检查。需要 Python、Playwright、Chrome 和 Node 24。

    $r = 'prototypes/first-act/release-20261225-r4'
    $base = 'prototypes/first-act/release-20261221-r3/dist'
    python -B "$r/src/check.py" "$base"
    python -B "$r/src/check_rites.py" "$base"
    python -B "$r/src/check_foundry.py" "$base"
    python -B "$r/src/check_etch.py"
    python -B "$r/src/check_title.py"
    python -B "$r/src/check-title-scenes.py"

全仓 npm run check 当前有六项并行工具测试因规则 02 的审阅状态失败，详见 T-076 本版记录。稳定版已在本地生成。本说明不包含线上部署。
