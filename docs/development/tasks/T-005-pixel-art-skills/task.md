---
id: T-005
title: 像素美术与风格探索技能调研
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: Codex
updated: 2026-12-09
stage: 调研交付
summary: 对照 Bloodletting 概念图，比较风格发散、美术规格、原生像素制作技能，以及可复用的像素风格模板。
recent_change: 补查专用像素场景模板、素材提示词和风格预设，记录与 T-008 烛光炼金方向的适配点。
baseline: ff032bd
branch: main
---

# T-005 像素美术与风格探索技能调研

## 目标与范围

查明 Codex 是否已有可用的风格探索和像素美术技能，并给出 Bloodletting 的候选。写入范围为本任务页，调研覆盖公开文档、技能目录搜索与本机能力核对。

## 输入与依赖

- 仓库输入基线为 `ff032bd`，以 [T-004 四种画风概念图任务](../T-004-four-art-directions/task.md)的工作副本理解当前美术需求。
- 本机已有内置 `imagegen` 和 `gpt-image-2-style-library`。T-004 已用前者交付四张整屏草图。后者提供风格案例和提示词模板，可与内置工具搭配。
- 以 `npx skills find pixel art`、`npx skills find visual style exploration` 和公开网页搜索发现候选，以维护者的仓库或技能正文核对产物和依赖。

## 完成条件与进度

- [x] 核对本机现有风格提示词与概念图生成能力。
- [x] 列出可用于风格发散、美术规格、动态概念及原生像素制作的公开候选。
- [x] 给出对 T-004 后续工作的建议并记录验证范围。
- [x] 核对可直接阅读的像素风格模板，识别适用于整屏概念和独立素材的候选。

## 过程记录

| 候选 | 适用工作 | 产物与依赖 | 来源 |
| --- | --- | --- | --- |
| `rare-style-explorer` | 给同一场景发散中文视觉方向 | 用 Python 脚本从 620 条视觉亚风格资料组合中文提示词，可交给内置 `imagegen` 出图。 | [技能](https://raw.githubusercontent.com/vibeshotclub/vsc-skills/main/rare-style-explorer/SKILL.md) |
| `create-game-assets` | 把审阅选中的图整理为可复用的美术规则 | 美术简报、资产清单与验收流程，覆盖轮廓、色板职责、材质、光照和实际尺寸可读性。图像检查脚本需要 Python 和 Pillow。 | [技能](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/create-game-assets/SKILL.md) · [美术指导](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/create-game-assets/references/art-direction.md) |
| `pixelcore` | 在同一对战场景中试像素光照、发光与液流动效 | 自带 WebGL2 和 Node 工作流，可做动态 HTML、截图及循环片段。画面由程序绘制。 | [仓库及示例](https://github.com/xikhar/pixelcore) |
| `generate2dsprite` | 从参考图延展出器物、徽章与特效帧 | 图像生成加本地去底、切帧、对齐、像素栅格与色板处理，可导出 PNG 和精灵表。 | [维护者说明](https://github.com/0x0funky/agent-sprite-forge#skills) · [像素风格流程](https://github.com/0x0funky/agent-sprite-forge/blob/main/skills/generate2dsprite/references/pixel-looks.md) |
| `pxl` | 逐像素绘制和维护小型可编辑素材 | CLI 自带像素绘制技能，可生成保留图层、帧和色板的 `.aseprite`。上游提供 Windows 安装说明，绘制无需安装 Aseprite。 | [仓库及示例](https://github.com/dunkbing/pxl) |

**调研建议**。目前继续用本机工具进行四方向审阅。若用户选定高精像素候选，参考 `create-game-assets` 从概念图提炼像素尺度、轮廓、色板和状态可读性，再以瓶身、液下器物和白色圣徽各做一个同屏样件。需要可编辑源件时，优先把 `pxl` 纳入实测。若关键问题是液面、流束与辉光的动态可读性，可单独评估 `pixelcore`。

维护者提供的安装入口包括 `npx skills add vibeshotclub/vsc-skills@rare-style-explorer`、`npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill create-game-assets`、`npx skills add xikhar/pixelcore`、`npx skills add 0x0funky/agent-sprite-forge@generate2dsprite` 和 [`pxl` Windows 安装说明](https://github.com/dunkbing/pxl#install)。安装命令仅供后续选型查阅。

**验证范围**。候选判断依据维护者公开资料与本机已有技能说明。候选安装、脚本执行、运行兼容性及素材出品质量未实测。`npm run check` 通过，工作区测试 23 项通过。当前无调研阻塞。

### 专用像素风格模板

- `sorawit-w/agent-skills` 的 `pixel-art` 附可独立套用的场景模板，以色板、构图、光源、像素密度和边缘处理描述画风。`hi-fi` 适合氛围场景，`lo-fi` 预设偏暖纸与扫描线。其密度参考覆盖 8-bit、16-bit、现代独立游戏和高密度像素。 [场景模板](https://github.com/sorawit-w/agent-skills/blob/main/skills/pixel-art/templates/scene-prompt.md) · [画风预设](https://github.com/sorawit-w/agent-skills/blob/main/skills/pixel-art/references/style-modes.md) · [密度参考](https://github.com/sorawit-w/agent-skills/blob/main/skills/pixel-art/references/density.md)
- `GCaiji/pixel-art-prompt-claude-skill` 附图标、道具、角色、地砖和特效的填空提示词，以及 8-bit、16-bit、现代像素和等距视角关键词。默认排除发光和半透明边缘，玻璃或发光素材需按设计调整对应约束。 [素材模板](https://github.com/GCaiji/pixel-art-prompt-claude-skill/blob/main/references/prompts.md)
- `A-Lucious/my-skills` 的 `pixel-art` 内置 `parchment-fantasy` 风格，可增补风格预设。完整制作流程使用 Blender MCP 与 Aseprite MCP。 [风格及依赖](https://github.com/A-Lucious/my-skills/blob/master/game/pixel-art/README.md)
- [T-008 的实际提示词](../T-008-pinterest-pixel-concepts/task.md#实际提示词)已把场景和画风拆成可组合的段落。做后续血瓶对比时，可保留该场景，只替换像素密度、色板角色、轮廓和高光。比如「烛光炼金」把靛紫暗部、琥珀高光、宝石红液体放在不同的视觉层级。公开模板仅核对文本，未安装或出图。
