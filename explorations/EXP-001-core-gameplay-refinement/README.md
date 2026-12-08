---
title: EXP-001 · 核心玩法概念深度打磨（分层透镜底座）
kind: proposal
subtype: exploration
status: 已收官
review: 已通过
reviewed: 2026-12-08
updated: 2026-12-08
summary: 面向 Bloodletting 已有核心玩法概念的系统化打磨框架（已完成 R1–R6 全程打磨并收官移交 T-001）。
recent_change: EXP-001 完整通过 R1–R6 透镜打磨与纸面压测，锁入 D-01 至 D-17 后正式收官留档并移交 T-001。
---

# EXP-001 · 核心玩法概念深度打磨（分层透镜底座）

## 目标与核心假设

本方向不用于“从零漫无边际地发明新玩法”，而是专为 **Bloodletting 已有核心玩法概念的深度打磨、减法提纯、机制补强与纸面压测** 而设：

- **守住灵魂，敢动外科手术**：先在 [concept/01-core-concept-seed.md](concept/01-core-concept-seed.md) 明确已有概念**不可妥协的核心灵魂**，确保多轮打磨不会把原想法“洗成另一款游戏”；同时对灵魂之外的繁琐壳层、流程摩擦与机制漏洞敢于做减法和结构重构。
- **暂不提前背外围包袱**：本阶段聚焦**核心玩法概念本身的循环自洽、决策张力、组合上限与直觉手感**，暂不铺开完整剧情、庞大数值表、局外养成或工程实现细节。
- **核心假设**：将“打磨一个好概念”拆解为彼此正交的 **6 张专题打磨透镜（`modules/R1–R6`）** 并采用**按轮次定点加载 + 决策台账防回退**，能避免一轮讨论发散失焦，让每一轮都能把某一个关键卡点打透、形成可裁决的明确升级方案。

---

## 一、给下一位打磨 Agent 的核心纪律

1. **先锁定灵魂，再提改动**：任何打磨轮次必须先读 `concept/` 两份底座与 [演进决策台账](records/refinement-decision-ledger.md)。**严禁推翻已锁定的核心灵魂或已拍板定案**（若发现灵魂本身存在硬伤，须单列风险证据提请用户裁决，不得擅自偷换概念）。
2. **严守定点聚焦（每轮 1–2 张透镜）**：每次只加载 **`concept/` 底座 + `records/refinement-decision-ledger.md` + 本轮指定的 1–2 张 `modules/R*` 卡片**；未纳入本轮的透镜不抢戏，确保单轮输出深而不散。
3. **只给可执行手术方案，拒绝空泛点评**：指出问题时必须同时给出 **2–3 套有明确取舍的具体改法**（讲清“改哪条规则 / 带来什么体验变化 / 付出什么代价”），而不是停留在“建议增强策略深度”之类的空话。
4. **演进台账默认必读（防打转回退）**：[records/refinement-decision-ledger.md](records/refinement-decision-ledger.md) 记录已确认保留的机制定案、已证伪淘汰的改法与当前卡点；**每轮打磨前必须先核对台账**，严禁把前几轮已经证伪的方案换个名字再提一遍。
5. **按需只读调用玩法收集库**：遇到机制破局、旋钮对照或交互排雷时，严格按 [玩法调研参考库只读引用指南](../../docs/research/gameplay-library-ref.md) 的三层漏斗按需查阅 `D:/yanzhou/docs/research/gameplay-library/`，绝不批量通读单款游戏，引用时用 **`[借鉴 / 反用 / 避坑 · 来源编号]`** 轻标注。

---

## 二、分层按需加载清单（概念底座 × 6 张打磨透镜）

### 第 0 层 · 固定概念底座与演进台账（每轮必读）
| 文件 | 内容定位 |
| --- | --- |
| [concept/01-core-concept-seed.md](concept/01-core-concept-seed.md) | **已有概念种子卡**：Bloodletting 的核心想法、第一性爽点、不可妥协灵魂与暂不讨论边界（开磨前由用户填入） |
| [concept/02-tone-and-experience-bar.md](concept/02-tone-and-experience-bar.md) | **气质与体验红线**：Bloodletting 体验标尺 + 必须严防的四大玩法设计陷阱 |
| [records/refinement-decision-ledger.md](records/refinement-decision-ledger.md) | **打磨演进决策台账**：已锁定定案、已证伪淘汰改法（防回退）与当前待攻克卡点 |

### 第 1 层 · 专题打磨透镜库（按轮次点菜加载，每次建议选 1–2 张）
| 编号 | 专题打磨透镜 | 专攻的核心问题 |
| :---: | --- | --- |
| **R1** | [modules/R1-core-loop-and-verbs.md](modules/R1-core-loop-and-verbs.md) | **核心动词与循环提纯**：操作是否直觉干脆？有没有流程等待税、无效前置步骤或冗余子系统？ |
| **R2** | [modules/R2-decision-depth-and-risk.md](modules/R2-decision-depth-and-risk.md) | **决策张力与代价博弈**：每一步有没有真实两难？会不会塌缩成单一最优解或无脑按数值最大点？ |
| **R3** | [modules/R3-build-synergy-and-ceiling.md](modules/R3-build-synergy-and-ceiling.md) | **构筑涌现与上限拓展**：能否用极简规则自然涌现高上限构筑质变，而不靠堆砌特例补丁表？ |
| **R4** | [modules/R4-tempo-and-pressure.md](modules/R4-tempo-and-pressure.md) | **对抗节奏与压迫咬合**：敌方/环境压迫如何与玩家核心操作节拍咬合，避免双大脑撕裂与自闭单机？ |
| **R5** | [modules/R5-interaction-and-readability.md](modules/R5-interaction-and-readability.md) | **交互手感与零说明书可读性**：键鼠操作链、操作前预览、L1–L3 信息分层与触发归因是否一眼看懂？ |
| **R6** | [modules/R6-stress-test-and-edge-cases.md](modules/R6-stress-test-and-edge-cases.md) | **最小切片纸面压测与极端反证**：手推 1 完整切片/5 回合实演，用“无脑极简流/全贪流/保底龟缩流”反证漏洞 |

---

## 三、推荐分阶段打磨路线

1. **阶段 0 · 种子建档**：先把 Bloodletting 的原始想法写入 [concept/01-core-concept-seed.md](concept/01-core-concept-seed.md)（哪怕只有半页纸，先钉死灵魂与核心画面）。
2. **阶段 1 · 骨架提纯（`R1` + `R2`）**：优先砍掉多余步骤、把核心操作动词磨利，确保每一拍都有痛感真实的决策张力。
3. **阶段 2 · 深度与节奏（`R3` + `R4`）**：拉高构筑组合的质变天花板，并将外部压迫节奏严丝合缝地咬进核心循环。
4. **阶段 3 · 手感与实演（`R5` + `R6`）**：对照调研库实机截图消灭交互摩擦与信息过载，并用最小切片纸面实演把隐性漏洞全部打出来。

> **打磨 Agent 启动提示词（可直接复制开新对话使用）**：
> ```text
> 你担任 Bloodletting 的「核心玩法打磨设计师」。请先读取：
> 1. `explorations/EXP-001-core-gameplay-refinement/README.md`
> 2. `explorations/EXP-001-core-gameplay-refinement/concept/01-core-concept-seed.md`
> 3. `explorations/EXP-001-core-gameplay-refinement/concept/02-tone-and-experience-bar.md`
> 4. `explorations/EXP-001-core-gameplay-refinement/records/refinement-decision-ledger.md`
> 5. 本轮专题打磨透镜：【在此填入 1–2 个编号，例如 R1 + R2，或单独 R6】
>
> 本轮聚焦卡点（可选）：【填入你最想解决的 1–2 个具体问题，留空则由 Agent 按透镜全面诊断】。
>
> 执行要求：
> - 严格守住 `concept/01` 中标明的不可妥协灵魂，严禁把概念洗成另一款游戏，也不要重复台账里已证伪的方案；
> - 优先做“减法提纯”和“结构级优化”，给出 2–3 套有清晰取舍的可执行改动方案，并用简洁裁决表交我拍板；
> - 如需查同类机制旋钮、反同质化对照或交互/UI 避坑，按 `docs/research/gameplay-library-ref.md` 的三层按需拉取规范只读查阅 `D:/yanzhou/docs/research/gameplay-library/`（严禁修改该目录，行内统一用 `[借鉴/反用/避坑 · 来源编号]` 轻标注）。
> ```

---

## 已知结论与未决问题

- **已收官毕业（2026-12-08）**：已完成 `EXP-001` 全流程 `R1–R6` 打磨、实机截图排雷与 15 秒最小切片硬算压测，用户累计拍板锁定 **17 项核心定案（`D-01`–`D-17`）** 与 **12 项淘汰防回退项（`E-01`–`E-12`）**，详见 [演进决策台账](records/refinement-decision-ledger.md) 与 [概念种子卡](concept/01-core-concept-seed.md)。
- **已正式移交**：本探索转为历史探索留档，正式细化检查与规则正文构建已注册至 [T-001 · 核心玩法设计细化检查与规则正文构建](../../docs/development/tasks/T-001-core-gameplay-rules/task.md)。

## 退出与采纳条件

- **毕业条件**：核心玩法概念经 `R1–R6` 多轮打磨并完成至少 1 轮纸面最小切片压测（`R6`），核心动词、决策张力、构筑涌现、节奏对抗与基础交互均无结构硬伤，且经用户明确拍板确认。
- **落点与归档**：用户确认采纳范围后，新建正式任务 `T-001` 将定型规则正式写入 `workspaces/gameplay-content/wiki/` 与 `workspaces/gameplay-content/rules/`；本目录随之转为历史探索留档，候选方案与演进台账保留溯源。
