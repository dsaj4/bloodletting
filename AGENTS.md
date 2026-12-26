---
title: AI 执行入口
kind: standard
subtype: framework
status: 生效
review: 待审阅
updated: 2026-12-19
summary: Bloodletting 的 AI 执行入口、开工通知、文档维护、任务分工与自动本地提交要求。
recent_change: 开发前通知总控，每批完成后自动整理、检查并仅提交本任务改动。
change_record: docs/development/tasks/T-077-agent-workflow/records/2026-12-19-workflow.md
---

# AI 执行入口

本文为 **Bloodletting**（`dsaj4/bloodletting`）的根目录 AI 执行入口，继承经验证的 **「实体工作区归属 × 八大文档性质 × 五条 Wiki 主线」** 三维治理框架（见[基座结构决定](docs/governance/decisions/0001-workspace-foundation.md)）。不得据此自动安装技能、启动并行 agent、推送远端或扩大玩法采纳范围。

## 项目与入口

先从根 [README](README.md) 与[任务总入口](docs/development/README.md)定位本次任务，再读任务指定的基准与材料。可从[实体工作区](workspaces/README.md)进入对应方向，或运行 `npm run map`（与工作台 `#map` 双维度地图、`#wiki` 主线连读同源）按工作区、性质或主线一次性速查全部文档路径、主要内容与 100 字内最近修改摘要；主要成果初稿及源件直接写入所属工作区，审阅状态不通过另建副本目录表达。不要默认加载全部历史归档和探索。

## 工作约定

- **开工前通知开发总控。** 每个开发对话先检查 Git 状态和任务分工，在首次写入前按[日常流程第 1 节](docs/governance/workspace-workflow.md#1-一个任务怎样推进)向 Bloodletting 总控对话发送开工通知。接手或扩大写入范围时补报。只读查阅除外。
- **每批完成后自动整理并本地提交。** 按[日常流程第 3 节](docs/governance/workspace-workflow.md#3-git-分支与版本)整理交付、更新记录、验证并提交本任务的改动，无需等用户再次提醒。不得夹带其他任务的文件或改动。
- 用户决定与 AI 建议分开；设计采纳、实现、验证分别记录，不能互相代替。
- 每个任务在 `docs/development/tasks/T-编号-主题/task.md` 维护自己的目标、输入、完成条件、进度和阻塞；已完结或暂缓的历史任务归档于 `docs/development/archive/tasks/`。
- 每类规则与内容只维护一处，展示和任务摘要引用权威来源。新文档进场须按[职责合同](docs/governance/document-contract.md)在 **八大标准性质（`kind`）** 中择一归类（`standard` 规范与契约 / `wiki` 设计 Wiki / `rule` 玩法规则 / `content` 具体内容设计 / `spec` 视听与工程规格 / `proposal` 提案与探索 / `record` 记录与登记 / `index` 目录索引），复制 `docs/templates/` 对应统一模板并填写 `subtype`（核心主线文档须填 `wiki_line` 与 `wiki_order`）。
- 所有现行主要文档须在 YAML 顶部维护 `summary`（主要内容）与 `recent_change`（最近修改摘要，**100 字以内**）；新建或每次实质修改正文后须同步更新 `updated`、`summary`、`recent_change`（≤100 字）及指向本次记录的 `change_record`（如有），使工作台 `#map`/`#wiki` 与其他 Agent 运行 `npm run map` 时立即可见。
- 修改框架文件先提供可审阅文本；改完逐文件说明路径、修改内容、影响范围与实际检查结果（未运行写“未运行”）。
- 核心规则按系统原子化编写于 `workspaces/gameplay-content/rules/`，只写明确定型的核心规则；未写内容不由 AI 擅自补成默认行为，存在分歧时保留冲突交用户拍板。
- 探索在 `explorations/` 下独立隔离，不直接进入主系统；公共接口或跨方向变化由集成负责人协调。
- 采用[并行开发规格](workspaces/engineering-tools/parallel/README.md)时，项目统筹冻结输入与组织评审，路线总控独占公共工程，变体仅写自己的目录。建包、收件、评价均不自动授权派工、采纳或合并。
- 分支与集成按[工作区日常流程](docs/governance/workspace-workflow.md)执行。推送、合并、发布仍按用户明确授权的范围执行。

## 当前可用命令

```powershell
npm start
npm run lab -- plan
npm run map
npm run map -- --kind rule
npm run map -- --wiki rules
npm run check
```

使用 Node.js 24；`npm start` 启动本地审阅工作台（默认 `http://127.0.0.1:4318`，含 `#map` 工作区⇄八大性质双维度地图、`#wiki` 五条主线连读、轻量审阅回写与 `/api/primary-map` 接口），`npm run map` 直接在终端输出全项目同源清单（支持 `--area <方向>`、`--kind <性质>`、`--wiki <主线>`、`--review-notes`、`--archived`、`--json`），`npm run check` 覆盖八大性质白名单、同类模板章节门禁、`recent_change` ≤100 字校验、全仓零断链与工作台测试。游戏尚未接入正式工程目录，没有游戏运行、模拟或验收通过的承诺。

## 具体约定

详见[协作约定](docs/governance/collaboration.md)、[工作区日常流程](docs/governance/workspace-workflow.md)、[文档职责合同](docs/governance/document-contract.md)、[版本基准](docs/governance/baseline.md)与[基座结构决定](docs/governance/decisions/0001-workspace-foundation.md)。
