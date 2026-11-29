# 梗王出世：别人开荒我爆仓

一个「修仙灵兽 × 农场经营」的卡通幻想网页游戏，用 Phaser 4 + TypeScript + Vite 制作，桌面浏览器横屏键鼠操作。

> 2026 Qoder 高校创造力大赛 · LifeHack 生活娱乐赛道 参赛作品。

## 简介

玩家本是御兽宗门弟子，宗门被灭门、记忆被封存、仙路被断，只得到五百块下品灵石和一座破败的吴家村。在这里你既可以追查灭门真相、找回记忆、踏上复仇主线；也完全可以不碰主线，专心种田、建造、摆摊、赌坊与长期经营。

两条体验相互解耦：经营副线不会被主线进度强制锁住（仅牧场按剧情解锁）。

## 玩法特色

- **共同开场**：背手负鼠登场封存记忆，三个时辰后功夫小猫扑跳唤醒，作为有节奏的剧情演出开场。
- **农场经营**：田地种植、作物成长与产量、牧场养殖、集市摆摊、临街赌坊、商城与建造。
- **主线剧情**：找回身份、查明御兽宗灭门真相并复仇，逐步恢复修为。
- **灵兽与奇闻**：可解锁的灵兽伙伴；可采集、审查与热更新的「奇闻」内容包。
- **本地存档**：单人本地存档持续保存，含旧存档迁移；离线成长基于时间戳结算。
- **无障碍**：支持「减少动态效果」，关闭非必要镜头移动与循环动画。

## 技术栈

| 项 | 版本 |
|---|---|
| Phaser | 4.2.1 |
| TypeScript | 5.9.3 |
| Vite | 7.2.2 |
| Node.js | 24（推荐） |

## 快速开始

```bash
# 安装依赖
npm install

# 本地开发（默认 http://localhost:5173/）
npm run dev

# 类型检查
npm run typecheck

# 单元测试（存档 / 经济 / 奇闻规则）
npm test

# 生产构建（含资产校验与隔离校验，产物在 dist/）
npm run build

# 预览生产构建
npm run preview
```

## 常用脚本

| 命令 | 说明 |
|---|---|
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run build` | 资产校验 → 类型检查 → `vite build` → 发行隔离校验 |
| `npm run preview` | 预览 `dist/` 构建产物 |
| `npm test` | 运行存档 / 奇闻单元测试 |
| `npm run test:browser` | 生产页面浏览器回归测试 |
| `npm run assets:check` | 校验资产清单与隔离规则 |
| `npm run assets:catalog` | 生成/更新资产清单 `assets/catalog.json` |
| `npm run rumor` | 奇闻采集与发布工作流 |

## 目录结构

```text
src/                 游戏源码（Phaser 场景、存档、经济、奇闻、音频、Canvas 美术）
assets/              资产（game/ 发行用；source/ 原始素材；processed/ 加工件）
public/              licenses/ 字体与依赖许可、rumors/ 奇闻内容包
scripts/assets/      资产清单、隔离校验与梗图加工脚本
tests/               单元测试（unit/）与浏览器回归（browser/）
rumor-workflow/      奇闻采集、草稿、审查、发布与本地服务
dist/                生产构建产物
```

## 文档导航

- [spec.md](spec.md)：游戏范围、行为、数值与产品验收
- [plan.md](plan.md)：串行阶段、目标日期与阶段验收
- [progress.md](progress.md)：当前状态、阶段工作与验收证据
- [ARCHITECTURE.md](ARCHITECTURE.md)：目录职责与运行时结构
- [ASSET_SOURCES.md](ASSET_SOURCES.md)：素材来源、作者、许可与发布状态
- [AGENTS.md](AGENTS.md)：素材与开发协作规范

## 素材与许可

本仓库代码以 MIT 许可证发布（见 [LICENSE](LICENSE)）。**游戏美术、梗图、字体、音频等素材的授权情况各不相同**，不随 MIT 一并授权；素材的来源、作者、许可与发布状态以 [ASSET_SOURCES.md](ASSET_SOURCES.md) 为准。标记为 `prototype-only` 的素材仅用于本地原型，不进入公开发布构建。第三方字体与依赖许可见 `public/licenses/`。

## 在线试玩

Qoder Sites 公开试玩：https://wu-village-zy7llmrrefq.qoder.zone/
