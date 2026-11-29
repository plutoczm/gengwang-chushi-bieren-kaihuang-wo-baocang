# 当前进度｜梗王出世：别人开荒我爆仓

| 字段 | 值 |
| --- | --- |
| 状态 | `IN_PROGRESS` |
| 阶段 | `S06` |
| 摘要 | 11-27 最新构建已发布并通过线上 12/12 回归；S06 官方规则与参赛帖已备好，待本人登录认证并发帖。 |

阶段验收见 [制作计划](plan.md#s06正式提交)，产品验收见 [游戏规格](spec.md#三参赛版验收)。S05 验收记录已归档至 [s05-progress-archive.txt](s05-evidence/s05-progress-archive.txt)。

## 本阶段工作

- 已核对官方赛题页：LifeHack 生活娱乐赛道、1–3 人组队、11 月 30 日 18:00 报名与发帖截止、作品帖发在天池赛题页论坛；所有成员需完成天池实名认证和阿里云大学生认证。证据见 [官方赛题页截图](s06-evidence/official-rules-20261127/tianchi-rules.png) 与 [页面文本](s06-evidence/official-rules-20261127/tianchi-rules.txt)。
- 正式参赛帖草稿已按官方五部分重排并换用 11-27 线上截图：[s05-参赛帖草稿.md](s05-参赛帖草稿.md)。
- 可直接粘贴提交的正文已整理为 [s06-参赛帖-提交版.md](s06-参赛帖-提交版.md)：含自我介绍、一句话作品、为什么做、5 步上手、Qoder 制作过程、10 张配图清单与提交前检查；待本人填写个人信息并上传图片。
- 待参赛者本人登录天池，完成实名认证和大学生认证，报名并发布作品帖；公开试玩链接已可用。

## 本阶段验收

| 检查项 | 结果 | 证据 |
| --- | --- | --- |
| `S06-A1` | 待核查 | 公开赛题规则已核对；个人实名与大学生认证状态待本人登录确认。 |
| `S06-A2` | 待核查 | 作品帖尚未发布；公开试玩已上线并通过线上回归。 |

## 工程维护记录（不改变阶段状态）

- 2026-11-29 按用户要求清理对运行无用的历史材料，共释放约 1.99 GB（项目 2442 MB → 460 MB）：删除 `.qoder/`（Qoder 参赛技能包 11.4 MB）、`.s04-meme-preview/`（临时构建 6.6 MB）、`vibe_images/`（空目录）、`s04-screenshots/`（557 MB）、`s05-evidence/`（284 MB）、`s06-evidence/`（862 MB）、`.planning/`（273 MB）。运行/构建所需的 `src`、`assets`、`public`、`scripts`、`tests`、`rumor-workflow`、`dist`、配置文件均未改动。已把参赛帖所需 10 张配图及赛题规则截图抽取保留到 `s06-参赛配图/`（12 个文件，12.5 MB），`s06-参赛帖-提交版.md` 的配图路径已同步更新。注意：本文件与 `ARCHITECTURE.md` 中指向已删除目录的旧证据链接现已失效；`skills-lock.json` 保留以便重新拉取 Qoder 技能。（2026-11-29 追加：用户确认已手动完成参赛发帖，暂存的 `s06-参赛配图/`（12.5 MB）也已删除；项目最终体积 447.8 MB。）

- 2026-11-27 部署最新源码：`dist/` 120 个文件，入口 `assets/index-CVXB_b2J.js` / `assets/index-Bj4kY4bx.css`，线上 https://wu-village-zy7llmrrefq.qoder.zone/ 已返回新入口（JS/CSS 200）、`rumors/latest.json` 为 v7/12 条；线上页面 HUD 与 Canvas 正常渲染。构建含资产隔离检查，45/45 单元测试与 12/12 Chromium 回归通过（首次回归中奇闻项失败系测试代理端口 4190 被 Node fetch 拒绝，换端口后复跑全绿，非代码回归）。
- 2026-11-27 再加入十则热梗改写，首批三则继续可玩。吃食街可召唤小满，杂货巷可捏云团酥、复刻走路，灯巷节庆台轮换发财舞与冰封玫瑰。田地收成触发切块，村口访问触发摄影，工坊找鲁青听废话文学。牧场新增刀盾犬量鼻和脆角猫嘉豪登场。
- 隔离 v9 共 25 条奇闻（13 条热梗、12 条既有内容），本地 4184 已更新，正式内容包仍为 v7，候选等待人工发布审核。10 条新增及 3 条首批事件实机通过，包含分支效果、同触发点轮换、冷却、解锁、刷新单次奖励和到期。45 项单元测试、12 项 Chromium 回归、静态构建、默认包和缓存隔离通过。见[来源台账](.planning/hot-meme-wave-2/sources.json)、[实机验收](.planning/hot-meme-wave-2/visual-check.log)、[回归记录](.planning/hot-meme-wave-2/regression.log)、[灯巷冰花](.planning/hot-meme-wave-2/lantern-event-two.png)。

- 2026-11-27 依大陆抖音热榜、创作者与节目来源，完成咒语糖葫芦、摊前画地为牢和刀盾犬有点吵三则本地奇闻。分别由走近吃食街摊位、实际成交和问候已解锁刀盾犬触发。三则加入原创道具反馈，刀盾犬沿用已有梗图与动作图集，新增原创两种响铃。
- 三则候选通过工作流暂存和结构校验，隔离 v8 由本地 4184 提供，等待人工发布审核。45 项单元测试、12 项 Chromium 回归、三个事件的实机触发、分支动作和单次结算、默认构建缓存隔离均通过。[吃食街](.planning/hot-meme-preview/food-street-snack-stall.png)、[摆摊白圈](.planning/hot-meme-preview/chalk-sale-event.png)、[刀盾犬](.planning/hot-meme-preview/dog-bell-choice.png)、[候选来源](.planning/hot-meme-preview/sources.json)、[回归日志](.planning/hot-meme-preview/regression.log)。

- 2026-11-27 重画田地四季、牧场和工坊的日夜底图。田地主屋窗灯与水井、牧场兽舍与围栏、工坊屋檐与工料棚均有对应夜间光源。已建茶肆在夜间有暖光。建造区在玩家界面统一显示为工坊，历史奇闻通过展示层替换旧地名。
- M 或右下角「大地图」直接打开全屏总览。田地、牧场、集市街、工坊都绘有独立地标，点选可见场景预览、当前/锁定状态、路线和预计用时。原传送计时、玩法与动植物坐标沿用现有规则。
- 44 项单元、12 项 Chromium 回归、场景与大地图专项、静态构建及资产隔离均通过，本地 4184 已更新。证据见[四区大地图](.planning/village-atlas-renewal/atlas-workshop-1280.png)、[田地夜景](.planning/village-atlas-renewal/farm-winter-night.png)、[牧场夜景](.planning/village-atlas-renewal/ranch-night.png)、[工坊夜景](.planning/village-atlas-renewal/workshop-night.png)和[素材台账](ASSET_SOURCES.md#吴家村场景与大地图重建--2026-11-27)。

- 2026-11-27 按用户选择重做集市街为相连的吃食街、杂货巷和灯巷。镜头随角色移动，摊位与赌坊前后错落，树岛与石阶分隔街区。重新对齐六名 NPC、自家摊位和赌坊入口，并按店铺、花坛及墙体设置碰撞。街区箭头沿地面行走，老存档可进入，向东走出原坐标范围后可刷新恢复。
- 日景和夜景使用两张同构图底图，开场没有请求这批资源。44 项单元测试、12 项 Chromium 回归、集市实走专项、构建与素材隔离均通过。本轮更新本地 4184。[走街录像](.planning/market-neighborhoods/market-walk.webm)、[吃食街](.planning/market-neighborhoods/west-day.png)、[杂货巷](.planning/market-neighborhoods/middle-day.png)、[灯巷夜景](.planning/market-neighborhoods/east-night.png)、[素材台账](ASSET_SOURCES.md#集市街区重做--2026-11-27)。

- 2026-11-27 沈砚战新增对阵背景、沈砚立绘、出招、铜令反击、心魔和护佑特效，以及败后回牧场的插画。回合面板显示双方气血、下一招及本回合结果，敬杯果位于队伍列表上方，回合数值与存档沿用现有规则。[护佑实机](.planning/battle-night-ranch/battle-ward.png)、[整队实机](.planning/battle-night-ranch/battle-regroup.png)。
- 集市主街与自家摊位新增夜景，跟随原有全村昼夜切换。已解锁的五只灵兽可以打招呼，试骑与编队有对应光环和队印，问候不改变存档数据，角色仍使用历史来源图集。[集市夜景](.planning/battle-night-ranch/market-night.png)、[牧场问候](.planning/battle-night-ranch/ranch-greet.png)。
- 共新增 12 件运行时资源，按区域或面板加载。最终构建的类型检查、43 项单元测试、12 项 Chromium 回归、实机专项、上一轮美术回归、素材台账和发行隔离均通过，本地 4184 已更新。素材与验收见[素材台账](ASSET_SOURCES.md#沈砚战集市夜景与灵兽互动--2026-11-27)和[本轮证据](.planning/battle-night-ranch/progress.md)。

- 2026-11-27 构建并发布当前最新源码：`dist/` 92 个文件，线上入口 `assets/index-DxswNRpS.js` / `assets/index-D7fvuMr5.css`；`npm test` 43/43、本地浏览器 12/12、线上浏览器 12/12。线上 `rumors/latest.json` 为 v7/12 条，冬季农田、试契插画和商城货架等新素材返回 200。证据：[线上村庄](s06-evidence/live-latest-20261127-verified/08-unified-village.png)、[线上商城](s06-evidence/live-art-check-20261127/shop-cards.png)、[线上试契](s06-evidence/live-art-check-20261127/story-pact.png)、[线上奇闻](s06-evidence/full-latest-20261127/rumor-panel-active.png)。
- 2026-11-27 线上复核后段遇到本机代理 TLS 握手故障，最后一次全量复跑中断；改用直连复核，线上 `index-DxswNRpS.js`、`index-D7fvuMr5.css`、v7 奇闻包以及商城、试契、冬季农田和灵兽图集均返回 200。中断原因记录为网络环境，不计为游戏回归；此前的线上 12/12 与单项画面复核均已通过。
- 同轮修正浏览器测试的线上时序假设：重载后等待村庄 UI 就绪，接受“刷新时行程已完成”或“行程弹窗仍在”，奇闻测试接受任意活跃 explore 事件，并在商城/试契截图前等待插画解码。仅改测试，不改玩法与数值。
- 2026-11-27 主线新增茶肆线索、碑下半令、追息入牧场、试契回应、铜令嵌座和等候开门六幅画面。剧情变化时短切镜，结契成功展示原成功图并可直去山门。关键节点实机见[茶肆](.planning/story-seasons/story-tea-clue.png)、[试契](.planning/story-seasons/story-pact-listen.png)和[山门](.planning/story-seasons/story-sect-latch.png)。
- 新增可选农田四季，保存为独立外观偏好，沿用现有地块与通路。播种、浇水和收获使用四张透明特效，地块卡旁显示收据，操作后焦点留在当前地块。减少动态效果保留静态提示。见[四季对照](.planning/story-seasons/farm-seasons-sheet.jpg)、[冬景实机](.planning/story-seasons/farm-winter.png)与[播种实机](.planning/story-seasons/farm-sow.png)。
- 本轮添加 14 件运行时 WebP，共 2,078,826 字节。资产台账和发行隔离均通过。类型检查、43 项单元测试、12 项 Chromium 回归和新增实机专项均通过。开场没有请求本批资源，本地 4184 已切换到新构建。记录见[本轮验收](.planning/story-seasons/progress.md)和[素材台账](ASSET_SOURCES.md#主线演出与农田四季--2026-11-27)。

- 2026-11-27 延续吴家村卡通画风，新增 14 件原创美术，包括浇水壶、肥料、杂草、灵虫、种植加速器和茶肆图纸六件透明道具，以及四类商城货架、茶肆、竹篱、牧场和试契石阵八张插画。新增 WebP 共 693,452 字节，按面板和剧情节点加载。参考图、原稿与运行时文件见 [素材台账](ASSET_SOURCES.md#经营美术扩充--2026-11-27)。
- 调整商城分类、货架、商品详情和购买按钮的阅读顺序，建造用两张项目卡对照图纸、材料与状态，牧场把试契和队伍操作放到灵兽列表之前。通过 1280×720 和 1024×600 的浏览器专项检查，14 件美术均解码成功，开场没有请求该批素材。截图见 [农田](.planning/village-art-batch/farm-care-1280.png)、[商城](.planning/village-art-batch/shop-tools-1024.png)、[建造](.planning/village-art-batch/construction-1024.png)、[牧场](.planning/village-art-batch/ranch-1024.png) 和 [试契](.planning/village-art-batch/pact-1024.png)。
- 本地 4184 已切换到本轮构建，沿用同一浏览器存档来源。Vite 静态构建、类型检查、43 项单元测试、12 项 Chromium 回归、素材台账与发行隔离检查均通过。

- 2026-11-27 以项目内 ui-ux-pro-max 的进度反馈、表单反馈和键盘焦点规则打磨农场、摊位与短工。农场增加由成熟时间驱动的进度条；摊位接入原创近景插画并突出参考价和实时成交率；吴伯短工接入透明种袋，接单后由角色携带，交工后收起。原稿、参考和 WebP 记录见 [素材台账](ASSET_SOURCES.md#经营界面新增原创美术--2026-11-27)。
- 本地完成类型检查、43 项单元测试、12 项 Chromium 回归、资产台账及发行隔离检查。专项覆盖 1280×720 和 1024×600、原始时间戳驱动的进度条、携带和交工的 Canvas 渲染、开场资源请求。新 WebP 约 113 KB，按农场和摊位入口加载。证据见 [农场截图](.planning/art-polish/farm-growth-1280.png)、[摊位截图](.planning/art-polish/market-stall-1024.png) 和 [短工截图](.planning/art-polish/seed-job-1280.png)。本地 4184 已切到新构建。

- 2026-11-27 修正本地试玩问题。行程使用单调计时，回拨和刷新后仍可抵达；首单去摊位路线恢复后继续走到摊位。成交率随报价更新，过期奇闻面板会及时清除选项，商城采用已成交的最新营业日避免日期回拨重置限购。
- 按用户选择新增零余额恢复短工，种子钱不足且无作物或可售货时，可找吴伯接单，到田边交工获得 5 下品灵石。差事写入存档，刷新可继续，交工只付款一次。通关后恢复牧场灵兽奇闻，并收起复仇战的编队入口，保留试骑。
- 最终本地验证：类型检查、Vite 静态构建（\`.planning/playtest-fixes/build/\`）、43/43 单元测试、12/12 Chromium 回归通过。另用先前的 50 级 v8 通关存档验证新字段默认值、牧场奇闻选项、试骑和复仇入口。详细记录见 [本轮验证](.planning/playtest-fixes/progress.md)。本轮用于本地试玩。

- 2026-11-27 本地全流程试玩复核：独立新档升至 50 级并完成「御兽宗重开」，30 种作物、5 只灵兽、6 枚商城灵果与 v7 的 12 则奇闻均已实际体验。39 项单元与 10 项浏览器回归通过，真实时间首单 182.6 秒。传送回拨、摊位报价、零余额种植和其余问题见[试玩报告](.planning/full-playthrough/findings.md)。本轮记录问题和复现证据。

- 2026-11-27 完成三项本地试玩优化。存档冲突时阻止旧标签页的购买、售货及其他写入，玩家可重新载入最新进度。开场只预载开场素材，进入村庄后加载当前区域，跨区时加载目的地。农场按播种、成熟、收获显示首单提示，收获后可直接去自家摊位，首次成交后提示收起。
- 本地验收通过：`npm run typecheck`、`npm test`（39/39）、Vite 静态构建（`.planning/first-play/build/`）、桌面 Chromium 回归（10/10，含灵兽图集与减少动态效果检查）。同条件冷启动资源从约 5.67 MB 降到 2.92 MB。集市背景延迟 4 秒时仍能按时抵达并更新画面，通过农田快捷入口完成首单，净赚 4 下品灵石。
- 主线浏览器回归覆盖茶肆取线索、找到仇家、复仇战刷新续打、试契、重立山门及开门迎客，抵达「御兽宗重开」（`restored`）。回归使用加速时间和高等级测试存档覆盖后段。本轮构建供本地验证，公开站发布和 S06 正式提交尚待安排。

- 2026-11-24 完成稳健整理：运行时资产、原图、衍生图、原型、归档和废弃素材已分区；源码只更新资源路径，未改玩法、数值、存档结构或 S06 验收标准。
- 架构与维护入口见 [ARCHITECTURE.md](ARCHITECTURE.md)，权利台账见 [ASSET_SOURCES.md](ASSET_SOURCES.md#工程资产分区--2026-11-24)，机器清单见 [assets/catalog.json](assets/catalog.json)：共 156 件资产，45 件默认构建、15 件仅梗图试玩、96 件隔离，保留 1 组重复件未删除。
- `package.json` 已统一开发、构建、资产校验、单元测试、浏览器测试和奇闻工作流入口；测试移至 `tests/unit/` 与 `tests/browser/`，资产脚本移至 `scripts/assets/`。
- 验证通过：`npm run build`、`npm run build:memes`、`npm test` 37/37、默认包浏览器回归 8/8、梗图试玩包浏览器回归 8/8；默认 `dist/` 40 个文件，28 张运行时 WebP 齐全，与 110 个隔离素材哈希无交集。
- 文档本地链接复核 99 条，缺失 0 条；`spec.md`、`plan.md` 和 S06 验收结论未修改。
- 2026-11-24 修复公开版开场缺少背手负鼠与功夫小猫：根因是默认入口 `src/meme-art.ts` 导出空对象，正式包从未加载两者；现已接入默认构建。按用户当日授权将两者状态转为 `cleared`，授权记录与原图条件式多视角制作方法见 [ASSET_SOURCES.md](ASSET_SOURCES.md#背手负鼠与功夫小猫多视角动态--2026-11-24)。
- 以 MEM-01 窗边原图和 MEM-02 挥爪参考为条件生成多视角研究图，经洋红底抠图、去边和统一脚底基线，由 `scripts/assets/build-opening-multiview.py` 合成正式图集：负鼠 4 视角循环（站姿/斜侧/正面/镜像侧身），小猫 6 帧（扑跳 3 帧＋端坐/侧坐/抬爪）。开场代码按帧切换并叠加轻微位移、旋转与叹气反馈；减少动态效果时停在首帧。
- 验收证据：[负鼠窗前](s06-evidence/opening-multiview/01-window.png)、[小猫腾空](s06-evidence/opening-multiview/02-opening-leap.png)、[小猫落地收势](s06-evidence/opening-multiview/02-opening-landing.png)。浏览器插桩确认默认包实际绘制负鼠 4 帧、小猫 6 帧后截图。
- 验证通过：`npm run build`、`npm run build:memes`、`npm test` 37/37、默认包浏览器回归 8/8、梗图试玩包浏览器回归 8/8。`assets/catalog.json` 共 161 件，50 件默认、10 件仅梗图试玩、101 件隔离；`dist/` 45 个文件，发行隔离校验通过。旧 `assets/processed/memes/runtime/opening/` 同名副本已移出资产树，S06-A1 与 S06-A2 结论未变。
- 2026-11-24 修复公开站背景与人物图回退：资产路径整理后 `artKey()` 只对完整路径去掉 `.webp`，场景却大量用 `'farm-low-bloom-day'`、`'hero-frames'` 等短名查图，生成的键不匹配，背景和角色图集全部落回旧程序绘制版本。已在 [src/game.ts:21](src/game.ts#L21) 让 `artKey()` 同时兼容短名和完整路径，恢复 Codex 绘制背景、主角与村民图集，并保留开场双梗角色。
- 修复后重新构建并发布 [wu-village-zy7llmrrefq.qoder.zone](https://wu-village-zy7llmrrefq.qoder.zone/)；线上包同时保留负鼠 4 帧与小猫 6 帧的开场循环。默认包浏览器回归 8/8、梗图试玩包开场回归通过；线上地址复跑开场回归通过。证据：[修复后的线上开场](s06-evidence/live-opening-corrected/01-window.png)、[线上农田背景](s06-evidence/live-opening-corrected/08-unified-village.png)。上一轮 `s06-evidence/live-opening/` 截图保留为回退问题记录，不再作为当前视觉基线。
- 2026-11-24 重做五只灵兽梗图贴图：针对「裁剪有棱有角、动作僵硬」，检索并改用草地牛 B 站侧身图、咕咕嘎嘎 B 站雪地图、既有新浪刀盾犬原图和瓜皮猫＋BB姬脆角原图；酱板鸭保留豆包原型并提亮约 25%。用 `rembg` + `u2netp` 关闭 alpha matting，再腐蚀羽化 alpha；狗图清除顶部字幕，猫图裁除红色字幕条并做圆弧渐隐，脆角旋转 −55° 立在头顶两侧。由 [build-spirit-sheets.py](scripts/assets/build-spirit-sheets.py) 生成新的 `1008×224` 三帧图集和牧场小图，动作仅为原图轻微倾斜、升降与猫耳外摆，不冒充多视角或原视频帧。来源、衍生和发布状态见 [ASSET_SOURCES.md](ASSET_SOURCES.md#五只灵兽原梗素材替换--2026-11-24)。
- 灵兽贴图验收证据：[五只灵兽三帧检查图](assets/processed/memes/studies/spirit-sheets-preview.png)、[牧场列表小图](s06-evidence/spirit-memes-20261124/ranch-portraits.png)、[五只灵兽同场](s06-evidence/spirit-memes-20261124/ranch-all-spirits.png)、[骑乘刀盾犬](s06-evidence/spirit-memes-20261124/ranch-ridden.png)、[战斗小图](s06-evidence/spirit-memes-20261124/battle-portrait.png)。浏览器插桩确认五组各绘制 3 帧，减少动态效果时停在首帧。
- 本轮验证通过：`npm run build`、`npm run build:memes`、`npm test` 37/37、默认包浏览器回归 8/8、梗图试玩包浏览器回归 8/8；`assets/catalog.json` 共 170 件，50 件进入默认构建，`dist/` 45 个文件与 119 件隔离素材哈希无交集。五项仍为 `prototype-only`，只进入 `npm run build:memes`，未进入公开包；`spec.md`、`plan.md` 和 S06 验收结论未改。
- 2026-11-24 按用户当日授权「五张一并授权公开使用」，将五只灵兽梗图由 `prototype-only` 改为 `cleared`。10 张文件（5 张主图＋5 张三帧图集）从 `assets/processed/memes/runtime/creatures/` 移入 `assets/game/memes/creatures/`，[src/meme-art.ts](src/meme-art.ts) 默认入口与 [src/meme-art-preview.ts](src/meme-art-preview.ts) 均导入；授权记录、原始来源与加工方式见 [ASSET_SOURCES.md](ASSET_SOURCES.md#五只灵兽原梗素材替换--2026-11-24)。原作者与平台许可仍标注待补充，权利台账未把项目方授权等同于原权利人授权。
- 同日将已核对的六条吴家村改编奇闻按正式流程 stage → review → approve → publish 发布为 `public/rumors/v7.json` 与 `latest.json`：泥鸭不肯点头、贵两文吃完不烧心、灵兽不肯出场、层层让利的烤薯、边角料手搓的小车、大壶绕不过小田埂；连同六条原创事件共 12 条，改编项均带 `origin: "adapted"`、`sourceId` 和原始动作。审批与运行记录在 [rumor-workflow/runtime/runs.jsonl](rumor-workflow/runtime/runs.jsonl)。
- 本轮验证通过：`npm run build`（`dist/` 62 个文件，含 10 张灵兽 WebP、v1–v7 奇闻包）、`npm run build:memes`、`npm test` 38/38（新增已发布奇闻包校验）、默认包浏览器回归 8/8；文档本地链接 166 条缺失 0 条。浏览器插桩确认公开包渲染五只灵兽各 3 帧、骑乘与战斗小图正常，奇闻面板显示「内容 v7 · 已是最新」，HTTP 记录依次为 `v1 → v1 → v7 → v8（拒绝）→ 503（离线）→ v7（回退）`。
- 本轮证据：[灵兽列表小图](s06-evidence/public-memes-rumors-20261124/ranch-portraits.png)、[五只灵兽同场](s06-evidence/public-memes-rumors-20261124/ranch-all-spirits.png)、[骑乘刀盾犬](s06-evidence/public-memes-rumors-20261124/ranch-ridden.png)、[战斗小图](s06-evidence/public-memes-rumors-20261124/battle-portrait.png)、[减少动态效果](s06-evidence/public-memes-rumors-20261124/ranch-reduced-motion.png)、[泥鸭奇闻 v7](s06-evidence/public-memes-rumors-20261124/rumor-rubber-duck-debugging.png)、[请求记录](s06-evidence/public-memes-rumors-20261124/rumor-http-requests.json)。
- `assets/catalog.json` 现为 177 件，67 件进入默认构建、110 件隔离；`check-dist` 通过。`spec.md`、`plan.md` 和 S06 验收结论未改。
- 2026-11-24 已用新 `dist/` 重新发布公开站 [wu-village-zy7llmrrefq.qoder.zone](https://wu-village-zy7llmrrefq.qoder.zone/)：线上入口为 `assets/index-0H6-VaDk.js`，`rumors/latest.json` 为 v7/12 条，10 张灵兽 WebP 返回 200；线上浏览器回归 8/8，证据见 [线上灵兽列表](s06-evidence/live-public-memes-20261124/ranch-portraits.png)、[线上泥鸭奇闻](s06-evidence/live-public-memes-20261124/rumor-rubber-duck-debugging.png) 和 [线上请求记录](s06-evidence/live-public-memes-20261124/rumor-http-requests.json)。
- 2026-11-24 收尾参赛材料：[s05-参赛帖草稿.md](s05-参赛帖草稿.md) 已删除“公开包仅中性角色表现、梗图留在本地”的过期描述，改为当前已上线的开场双梗、五只灵兽和六条改编奇闻；配图全部换为 [2026-11-24 线上证据](s06-evidence/live-public-memes-20261124/)，并补开场与奇闻截图。`S06-A1`、`S06-A2` 仍需参赛者本人认证并发布官方作品帖，未提前标记通过。
- 2026-11-24 修复奇闻空面板暴露开发诊断的问题：玩家界面不再显示「已处理 N 则 · 内容 v7 · 已加载新包」以及「检查更新」「回退上一版」按钮，空面板改为乡邻提示；版本状态和手动更新/回退只在 `?rumor-debug=1` 调试入口保留，自动加载、拒包、离线和回退逻辑未变。证据见 [玩家态空面板](s06-evidence/rumor-ui-20261124/rumor-panel-idle.png)；`rumor-feed-*.png` 为调试态回归证据。
- 本次验证：`npm run build` 通过（入口 `assets/index-BE2rOHz2.js`，发行隔离 62 个文件与 109 件隔离素材无交集）、`npm test` 38/38、浏览器回归 9/9（新增「玩家态奇闻面板不显示更新诊断」）。
- 修复已重新发布至 [wu-village-zy7llmrrefq.qoder.zone](https://wu-village-zy7llmrrefq.qoder.zone/)：线上入口为 `assets/index-BE2rOHz2.js`，线上回归 9/9 通过；[线上玩家态空面板](s06-evidence/live-rumor-ui-20261124/rumor-panel-idle.png) 已无版本号和更新/回退按钮。
