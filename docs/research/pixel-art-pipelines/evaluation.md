---
title: 像素美术技能与制作管线 · 18 项评估
kind: record
subtype: reference
status: 已完成
review: 不适用
updated: 2026-12-09
summary: 比较像素美术技能与管线的功能、编辑原件及验证证据，登记 Bloodletting 的本地构图和风格确定方案。
recent_change: 按用户排除云端方案的要求，增补用战前整备和战中画面验证美术风格的本地方案。
change_record: docs/development/tasks/T-012-pixel-art-pipeline-evaluation/task.md
---

# 像素美术技能与制作管线 · 18 项评估

## 背景与固定输入

[T-010 试做](../../development/tasks/T-010-single-vessel-style-trial/task.md)已经验证整屏风格对比和固定栅格预览。[T-011](../../development/tasks/T-011-alucious-pixel-art-research/task.md)追踪了 A-Lucious 的材质制作路径。本轮关注进一步生产时的控制能力。评估日期为 2026-12-09，项目基线为 `ff032bd`。

| 轮次 | 实际检查 |
| --- | --- |
| 一 · 扩候选 | 用技能目录 `skills find aseprite`、公开检索和上游关联项目交叉发现。名称相近但代码或宿主不同的项目独立登记。 |
| 二 · 追流程 | 阅读入口、实现和案例。围绕色板与风格、创作与重编辑、动效与地图、交付、质量控制和部署六项比较。优先列出能覆盖最多制作环节的项目。 |
| 三 · 查证据 | 核对上游实现、导出测试及原始样本。按 Aseprite 文件规范读取五份公开二进制的文件头、帧头、图层、标签和 Cel 块，并记录上游测试实际覆盖的版本与层级。 |
| 四 · 对照项目需求 | 用独立玻璃血瓶、心脏滴落分层动画和风格复用三个问题推导项目适配度。试制建议单独登记，实际生成质量有待公平同题验证。 |

## 执行过程与登记明细

### 一、六条优先评估的制作管线

#### 1. Pixel Studio · 本地自托管资产工作台

Alan Frigo 的项目覆盖 **建立风格和素材目录、生成计划、候选审批、修改、版本追溯、导出与回导**。后端有 SQLite 目录、生成队列、独立 worker 和按内容散列保存的文件；技能调用本机 HTTP 服务的 API。草图、角色身份、风格和色板可分别标注为引用。角色与物品图标的生成可选严格色板或引导色板，严格模式重映射可见像素并保留 Alpha。局部重绘提供原生遮罩和候选合成路线，并验证选区外像素。 [上游功能与架构](https://github.com/alanfrigo/pixel-studio/blob/cd5a9ca4e07669ab8090c396f50ce6d1d9761a95/README.md#features) · [技能入口](https://github.com/alanfrigo/pixel-studio/blob/cd5a9ca4e07669ab8090c396f50ce6d1d9761a95/skills/pixel-studio/SKILL.md)

- **制作范围**。物品、装备图层、分方向角色、动作、状态和插帧，纹理、自动地块、地图、房间套件、视差，九宫格 UI、头像、口型和位图字库。装备分层依赖可以复算和重组。候选审批后导出会收齐相关依赖，包内保留逻辑画布、锚点、帧时长、图集位置及地图数据。 [功能与导出](https://github.com/alanfrigo/pixel-studio/blob/cd5a9ca4e07669ab8090c396f50ce6d1d9761a95/README.md#asset-management-and-export)
- **产物与边界**。可导出 portable ZIP、Tiled、Godot、Unity、Aseprite 和 GIF。Aseprite profile 覆盖角色视图或片段、部分物品表示及 VFX，能保留帧时长、Cel、图层、标签与锚点。Godot/Unity 的正交地图、切片与景物有专用导出；等距地图及地块保留在工作台与便携数据中，不由这些目标转换。界面美术和布局数据还有引擎接入工作。 [导出规格](https://github.com/alanfrigo/pixel-studio/blob/cd5a9ca4e07669ab8090c396f50ce6d1d9761a95/src/server/export/profiles.ts) · [原生产物回归测试](https://github.com/alanfrigo/pixel-studio/blob/cd5a9ca4e07669ab8090c396f50ce6d1d9761a95/src/server/export/native-regression.test.ts)
- **运行与证据**。技能需要独立启动工作台及 worker。上游安装说明面向 Linux、macOS 或 WSL，依赖 Node 24、uv、Python 3.14 和 Pillow。离线模拟提供者可走通工作流程，模拟结果属于流程测试；真实图像需要兼容的提供者。仓库给出真实生成图库、导出结构测试及 Godot 运行检查入口。 [安装与回归说明](https://github.com/alanfrigo/pixel-studio/blob/cd5a9ca4e07669ab8090c396f50ce6d1d9761a95/README.md#local-installation) · [模型验证](https://github.com/alanfrigo/pixel-studio/blob/cd5a9ca4e07669ab8090c396f50ce6d1d9761a95/MODELS.md)

#### 2. A-Lucious Pixel Art · 按原生像素和材质控制生产

适合视角、材质和轮廓都需要控制的同系列道具。原创流程先在 Blender 定形与采样可见面、法线、深度和材质，依据结构边缘保护轮廓，再处理光照、抖动与色板，由 Aseprite 精修。照图重绘可改走 Aseprite，并用 SSIM、PSNR 及不同误差阈值报告复绘效果。唯一随附的 `parchment-fantasy` 风格可扩展为项目自己的独立风格。 [技能与结构着色器](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/SKILL.md) · [玻璃材质卡](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/cards/materials/glass_gem.md)

- **制作与交付**。道具、头像、场景、平面 UI 和逐帧动画，交付源尺寸 PNG、分层 `.aseprite`、精灵表、JSON 和预览。自动检查色板、透明度与结构，具体材质和在使用尺寸下的观感仍需审图。未发现自带资产数据库和版本审批界面。 [交付规范](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/specs/production.md)
- **部署与证据**。原创主线需要 Blender、Aseprite 及对应 MCP。安装脚本依赖 Bash 和 Unix 虚拟环境路径，原生 Windows 需适配。仓库有完整火焰长剑、头像精修和源件，红药水瓶只验证了旧版着色器底稿，当前版本另有背包结构和粗稿验证。 [安装脚本](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/scripts/install_mcp.py) · [当前结构证据](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/references/cases/structural-backpack/case.md)

#### 3. Agent Sprite Forge · 生图和视频转游戏素材

以一个审批过的母版定角色身份、机位和色板。角色动作可以每个动作生成一段图生视频，后续执行分割、去底、抽帧、定位、节奏修整、循环与图集打包；角色参考像素工作流处理 1× 固定栅格。独立道具、图标与特效可从图集切片。另有地图、碰撞可达性、视差、场景底图和离线程序绘制。 [母版到导出](https://github.com/0x0funky/agent-sprite-forge/blob/7c9266a681eb78b0061fe3a497274b4576acf71a/README.md#pipeline-master--set--finish--export) · [脚本清单](https://github.com/0x0funky/agent-sprite-forge/blob/7c9266a681eb78b0061fe3a497274b4576acf71a/README.md#tools)

- **产物与边界**。可得透明帧、PNG 图集、Aseprite 格式 JSON、Godot 资源、网页运行产物，以及 Tiled/Godot/LDtk 地图。Aseprite JSON 保存帧数据，与可分材质编辑的原生源稿是不同交付。图生视频路线依赖提供者，快动作、发色漂移、边缘残留和毛刺仍需抽样审帧。 [引擎导出](https://github.com/0x0funky/agent-sprite-forge/blob/7c9266a681eb78b0061fe3a497274b4576acf71a/README.md#engine-exports) · [已知边界](https://github.com/0x0funky/agent-sprite-forge/blob/7c9266a681eb78b0061fe3a497274b4576acf71a/docs/known-limitations.md)
- **验证口径**。固定提交 README 已列 v0.7 像素处理能力；公开详细验证记录是 v0.4.0 的 Windows 测试与部分真实 Codex/Grok 路由。Tiled 验证到重新渲染，若干编辑器的交付记录只达到格式解析，版本与宿主验证需保留各自边界。 [验证记录](https://github.com/0x0funky/agent-sprite-forge/blob/7c9266a681eb78b0061fe3a497274b4576acf71a/docs/validation-2026-10-06.md)

#### 4. PixelForge · 离线程序化像素素材生产

`ervareza/agent-skill-pixel-art` 提供 Python 与 Pillow 引擎。预设角色可按方向、动作、尺寸、武器和配色生成；头发、披风、前后肢体、武器、阴影等可以拆层。还包括 Wang/Blob 地块、等距块、程序 VFX、装备、九宫格 UI、伪 3D 堆叠和自定义画布 API。锁色、缝边、半透明和动画等可脚本化检查。 [技能与 CLI 清单](https://github.com/ervareza/agent-skill-pixel-art/blob/c56b62004923c2b36a50447bdb608a722c0449d3/skills/pixel-art/SKILL.md) · [角色实现](https://github.com/ervareza/agent-skill-pixel-art/blob/c56b62004923c2b36a50447bdb608a722c0449d3/skills/pixel-art/engine/character.py)

- **真源件**。Python 直接编码 `.aseprite` 的图层、Cel、时长和标签，也可导出分层精灵表、GIF、Godot SpriteFrames 等；无需 Aseprite 程序即可生成源文件。公开样例实际含 15 个图层块。所称 Unity/Phaser 覆盖包含相应图集元数据，需要目标工程消费验证。 [导出实现](https://github.com/ervareza/agent-skill-pixel-art/blob/c56b62004923c2b36a50447bdb608a722c0449d3/skills/pixel-art/engine/exporters.py)
- **边界**。自动结果由可选角色原型、形状和参数决定。原创血瓶可以单独写画布脚本，材料表现和整体构图由作者实现。QA 识别结构或像素缺陷，能否达到高精画风仍取决于像素设计。 [绘制方式与例子](https://github.com/ervareza/agent-skill-pixel-art/blob/c56b62004923c2b36a50447bdb608a722c0449d3/README.md) · [像素检查实现](https://github.com/ervareza/agent-skill-pixel-art/blob/c56b62004923c2b36a50447bdb608a722c0449d3/skills/pixel-art/engine/qa.py)

#### 5. Aseprite AI Artist · 在编辑器里像像素画师一样工作

Pebbly 把简报、概念参考、色板、像素绘制、光影、拆件、逐帧、地块、审图、修正和导出做成工作流。代理能读取预览及逐像素网格，在 Aseprite 里分层修稿。支持实时模式与无窗口模式，后者适合批处理。其规则、图库和部分模型提示词可浏览，便于检查产物如何做出。 [工作流和安装](https://github.com/with-pebbly/aseprite-ai-artist) · [公开图库](https://pixeli.pebbly.space/) · [无窗口验证与更新记录](https://github.com/with-pebbly/aseprite-ai-artist/blob/main/CHANGELOG.md)

- **产物与边界**。交付原生 `.aseprite`、PNG、帧表与动画导出。需要 Aseprite 1.3+、Node 22.6+ 和连接的代理，文档有 Windows 路径。原生可编辑性清晰，绘制质量、审图与反复迭代仍取决于代理、提示和人工反馈。复杂概念可另用生成工具再作为参考，项目本身以 Aseprite 操作为主。 [安装细节](https://github.com/with-pebbly/aseprite-ai-artist/blob/main/docs/INSTALL.md) · [绘制和审阅说明](https://github.com/with-pebbly/aseprite-ai-artist#-how-it-draws)

#### 6. SPA · 批量 Aseprite 制作与可复现导出

`aigengame/aseprite-automation` 通过 CLI、技能或 MCP 统一调用 Aseprite 批处理。能创建和修改 Sprite、层、帧、Cel、标签、切片和地块，检查实际能力并导出。适合把已批准的像素帧和动作配方做成可重复的构建，调用方可以在独立环节选择程序绘制或生成式参考。 [工具入口](https://github.com/aigengame/aseprite-automation/blob/615768c7077b97760b4d3b1b0bb9031f1e1761f7/README.md) · [技能](https://github.com/aigengame/aseprite-automation/blob/615768c7077b97760b4d3b1b0bb9031f1e1761f7/skills/spa/SKILL.md)

- **完整可学案例**。「Moonlit Spell Practice」从生图关键姿势，经明确的去底、色板、锚点和运动配方，再用 SPA 写入七份可编辑源件并导入 Godot 4.6.3。仓库提供游戏项目、已导出 PNG、实际截图和二次构建比较方法。美术生成、动作组装与运行逻辑分属样例的其他部件。运行 SPA 仍需独立安装 Aseprite。 [案例与复现](https://github.com/aigengame/aseprite-automation/blob/615768c7077b97760b4d3b1b0bb9031f1e1761f7/examples/wizard_cast_v2/README.md)

### 二、四个云端像素或游戏美术方案

| 候选 | 功能内容 | 能力边界 |
| --- | --- | --- |
| **PixelLab** | 4/8 方向角色、模板/文本/骨架动画、换装、物品、地形组合、房间、UI、字体和特效。远端 MCP 还有可逐像素读写的编辑工具，另有 Pixelorama 和 Aseprite 集成。 | 官方提供精灵表与单帧导出、有连接编辑器的路线。跨项目的分层原件约定、各资产尺寸及账户取用需要按入口核对。生成与远端工作区依赖服务。 [官方 MCP](https://www.pixellab.ai/mcp) · [编辑器与导出入口](https://www.pixellab.ai/docs/ways-to-use-pixellab) · [地块格式](https://www.pixellab.ai/docs/tools/create-tileset) |
| **Retro Diffusion** | 像素画风预设和自建风格、透明道具、旋转和动作、场景、Wang 地块、补画、调色及 Pixel Fixer，提供 API/MCP。 | 官方文档的二维主要传输产物是 PNG 和 GIF。需要服务凭据；特定模型的画幅、帧和输入不通用。可在像素编辑器整理为可手修原件，也需单独管理资产审批与引擎导入。 [官方 API](https://retrodiffusion.ai/app/guide/api) |
| **Layer** | `layer-art-direction` 做情绪板、画风对比和色板，`layer-pixel-art` 做道具、角色、地块和循环，`layer-game-assets` 扩到环境、视差、UI。 | 开源技能负责工作步骤，生成依赖 Layer OAuth MCP。功能适合风格探索和候选生产，当前核对的技能说明未建立原生 Aseprite 分层交付承诺。 [技能仓库](https://github.com/layerai/skills) · [官方说明](https://help.layer.ai/articles/1245151795-add-layer-skills-to-your-ai-assistant) |
| **Scenario** | 模型库、资产分析、风格一致性工作流、自定义模型训练、局部编辑、透明清理、地块、动作精灵表和批量精修。 | 依赖 Scenario MCP 与按作业选择的模型。风格一致性由模型和参考控制，能否按给定色板、锚点和图层交付需单独测；查到的主要游戏资产输出为 PNG、精灵表等。 [游戏素材技能](https://github.com/scenario-labs/skills/blob/main/skills/scenario-game-assets/SKILL.md) · [动画技能](https://github.com/scenario-labs/skills/blob/main/skills/scenario-sprite-animation/SKILL.md) · [模块安装目录](https://github.com/scenario-labs/skills/blob/main/INSTALL.md) |

### 三、八个专用技能与工具

| 候选 | 可做内容 | 工作边界 |
| --- | --- | --- |
| **`pxl`** | 小体积本地 CLI/MCP，脚本直接画指定像素，原生 `.aseprite` 图层、色板、帧与标签，支持读取和检查孤立点、色数与帧抖动，并导出 PNG/GIF/图集。 | 好用在小图标、道具、短动作和精准局部修改。造型由脚本提供，复杂构图和角色系统需要自行组织。 [源代码与例子](https://github.com/dunkbing/pxl/tree/3bfafac2cd677a0086a1e7fafef6f7ce48ddd675) |
| **CeejayChen `aseprite-skill`** | 用 Aseprite 主程序跑 Lua，做绘制、色板、选择区、时间轴、图块和导出。提供像素网格转储与 Lua API 手册。 | 由代理或开发者写 Lua 作业；可使用本地 Aseprite CLI，Windows 包装脚本面向 Git Bash。 [技能](https://github.com/CeejayChen/aseprite-skill/blob/6403eea2a1a7e77f11755a71311bef45d60f44a7/skill/aseprite-skill/SKILL.md) |
| **willibrandon `pixel-plugin`** | 创建、专业化精修、动画和导出技能，附复古预设。适合让 CLI/MCP 辅助经典 Aseprite 工序。 | 以 Claude Code 插件及对应 Aseprite MCP 写成。当前系统上的 Codex 兼容性未实测，工作流以单 Sprite 和时间轴编辑为主。 [仓库与平台说明](https://github.com/willibrandon/pixel-plugin) |
| **Gamezxz `pixel-art-studio`** | Pillow 逐像素绘制；帧、图层、色板、抖动、透明与精灵表；另有像素网格恢复、贴背景修理和参考风格资料提取。 | 工作源以可重跑 Python 脚本为主，可交付 PNG/GIF/图集与 JSON，适合代码管理像素素材。 [仓库](https://github.com/Gamezxz/pixel-art-studio) · [绘制实现](https://github.com/Gamezxz/pixel-art-studio/blob/main/scripts/pixelstudio.py) |
| **AnastasiyaW `pixel-art-studio`** | JSON 单帧与多帧制作、丰富色板、抖动算法、PNG/GIF/APNG 和精灵表，附像素孤点、色带和枕头式阴影检查。 | 脚本和 JSON 是主要可修改材料，像素质检分数只是反馈。技能在更大的多工具配置仓库内，评估对象为对应目录。 [技能说明](https://github.com/AnastasiyaW/codex-claude-code-config/blob/e8fc1b56372d3f013bce09292fa071caf212f66e/skills/creative/pixel-art-studio/SKILL.md) |
| **`pixelcore`** | 用 WebGL2 组织深度层、材质、光照、运动和像素色板，输出可运行 HTML、PNG、GIF 或 MP4。 | 适合验证像素动态场景，源码主要是场景和引擎代码，产物设计没有以可编辑精灵表为中心。 [引擎、样例与工作流](https://github.com/xikhar/pixelcore) |
| **`create-game-assets`** | 风格简报、参考母版、素材家族、资产清单、透明和色板 QA、原生尺寸预览、许可记录。 | 是跨工具的项目美术流程，图像生成、像素编辑及引擎导入会调用对应工具。 [技能](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/create-game-assets/SKILL.md) · [光栅工作流](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/create-game-assets/references/raster-pipeline.md) |
| **sorawit-w `pixel-art`** | 单张场景、角色或概念的风格模板，覆盖色板、密度、构图与光照；调用宿主出图后量化到统一栅格。Bloodletting 已用它完成一轮实测。 | 局限是整张位图草案和量化结果。当前量化实现转 RGB，透明、Aseprite 图层、动作库与正式导出由后续管线处理。 [上游技能](https://github.com/sorawit-w/agent-skills/blob/374c983ac13ab3c0c4197bd636e8c84121664240/skills/pixel-art/SKILL.md) · [项目实测](../../development/tasks/T-010-single-vessel-style-trial/task.md) |

## 实际结果与证据

依据 [Aseprite 文件格式](https://github.com/aseprite/aseprite/blob/main/docs/ase-file-specs.md)，本轮以固定提交的公开文件验证头部标识、文件长度、帧头、块边界、图层块和 Cel。以下是实读结果，层数为图层块计数。

| 公开源件 | 尺寸 | 帧 | 层 | 标签 | Cel |
| --- | --- | ---: | ---: | ---: | ---: |
| [A-Lucious 火焰长剑](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/references/cases/flame-sword/source.aseprite) | 64 × 64 | 1 | 5 | 0 | 5 |
| [A-Lucious D20](https://github.com/A-Lucious/my-skills/blob/0343525b531ca8c55a26bbbc0e81def24fa790cb/game/pixel-art/examples/d20-dice/source.aseprite) | 32 × 32 | 320 | 1 | 40 | 320 |
| [PixelForge 角色](https://github.com/ervareza/agent-skill-pixel-art/blob/c56b62004923c2b36a50447bdb608a722c0449d3/examples/characters/hero_32/hero.aseprite) | 32 × 32 | 256 | 15 | 32 | 2,797 |
| [PixelForge 八向骑士](https://github.com/ervareza/agent-skill-pixel-art/blob/c56b62004923c2b36a50447bdb608a722c0449d3/examples/characters/knight_8dir/knight_8dir.aseprite) | 32 × 32 | 64 | 15 | 8 | 832 |
| [pxl 骷髅行走](https://github.com/dunkbing/pxl/blob/3bfafac2cd677a0086a1e7fafef6f7ce48ddd675/demos/skeleton-codex.aseprite) | 32 × 32 | 6 | 8 | 1 | 48 |

Pixel Studio 的回归用例检查导出 Cel 及目标包目录。SPA 有 Godot 运行示例和作者的重新构建记录。Agent Sprite Forge 的验证记录则按提供者、宿主与导出目标限制声明。以上证据和本轮文件结构实测分别记录，不能直接比较动效质量、操作耗时或返工率。

本轮 24 条固定提交源码链接均可访问，`npm run check` 的 23 项项目测试通过。

## 局限与下一步

本轮静态核对源码、公开案例、产物结构和官方接口，候选工具安装、联网生成、Aseprite 实际打开及目标引擎导入未运行。公开样例横跨不同版本，证据以各案例的说明为准。同名 `pixel-art` 需要在后续试装时核对来源。

| Bloodletting 问题 | 优先入围 | 同题试制方式 |
| --- | --- | --- |
| 原生尺寸下能否表现玻璃、液面和发光物 | A-Lucious、Aseprite AI Artist；`pxl` 作轻量参照 | 同一 64 × 64 透明血瓶 brief，保留瓶身、液体和高光可独立开关的图层，复核瓶口、液面、玻璃边，以及落在实际界面底色的清晰度。 |
| 心跳与滴落能否保持锚点和配色 | PixelForge、SPA；Agent Sprite Forge 作生成式参照 | 同一 8 帧短循环，固定 1× 边长、基线、色板、锚点、每帧时长和透明通道。比较轮廓漂移、首尾衔接、帧的可修改性。 |
| 一套画风能否批量维护与迁移 | Pixel Studio、`create-game-assets` | 用同一套色板和尺度做血瓶、圣徽和液下器物，批准后只修改其中一个。检查其余素材、导出依赖、RGBA 和源件版本能否追溯。 |
| 液面与辉光交互是否有辨识度 | `pixelcore` | 用程序场景验证发光位置、遮挡和液面运动的表现，并按目标屏幕尺寸审阅。 |

试制时可统一记录第一次达到可读所需的改稿次数、手工编辑路径和交付完成度。保持输入一致，先检查像素结构与编辑原件，再记录美术判断。

### 第一阶段建议 · 本地构图与风格确定

用户指定先排除云端方案，确认游戏美术风格后再选资产生产与维护管线。沿用 [`create-game-assets` 的美术简报与原尺寸审图方法](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/create-game-assets/references/art-direction.md)，使用本机已检测到的 Blender 4.5.5 做正交构图和材质占位，再用本地绘图或合成处理两个同构图的风格候选。需要验证液流和告警的运动层级时，可以用 [`pixelcore` 的本地 WebGL2 场景流程](https://github.com/xikhar/pixelcore)。选择像素方向后，可从已装 `pixel-art` 读取像素密度与色板模板。创作和审图在本机进行，已有本地试做图可作为比较材料。

1. 以 [T-007 战前整备画面](../../development/tasks/T-007-bottle-inventory-ui/task.md)为主样张。依据[规则 07](../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)固定左己右敌、中轴弹道、暗哑背景和值得优先看清的信息。制作三张灰阶缩略稿，在规则范围内比较己瓶权重、中央留白、底栏密度。按预期游玩尺寸和缩略图验证瓶内格、双格落位和预览流路，选定同一构图。
2. 对定下的构图各做一张带 HUD 的方向稿。建议以 T-007 银白铜版蚀刻为主候选，用银白短排线区分瓶壁与器物，红色突出活水流。以 [T-010 剪纸影戏](../../development/tasks/T-010-single-vessel-style-trial/task.md)作为不同媒介思路，用连续轮廓、镂空与叠层表现玻璃和遮挡。两张使用相同操作状态，颜色职责遵循规则 07。画风由用户决定。
3. 将胜出方向用于一张战中反馈样张，检查背景、玻璃边、液位、充能、洁净状态和预警能同时区分。随后把两张代表画面和一页风格规则作为审阅包。风格规则记录构图重心、颜色职责、轮廓、玻璃和液体的区别、纹理密度和 HUD 的让位关系。通过复用验证后，再决定资产源件与生产工具。

这是一套待用户采纳的工作方案。尚未启动新概念图试做，也未安装或运行新的制作工具。
