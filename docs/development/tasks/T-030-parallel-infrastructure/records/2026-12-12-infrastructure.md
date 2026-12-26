---
title: T-030 变更与演练 · 多路线基础设施
kind: record
subtype: change-log
status: 已完成
review: 不适用
updated: 2026-12-12
summary: 逐文件记录多路线工具、审阅台、工作区入口、隔离演练及旧链接缺件，附 28 项测试和实际工作台检查结果。
recent_change: 完成全仓检查和 Edge 入口验证，注明历史文件缺失、权限隔离与真实并发限制。
change_record: docs/development/tasks/T-030-parallel-infrastructure/task.md
---

# T-030 并行开发基础设施变更与演练

## 背景与固定输入

2026-12-12 用户通过 T-029 并启动基础设施建设。基于 `codex/first-playable` 上的 `a03c3fe94a93458a8fb99deac72d5a54ce563331` 及当前工作树。示例读到总纲、规则七卷、卡片五份和风格三份，共 16 份，后八份尚不在 HEAD 中。未变更其内容或审阅状态。变更前全仓 23 项中 22 项通过，Markdown 引用用例在 T-013 处停止。

## 执行过程与登记明细

下表路径以主库为根。P 代表 `workspaces/engineering-tools/parallel/`，W 代表 `workspaces/engineering-tools/workbench/`，T 代表 `docs/development/tasks/T-030-parallel-infrastructure/`。

| 文件 | 影响范围与实际检查 |
| --- | --- |
| `AGENTS.md` | 增加并行写入权、授权边界与只读命令。与预告文字对照 |
| `docs/governance/workspace-workflow.md` | 多任务条款指向唯一执行规格。核对日常分支和集成条款原样保留 |
| `docs/proposals/parallel-development/README.md` | 登记通过日期，保留示例和决策语境。核对用户授权 |
| `docs/proposals/README.md` | 转至历史留存。核对新旧入口 |
| `docs/development/tasks/T-029-parallel-design/task.md` | 登记审阅完成，链接 T-030 |
| `docs/development/README.md` | 补入两项任务导航 |
| `T/task.md` | 本任务范围、进度与结果 |
| `T/records/2026-12-12-infrastructure.md` | 本变更记录 |
| `T/records/desk.png` | Edge 1440 像素宽演练截图，人工检查三列和匿名表单 |
| `explorations/README.md` | 增加 EXP-004 导航 |
| `explorations/EXP-004-parallel-lab/README.md` | 声明收件路径、演示和采纳边界。核实未产生正式记录 |
| `workspaces/engineering-tools/README.md` | 工程入口登记并行工具 |
| `P/README.md` | 建包、派工、收件、复验与匿名审阅说明。核对命令及文件位置 |
| `P/plan.example.json` | 可修改的演示配置。只读预演九件，不等于首批批复 |
| `P/batch.mjs` | 冻结、校验、收件、恢复和交接。临时仓库正负案例 |
| `P/review.mjs` | 批次与媒体接口，同源追加意见。临时 HTTP 读写测试 |
| `P/index.html` | 独立本地审阅页。Edge 检查 |
| `P/desk.css` | 三列、放大、窄屏适配。桌面截图与移动宽度测试 |
| `P/desk.js` | 分组、同步播放、历史、草稿、揭晓、导出。Edge 操作测试 |
| `P/lab.test.mjs` | 临时目录创建、提交、归档、复原与 API 演练 |
| `package.json` | 接入 lab 与独立测试。保留原有美术工具脚本 |
| `workspaces/engineering-tools/tools/check-workspace.mjs` | 增加四份并行脚本的语法检查，保留原有门禁 |
| `W/server.mjs` | 接入本机 /lab/ 服务，更新服务版本，文档白名单补入并行说明及两个原型 README。未扫描原型工程 |
| `W/catalog.mjs` | 工作区目录登记 parallel。用 map 检查 |
| `W/workbench.test.mjs` | 正反用例检查新增说明可读，缓存和原型源码未被索引 |
| `W/index.html` | 侧栏增加审阅链接。核对本地页面 |
| `W/launch.mjs` | 增加 --lab 打开路径。检查语法与工作台启动复用 |
| `启动并行审阅.cmd` | 从脚本所在目录调用新入口。检查脚本内容，未模拟双击系统默认浏览器 |
| `workspaces/audiovisual-interaction/art/archive/t013-composition/README.md` | 补旧链接的缺件说明与原摘要前缀。对照 T-014 迁移清单，历史原件没有找回 |

## 实际结果与证据

- `npm run lab -- plan` 解析到九个不同编号。演练在临时目录进行，未创建生产对话或派工。
- 以 Edge 无头模式在临时工作区加载 EXP-003 的九段历史片，同步播放、暂停、步进、换组、放大、跨组勾选、写意见、记录定位、揭晓、JSON 导出和刷新回读均通过。390 像素宽无横向溢出，未报告脚本异常。见[桌面实测截图](desk.png)。
- `npm run check` 通过文档、语法、美术工作区与 28 项自动测试，含新增 5 项并行测试。覆盖纯文字分发、越界、串包、输入改写、独立收件、失败结案、重试编号、预览格式、重复收件、还原校验、路线复验、匿名字段、媒体区段、跨源拒绝与并发版本冲突。Markdown 相对文档链接全部可定位，二进制历史文件仍缺失。
- `npm run map -- --area engineering-tools` 列出并行说明。`git diff --check` 通过。使用 `npm start` 启动实际工作台，在 Edge 通过侧栏进入 `/lab/`，确认仅有 EXP003 历史演示，0 / 9 条已评，无正式批次目录。此次未派遣子任务、未提交或推送。

## 局限与下一步

只在单机演练，未测真实并发创作、硬件峰值、跨账号权限、断电恢复、各引擎实机构建与游戏质量。冻结输入使用文件校验和目录约定，不提供操作系统沙箱。旧历史原件缺失与本工具独立，不能将新导航当成原件。
