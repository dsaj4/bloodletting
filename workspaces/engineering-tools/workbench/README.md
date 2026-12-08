---
title: 本地工作台使用、双维度分类与自动校验说明
kind: spec
subtype: tool
status: 生效
review: 不适用
updated: 2026-12-08
summary: 说明 Bloodletting 本地工作台的启动方式、双维度地图、五主线 Wiki 连读、轻量审阅状态与意见回写、多 Agent CLI 出口与结构门禁检查。
recent_change: 初始化 Bloodletting 本地工作台使用与校验说明，默认端口设为 4318。
---

# 本地工作台使用与检查说明

## 定位与适用范围

本工作台（`workspaces/engineering-tools/workbench/`）是面向 **Bloodletting** 的**本地零第三方依赖（Node.js 24）**审阅工具，所有目录、性质分组、主线连读、摘要、审阅状态与审阅意见均直接从仓库 Markdown 源文件实时派生。正文内容严格只读；仅提供受限的**轻量审阅回写**（按用户操作原地修改文档 YAML 头部的 `review`、`reviewed` 与 `review_note` 字段，绝不修改正文或自动升级版本基准）。

## 核心规格正文

### 1. 启动方式与本机 MD 阅读器直开
- **Windows 一键启动**：双击仓库根目录 `启动工作台.cmd`（自动定位仓库、校验 Node 24、启动并打开默认浏览器；重复运行自动复用同版本实例；若检测到 4318 端口仍在运行旧版服务端，会自动顺延至下一空闲本机端口加载最新版，绝不静默沿用旧服务端）。
- **默认使用本机 MD 阅读器打开**：点击工作台任意文档链接（全景地图、Wiki 主线、工作区、任务、审阅列表），默认通过同源安全接口 `POST /api/open` 直接调用系统默认 Markdown 阅读器打开源文件，不在浏览器内强制渲染；顶栏支持一键切换「本机 MD 打开 ⇄ 浏览器预览」，各条目亦附「页内预览」辅助按钮。
- **命令行启动**：
  ```powershell
  npm start
  # 或指定端口
  node workspaces/engineering-tools/workbench/server.mjs --port 4319
  ```
  浏览器访问 `http://127.0.0.1:4318`；服务端代码更新后需重启终端进程生效。

### 2. 核心页面与实时派生视图
- **项目总览（`#overview`）**：顶部聚合八大性质直达芯片与五条 Wiki 主线书架，下方展示实体工作区、活跃任务与现行待审阅文档。
- **文档全景地图（`#map` / `#kind=...`）**：
  - **视角 A（按工作区目录）**：按真实仓库目录树展示现行核心文档、性质徽章、主要内容（`summary`）与 100 字内最近修改摘要（`recent_change` 三级派生），归档目录（`archive/`）默认折叠隔离。
  - **视角 B（按八大性质分类）**：按 `standard`（规范与契约）、`wiki`（设计 Wiki）、`rule`（玩法规则）、`content`（具体内容设计）、`spec`（视听与工程规格）、`proposal`（提案与探索）、`record`（记录与登记）、`index`（目录索引）八类分组，并在类内按 `subtype` 自动二级分组。
- **Wiki 主线连读（`#wiki` / `#wiki=<line>&doc=<path>`）**：根据源文件 `wiki_line` 与 `wiki_order` 自动拼装五条人类审查主线（玩法与规则 / 内容设计库 / 世界与叙事 / 视听与 UI / Demo 蓝图），提供左侧有序章节与底部「← 上一节 ｜ 下一节 →」连续翻页条。
- **任务进度（`#tasks`）**：默认聚焦 `docs/development/tasks/` 下的活跃任务，`docs/development/archive/tasks/` 历史任务支持一键展开检索。
- **文档审阅（`#documents`）**：按性质、用途、现行/待审阅/有审阅意见/已通过状态与全文关键词筛选；左侧列表**单击选中**切换右侧详情（保持列表滚动位）、**双击直接打开**；支持一键复制或导出全部审阅意见汇总（`GET /api/review-notes?format=markdown`）。
- **轻量审阅弹窗与连续切篇（全页面直达）**：
  - 全景地图、Wiki 主线、项目总览待审阅列表与文档列表均提供 **`审阅`** 快捷按钮，支持在不关闭弹窗的情况下切换上一篇/下一篇（`Alt+←` / `Alt+→`）及「保存并下一篇 →」；
  - 支持在 **`待审阅 / 已通过 / 不适用`** 间切换（标为 `已通过` 时自动写入当日 `reviewed: YYYY-MM-DD`，重回 `待审阅` 时保留原 `reviewed` 历史日期），并支持记录或清空多行 **审阅意见（`review_note`）**（`Ctrl+Enter` 快捷保存）；
  - 通过同源 `POST /api/review` 无损回写至目标 `.md` 源文件的 YAML 元数据头（保留原有换行符、BOM 与全部正文零改动），任何 AI Agent 与 `npm run map` 可立即读取。

### 3. 多 Agent 同源只读 CLI 与 HTTP 接口
```powershell
npm run map                       # 按工作区输出全部现行核心文档
npm run map -- --area gameplay-content
npm run map -- --kind rule        # 按八大性质过滤（standard/wiki/rule/content/spec/proposal/record/index/all）
npm run map -- --wiki rules       # 输出指定 Wiki 主线连读顺序（rules/content/world/audiovisual/demo/all）
npm run map -- --review-notes     # 汇总输出全部已登记审阅意见的文档清单（可加 --json）
npm run map -- --archived         # 包含已归档文档
npm run map -- --json             # 输出结构化 JSON
```
工作台运行时同步暴露本机 HTTP 接口：`GET /api/primary-map`（支持 `?area=`、`?kind=`、`?wiki=`、`?archived=1`、`?format=markdown`）、`GET /api/review-notes`（支持 `?format=markdown`、`?archived=1`）、同源 `POST /api/open` 与同源 `POST /api/review`。

## 状态与交互边界

- 服务仅监听 `127.0.0.1`，拒绝非本机 `Host`；仅允许两个严格的本机同源 `POST` 端点：① `POST /api/open`（调用本机默认阅读器打开白名单 `.md`）；② `POST /api/review`（仅允许修改白名单且含 YAML 头的仓库内 `.md` 的 `review` / `reviewed` / `review_note` 字段，校验状态枚举与日期格式，拒绝越界、非 `.md`、跨源或跨站请求）。其余全部接口拒绝非 `GET`/`HEAD` 请求；渲染器对正文与审阅意见严格执行 HTML 转义与危险协议过滤。
- 扫描范围包含根入口、`docs/`、`explorations/`、`workspaces/` 全部设计/规范/审稿 Markdown 与指定原型入口，排除 `node_modules`、`dist`、`build`、`output` 与引擎工程源码。

## 关联资产与验收标准

- **统一自动校验命令**：
  ```powershell
  npm run check
  # 或在受限 PowerShell 环境下直接调用：
  node workspaces/engineering-tools/tools/check-workspace.mjs
  node --test workspaces/engineering-tools/workbench/workbench.test.mjs workspaces/engineering-tools/tools/check-workspace.test.mjs
  ```
- **门禁覆盖**：八大 `kind` 白名单、`content` 必填 `subtype`、`rule`/`content:item`/`spec:ui` 统一结构章节、`recent_change` ≤100 字上限、任务 ID 唯一性、全仓相对 `.md` 链接零断链与脚本语法/HTTP 安全测试。
