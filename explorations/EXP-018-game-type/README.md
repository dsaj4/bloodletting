---
title: 游戏字体统一 · 第一幕对照
kind: proposal
subtype: exploration
status: 探索中
review: 待审阅
reviewed: 2026-12-21
review_base: 676a8180554c73cc0d0e9a8e4f8040fb7898cb5b
updated: 2026-12-21
summary: 第一幕器物说明采用缝合像素 12，含固定版、离线复测和历轮对照。
recent_change: 登记用户确认的 H 档正文，提供不含试验切换键的可玩版和复测报告。
change_record: docs/development/tasks/T-081-game-type/task.md
---

# EXP-018 游戏字体统一

## 目标与核心假设

### 已确认的器物说明字体

[离线试玩固定版](standard/play.html) · [实测记录](standard/report.json) · [原五档对照](body/index.html)

2026-12-21 用户选定提交 `676a818` 中 H 档的**缝合像素 12px 简体等宽版**作为器物说明标准。以下固定版沿用 H 的搭配。历史候选仅保留作对照，公共版本由 T-076 协调。

| 场景 | 固定版用字 |
| --- | --- |
| 试摆、查词、战斗检视、战利品、背包说明 | 缝合像素常规字重，保留关键词颜色。战斗主说明行高 1.35，在 1024 × 576 和 1280 × 720 均显示为 12 CSS 像素。其他场景按原布局缩放。 |
| 心血及主要战斗读数 | 缝合像素等宽数字，同位数更新保持宽度。 |
| 地图标题、主要按钮、器物名 | 沿用八丁饰尾体 16，铭牌西文编号用 Jacquard 24。手绘标题图形不变。 |

[缝合像素](pixel/fonts/OFL.txt) 957,056 字节、[八丁饰尾体子集](vault/fonts/Finial16.txt) 58,640 字节、[Jacquard 24](chapel/fonts/j24.txt) 57,272 字节。三份 WOFF2 合计 1,072,968 字节，均按 SIL OFL 1.1 随页附版权和许可，含上游声明。主页面和战斗子页复用同一份字库。标题缺字先用缝合像素，正文缺字按平台回退到雅黑、苹方或思源黑体等系统字体。非整数缩放仍可能有灰边。

[固定版构建器](standard/assemble.py)从摘要锁定的 r1 直接应用[样式](standard/standard.css)和画布字体，移除试读快捷键与额外字体。按文末命令还原底稿后，从树根执行以下命令。[复测](standard/check.py)另需 Pillow、Brotli，截图仅写入本树 .tmp/standard，报告中的差异范围为 null 表示与 H 逐像素相同。

```powershell
python -B explorations/EXP-018-game-type/standard/assemble.py
python -B explorations/EXP-018-game-type/standard/check.py
```

### 第七轮 · 器物说明小字

[离线对照](body/index.html) · [直接试玩](body/play.html) · [战斗实寸图](body/proof/compare.png) · [测试记录](body/proof/report.json)

用户确认试验小字像素化。保留 G 的八丁饰尾体、Jacquard 24 编号、心血、关键词颜色、框体和原文。F3 按下表顺序循环，Shift + F3 反向，F2 临时回到 r1 字形。战斗继续计时。对照页试玩固定种子 8，直接打开为随机开局。可先看器物试摆的「引航灯」，再进 1A 按住右键检视，获胜后选中间掉落并放大。

| 档位 | 正文 | 试用判断 |
| --- | --- | --- |
| H 默认 | 缝合像素 12 | 优先看 1024 档，战斗主说明在两档都显示为 12 CSS 像素，字格清楚。1280 档相对偏小。 |
| I | GNU Unifont 16 | 试摆用 16，战斗随场景缩放为 12.8 或 16。1280 档适合比较较大字的可读性。 |
| J | 长坂点宋 12 | 同 H 的战斗主说明字号。小屏复杂字笔画较密。 |
| K | Noto Sans SC Bold | 固定 700 字重的中文黑体，供比较小字粗细。 |
| G | 系统黑体 | 上轮基准。 |

本轮试读后用户选定 H。H 至 K 的字形覆盖试摆说明、查词、战斗检视、战利品和背包画布。主说明在不同方案下按点阵大小局部调字号，比较包含排版差异。非整数缩放、部分附注和画布仍可能出现灰边。汉字子集以外优先回退缝合像素及系统字。两档的六处按钮热区、56 件试摆和战利品铭牌、背包复原、四战 153 条事件均已复核。右键实测选用引航灯，未遍历所有战斗状态。

[Unifont 16.0.04](https://unifoundry.com/pub/unifont/unifont-16.0.04/font-builds/unifont-16.0.04.otf) 双许可中选用 [OFL 1.1](body/fonts/EbbGrid.txt)，[EbbGrid](body/fonts/EbbGrid.woff2) 29,604 字节。[Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) 采用 [OFL 1.1](body/fonts/EbbBold.txt)，[EbbBold](body/fonts/EbbBold.woff2) 137,440 字节。两者均改名并保留 937 个汉字与部分标点。复用上轮缝合像素及第五轮长坂点宋 12 子集，许可随单页内嵌。比 G 版增加 298,153 字节。

按第一轮准备 r1，在树根运行 [python -B explorations/EXP-018-game-type/body/reading.py](body/reading.py) 和 [python -B explorations/EXP-018-game-type/body/check.py](body/check.py)，依赖同第二轮。[正文样式](body/body.css)和[切换脚本](body/switch.js)只用于本轮。仅重做子集时，下载上述 OTF、Google Fonts 的 NotoSansSC[wght].ttf 与 OFL.txt，分别保存为本树 .tmp 下的 uni.otf、noto.ttf 和 noto.txt，再执行[字库脚本](body/pack.py)。

### 第六轮 · 八丁饰尾体 16

[试玩 G](finial/play.html) · [F 与 G 实寸对照](finial/index.html) · [离线测量](finial/proof/report.json)

用户点选[八丁饰尾体 16](https://github.com/yzdnn/BaDingShiWeiTi-16)。本轮试用范围由专项提出。G 将地图标题、开始按钮和试摆、背包、战斗检视、战利品的器物名换为八丁饰尾体，保留手绘标题、Jacquard 24 铭牌编号、缝合像素心血和黑体说明。F3 切换 G 与上一可玩版 F，F2 对照最初的 r1 字形。切换不暂停。对照页入口固定种子 8，直接打开为随机开局。

地图名和开始按钮在两档均按 32 CSS 像素显示，试摆名称 32，战斗和战利品沿用 27、24 设计字号。小屏铭牌的细笔画比 F 更轻，建议重点审阅「引航灯」。[字库](vault/fonts/Finial16.woff2)为 58,640 字节的 937 汉字子集，内嵌[许可](vault/fonts/Finial16.txt)，缺字回退缝合像素及系统字体。沿用 F 的构建链，将对照槽中的 E 字库替换为八丁饰尾体。按首轮准备有声 r1 后在树根运行 [python -B explorations/EXP-018-game-type/finial/assemble.py](finial/assemble.py) 和 [python -B explorations/EXP-018-game-type/finial/check.py](finial/check.py)，依赖同第二轮。

### 第五轮 · 游戏字体选集

[本地试字](vault/index.html) · [五款并排](vault/proof/selection.png)。用户希望从专门的游戏字体合集寻找候选。可从 [Panoply Games 的游戏像素字收藏](https://itch.io/c/6950268/pixel-fonts)、[奇幻游戏像素字](https://itch.io/game-assets/top-sellers/store/tag-fantasy/tag-pixel-font)、[MoonPX 多字体试排](https://moonpx.art/pixel-fonts)和[点阵字体目录](https://github.com/kqakqakqa/bitmap-font-gallery)继续筛选。专为游戏制作的 [Silver](https://poppyworks.itch.io/silver) 另有授权条件，本轮只列入口。

优先试 [长坂点宋 12](https://github.com/yzdnn/ChangBanDianSong-12) 的三倍像素按钮和[八丁饰尾体 16](https://github.com/yzdnn/BaDingShiWeiTi-16) 的两倍像素地图名。另附[长坂点宋 16](https://github.com/yzdnn/ChangBanDianSong-16) 简体版和[人偶仿宋 16](https://github.com/yzdnn/RenOuFangSong-16)。四个中文子集按上列顺序分别为 45,444、58,640、48,028、64,376 字节，改名后按 SIL OFL 1.1 随附各自声明。保留 937 个汉字的轮廓，移除内嵌位图表，超出范围由系统字体显示。页面试排栏为单独字样，截图栏为游戏实机。尚未替换可玩版。

[截图脚本](vault/capture.py)以 F 版种子 8 离线启动，仅在内存中改标题字族与字号，复测 1024 × 576 和 1280 × 720。用 Python、Playwright 和 Chrome 即可运行。若需[重做子集](vault/pack.py)，从四个仓库 Fonts 目录取脚本指定的同名 TTF 和对应根目录 OFL.txt，在本树 .tmp 保存 TTF 及以仓库名命名的 .txt 声明，准备首轮 r1 输入和 fontTools、Brotli。脚本锁定 TTF 摘要。

### 第四轮 · 精品点阵体 9×9

[实机对照](bitmap/index.html) · [独立试玩](bitmap/play.html) · [两档测量](bitmap/proof/report.json) · [开始按钮](bitmap/proof/enter-pair.png) · [战利品](bitmap/proof/loot-pair.png)

用户喜欢 E 的西文，认为中文像素感不够，希望中文优先表现像素风。本轮未找到同时满足哥特式、简体覆盖与明确再分发许可的现成中文字体。建议 F 使用[精品点阵体 9×9](https://github.com/scott0107000/BoutiqueBitmap9x9) 1.93。按 F3 在 F 和 E 间切换，F2 对照原始 r1。对照页两个入口固定种子 8，直接打开样机为随机开局。战斗照常计时。

- 试排[精品点阵体 7×7](https://github.com/scott0107000/BoutiqueBitmap7x7) 1.71、9×9 常规体和粗体。7×7 在「潮」「游」处省笔过多。9×9 每字含留白共十格，地图名和开始按钮用粗体，实测两档均为 30 CSS 像素，单格约 3 像素。器物名用常规体，避免小屏笔画粘连。试摆器物名为 30 像素，战斗和战利品保留 E 的 27、24 设计字号。
- [字形样式](bitmap/tiles.css)与[组装脚本](bitmap/trial.py)沿用 E 的 Jacquard 24 西文编号、缝合像素读数、黑体长说明与原手绘标题。额外两份汉字子集分别为[粗体](bitmap/fonts/TileHeavy.woff2) 32,580 字节、[常规体](bitmap/fonts/TileBook.woff2) 34,196 字节。各含 r1 源码的 937 个非空汉字字形，其余汉字回退至缝合像素和系统字体。上游允许商业使用、修改与分发，衍生字库保留[原许可和版权](bitmap/fonts/LICENSE.txt)，单页内嵌。E 和 F 合用的样机比 E 增加 99,526 字节。
- Windows Chrome 离线实测 1024 × 576、1280 × 720。两档 E → F → E 的开始按钮截图逐次与对应版本相同。56 件器物试摆无横溢，战利品放大铭牌最大占高 137.4 / 141。原版六处按钮热区和四战 153 条事件一致。其他缩放下点阵可能落在非整数像素，尚未逐字人工审阅。
- 已有字库时，从树根按首轮说明还原有声 r1 后执行 `python -B explorations/EXP-018-game-type/bitmap/trial.py` 和 `python -B explorations/EXP-018-game-type/bitmap/check.py`。依赖同第二轮。仅需重新生成字库时，从上游下载 BoutiqueBitmap9x9_1.93.ttf、BoutiqueBitmap9x9_Bold_1.93.ttf 与 OFL.txt，在各文件名前加 `BoutiqueBitmap9x9-` 放入本树 .tmp，再运行[子集脚本](bitmap/pack.py)。

### 第三轮 · 圣堂铭文

[同状态对照](chapel/index.html) · [独立试玩](chapel/play.html) · [两档记录](chapel/proof/report.json)

用户希望尝试更贴近游戏气质的中世纪风像素字。E 是本轮建议。F3 对照上轮 C，F2 返回原版字形，再按一次恢复。战斗不会暂停。对照页使用种子 8，直接打开样机为随机开局。

我试查了 Jacquard 12 和 24，两款都没有汉字，数字 1 和 8 字宽不同。E 在战斗检视和战利品的编号使用 [Jacquard 24](https://github.com/google/fonts/tree/main/ofl/jacquard24)。它的折角和粗细变化适合铜框，连续的大写字母在小屏却不容易认，建议只作为铭牌装饰。试摆的容量单位和心血沿用 C。对照页英文是字样展示，游戏手绘标题图形未改。

中文标题字 Ebb Chapel 是本次试制的衍生字库。用 [Noto Serif SC](https://github.com/google/fonts/tree/main/ofl/notoserifsc) 的 740 字重，将每字压至 28 列，左右各留两列，按 32 格点阵生成阶梯轮廓，保留粗竖和尖角。地图名、开始按钮在两档均显示为 32 CSS 像素。覆盖 r1 源码 937 种汉字，未经逐字人工修形，新增汉字回退缝合像素和系统字。正文继续用黑体。

[中文字体](chapel/fonts/Chapel.woff2) 88,420 字节，[西文字体](chapel/fonts/Jacquard24.woff2) 57,272 字节。[中文许可](chapel/fonts/serif.txt)与[西文许可](chapel/fonts/j24.txt)均为 SIL OFL 1.1，可随商业游戏分发，保留版权和许可，不得单卖字体。两份许可与字体随样机内嵌，单页比 C/D 增加 205,156 字节。

从前述任务锁定的 r1 有声页重建，在树根运行 `python -B explorations/EXP-018-game-type/chapel/study.py`。复测运行 `python -B explorations/EXP-018-game-type/chapel/test.py`，依赖同第二轮。仅重新制字时需要 Pillow 和[制字脚本](chapel/carve.py)，将 Google Fonts 上述两个目录中的 NotoSerifSC[wght].ttf、Jacquard24-Regular.ttf 与各自 OFL.txt 依次保存为本树 .tmp 下的 serif.ttf、j24.ttf、serif.txt、j24.txt。仓库已附成品字库。

### 第二轮 · 缝合像素字体

[看实机对比](pixel/index.html) · [直接试玩](pixel/play.html) · [两档实测](pixel/proof/report.json)

用户要求找适合游戏气质的像素字体。我建议先试 **Fusion Pixel 12px 简体等宽版**。地图名的方角和台阶状笔画能接上铜框与像素图标，数字 0 有斜线，心血小数点明显。默认 C 保留黑体长说明，D 把长说明也换成像素字。F3 在两档之间切换，F2 对照原版字形，切换不暂停。用户尚未采纳。

- 12px 是母版点阵大小。地图名和开始按钮在 1024、1280 两档分别显示为 24、36 CSS 像素，地图主读数均为 24。手绘标题图形保留。「合上」若换用半宽乘号，热区会从 68 缩到 59.5，故两版均沿用该按钮原字体。
- 选用 [TakWolf 发布的 2026.11.10 等宽 WOFF2 包](https://github.com/TakWolf/fusion-pixel-font/releases/tag/2026.11.10)内简体文件。对 r1 源码中 937 个不同汉字核对字符表，方舟像素同版 12px 缺 16 个，缝合像素 10px、12px 均覆盖。12px 可以在这两档实寸上把地图字做成整数倍。未测试的分辨率仍可能出现非整数缩放。
- [原始字体](pixel/fonts/fusion-pixel-12px-monospaced-zh_hans.ttf.woff2)未裁剪，957,056 字节。按 [SIL OFL 1.1](pixel/fonts/OFL.txt) 可随商业游戏分发，须保留版权及许可，不得单独售卖字体。另附 [Ark Pixel](pixel/fonts/LICENSES/ark-pixel/OFL.txt)、[Cubic 11](pixel/fonts/LICENSES/cubic-11/OFL.txt)、[Galmuri](pixel/fonts/LICENSES/galmuri/LICENSE.txt) 上游声明，均随单页内嵌。完整样机 25,297,757 字节，比首轮样机增加 1,300,982 字节。
- 主页面和战斗页共用内嵌字节，缺字继续回退本机楷体、雅黑、苹方、Arial 和系统字体。特殊符号如 −、✦ 不在该像素字库内。Windows Chrome 离线实测 C、D 各两档，56 件说明无横向溢出或超出铭牌，六处抽查热区和原版相同。1024 下 D 的密集小字更难辨，建议先看 C 的战斗检视。
- [生成脚本](pixel.py)在下方第一轮相同的 r1 输入上叠加[像素样式](pixel.css)和[切换逻辑](pixel-switch.js)。树根运行 `python -B explorations/EXP-018-game-type/pixel.py`，再运行 `python -B explorations/EXP-018-game-type/verify_pixel.py`。复测还需要 Brotli 以读取 WOFF2。原首轮样机不变。

### 第一轮 · 系统字体

打开[同状态对照](compare.html)，选择 1024 × 576 或 1280 × 720。勾选「原始像素」可横向查看实寸。两枚试玩按钮都从种子 8 开始，也可直接打开[随机开局的独立样机](play.html)。F2 在原版字形 A 和候选 B 之间切换，页签显示当前版本，战斗继续计时。建议先在器物试摆的「容器」看引航灯，合上后开始游戏，进 1A，按住右键看左瓶上方的引航灯。赢下首战后选中间一件，再点击放大镜。

用户确定了统一字体的方向。以下是 [T-081](../../docs/development/tasks/T-081-game-type/task.md) 的首轮建议。原版在试摆、战斗检视用楷体讲机制，领奖时改用黑体。B 把名称留给楷体，让机制文字跨场景保持同一字形。手绘标题、结局描边字、器物文案、按钮和文本框的位置尺寸均保留。心血上限原本就另起一行，保留原排法。

| 用途 | B 的字形和层级 | 字号与行高 |
| --- | --- | --- |
| 名称、标题、主操作 | 楷体优先，器物名 700，保留原有主次 | 地图 42，开始 39，战斗名 23，战利品名 24 / 1.32 |
| 机制、查词 | 微软雅黑常规，关键词保留原色 | 试摆小屏 17 / 1.5，战斗 20 / 1.24，战利品 21 / 1.19，附注 19 / 1.20 |
| 数字和单位 | Arial 等宽数字，主读数加粗，次级上限减轻 | 地图心血 29，上限 22，战斗流速 21，单位 18 |
| 背包画布 | 名称楷体，正文常规，数值和西文字形优先 Arial | 保留 310 宽的动态测量和字号适配，按版本分开缓存 |

表中为样式或画布坐标值。1600 × 900 场景按视口缩放，试摆弹窗独立排版。未附带或下载字体，字体文件增量 0 字节。楷体缺失依次尝试华文楷体、Kaiti SC、Noto Serif SC、宋体和系统衬线体。正文回退至苹方、Noto Sans CJK SC、Noto Sans SC 和系统无衬线体。数字回退至 Liberation Sans 和正文栈，画布从 Arial 直接回退正文栈。

## 已知结论与未决问题

[离线实测数据](proof/report.json)取本机 Windows Chrome 159、设备像素比 1。A 截图直接取有声 r1。B 用同一输入独立生成。静态战斗对照只在测试页面拦下第一帧后的计时回调，用实际鼠标右键检视，随后向游戏输入固定四次点击时刻并恢复绘制。正常计时另开页测试。样机没有停帧或代打功能。

- 两档均核对 56 件试摆说明，在实机战利品铭牌副本逐件排入原文，未发现横向溢出或超高。原说明最长的是两心罗盘（55 字），占高最多的是割影灯。438 × 141 的战利品框中，割影灯 A 用 137.1，B 用 137.4。B 只剩约 3.6 设计像素余量，交给战外场景复测时应保留这条样本。
- 地图心血用 11.11、88.88、60.00、09.99 测量。1024 档 A 宽 44.05 至 58.76，B 均为 46.45。1280 档 A 宽 55.06 至 73.45，B 均为 58.06。变成 9.99 时仍会缩短，未补零或移动锚点。
- 对照试摆入口、合上、开始、1A、第二件掉落、放大镜六处中心命中和边界，两版一致。验证试摆词条、战利品查词、声音面板、战斗检视、背包画布切回两版。种子 24 四战 153 条事件逐条一致。
- 56 件器物名称、说明、词条等抽样共 514 种非空字符，本机字体字符表均覆盖。未验证其他系统、所有符号的实际渲染或所有战斗组合。1024 档战斗正文折算约 12.8 屏幕像素，建议先由用户判断黑体正文与楷体名称搭配是否合适，再决定是否需要放大。

## 退出与采纳条件

历史各轮均供对照，固定版接入由总控安排组合版复测。若场景改变可用宽高，重测割影灯、两心罗盘和引航灯。展开版面由场景方向负责。

[构建器](build.py)只读取摘要锁定的 r1 有声页和本目录的[样式](type.css)、[切换逻辑](switch.js)，输出单文件样机。[复测脚本](verify.py)需要 Python、Playwright、fontTools 与本机 Chrome，重写本目录 proof 下的截图和数据。独立检出后从树根执行，第一条使用空闲输出目录。已有相同底稿可跳过第一条。

```powershell
python -B prototypes/first-act/release-20261221/build.py .tmp/r1
python -B explorations/EXP-018-game-type/build.py
python -B explorations/EXP-018-game-type/verify.py
```
