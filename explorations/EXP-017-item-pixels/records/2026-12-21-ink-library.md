---
title: 《退潮时分》物品全表 · 56 件墨绘简模
kind: record
subtype: review-board
status: 已完成
review: 不适用
updated: 2026-12-21
summary: 正式采纳墨绘简模后首批重制 33 件容器和 15 件圣物，登记全部 56 件的源件、图鉴、实战、战利品与复测。
recent_change: 完成其余 48 件的绘制与加厚，交付全表离线图鉴、独立试玩、32 组首战战利品、分件模型和图集导出。
change_record: docs/development/tasks/T-079-item-pixels/task.md
---

# 《退潮时分》物品全表 · 56 件墨绘简模

[打开图鉴](../prototypes/ink-depth/series/library/catalog.html)　·　[进入试玩](../prototypes/ink-depth/series/library/index.html)　·　[查看战利品](../prototypes/ink-depth/series/library/loot.html)　·　[48 件模型整板](ink-48.png)

## 背景与固定输入

**用户决定**　采用[墨绘简模作为正式物品美术基准](../../../docs/development/tasks/T-079-item-pixels/records/2026-12-21-art-baseline.md)。本轮交付按这项决定制作，具体新稿待看。范围取《退潮时分》当前 41 件容器和 15 件圣物。旧卡整局、敌方旧卡、心脏与场景沿用原资源。

**制作输入**　沿用 `bef7088` 的[八件正样](ink-eight.png)，战斗和检视图条逐字节保留。读取主工作区本地普通页 `793d49a5d4ecf198` 和有声页 `2a816bddc04443e0`，完整 SHA-256 固定在[构建脚本](../prototypes/ink-depth/series/library/build.cjs)。两个页面是工作区生成物，按文件摘要识别。旧版[八件试玩](../prototypes/ink-depth/series/index.html)和共享试玩均未改写。

## 执行过程与登记明细

图鉴中选“新制 48”只看这一批。输入名称、编号或效果可查找。正面按拖条显示空到满，勾选“浸水”看边缘，侧转 ±27° 检查空腔与侧壁，点角度回正。下方按每格 54 像素展示战斗图，多格也展示转向。点“放进整备”沿用原试玩的单件或联动组合。标题页“水退花开”可一次看风箱、海蝎弩和三件圣物。

点“查看战利品”进入该物品真实出现的一局。共 [32 组固定种子](../prototypes/ink-depth/series/library/drops.json)，每行依次是种子和从左到右的三个内部物品号。按上版首战操作重放、结算和抽取。可切组、看同组原画、看铭牌、领物或领凝血。普通开战保持原来的抽取流程。

| 原稿 | 对应物品，按从左至右、从上至下排列 |
| --- | --- |
| [A](../prototypes/ink-depth/series/library/art/A.png) | 引航灯、旱鲨牙、割影灯、袖叉、左舵骨、投石胆 |
| [B](../prototypes/ink-depth/series/library/art/B.png) | 冰鱼鳃、破甲锥、吻合钳、空心弹、夜巡梆、拆钟锤 |
| [C](../prototypes/ink-depth/series/library/art/C.png) | 舱底手摇泵、捞尸钩、接舷钩、压舱铅、猎潜叉、海蝎弩 |
| [D](../prototypes/ink-depth/series/library/art/D.png) | 骨髓匙、鳞贼、止血索、续命脐带、散场号、分芯剪 |
| [E](../prototypes/ink-depth/series/library/art/E.png) | 哑水雷、撕帆锯、撞船木、守灵人的长椅、龙骨风箱、破冰船首 |
| [F](../prototypes/ink-depth/series/library/art/F.png) | 水手的第二副肺、铁棺盖、过船虹吸管、催命马刺 |
| [G](../prototypes/ink-depth/series/library/art/G.png) | 鱼眼灯镜、锯齿船旗、对枕鸥、比目鱼化石、鲸须舌套、石像的耳朵 |
| [H](../prototypes/ink-depth/series/library/art/H.png) | 刀叶盐菊、白蟹兰、倒挂钟萼、溺童的乳牙、软壳胎、扑灯蛾 |
| [I](../prototypes/ink-depth/series/library/art/I.png) | 两心罗盘、同船人的遗嘱 |

- [原稿说明](../prototypes/ink-depth/series/library/art/prompts.json)保存图像生成输入。[逐件参数](../prototypes/ink-depth/series/library/patterns.cjs)指定厚度、侧壁、机位和前景部件。[取形与造型](../prototypes/ink-depth/series/library/relief.cjs)按透明度切边，为通孔和外轮廓补侧壁，保留双雷胆、剪轴、肺叶、星轮等独立起伏。校正 F 的裁切边界、G 的半透明底色和部分暗铁反光。捞尸钩与骨髓匙改用短弯管连接入口，钩眼和海蝎胸腔略放大。
- [Blender 源件](../prototypes/ink-depth/series/library/library.blend)含这 48 件和 108 个封闭分件。随附 `art/` 目录需一起保留。Blender 便于检查与编辑，自动烘图以参数和原稿为准，直接改 Blender 不会自动回写参数。八件正样对应[首五件](../prototypes/ink-depth/ink-depth.blend)、[新增三件](../prototypes/ink-depth/series/siblings.blend)及[装配调整](../prototypes/ink-depth/series/build.cjs)。
- 运行 [unpack.cjs](../prototypes/ink-depth/series/library/unpack.cjs) 从离线页导出 `plates/`。每个正式编号下有正摆、可选的顺时针转向、检视、高清正面图条。图条自上向下排列。检视按 −27° 至 +27° 每 3° 一帧，其余是空、满两帧。圣物两帧相同。清单 `index.json` 给出单帧尺寸、帧数和逐文件摘要，`view.js` 提供与页面同源的绘制函数。导出物可再生，不重复入库。

## 实际结果与证据

![本批 48 件模型，统一显示满腔原稿](ink-48.png)

- [全表图鉴](ink-library-catalog.png)与[圣物](ink-library-relics.png)在断网 Chromium 中逐件点开。核对名称、高清正面、原寸图、整备与掉落目标。1024 × 576 复查 56 件无原寸裁切，操作按钮可见。原始试玩列表仍有 41 件容器和 15 件圣物。
- [图条复测](../prototypes/ink-depth/series/library/proof.cjs)覆盖 41 件容器、55 种摆向，每种检查干燥和浸水下 55 档，轮廓不变、增红量递增、复位一致。半满对满腔的增红量为 45.75% 至 55.19%，第 49 档为 86.24% 至 90.99%。15 件圣物无蓄血变化。56 件各有 19 帧不同检视姿态。
- [整备](ink-library-bloom.png)、[白蟹兰右键检视](ink-library-inspect.png)、[浸没](ink-library-fight.png)与[释放后](ink-library-release.png)来自同一组“水退花开”。普通和有声版均测试流路与两件容器依次发动。普通版另复测原阵容的左右择食，获胜局按实际输入重放，事件一致。
- [战利品](ink-library-loot.png)首组为哑水雷、接舷钩、刀叶盐菊。[铭牌](ink-library-plaque.png)保留真实文本。普通版逐组复测 32 组，有声版复测首尾组。两版测试同组原画切换、拖入宝箱、领凝血及回地图。移除两个插入点并统一行尾空格后，源页逐字节一致。
- Blender 4.5.5 重开工程验证 9 张相对路径贴图、108 个网格的 UV、封闭边和正体积，共 298028 个三角面。导出 182 个 WebP 文件共 10435014 字节，尺寸和校验值均匹配。重复构建普通页 `50bd912b845bf1a5` 和有声页 `f82f3009e384b469`，两次摘要相同。

## 局限与下一步

本批验证画法、物品覆盖与上述交互。没有逐一打完 56 套组合或做玩家盲测。检视使用固定的小角度转面，背面不供自由旋转。普通页约 15.2 MB，战斗与侧转图条解码为 RGBA 约 57.7 MiB，另有高清正面按选中项加载。整合到公共试玩前建议在目标设备测连续切换和内存。共享入口和其他工作树仍由集成负责人维护。

在 `prototypes/ink-depth/series/library/` 使用 Node.js 24。只提取图条运行 `node unpack.cjs`。重建和复测另需 sharp、@napi-rs/canvas、Playwright、Chromium 以及包含上述固定输入的只读目录。可用环境变量 `CHROMIUM` 指向可执行文件，`BATTLE_SHOTS` 指向本树临时截图目录。有声页沿用本地生成约定，不入库。按需执行下列命令。

```powershell
node build.cjs D:/bloodletting --audio
node proof.cjs
node check.cjs D:/bloodletting --sweep --replay
node check.cjs D:/bloodletting --audio
blender --background --factory-startup --python-exit-code 1 --python ../../model.py -- --library
```
