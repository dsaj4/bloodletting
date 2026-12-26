---
title: 第二版像素技术选型 · Astra 案例与斜嘴导流皿试验
kind: record
subtype: reference
status: 待审阅
review: 待审阅
updated: 2026-12-12
summary: 以 6.3 官方案例、第一版渲染源码与可编辑网格试样，比较高斯泼溅、三转二、原生像素和程序构建。
recent_change: 提议用代码建模与像素着色驱动可变结构，将小尺寸修形和动效分开，附离线试样及证据边界。
change_record: docs/development/tasks/T-025-pixel-route/task.md
---

# 第二版像素技术选型 · Astra 案例与斜嘴导流皿试验

## 背景与固定输入

2026-12-12 · [T-025](../../../development/tasks/T-025-pixel-route/task.md)。用户希望第二版以像素表现为主，能通过代码改结构、材质与动画。以下为路线建议，未选定最终画风或引擎。

[第一版](../../../../prototypes/first-playable/README.md)已在 `a03c3fe` 留有工程与证据。[art.js](../../../../prototypes/first-playable/src/art.js) 开头加载十张 PNG，`rects`、`heartRects`、`glass` 保存裁片及瓶体位置，多格器物另取横竖图。流线、波纹等已经有代码控制。难改的是杯口、玻璃前后壁、材质高光与器形合在同一张画上。修改导嘴时目标应是改变几何，同时得到相符的边缘、出口和遮挡。仍可输出图集，前提是有可重建的分层源件。

## 执行过程与登记明细

### 版本和证据

截至调研日，优先选取 [OpenAI 官方游戏展廊](https://developers.openai.com/showcase/games) 中可查作者、版本与制作步骤的案例。技术标签来自官方关联项目卡。页面是精选成果及迭代简述，未提供完整工时、失败次数或逐项人工贡献。本次查阅公开制作记录，未逐个试玩或审计源代码。

| 案例 | 公开步骤与技术标签 | 对本项目的启发 |
| --- | --- | --- |
| [Abyss](https://developers.openai.com/showcase/abyss) · 6.3 · Swift | 先构造有物理运动的实时程序化水母，再扩至鱼群、海带、生态及局部观察。 | 把心脏分成可驱动结构，先证明一次搏动和出流的关系，之后再扩场景。 |
| [The Bell Pond](https://developers.openai.com/showcase/the-bell-pond) · 6.3 · Godot | 先做镜片转向与光路解谜，再做俯视 3D 池塘、材质、难度及拖动瞄准。 | 固定视角下，画面应当帮助预测路线。斜嘴换向、落点和反馈共用同一份数据。 |
| [Métro Paris](https://developers.openai.com/showcase/metro-paris) · 6.3 · TypeScript | 浏览器中模拟线路和驾驶，再细化车站差异及与加减速关联的声音。 | 用状态驱动视听，让外观变化跟随真实玩法。该例使用外部数据，不能据此推断离线能力。 |
| [Moon Garden](https://developers.openai.com/showcase/moon-garden) · 6.3 · Three.js | 玻璃罩下的机械花园，曲柄、齿轮和花瓣联动，能近看。属于互动展示。 | 最近似玻璃分层与联动的视觉参照，不能当作完整游戏性能证明。 |

更贴题的两个案例均标注 **GPT-6 Astra**。[Hollowflux](https://developers.openai.com/showcase/hollowflux) 从概念探索转向代码绘制、反应式水体和短战斗，之后扩展关卡并重做战斗辨识度。[Little Ritual](https://developers.openai.com/showcase/little-ritual) 明确要求可编辑 Blender 资产与命名部件，随后接动画并优化浏览器运行。它们说明可以怎样组织开发，不能计作 6.3 实绩。[Dead Cells 美术作者自述](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-) 则提供了独立的商业制作先例，使用 3D 骨骼、低分辨率无抗锯齿输出及法线贴图，未声称使用 Astra 或 Aseprite。

**能力判断**　现有证据支持让模型承担程序几何、交互原型、状态联动和定向反复修改。没找到能核实 6.3 独力完成全套原生像素美术、分层 Aseprite 回改或实时高斯双层透明容器的同类作品。优先验证最难改的部件，而非按演示效果推断整幕产能。

### 四种路线同题比较

| 路线 | 改器形、改色与做变体 | 动态与像素品质 | 适用决策 |
| --- | --- | --- | --- |
| 1 · 网格转 3D Gaussian Splatting | 保留网格才方便精确改口沿和出口，转成高斯又多一道转换和校对。 | 固定正面视角较少用到新视角合成的收益，玻璃与液面还需明确遮挡。 | 主瓶不采用。将来若有自由镜头的环境展示，再比较。 |
| 2 · 三维定形、正交出图、Aseprite 修形 | 可改模型、批量重出。修笔和底图必须分层，结构变化后重新核对错位。 | 能逐像素控制剪影和高光，连续水位、合炉和翻转不宜各烘一张。 | 固定方向器物、心脏关键姿态和复杂装饰优先。 |
| 3 · 原生像素 | 在目标尺寸上逐簇画或脚本排像素，极易修一两像素。全套多方向动画一致性成本高。 | 小尺寸符号和动势最可控。若指生图后缩小，首版的源件问题仍在。 | 图标、圣物、预警符号、飞溅和轮廓收尾优先。 |
| 4 · 纯代码构建 | 网格、形态键、曲线和色板可参数化。若所有形状都藏在代码里，美术仍难直接接手。 | 分流、液面、变形与受光可实时驱动。缩小时碎点和轮廓跳动仍要修。 | 用作动态主干，保留可直接打开的模型和像素修饰层。 |

路线 1 的判断基于[原论文](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/)及 [PlayCanvas 渲染说明](https://developer.playcanvas.com/user-manual/gaussian-splatting/building/draw-order/)。后者的高斯组件需排序且不写常规深度缓冲，需要时可另做代理网格。这一限制属于具体实现，不能推广为所有高斯方案均无法动画或编辑。对当前项目，稳定的玻璃轮廓和器物前后关系比自由观察更有价值。

## 实际结果与证据

[离线互动试样](index.html) · [Blender 源件](spout.blend) · [建模及导出脚本](model.py) · [网格数据](mesh.js) · [浏览器复测](verify.py)

依据[斜嘴导流皿](../../../../workspaces/gameplay-content/content/items/vessels/VSL-0003-spouted-funnel-dish.md)从零编写结构。Blender 4.5.5 生成 7 个部件、1,916 个三角面，导嘴通过形态键调节。浏览器直接读取顶点、三角面、形变差量与材质名，JavaScript 正交投影、深度比较和分档色板计算，Canvas 输出像素。试样运行无需下载依赖或载入素材图。保存的 PNG 仅作实测截图。

![互动试样](sample.png)

在 Edge 离线环境下测试。48×48 下，导嘴长度从 80% 调至 0%，57 个像素变色，其中轮廓占用改变 31 个像素。蓄量从 59% 调至 0%，174 个像素改变，外轮廓占用不变。侧光从 −42° 调至 55°，541 个像素改变，外轮廓占用不变。换向、转面、切换 48、32、24 像素和还原均已执行。还原后的像素与初始完全相同。两次从已保存的 Blender 文件重导出，网格文件哈希相同。以上是可控性证据。

[24 像素放大图](small.png)中仍能分辨倾向，但凝血珠的高光与边缘丢失。建议小图对蓝珠和导嘴单独修形，将这些修笔与几何生成层分开。此例用简化的材质着色模拟杯内液体，蓝珠强制在前景显示。未模拟折射、真实容积、嘴口溢流或多器物碰撞。未做 Aseprite 精修或任何整屏性能结论。本地实验不作为指定模型版本的独立评测。

本机在此目录双击 `index.html` 即可查看。若修改现有网格，保留材质名与形态键 `Pour length`，修改基础顶点后保存，再运行下面的重导出命令。网页滑杆控制形态键权重。脚本只导出原网格和指定形态键，不求值任意修改器。复测需 Python、Playwright 和 Edge。

```powershell
& 'C:/Program Files/Blender Foundation/Blender 4.5/blender.exe' -b spout.blend --python-exit-code 1 -P model.py -- --export-only
python verify.py
```

## 局限与下一步

**建议第二版选择 4 驱动、2 制作、3 精修。** 若保留 Windows 离线浏览器目标，先试 TypeScript、Three.js / WebGL2 的[正交相机](https://threejs.org/docs/pages/OrthographicCamera.html)，使用固定低分辨率画布、整数倍显示和独立中文排版。可用 [RenderPixelatedPass](https://threejs.org/docs/pages/RenderPixelatedPass.html) 做对照，像素簇与配色要按实际尺寸设计。若希望在桌面编辑器内调场景，Godot 是可替代的宿主，支持[整数缩放](https://docs.godotengine.org/en/stable/tutorials/rendering/multiple_resolutions.html)。试样未比较两者性能。

- 结构由 Blender 文件维护，代码用于搭建、批量变体和导出。导出数据应带器口锚点、内腔遮罩与材质区。固定视角小器物可烘焙，主心脏与有形变的部件再按实际需要保留实时网格。
- 像素修形另存透明层，重出底稿时只替换生成层，保留人工修笔并标明需要复查的位置。[Aseprite CLI](https://www.aseprite.org/docs/cli/) 支持分层、图集和元数据导出。可参考[项目既有管线调研](../evaluation.md)。本机常见路径未发现 Aseprite，未安装任何工具。
- 代码控制实际注流、流路、瓶底液面、合并边界和敌方预警。瓶后壁、内部、液位、前唇及高亮分别合成。设计上先解决小尺寸轮廓和前后遮挡，再考虑玻璃光学。
- 下一轮独立试做同一个双瓶战斗片段。让一只斜嘴换向，盾杯并入骨锤，血越过骨爪后抽底水。并排比较实时模型和精修像素版。若固定角度下体积收益很小或出现跳点，采用烘焙层。若拖放、变形和光照明显受益，保留实时网格。重点观察修改一处几何后需要返工多少图层，以及在真实点击速度下看不看得清。

独立第二版建议从规则与内容原典重新出发。第一版仅作历史记录，避免引入其图版坐标、表现代码或临时平衡值。本次未执行归档和新建游戏。
