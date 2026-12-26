---
title: 美术规格 · 按对象改稿与核验
kind: spec
subtype: art
wiki_line: audiovisual
wiki_order: 40
status: 初稿
review: 待审阅
summary: 说明如何按美术对象或内容编号定位约束、绘制函数与样帧，隔离试改并核验共用画面。
recent_change: 改用按对象查询及同帧检查。原风格卡生图流程迁至历史工具目录。
updated: 2026-12-15
change_record: docs/development/tasks/T-060-art-baseline/records/2026-12-15-art.md
---

# 按对象改稿与核验

## 定位与适用范围

先读[美术基准](baseline.md)。从仓库根目录运行以下命令，按题选一条。只查看返回的对象、源件与相关图版，无须通读历次探索。

```powershell
npm run --silent art
npm run --silent art -- cards
npm run --silent art -- ward
npm run --silent art -- VSL-0002 --json
npm run --silent art -- inventory --json
```

## 核心规格正文

1. **定位。** 用对象名或内容编号查询。`VSL-0002` 查杯体，`ward` 查施法产生的轻盾，`seal` 查共同阵纹。`cards` 区分有试画、有文字提案和仅有同类方向的条目。每次查询按源文件重新定位行号。
2. **改稿。** 在对应探索或任务的独立目录保留改稿，沿用原始画幅、构图与相同时刻作对照。每轮说清要解决的画面问题，优先改变一个变量。改绘制源件，图版与短片用来对照。开场与战中各自绘制心瓶，透明阵纹与整桌内也各有一份实现，涉及同一形状时两边都要看。
3. **复看。** 用[离线图录](combat-atlas/index.html)对比原片。改稿可用下方同帧工具直接指定源文件。看整桌、局部及动作前后，记录看得见的差异。运行命令成功只证明工具执行过。
4. **回写。** 在所属任务记录对象、输入、差异、证据、检查结果与尚未通过的项目。新提案不覆盖已采用样稿。采纳时按用户确认范围更新相关源件、图版、图录和[资产登记](assets.json)，保持引用一致。

## 状态与交互边界

- 画法分工查[已通过规格](combat-rendering.md)，玩法查[规则 07](../../gameplay-content/rules/07-combat-information-and-interaction-contract.md)。图录的拖动、慢放和施法示例只用于审画。
- 参考卡、竞品截图和历史样机供观察，不直接装入新作品。旧 `art:request` 只按[历史工具说明](archive/style-workflow.md)复现专项生图任务。
- `inventory` 扫描视听工作区和 EXP-006 至 008，按文件给出用途、路径、字节与 SHA-256。战中和开场文件还列出关联对象。带 `--json` 可供脚本读取。
- 美术基准管整桌方向，画法规格管维度，登记表管对象级查找。可试项和复核问题是工作建议。若与用户决定冲突，按最新明确决定修正登记，不升级试画的采纳范围。

### 新增或替换资产

在 [assets.json](assets.json) 中只维护变动的条目。路径从项目根目录起算。

| 字段 | 登记内容 |
| --- | --- |
| `files` | 每份源件或证据一个短名，写路径、角色、用途。固定对照记 SHA-256，图像与视频附宽高。源件按函数定位，允许迭代。 |
| `subjects` | 每个对象写采纳范围、源件与函数、对照文件、保留项、可试项和复核问题。多个对象可以指向同一份文件。 |
| `samples` | 可复绘的图版记源件、效果、视图、代表时刻与检查时刻。时间以各段起点为零，单位为秒。静态研究板只作看图对照。 |
| `categories`、`studies` | 类别连到共用画法，专属试画按内容编号记列号、绘制函数和辨形点。名称和文字提案从原卡与造型表读取。 |

后续决定替代旧稿时，在[归档目录](archive/README.md)说明替代关系。移走会影响既有复现的文档，用[清单](archive/manifest.json)逐份列出原路径。重启已运行的工作台后生效。

## 关联资产与验收标准

```powershell
npm run art -- check
npm run check
```

前者核对资产、关联函数、样图尺寸与历史范围。后者还检查工作台与原有风格卡。对需要看片的任务，可用本机已有的 Python、Playwright 和 Chrome 运行[同帧工具](../../engineering-tools/tools/art-frames.py)。

```powershell
python workspaces/engineering-tools/tools/art-frames.py ward
python workspaces/engineering-tools/tools/art-frames.py ward --table
python workspaces/engineering-tools/tools/art-frames.py all
```

样本名见查询中的方括号。加 `--candidate` 指向一份沿用原接口的本地改稿 JS 或 MJS，加 `--out` 指向新目录，得到左右对照页、原尺寸帧图和 `frames.json`。施法再看 `--table` 整桌，分流可用 `--mode 0`、`1`、`2`。改阵纹与盾片需另查 `sheet`。

默认逐帧初始化。`pixels` 是左右差异像素数，`bounds` 是差异范围，`platePixels` 是原稿与留存图版的差异。单独用 `--seek` 查同一画布正序和倒序定位。不同机器的画布渲染可能有差异，数字只用于定位。

**回交时写清**　改了哪个对象与变量、哪一帧看得出变化、整桌是否仍能读清、哪些只通过了工具检查、哪些尚待审画。
