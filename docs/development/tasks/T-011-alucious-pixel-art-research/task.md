---
id: T-011
title: A-Lucious 像素美术仓库功能调研
kind: record
subtype: task
status: 已完成
review: 不适用
owner: Codex
updated: 2026-12-09
stage: 源码与案例核对
summary: 核对 A-Lucious 的 Pixel Art 技能能制作的资产、两条制作基线、风格定制、成品示例和运行依赖。
recent_change: 固定上游提交，追查 Blender 与 Aseprite 流程、色板与复绘检查、示例完成度及 Windows 安装限制。
baseline: ff032bd
branch: main
---

# T-011 A-Lucious 像素美术仓库功能调研

## 目标与范围

接续 [T-005 模板调研](../T-005-pixel-art-skills/task.md)，核对 `A-Lucious/my-skills` 中 `game/pixel-art/` 的功能范围、实物证据和安装依赖，为项目判断是否值得试制提供依据。

## 输入与依赖

- 上游默认分支 `master`，检视提交 [`0343525`](https://github.com/A-Lucious/my-skills/commit/0343525b531ca8c55a26bbbc0e81def24fa790cb)。阅读技能入口、任务分流、两套绘制实现、风格预设、MCP 配置与示例清单。

## 完成条件与进度

- [x] 核对技能文档列明的素材类型、产物和实际例子。
- [x] 追查原创、复绘、头像和平面 UI 各自使用的工具与检查方式。
- [x] 核对预设数量、自定义风格的产物、依赖与本地适配限制。

## 过程记录

| 功能 | 能力与证据 |
| --- | --- |
| 原创制作 | Blender 提供形体、相机、原生网格的法线深度与材质信息，`structural_edges.py` 生成 Aseprite 遮罩任务，`pixel_shader.py` 再做真实光照、结构保护下的亮度扰动和分材质色板映射。Aseprite 进行边缘修正、材质像素簇精修和正式导出。[生产流程](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/workflow.md#L38) · [现行结构 Shader](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/styles/parchment-fantasy/PIXEL-SHADER.md#L22) |
| 照图重绘 | `pure_draw.py analyze` 测量原尺寸、提取色板并生成按亮度分层绘制的 MCP 任务，Aseprite 画出可编辑底稿。导出后用 `verify` 计算 SSIM、PSNR 和像素误差覆盖率。公开 260 × 75 校准样例的 SSIM 为 0.999615，逐像素完全一致率为 77.88%。[复绘说明](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/cards/features/pure_draw.md#L131) · [分析与验证](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/scripts/pure_draw.py#L298) |
| 头像与平面 UI | 头像可走模型与照明路线，或在明确选用生图来源时将二维图经平滑像素 Shader 后精修。纸框、卷轴、徽记和小图标可直接在 Aseprite 画轮廓，用设计色板做原创 UI。[头像路线](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/cards/portraits/design.md#L5) · [平面 UI](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/cards/features/flat_ui.md#L9) |
| 动画与交付 | 有共享镜头与灯光、锚点、逐帧体积、循环检查与 Aseprite 动画导出规范。静态交付原尺寸 PNG 和可编辑源稿，动画交付精灵表 PNG、JSON、GIF 预览及源稿。公开 D20、螺旋星和篝火源件使用较早流程。[交付规格](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/specs/production.md#L19) · [篝火样例](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/examples/forest-campfire/manifest.json#L1) |
| 风格库和资产索引 | 仅随附一套 `parchment-fantasy`。色板 4.3 定义 20 个色系、236 个去重 RGB 值，逐素材类别限制可用色系。对话命令 `create-style` 可写独立风格目录，制作 Shader 和校准样件依照范围另行验证。外部资产库保存网址、协议与来源。[风格索引](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/styles/index.md#L3) · [风格创建](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/commands/create-style.md#L53) · [来源目录](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/asset-library/INDEX.md#L3) |

公开成品包括 [64 × 64 火焰长剑及分层源稿](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/references/cases/flame-sword/case.md#L9) 和 [96 × 96 盔甲蜘蛛对话头像](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/references/cases/armored-spider/case.md#L9)。[背包案例](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/references/cases/structural-backpack/case.md#L3)验证了现行结构算法和粗稿修正。[红药水瓶](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/references/cases/health-potion/case.md#L3)是旧版 Shader 底稿，可看玻璃与红液的材质解法。

标准原创路线用 Blender、Aseprite、对应 MCP、Python 3.11+、Git 与 uv。安装脚本固定 Aseprite MCP 提交，并写当前项目 `.codex/config.toml`，Blender MCP 单独接入。脚本使用 `/bin/bash` 和 `.venv/bin/python`，原生 Windows 路径需适配；上游 Blender 说明记录的验证版本为 5.2.2 LTS。该技能和已安装的轻量模板同名 `pixel-art`，如后续试装，应明确调用来源。[安装器](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/scripts/install_mcp.py#L17) · [Blender 接口验证范围](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/mcp/blender.md#L61)

本轮验证为固定提交的源码、说明及公开成果核对。未在本机安装 A-Lucious 版本或运行其 MCP 流程。
