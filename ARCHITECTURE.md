# 项目架构与维护入口

## 1. 边界

- 技术栈保持 Phaser 4.2.1、TypeScript、Vite 和 Node 24，不引入新运行时依赖。
- 本次整理只调整目录、资源引用、测试入口和资产校验，不改变玩法、数值、存档结构或阶段验收标准。
- 默认发行包与 `meme-preview` 输出目录共用同一套已授权梗图；未授权素材仍不得进入默认发行包。

## 2. 目录职责

```text
项目根目录
├─ src/                         游戏源码
│  ├─ main.ts                   DOM 界面、面板和 Phaser 回调控制
│  ├─ game.ts                   Phaser 场景、移动、镜头、NPC 和演出
│  ├─ save.ts                   世界状态、经济规则、存档和迁移
│  ├─ rumors.ts                 奇闻校验、状态、HTTP 更新和回退
│  ├─ audio.ts                  音频加载、环境音和音效
│  ├─ *-art.ts                  Canvas 程序绘制和图片回退
│  ├─ meme-art.ts               默认构建的开场与五只灵兽贴图配置
│  ├─ meme-art-preview.ts       独立输出目录使用的同内容贴图配置
│  └─ *.css                    界面样式
├─ assets/
│  ├─ game/                    默认构建实际使用的资产
│  │  ├─ backgrounds/          场景与开场背景
│  │  ├─ characters/           主角、村民和庄家图集
│  │  ├─ props/                建筑、田垄道具、残碑和山门
│  │  ├─ story/                主线插图与窗框
│  │  ├─ ui/                   面板边框
│  │  ├─ audio/                环境音和操作音
│  │  └─ fonts/                游戏字体
│  ├─ source/generated/         未修改的生成原件 PNG
│  ├─ source/memes/             原梗参考原件
│  ├─ game/memes/               默认构建使用的开场与灵兽梗图
│  ├─ processed/memes/studies/  抽帧、对照和研究图
│  ├─ prototype/                旧原型素材
│  ├─ archive/                  旧版本和重复件
│  ├─ rejected/                 明确废弃的样张
│  └─ catalog.json              全部资产的文件清单与哈希
├─ public/
│  ├─ licenses/                 字体和依赖许可
│  └─ rumors/                   当前奇闻内容包
├─ scripts/assets/              资产清单、隔离校验和梗图加工脚本
├─ tests/
│  ├─ unit/                     存档、经济和奇闻规则测试
│  └─ browser/                  生产页面浏览器回归
├─ rumor-workflow/              奇闻采集、草稿、审查、发布和本地服务
├─ s04-screenshots/             S04 截图、录像和归档证据
├─ s05-evidence/                S05 构建、浏览器和发布证据
├─ dist/                        默认发行构建产物
└─ .s04-meme-preview/           原梗本机试玩构建产物
```

## 3. 运行时结构

- `index.html` 提供页面骨架、首屏插图和 Vite 入口。
- `src/main.ts` 是 DOM 控制器，负责 HUD、地图、农场、交易、赌坊、奇闻、设置和剧情面板，并连接存档与 Phaser 回调。
- `src/game.ts` 管理 Phaser 双场景、真实世界坐标移动、碰撞与镜头、NPC 行为、角色帧和环境演出。
- `src/save.ts` 集中定义世界、作物、灵兽、经济、剧情、存档版本和旧档迁移。
- `src/rumors.ts` 负责内容包结构校验、事件状态、HTTP 更新、拒包和回退。
- `src/audio.ts` 按需解码音频，管理日夜环境音、操作音和静音偏好。
- `src/*-art.ts` 提供 Canvas 原创绘制及图片缺失时的回退；灵石图标和作物图鉴由 CSS 或 Canvas 生成，不是独立图片。

## 4. 资产生命周期

1. 原始文件进入 `assets/source/`，不覆盖、不重编码。
2. 裁切、抠图、抽帧和合成结果进入 `assets/processed/` 或 `assets/prototype/`。
3. 只有确认用于默认发行的素材进入 `assets/game/`，由源码通过 Vite 导入。
4. `public/` 只放需要原样复制的许可和内容包。
5. 权利、作者、来源、改编方式和发布状态记录在 `ASSET_SOURCES.md`。
6. 文件路径、类别、可见性、大小和 SHA-256 记录在 `assets/catalog.json`。

`assets/game/` 与 `public/` 对应默认构建；五只灵兽贴图已按用户授权迁入 `assets/game/memes/creatures/`，`meme-preview` 构建只使用独立输出目录，内容与默认构建一致。其余资产目录均为隔离区。

## 5. 常用命令

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | 启动开发服务器 |
| `npm run typecheck` | TypeScript 类型检查 |
| `npm test` | 运行单元测试 |
| `npm run test:browser` | 运行浏览器回归，默认访问 `127.0.0.1:4184` |
| `npm run test:all` | 依次运行单元测试和浏览器回归 |
| `npm run build` | 校验资产、类型检查、构建 `dist/` 并检查发行隔离 |
| `npm run preview` | 预览 `dist/` |
| `npm run build:memes` | 构建 `.s04-meme-preview/` |
| `npm run preview:memes` | 预览原梗本机试玩包 |
| `npm run assets:catalog` | 新增、移动或修改资产后更新清单 |
| `npm run assets:check` | 核对清单与磁盘文件一致 |
| `npm run assets:check:dist` | 核对正式素材齐全且隔离素材未混入 |
| `npm run spirits:build` | 用 `agent` 环境从已登记抠图重建五只灵兽静态图和三帧图集 |
| `npm run rumor -- <command>` | 使用奇闻工作流命令 |
| `npm run rumor:serve` | 启动本地奇闻 HTTP 服务 |

浏览器测试前先启动生产预览，例如 `npm run preview -- --host 127.0.0.1 --port 4184`。可用 `GAME_PREVIEW_URL` 指向其他已构建地址，用 `CHROME_PATH` 指定 Chromium。

## 6. 新增资产流程

1. 确认素材来源、许可、改编范围和署名要求，并更新 `ASSET_SOURCES.md`。
2. 原件放入 `assets/source/`，衍生文件放入对应 `processed/`、`prototype/` 或 `game/` 目录。
3. 修改源码引用，运行 `npm run assets:catalog`。
4. 运行 `npm run assets:check`、`npm run build` 和必要的浏览器测试。
5. 只有默认构建通过隔离检查，才可更新公开发布。

## 7. 证据与交付

- `s04-screenshots/` 和 `s05-evidence/` 是验收证据，不参与游戏构建。
- 旧构建快照位于 `s04-screenshots/archive/builds/`。
- `spec.md`、`plan.md`、`progress.md` 和 `ASSET_SOURCES.md` 仍是项目基线文档；本次整理不修改规格、计划和 S06 验收结论。
