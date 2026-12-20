---
title: 血流 3D 效果打磨
kind: proposal
subtype: exploration
status: 探索中
review: 待审阅
updated: 2026-12-20
summary: 双瓶血流离线对照样机、分流落点与排血冲击的三轮观察，以及开发版接入源件和复测脚本。
recent_change: 用户确认效果后已接入最新场景，增加多种瓶型、横跨两格器物及四个入口的离线回归。
change_record: docs/development/tasks/T-078-flow-3d/records/2026-12-20-integration.md
---

# EXP-016 血流 3D 效果打磨

**[打开离线样机](prototypes/index.html)**　·　[两轮慢放](records/branches.webm)　·　[分流同帧](records/branches.png)　·　[第三轮实测](../../docs/development/tasks/T-078-flow-3d/records/2026-12-20-branches.md)　·　[开发版接入](../../docs/development/tasks/T-078-flow-3d/records/2026-12-20-integration.md)

用 Chrome 或 Edge 直接打开单文件。先看双瓶，再点「同帧对照」。左图为原版，右图为立体版，两侧取同一瓶、同一时刻。「分流」「倾落」「单浪」「双浪」会定格到对应部位。选 ¼ 倍速，按空格继续播放。

要核对分流判定，选「立体」和时间轴的「分流」，把鼠标移到左瓶引航灯上。虚线跟着判定走，菱形落在格心。移开鼠标或继续播放就会隐藏。单独的慢放录像左边为第二轮，右边为第三轮，片尾演示悬停操作。

空格播放或暂停，`R` 重播，左右键每次走 1/120 秒，按住 Shift 每次走一秒。`A`、`B`、`C` 分别切换原版、立体、同帧对照。对照时用 1 至 6 选部位。`H` 收起控制栏，Esc 恢复。

## 目标与核心假设

同一股血从出口下落、收束再撞到液面时，截面高光、明暗和前后遮挡能否让人看清它的体积与去向？

以 [T-078](../../docs/development/tasks/T-078-flow-3d/task.md) 指定的 T-076 固定试玩 `7bea36b97d487c83` 作对照。截取种子 24、默认摆放、1A 开战后的 13 秒，保留原 16∶9 画幅、心脏、双瓶、器物及读数。第 8 秒按原版操作释放左侧引航灯，观察支流停下和恢复。样机静音循环，播放不写存档。

## 已知结论与未决问题

- **出流和遮挡**　原版已用球滴深度和瓶口深度。立体版沿同一路径连接逐渐收窄、随心搏变化的椭圆截面。首股血跨过后沿，从前沿后面穿入瓶内。瓶口下的明度压低，便于区分玻璃内外。
- **分流**　看 2.70 秒的左瓶。血从灯沿两侧先后脱落，接触牙的右肩和锤头的左缘，再沿表面向内滑。看 6.50 秒的「左瓶落血」，牙下方的血滴几乎垂直落到池中。格心只约束判定。
- **触发**　3.65 秒右瓶可见整片落血。8 秒左瓶引航灯排出 4 L，10 秒右瓶两件各排 4 L，低处先撞上液面。浪到内壁后折返、衰减。读数沿用触发时结算，立体版的液面随血落下再升高。
- **开发版**　已按用户确认的效果接入实战和背包预演。双格器物覆盖出流点时，血滴在行进方向上贴近上缘落下。就绪框仍会挡住部分挂珠。可对照同一次释放的[落下途中](records/live-release.png)和[触水回弹](records/live-impact.png)。

第二轮材料见[实测](../../docs/development/tasks/T-078-flow-3d/records/2026-12-19-release.md)、[回放](records/release.webm)、[分流](records/split.png)和[落血](records/surge.png)。

首轮材料见[实测](../../docs/development/tasks/T-078-flow-3d/records/2026-12-19-flow.md)、[回放](records/duel.webm)、[入瓶](records/inlet.png)和[触底](records/impact.png)。

## 退出与采纳条件

用户确认将第三轮血流效果接入四份开发稿。样机保留固定种子、重播、悬停判定和对照功能。开发稿通过[场景接线](integration/build-hooks.cjs)装入[同一绘制源件](prototypes/flow.js)，由实战时钟、摆放和事件驱动。接入、复测和恢复范围见[交接记录](../../docs/development/tasks/T-078-flow-3d/records/2026-12-20-integration.md)。
