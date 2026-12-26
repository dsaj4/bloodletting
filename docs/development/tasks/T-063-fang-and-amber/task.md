---
id: T-063
title: 同一份战利品，什么时候值得拿琥珀
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-15
stage: 配对、替代方案、逐档精修与四局离线复盘完成，待审阅
summary: 以同局两种库存复查獠牙与琥珀，区分搭配价值、领取时点、实际部署和精修回报。
recent_change: 完成 74 组库存配对、替代和节奏复查，补测不花凝血与逐档精修，交付四局离线对照。
change_record: explorations/EXP-009-content-generation/research/amber-results.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与当前第一幕原型和 EXP-009 工作副本
branch: codex/first-playable
---

# T-063 同一份战利品，什么时候值得拿琥珀

## 目标与范围

承接[四次出手](../../../../explorations/EXP-009-content-generation/four.md)。查两件奖励在同份报价下是否各有能提前辨认的用途，若无，记录最强反例并试一个隔离条件。只写本页、[任务入口](../../README.md)与 [EXP-009](../../../../explorations/EXP-009-content-generation/README.md) 的新增试验和入口。不改正式规则、原型或已有探索结果，不派工、提交或推送。

## 输入与依赖

[原型配置](../../../../prototypes/first-playable/src/cards.js)、[战斗结算](../../../../prototypes/first-playable/src/engine.js)、[路径与交易](../../../../prototypes/first-playable/src/run.js)、[信息约束](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)、[上轮复查](../../../../explorations/EXP-009-content-generation/research/four-results.md)。

## 完成条件与进度

- [x] 登记同一目标、已知信息、试验开局和反证条件。
- [x] 核实两种奖励确实同现，检查先前状态及后续可行的替代。
- [x] 在新编号下复查候选、反例与最强简便打法，标明真实与试算边界。
- [x] 交付可复盘局面、下一轮委托和检查记录。

## 过程记录

- 2026-12-15 读两处入口、模板、上轮委托和现有实现。T-062 已由独立美术任务占用。既有工作副本和并行改动均保留。
- 2026-12-15 原库存复查未找到可重复的心血分界。追加同局双份报价。74 组在固定方案中都倾向混搭，放开后续选择再事后比较，19 组两个方向都严格领先。详见[结果与复算](../../../../explorations/EXP-009-content-generation/research/amber-results.md)。
- 2026-12-15 补查过坝前是否部署、刷新、八组节奏及精修零到六次。交付[决策建议](../../../../explorations/EXP-009-content-generation/amber.md)与[离线复盘](../../../../explorations/EXP-009-content-generation/prototypes/amber.html)。Edge 无头测试覆盖 1280、390、320 像素宽、四个局面、九种打法，未发现横向溢出和脚本报错。程序验证不代表真人结论。
- 2026-12-15 `npm run check` 通过，33 项测试全过。13 个脚本语法、22 个文件空白及冲突标记、共享索引 `git diff --check` 均通过。`npm run map` 在记录、提案和索引中找齐本轮 8 份文档。未修改原型、正式规则和玩法内容，未提交和推送。

### 文件、影响与实际检查

新增脚本仅在 EXP-009 本地加载原型，生成文件供离线页使用。两处索引只改摘要、记录指向及本轮入口。

| 文件 | 改动与作用范围 | 实际核对 |
|---|---|---|
| [amber.md](../../../../explorations/EXP-009-content-generation/amber.md) | 获益、选择理由、失效例和后续委托 | 核对结论指向程序记录，保留待观察项 |
| [research/amber-references.md](../../../../explorations/EXP-009-content-generation/research/amber-references.md) | 三款参照的讨论及检查办法 | 查阅三处玩家讨论，限定引用范围 |
| [research/amber-plan.md](../../../../explorations/EXP-009-content-generation/research/amber-plan.md) | 原库存试验的目标和三组编号 | 核对结果与登记，原文件哈希保持不变 |
| [research/amber-followup.md](../../../../explorations/EXP-009-content-generation/research/amber-followup.md) | 追加双份报价的筛选与对照 | 核对编号 8641–41408 及分母 |
| [research/amber-results.md](../../../../explorations/EXP-009-content-generation/research/amber-results.md) | 记录方法、分母、反例与复算步骤 | 比对固定、事后和追加三类结果 |
| [prototypes/amber.cjs](../../../../explorations/EXP-009-content-generation/prototypes/amber.cjs) | 真实战利品筛选和底排分组 | 运行 4608 个编号，断言入选清单 |
| [prototypes/amber-draws.cjs](../../../../explorations/EXP-009-content-generation/prototypes/amber-draws.cjs) | 保存三批入选编号 | 生成并比对 15、102、80 条 |
| [prototypes/amber-route.cjs](../../../../explorations/EXP-009-content-generation/prototypes/amber-route.cjs) | 复制 5B 状态，执行分支和结算 | 随分路和配对试验运行进站、交易、战斗断言 |
| [prototypes/amber-search.cjs](../../../../explorations/EXP-009-content-generation/prototypes/amber-search.cjs) | 初查原件、奖励和拆炉 | 15 局两种奖励三条路线 |
| [prototypes/amber-alone.cjs](../../../../explorations/EXP-009-content-generation/prototypes/amber-alone.cjs) | 仅在 5B 拿奖励的对照 | 运行复查与保留两批，另查前战和瓶身 |
| [prototypes/amber-pair.cjs](../../../../explorations/EXP-009-content-generation/prototypes/amber-pair.cjs) | 配对两次报价，核对两种库存 | 预筛 32768 局，74 组实走、同一状态断言通过 |
| [prototypes/amber-routes.cjs](../../../../explorations/EXP-009-content-generation/prototypes/amber-routes.cjs) | 后续交易、过坝和改阵 | 核实补购、精英奖励、放弃与第三件 |
| [prototypes/amber-audit.cjs](../../../../explorations/EXP-009-content-generation/prototypes/amber-audit.cjs) | 增加反例、交叉统计和旧件先部署 | 运行默认和 --repeat，核对 19 局共同领先 |
| [prototypes/amber-rhythm.cjs](../../../../explorations/EXP-009-content-generation/prototypes/amber-rhythm.cjs) | 换八种首领战时机 | 592 组同局比较，69 局出现双向变化 |
| [prototypes/amber-budget.cjs](../../../../explorations/EXP-009-content-generation/prototypes/amber-budget.cjs) | 追加投入对照 | 修正第三件宽度处理，复算七档投入与过坝，--cross 复核原 19 个编号不变 |
| [prototypes/amber-cases.cjs](../../../../explorations/EXP-009-content-generation/prototypes/amber-cases.cjs) | 四局离线数据生成和重放 | 288 条分路、96 条节奏记录，32 场固定方案重放 |
| [prototypes/amber-data.js](../../../../explorations/EXP-009-content-generation/prototypes/amber-data.js) | 页面离线数据 | 生成后与复算内容逐字核对 |
| [prototypes/amber.html](../../../../explorations/EXP-009-content-generation/prototypes/amber.html) | 同份奖励的选择页 | Edge 三种宽度检查画面、加载和溢出 |
| [prototypes/amber-ui.js](../../../../explorations/EXP-009-content-generation/prototypes/amber-ui.js) | 两份选择、分路、战报与节奏滑杆 | 检查未选、重选、交易、精修、过坝失败及滑杆两端 |
| [README.md](../../../../explorations/EXP-009-content-generation/README.md) | 第十九轮入口与摘要 | 核对链接及元数据 |
| [任务总入口](../../README.md) | 任务总入口追加 T-063 | 核对共享文件增量与跳转，保留既有任务 |
| [本页](task.md) | 本页与验证记录 | 检查任务编号、模板与完成项 |
