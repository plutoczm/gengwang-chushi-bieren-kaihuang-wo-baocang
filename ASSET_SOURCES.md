# 梗角色素材来源与发布台账

2026-11-22 的初次溯源见前两表。2026-11-23 已下载并打开核对九个转载素材，也制作了本地衍生对照。2026-11-24 将开场双梗角色与五只灵兽衍生贴图接入默认发行构建；五只灵兽由用户当日明确授权公开使用，原始平台作者与许可仍作为待补记录保留。

## 工程资产分区 · 2026-11-24

- `assets/game/`：默认发行构建实际使用的背景、人物、道具、剧情、UI、音频和字体，按用途分子目录。
- `assets/source/generated/codex-art/`：未修改的生成原件 PNG；`assets/source/memes/`：原梗参考原件。两者都不直接打包。
- `assets/game/memes/`：默认发行构建使用的开场双梗角色与五只灵兽贴图；`assets/processed/memes/studies/`：抽帧、对照和研究图。
- `assets/prototype/`、`assets/archive/`、`assets/rejected/`：旧原型、归档版本、重复件和废弃样张，均不进入任何构建。
- `public/licenses/` 保存字体与依赖许可，`public/rumors/` 保存当前奇闻内容包。
- [资产清单](assets/catalog.json) 记录 `assets/` 与 `public/` 下全部 170 件文件的路径、类别、发布可见性、字节数、SHA-256 和重复关系，其中 60 件进入默认构建；详细权利说明仍以本台账为准。
- 新增或移动资产后运行 `npm run assets:catalog`；`npm run assets:check` 核对清单，`npm run assets:check:dist` 核对正式包素材齐全且未混入隔离文件。
- 旧 `jiangbanya-reference-cutout.webp` 与 `assets/source/memes/mem-03-jiangbanya-doubao-prototype.webp` 的 SHA-256 相同，重复件保留在 `assets/archive/duplicates/`，未删除原文件。

| Asset ID | 角色 | 来源、作者和发布时间 | 许可、改编与署名 | 原始文件 | 发布状态 |
| --- | --- | --- | --- | --- | --- |
| MEM-01 | 背手负鼠 | [中国日报报道](https://news.qq.com/rain/a/20260526A08VDB00)（2026-05-26）标注小红书 @大树为图源，可见窗边直立背手画面；[Sixth Tone](https://www.sixthtone.com/news/1018605) 记录原始来源不明。首拍者、原视频和首发日期待核实。 | 无修改或公开分发许可，署名条件待确认。 | 无经核实原件 | `blocked` |
| MEM-02 | 功夫小猫 | [新浪新闻《功夫小猫爆红全网 网友二创武侠短片》](https://k.sina.cn/article_7879923693_m1d5ae17ed03301y150.html)（爱哭的小菠萝，页面元数据为 2026-10-26）记录扑跳、武侠配乐和慢放；[校园小咪传播线索](https://cj.sina.com.cn/articles/view/7879776328/1d5abd84806802eu7y) 的拍摄者和首发待核实，尚不能确认是指定原版。 | 画面和配乐许可均不明，署名条件待确认。 | 无经核实原件 | `blocked` |
| MEM-03 | 酱板鸭 | [36 氪](https://www.36kr.com/p/3740706348318980) 记载小红书 @川娃酱板鸭于 2026-02-27 发布《当我救了一只狐狸后……》；[中新社团队采访](https://www.chinanews.com.cn/cj/shipin/cns/2026/04-08/news1050967.shtml) 确认贵阳四人团队。首发笔记直链及游戏所需长颈、油亮、展翅画面待核实。 | 团队欢迎玩梗的表态不足以确认可抽帧、改图或公开分发，署名条件待确认。 | 无经核实原件 | `blocked` |
| MEM-04 | 刀盾犬 | [TikTok《不要吃刀盾》](https://www.tiktok.com/@muchen1117/video/7610661992361233685)（Ah_Liang / @muchen1117，2026-02-25 北京时间）是查到的早期持刀盾版本。[Know Your Meme 溯源](https://knowyourmeme.com/memes/drog-what-the-dog-doing) 指向 [9GAG 无刀盾前身](https://9gag.com/gag/aNg9LzG)（dogelowd，2020-08-12）。早期发布者与最终造型权利人未必相同。 | 具体画面许可和署名条件未核实；[撤销登记报道](https://www.ithome.com/1/015/687.htm) 不提供使用授权。 | 无经核实原件 | `blocked` |
| MEM-05 | 妙脆角猫 | 真猫原型可追溯至 id酱（瓜皮）的[豆瓣《每天一瓜皮》](https://m.douban.com/photos/album/62633794)；最早空心玉米脆角换耳图待核实。[哔哩哔哩《历时三个月，终于拍到了妙脆角猫的珍贵影像》](https://www.bilibili.com/video/BV1SxK26YEop)（饼型地雷，2026-07-20）是含 AI 内容的后续衍生。 | B 站候选标记禁止转载；原猫照片及最早改图的修改、公开分发和署名条件未核实。 | 无经核实原件 | `blocked` |

## S04 P7 联网复核记录 · 2026-11-22

使用 Qoder WebSearch 逐项检索，再以 WebFetch 和匿名终端 GET 核验。ImageSearch 在 2026-11-23 以「背手负鼠 窗边 背手 大树 中国日报 2026」返回三张 B 站视频封面和报道配图线索（请求 `e3fc71d2-f36d-434d-9086-511cfb39d33b`）。搜索图只用来识别传播画面。浏览器实际可访问本地静态游戏，外部页面的结果以下表 WebFetch 和匿名 GET 为准。本轮没有下载媒体原件。

| 角色 | 实际检索与可回查证据 | 原始性、可访问性和原件 | 权利和动作评估 |
| --- | --- | --- | --- |
| 背手负鼠 | WebSearch `背手负鼠 大树 小红书 原视频 原图`；WebFetch [Sixth Tone](https://www.sixthtone.com/news/1018605)，终端 GET [腾讯报道](https://news.qq.com/rain/a/20260526A08VDB00) | Sixth Tone 正文可访问并明确称原始出处不清楚；腾讯页遇风控，@大树是传播线索。未找到原始可下载媒体。 | 无改编或分发许可。直立窗边姿态适合分层叹气和待机，连续源帧未确认。 |
| 功夫小猫 | WebSearch `功夫小猫 爱哭的小菠萝 校园小咪 原视频`；WebFetch [新浪视频页](https://k.sina.cn/article_7879923693_m1d5ae17ed03301y150.html) | 正文可读，页面提供 15 秒播放配置；未逐帧验证媒体。校园小咪候选含 AI 标记。未定位首拍或原件入口。 | 画面和配乐许可待核。扑跳和收势可作动作研究，剪辑和慢放影响抽帧。 |
| 酱板鸭 | WebSearch `酱板鸭 当我救了一只狐狸后 川娃酱板鸭 小红书 首发`；WebFetch [新浪同文](https://k.sina.cn/article_1803811262_6b83f9be00102cdg4.html)，GET [中新网采访](https://www.chinanews.com.cn/cj/shipin/cns/2026/04-08/news1050967.shtml) | 同文的截图及 GIF 与 HTTP 200 采访可访问。已追到首发账号和日期，首发笔记和普通访客下载仍未核到。 | 中新网明确限制未经授权转载、摘编和复制。长颈、油亮、展翅所需连续镜头待核。 |
| 刀盾犬 | WebSearch `刀盾犬 不要吃刀盾 原图 Ah Liang Dogelowd`；WebFetch [9GAG](https://9gag.com/gag/aNg9LzG) 和 [TikTok oEmbed](https://www.tiktok.com/oembed?url=https%3A%2F%2Fwww.tiktok.com%2F%40muchen1117%2Fvideo%2F7610661992361233685) | 9GAG 确认无刀盾前身元数据；官方 oEmbed 有持刀盾候选播放器。完整播放、首个持刀盾版本和原件下载未确认。 | 画面改编和发行许可待核。举盾、受力、回位可研究，连续帧未证实。 |
| 妙脆角猫 | WebSearch `妙脆角猫 原图 瓜皮 妙脆角耳朵 原作者`；WebFetch [豆瓣相册](https://www.douban.com/photos/album/62633794/)，匿名终端 GET [B 站官方 API](https://api.bilibili.com/x/web-interface/view?bvid=BV1SxK26YEop) | 豆瓣原型照可浏览；尚未锁定改图底图。B 站官方 API 确认 33 秒、1920×1080 的后续衍生稿件；未核实可下载原件。 | 该稿件 `copyright: 1`、`no_reprint: 1`；首张换耳图的权利待核。脆角耳可分层摆动，候选成片未验证可循环帧。 |

## 旧工作区素材和运行路径

| Asset ID | 旧文件或制作记录 | 处理与发布状态 |
| --- | --- | --- |
| MEM-01 | `assets/prototype/legacy-memes/opening-possum.webp`，另有未接入的 `src/story-art.ts` 绘制函数 | 作者、制作方式及原图关系不明，`prototype-only`。 |
| MEM-02 | `assets/prototype/legacy-memes/opening-kungfu-cat.webp`，另有未接入的 `src/story-art.ts` 绘制函数 | 作者、制作方式及原图关系不明，`prototype-only`。 |
| MEM-03 | `assets/prototype/legacy-memes/jiangbanya-original-cutout.png`、`assets/archive/duplicates/jiangbanya-reference-cutout.webp` | 文件名无法证实原图身份和衍生关系，`prototype-only`。 |
| MEM-04 | `assets/prototype/legacy-memes/daodun-original-cutout.png` | 可见抠图文件，未证实与已定位原帖的关系，`prototype-only`。 |
| MEM-05 | `assets/prototype/legacy-memes/miaocuijiao-original-cutout.png`、`assets/prototype/legacy-memes/miaocuijiao-corn-ears.webp` | 可见抠图和脆角耳版本，未证实原始来源、编辑次序和许可，`prototype-only`。 |
| PLACE-01 | `src/game.ts` 的开场窗景、封印与速度线；`src/style.css` 的界面符印动作 | 项目内 Phaser 几何图形与 CSS，无外部角色画面，无梗角色衍生文件。`cleared`，仅覆盖占位与反馈。 |
| PLACE-02 | `src/game.ts` 的牧场灵兽与骑乘剪影 | 项目内 Canvas 绘制。五套中性灵兽均有动作帧，造型仅供玩法占位，无原梗图像、视频或衍生内容。`cleared`，仅覆盖占位与反馈。 |
| ORIG-01 | `src/villager-art.ts`、`src/village-art.ts`、`src/crop-art.ts` 的人物图集、六区和作物；`src/game.ts`、`src/main.ts` 的奇闻道具 | 项目内 Canvas 原创绘制，未导入参考游戏素材。新版玩家和普通村民替代旧人物贴图。`cleared`。 |

获得明确许可后，将下载原件单独保存在 `assets/source/memes/`，在 `assets/game/memes/` 登记默认构建贴图，在 `assets/processed/memes/studies/` 登记抽帧、对照和研究衍生路径，逐项记录视频时间戳、适用许可和署名。当前五种原图角色已按用户授权进入公开构建，原平台作者与许可仍待补充。

## 公开传播版本下载记录 · 2026-11-23

本轮通过 WebSearch、ImageSearch、WebFetch 和匿名 HTTPS 下载，保存了 5 个角色的 9 个公开页面媒体文件。以下文件保留下载字节，包括来源页面本身的字幕、水印、配乐、拼版和平台压缩。逐项核对画面，使用 `file` 检查文件类型并用 `ffprobe` 检查视频和动图。衍生文件见下方加工记录。以下各项均为 `prototype-only`，仅供本地参考。各项的裁剪、抠图、视角重建、动画化、公开传播和署名条件均未获独立确认。发布验收仍以权利证明为准。

| Asset ID | 角色 | 来源、发布者和日期 | 本地下载文件 | 内容核对及权利线索 |
| --- | --- | --- | --- | --- |
| MEM-01-A | 背手负鼠 | 中国新闻周刊胡克非《收到，办不到》，[新浪财经转载](https://finance.sina.cn/cj/2026-10-02/detail-inituwti4734549.d.html)，2026-10-02，图注「图 / 社交媒体」。[PNG 媒体](https://n.sinaimg.cn/spider20261002/513/w680h633/20261002/f38c-f2b3c8053338f6348c45acef9d8fc791.png) | [窗边单张 PNG](assets/source/memes/mem-01-possum-window-sina.png)，680×633，338,476 字节 | 无对白字幕，可见侧身、双爪背在身后和蓝色窗户。报道中的社交媒体传播版，拍摄或制作者、首发及画面制作方式待核。 |
| MEM-01-B | 背手负鼠 | Jiang Xinyi、Yang Yang，[Sixth Tone 报道](https://www.sixthtone.com/news/1018605)，2026-06-02。[正文 PNG](https://image5.sixthtone.com/image/5/97/666.png) 标注来自小红书和微信，由 Sixth Tone 翻译。 | [中英文拼版 PNG](assets/source/memes/mem-01-possum-sixth-tone-inline.png)，2000×1373，883,040 字节 | 同一窗边构图的中英文配字版本，可交叉核对站姿。报道明确称最初来源不清楚。 |
| MEM-02-A | 功夫小猫 | 爱哭的小菠萝，[新浪新闻《功夫小猫爆红全网 网友二创武侠短片》](https://k.sina.cn/article_7879923693_m1d5ae17ed03301y150.html)，2026-10-26。页面公开 `playUrl` 的微博 CDN MP4，媒体 ID `5357845668102206`，新浪视频 ID `599330860`。 | [完整 MP4](assets/source/memes/mem-02-kungfu-cat-sina.mp4)，576×916、15 秒，1,553,162 字节 | 0–15 秒为浅色长毛猫被抱着挥爪、互动劈纸巾，可参考前爪姿态。正文标题涵盖多种动作，这段实际画面未见独立扑跳和落地。拍摄者、画面及音轨权利待核。 |
| MEM-03-A | 酱板鸭 | 万能的大叔，[新浪新闻《酱板鸭，为啥能成“文生视频”首个刷屏案例？》](https://k.sina.cn/article_1803811262_6b83f9be00102cdg4.html)，2026-03-29。[正文截图媒体](https://k.sinaimg.cn/n/sinakd20110/550/w660h690/20260329/c9d7-cbda56da863743c1f2422bdd01535a49.jpg/w700d1q75cms.jpg) 中保留川娃酱板鸭账号和 AI 标记。 | [雪山原梗截图 JPG](assets/source/memes/mem-03-jiangbanya-chuanwa-screenshot-sina.jpg)，660×690，242,275 字节 | 左半是短片中手捧的油亮酱板鸭本体，可核对旧 `assets/prototype/legacy-memes/jiangbanya-original-cutout.png` 的构图近似。站立长颈和展翅在旧 `assets/archive/duplicates/jiangbanya-reference-cutout.webp` 中可见，其加工链待核。2026-02-27 小红书首发见同文记录，首发视频文件未取得。文章内 3.5 秒 GIF 只有人物对白，未入库。 |
| MEM-04-A | 刀盾犬 | 扒卦社长，[新浪财经《2026年野生迷因IP版权观察-爆火表情包谁在裸奔》](https://cj.sina.cn/articles/view/7241692819/1afa376930010460yo)，2026-11-19。[「刀盾狗」正文配图](https://k.sinaimg.cn/n/sinakd20261119ac/94/w447h447/20261119/6b67-f17945b13223d0b99f721846fb66b104.jpg/w700d1q75cms.jpg) | [持刀举盾 JPG](assets/source/memes/mem-04-daodun-knife-shield-sina.jpg)，447×447，42,542 字节 | 可见柴犬头、蛤蟆身、刀和盾。与旧抠图左右朝向相反，首个持刀盾原帖及与旧图的直接编辑关系未确认。早期 TikTok 线索保留在上表。 |
| MEM-05-A | 妙脆角猫 | 不许揪绒猫v，[新浪新闻收录的微博原帖《猫 你啃我妙脆角了》](https://www.sina.cn/news/detail/5344086066463965.html)，2026-09-17。[有耳大图](https://wx3.sinaimg.cn/large/006ZiwVxgy1ih6gx1bwqvj30xi0xi0w7.jpg) 和[去耳大图](https://wx1.sinaimg.cn/large/006ZiwVxgy1ih6gwx90haj30xi0wtgpd.jpg) | [有耳 JPG](assets/source/memes/mem-05-miaocuijiao-guapi-sina-ears.jpg)，1206×1206，138,246 字节。[去耳 JPG](assets/source/memes/mem-05-miaocuijiao-guapi-sina-no-ears.jpg)，1206×1181，149,001 字节。 | 可对照瓜皮表情包的五官、天然三角耳和去耳版。id酱(瓜皮)的豆瓣是实拍原型线索，尚未核实这些改图所用的具体照片和首次改图作者。 |
| MEM-05-B | 妙脆角猫 | BB姬刊载、小熊猫撰文，[TapTap《被生活磨平妙脆角后，这只小猫成为了新的网红虚拟生物？》](https://www.taptap.cn/moment/831460583768328781)，2026-07-28。平台页面标记的 [PNG 原文件](https://img2-tc.tapimg.com/video/cover/1365e89870ca7bf7e73534e24816ccd2.png) | [瓜皮与两枚脆角 PNG](assets/source/memes/mem-05-miaocuijiao-corn-cones-bbji.png)，1080×1201，596,317 字节 | 去耳瓜皮正面和两枚带空腔的橙黄色玉米脆角，脆角在脸前，可对照开口、纹理和比例。原图保有原水印，首发及改图作者待核。 |
| MEM-05-C | 妙脆角猫 | 同一篇 [BB姬 TapTap 文章](https://www.taptap.cn/moment/831460583768328781) 的 [完整 GIF 原文件](https://img2-tc.tapimg.com/video/cover/1f8d1ed37b3982a54c2dd33f1120292d.gif) | [佩戴脆角动图 GIF](assets/source/memes/mem-05-miaocuijiao-corn-ears-bbji.gif)，640×370、4.12 秒、41 帧，1,585,386 字节 | 约 0–2 秒可看正面佩戴的脆角、耳位与头部微动，约 2–4.12 秒为多只猫的远景。报道收录的 AI 伪纪录片片段，原短片对应集数、画面授权及署名要求待核，未下载前表中标有禁止转载的 B 站视频。 |

## 本地加工与图像工具复核

| 对应素材 | 衍生文件 | 方法和限制 |
| --- | --- | --- |
| MEM-01-A | [负鼠朝向对照](assets/processed/memes/studies/mem-01-possum-direction-study.jpg) | 保留整张媒体图，对照同一侧面照片及其水平镜像。镜像为研究示意，未获得新的真实拍摄角度。 |
| MEM-02-A | [视频帧索引](assets/processed/memes/studies/mem-02-sina-frame-index.jpg)、[4 秒挥爪动作](assets/processed/memes/studies/mem-02-sina-paw-motion.gif) | FFmpeg 按 2 帧/秒抽整片索引；2–6 秒按 12 帧/秒提取连续挥爪画面，合计 48 帧。保留画面全幅，GIF 无音轨。 |
| MEM-04-A | [刀盾犬持物朝向](assets/processed/memes/studies/mem-04-daodun-direction-study.jpg) | 对照转载正面与水平镜像，清楚标出刀盾随镜像换手。 |
| MEM-05-A/B/C | [三版本对照](assets/processed/memes/studies/mem-05-cat-variant-study.jpg) | 排版无耳表情包、独立脆角原画面和 AI 纪录片 GIF 第 5 帧，保留原图署名。 |
| ORIG-02 | `src/cel-scenery.ts`、`src/district-sticker-art.ts`、`src/villager-art.ts`、`src/sticker-icons.ts`、`src/crop-art.ts` | 根据用户提供的参考分析色块和轮廓，由项目原创 Canvas 重绘。公开构建没有参考游戏的标志、角色或截图。 |

ImageGen 调用已分别验证两组参考图、一次纯文字生成及以下载的背手负鼠单图进行多视角编辑。四次均返回 HTTP 400 `InternalError.Algo.InvalidParameter`，上游称需要 prompt 或 messages，调用里已有 prompt。请求 ID `a7608171-0ecf-42e4-8e10-e47f953c0144`、`6c2f95af-f4c2-45cb-8169-b11db0f43d6e`、`5c9230bc-3f25-46c3-a61a-63b229cd7f7d`、`a1114c1b-faf5-4ac3-8efb-84fd8dea0f15`。工具无可选模型字段。没有生成新的模型视角图片，表中衍生文件均为 `prototype-only`。

## 原创村民图集 · 2026-11-23

| Asset ID | 角色 | 来源、制作方法与原始文件 | 项目文件与状态 |
| --- | --- | --- | --- |
| ORIG-NPC-CAST | 吴伯、面包师、买家、旅人、摊主、木匠、店主、赌客、牧人 | OpenAI Codex 内置 ImageGen，2026-11-23。用户提供截图，仅参考饱和度、圆润轮廓和上色质感。人物、服装与道具按项目提示生成。原始文件 `01a2078f-5d72-79a2-bab8-f644f84cb17f/exec-1c14c232-5a31-4f5a-b694-2685675a2bbd.png`。 | [npc-cast.png](assets/source/generated/codex-art/npc-cast.png) 直接复制原始输出，1254 × 1254 RGBA，九宫格，每格 418 × 418。当前用于本地美术验收，商业发布和署名要求未核查。 |

<details>
<summary>生成提示词</summary>

```text
Create a brand-new raster character atlas for an original Chinese fantasy village farming game. Use the attached image strictly as a reference for vibrant saturation, round forms, and polished dimensional cartoon finish. Invent all characters and costumes as specified below. Ignore the reference's particular characters, graphics, landscape, logo, and composition.

Canvas and placement: square transparent PNG with genuine alpha. Exactly 3 columns by 3 rows with nine equal implicit square cells, evenly spaced across the whole canvas. Center one complete standing full-body character in each cell, viewed slightly three-quarter front. Set the same camera distance, consistent 2.5 to 3.5 head cartoon proportions, common perceived scale, and matching foot baseline across each row. Leave generous clear alpha padding around each character, including hats, feet and props. Ensure every silhouette fits strictly wholly inside its own cell and is clearly separated from adjacent characters. Expressive, individual poses with stable feet. Keep the background fully transparent across the entire sheet, including between the nine sprites. No floor, cast shadows, badges, words, labels, logos, separators or frames.

Top row left to right:
1. Elderly farmer Wu with a clearly visible grey ponytail, straw hat, short grey beard, and moss-green work coat.
2. Market baker with a copper curled bun, coral skirt, and flour-dusted apron.
3. Young adult buyer with a straight black jaw-length bob, lavender vest, and wicker basket.

Middle row left to right:
4. Traveler with unmistakable orange twin braids and orange waistcoat.
5. Market seller with tall black pompadour and indigo clothes.
6. Carpenter with closely shaved sides, a blue topknot, ochre bib overalls, and a carpenter tool belt.

Bottom row left to right:
7. Shop owner with two glossy spiral buns and a turquoise long dress.
8. Eccentric gambler with asymmetric purple-black hair and a crimson mandarin jacket with gold piping.
9. Herder with pale blonde shag hair, sheepskin vest, and russet breeches.

High chroma, independent palettes and distinct readable hair silhouettes, warm lively faces, dimensional hand-painted cel shading with rich color breaks and highlights, rounded cartoon anatomy, and a polished crisp raster finish that preserves readability at game sprite scale. Nine separate sprites with no overlap.
```

</details>

## Codex 美术批次 · 2026-11-23

原件由当前工作区登录的 Codex 原生 ImageGen 返回。原始 PNG 另存，游戏使用裁切、对齐、压缩后的 WebP。用户提供的五张截图仅用于参考色彩、光影和透视。模型工具回执未给出可核实的具体图像模型版本。

| Asset ID | 内容与原件 | 加工及使用 |
| --- | --- | --- |
| ORIG-CODEX-MAPS | [农田初图](assets/source/generated/codex-art/farm-day.png)、[村口调整](assets/source/generated/codex-art/farm-gate-edit.png)、[开场](assets/source/generated/codex-art/opening-day.png)、[摊位](assets/source/generated/codex-art/market-day.png)、[牧场](assets/source/generated/codex-art/ranch-day.png)、[建造](assets/source/generated/codex-art/build-day.png)、[商城](assets/source/generated/codex-art/shop-day.png)、[赌坊](assets/source/generated/codex-art/gamble-day.png) | 转为 1600 × 900 WebP。Phaser 在同一坐标上合成日夜、田块、行走角色和状态反馈。均为项目原创生成，已进入本地生产预览。 |
| ORIG-CODEX-UI | [经营框原图](assets/source/generated/codex-art/ui-skin.png)、[开场窗框](assets/source/generated/codex-art/story-window.png) | 经营框拆成四张带透明边缘的 WebP，供 CSS 九切片使用。窗框保留真实透明轮廓。 |
| ORIG-CODEX-PEOPLE | [主角步态](assets/source/generated/codex-art/hero-walk.png)、[骑乘与马克操](assets/source/generated/codex-art/hero-actions.png)、[九名村民](assets/source/generated/codex-art/npc-cast.png)、[吴伯及买家动作](assets/source/generated/codex-art/npc-motion.png)、[庄家表情](assets/source/generated/codex-art/dealer-moods.png) | 保留独立方向和身体姿态，导出统一脚底锚点的精灵图。界面庄家使用同一角色的三个表情。 |
| ORIG-CODEX-PROPS | [工架与茶肆](assets/source/generated/codex-art/tea-build.png)、[田垄与稻草人](assets/source/generated/codex-art/farm-props.png)、[灵气残碑](assets/source/generated/codex-art/relic.png) | 带透明边缘的 WebP，建造数量、浇水、土地锁定和残碑交互继续由游戏状态管理。 |

### 五个梗角色的本地视角样张

以下为按表中来源图条件生成的合成视角。[样张总览](s04-screenshots/codex-art/meme-turnaround-review.jpg) 供本地比对。发布状态均为 `prototype-only`，原件改编、署名与公开分发权限仍待核实。

| 对应素材 | 输入与生成样张 | 核查结果 |
| --- | --- | --- |
| MEM-01-A | [窗边传播图](assets/source/memes/mem-01-possum-window-sina.png) → [负鼠视角](assets/processed/memes/studies/mem-01-codex-turnaround.png) | 三幅保留长鼻及背爪动作，朝向变化幅度有限。 |
| MEM-02-A | [原视频 3.5 秒帧](assets/processed/memes/studies/mem-02-sina-paw-reference.png) → [长毛猫视角](assets/processed/memes/studies/mem-02-codex-turnaround.png) | 正面、斜侧、侧身及抬爪拟姿。独立扑跳与落地仍待原画面。 |
| MEM-03-A | [报道中的酱板鸭画面](assets/source/memes/mem-03-jiangbanya-chuanwa-screenshot-sina.jpg) → [酱板鸭视角](assets/processed/memes/studies/mem-03-codex-turnaround.png) | 生成棕红酱板鸭摆放视角，站姿展翅仍缺可用源画面。 |
| MEM-04-A | [刀盾犬报道图](assets/source/memes/mem-04-daodun-knife-shield-sina.jpg) → [刀盾犬视角](assets/processed/memes/studies/mem-04-codex-turnaround.png) | 三幅保留圆身及两件持物，视角变化主要在头部。 |
| MEM-05-C | [传播动图 0.5 秒帧](assets/processed/memes/studies/mem-05-bbji-ears-reference.png) → [妙脆角猫视角](assets/processed/memes/studies/mem-05-codex-turnaround.png) | 正、侧、斜视图可见空心橙黄脆角耳。 |


### 默认构建贴图 · 2026-11-24

| 对应素材 | 试玩画面用图 | 制作方法与用途 |
| --- | --- | --- |
| MEM-01-A | [背手负鼠](assets/game/memes/opening/possum.webp) | 从 Codex 侧身样张分离透明主体，用于窗前站姿和叹气特效。2026-11-24 按用户授权转入正式发布区。 |
| MEM-02-A | [亮相](assets/game/memes/opening/kungfu-leap.webp)、[收势](assets/game/memes/opening/kungfu.webp) | 从 Codex 样张分离抬爪和端坐两张，用于扑跳轨迹和落地定姿。两张为合成姿态。2026-11-24 按用户授权转入正式发布区。 |
| MEM-03 | [酱板鸭](assets/game/memes/creatures/meme-duck.webp) | 保留项目既有豆包长颈展翅原型，提亮并柔化边缘；用于围栏、骑乘和战斗卡。2026-11-24 按用户授权转入正式发布区。 |
| MEM-04-A | [刀盾犬](assets/game/memes/creatures/meme-dog.webp) | 从新浪报道原图重抠，保留刀盾同侧和完整持物；2026-11-24 按用户授权转入正式发布区。 |
| MEM-05-C | [妙脆角猫](assets/game/memes/creatures/meme-cat.webp) | 从瓜皮无耳原图与 BB姬脆角原图重抠，脆角外张；2026-11-24 按用户授权转入正式发布区。 |

背手负鼠、功夫小猫与五只灵兽均已按用户 2026-11-24 授权转为 `cleared` 并进入默认构建。`npm run build:memes` 仍生成 `.s04-meme-preview/`，内容与默认构建一致，仅保留为便于截图和回归的独立输出目录。

### S04 收尾复核与动作图集 · 2026-11-24

按「角色名＋原作者、首发、授权、CC BY、游戏改编」复查公开来源。五类可用于公开发行的原件均仍待核。以下为新增线索和已核实的限制。

| 角色 | 权利与原件复核 | 询证入口 |
| --- | --- | --- |
| 背手负鼠 | [每日人物采访](https://www.163.com/dy/article/KU8MLFRK0511DFFC.html)称早期配字者「一兜满星」从网上看到底图；[图源标注](https://m.sohu.com/a/1028457738_121124300/)和[来源调查](https://www.sixthtone.com/news/1018605)仍无法确认窗边原画拍摄者。侧面站姿可供叹气参考，未取得连续原帧或可核实许可。 | 小红书 @大树仅为传播线索。 |
| 功夫小猫 | [呼和浩特校园 10 月 23 日微博](https://weibo.com/2/detail/5357121761708312)显示 15 秒「纵身一跃」视频卡，为扑跳的新线索；首拍者、落地连续帧及许可尚未确认。[新浪 10 月 26 日转载](https://k.sina.cn/article_7879923693_m1d5ae17ed03301y150.html)现存 2–6 秒挥爪可用作动作参考。 | 「呼和浩特校园」可供询证，账号和发布者身份不等于权利归属。 |
| 酱板鸭 | [百姓关注主创采访](https://m.sohu.com/a/1003542780_121295950/)确认负责人艾林俊吉、剪辑黄祖伸。报道记载团队对网友二创保持开放态度，未见游戏发行许可；首发视频与长颈展翅的原始画面仍待核。 | [川娃酱板鸭品牌微博](https://weibo.com/u/6296784787)。 |
| 刀盾犬 | [2 月 19 日抖音线索](https://m.douyin.com/share/video/7608383493350357738)标题出现「小刀盾」，画面是否同时持刀举盾未核实；[2 月 25 日持刀盾版本](https://www.tiktok.com/@muchen1117/video/7610661992361233685)仍为早期参考。[撤销版权登记报道](https://www.ithome.com/1/015/687.htm)未提供授权。 | [持刀盾版本发布者](https://www.tiktok.com/@muchen1117)、[无刀盾前身发布者](https://9gag.com/u/dogelowd)，两部分权利需分别核实。 |
| 妙脆角猫 | [瓜皮原型相册](https://m.douban.com/photos/album/62633794/)可核对原型，最早的换耳底图与改图者仍未确认。[B 站后续作品元数据](https://api.bilibili.com/x/web-interface/view?bvid=BV1SxK26YEop)复核作品标注 AI，`copyright: 1`、`rights.no_reprint: 1`。 | [瓜皮的 id 酱](https://weibo.com/melonpi)、[后续衍生创作者饼型地雷](https://space.bilibili.com/3690997928167927)，须按实际拟采用的版本分别询证。 |

本轮通过 OpenAI Codex 原生 `image_gen` 按已有参照图生成五张透明三姿态原图。各组裁去透明边，使用组内统一缩放比例，导出 1008×224 的透明 WebP，单帧 336×224，脚底或窗台基线统一。PNG 和 WebP 均是 `prototype-only`，合成动作没有充当任何原视频帧。

| 角色 | Codex 输入 | 原始 PNG | 游戏图集和动作 |
| --- | --- | --- | --- |
| 背手负鼠 | MEM-01-A 窗边传播图、已有侧身抠图 | [MEM-01 动作原图](assets/processed/memes/studies/mem-01-codex-motions.png) | [动作图集](assets/game/memes/opening/possum-lookaround.webp)，四视角循环，站定、低头开口叹气、回正，背爪和长尖鼻保留。 |
| 功夫小猫 | MEM-02-A 视频 3.5 秒帧、已有长毛猫抠图 | [MEM-02 动作原图](assets/processed/memes/studies/mem-02-codex-motions.png) | [动作图集](assets/game/memes/opening/kungfu-sequence.webp)，六帧为伏身、腾空前扑、前爪着地、端坐、侧坐、抬爪。 |
| 酱板鸭 | 旧站姿抠图、MEM-03-A 酱板鸭传播截图 | [MEM-03 动作原图](assets/processed/memes/studies/mem-03-codex-motions.png) | [动作图集](assets/game/memes/creatures/meme-duck-frames.webp)，收翅、展翅、下拍，长颈和油亮色泽保留。 |
| 刀盾犬 | MEM-04-A 持刀盾传播图、已有正面抠图 | [MEM-04 动作原图](assets/processed/memes/studies/mem-04-codex-motions.png) | [动作图集](assets/game/memes/creatures/meme-dog-frames.webp)，预备、举盾、回位，刀盾全程同侧。 |
| 妙脆角猫 | MEM-05-C 佩戴脆角帧、已有猫抠图 | [MEM-05 动作原图](assets/processed/memes/studies/mem-05-codex-motions.png) | [动作图集](assets/game/memes/creatures/meme-cat-frames.webp)，端坐、抬爪跃起、落地眯眼，帧内可辨认空心脆角。 |

默认发行构建的 28 张图片与 44 件本地原件、旧图和衍生素材的文件哈希无交集。取得可覆盖游戏改编及随游戏公开分发的明确许可后，按权利范围核对实际原件、衍生图和署名要求，再接入发行构建并复验。公开账号仅为询证入口，本轮未联系第三方。

## 背手负鼠与功夫小猫多视角动态 · 2026-11-24

项目所有者于 2026-11-24 确认已取得两名角色用于游戏改编及随游戏公开传播的授权，并明确批准直接使用（讨论记录：「已有授权，你直接用就行，我批准了」），使用范围限于开场演出与公开试玩。原作者账号、署名文字和授权书面凭据仍待补充到本台账；在补齐前保留本记录作为授权依据，不冒充原始照片或原始视频帧。

本轮以原始梗图为条件补充多视角和动作，没有脱离原图重新设计角色：

| 素材 | 来源与衍生 | 制作方法 | 发布状态 |
| --- | --- | --- | --- |
| 负鼠四视角 | [洋红底多视角原图](assets/processed/memes/studies/mem-01-possum-multiview-chroma.png)、[白底备份](assets/processed/memes/studies/mem-01-possum-multiview-whitebg.png) ← MEM-01-A 窗边传播图 | 以原图为参考生成侧身、斜侧、正面视角；洋红底漫水填充抠图、去品红边、按统一脚底基线合成 1344×224 图集 | `cleared` |
| 小猫六帧 | [洋红底多视角原图](assets/processed/memes/studies/mem-02-kungfu-multiview-chroma.png)、[白底备份](assets/processed/memes/studies/mem-02-kungfu-multiview-whitebg.png)、[扑跳帧](assets/processed/memes/studies/mem-02-kungfu-pounce-frames.webp) ← MEM-02-A 挥爪参考图 | 前 3 帧沿用原扑跳合成帧；补端坐、侧坐、抬爪三视角；同样经洋红底抠图和统一基线合成 2016×224 图集 | `cleared` |
| 运行时图集 | [负鼠四视角](assets/game/memes/opening/possum-lookaround.webp)、[小猫六帧](assets/game/memes/opening/kungfu-sequence.webp)、[负鼠站姿](assets/game/memes/opening/possum.webp)、[扑跳](assets/game/memes/opening/kungfu-leap.webp)、[收势](assets/game/memes/opening/kungfu.webp) | 由 `scripts/assets/build-opening-multiview.py` 从上述研究图生成；单帧 336×224，脚底基线 220，作为衍生多视角素材登记，不宣称是原始连续拍摄 | `cleared` |

上述文件已登记进 `assets/catalog.json` 的默认发布区。旧 `assets/processed/memes/runtime/opening/` 中的同名试玩副本已移出资产树，避免与正式文件产生哈希歧义。五只灵兽已于 2026-11-24 后续按用户授权转为 `cleared` 并迁入默认构建。

以工作区 `farm-day.png` 为场景画风参考、`hero-walk.png` 为主角造型参考。六张均由 OpenAI Codex 内置 ImageGen 独立生成，原始 PNG 按 slug 直接复制，无裁切和重编码。下列原件路径相对于 Codex 的 `generated_images/01a207d8-d2f6-7f12-ab62-f2baaa342411/`。游戏读取同名 1280 × 720 WebP，原始画幅和构图保留。当前供本地美术验收，公开发布条件待核查。

| Asset ID | 画面 | 项目 PNG | 生成原件 |
| --- | --- | --- | --- |
| story-arrival | 晨光中携布包过桥，进入吴家村 | [story-arrival.png](assets/source/generated/codex-art/story-arrival.png) | `exec-3c05c1bd-8b5a-4b71-8078-8120e40f21a6.png` |
| story-memory | 旧宗门门下持兽纹铜令残片 | [story-memory.png](assets/source/generated/codex-art/story-memory.png) | `exec-c6c5f305-1e0f-40d3-aeb9-ea1714727067.png` |
| story-enemy | 蒙面剑客在石院中持另一枚残片 | [story-enemy.png](assets/source/generated/codex-art/story-enemy.png) | `exec-f256f6b8-b03a-4ed1-b1f7-522602d50dfd.png` |
| story-reckoning | 黎明拼合铜令，剑客跪下放剑，灵兽现身 | [story-reckoning.png](assets/source/generated/codex-art/story-reckoning.png) | `exec-3ee357f1-bacd-4225-82a1-772015215c2f.png` |
| story-breakthrough | 蓝调时刻在训练圈内与灵兽练习新契约 | [story-breakthrough.png](assets/source/generated/codex-art/story-breakthrough.png) | `exec-c615f6e4-68fe-441f-9129-559f4bec3dc2.png` |
| story-rebuilt | 午后村民和灵兽进入重建宗门 | [story-rebuilt.png](assets/source/generated/codex-art/story-rebuilt.png) | `exec-c0bd13a8-fd3a-49b7-afcc-a4e3c29f3a3c.png` |

## 六区减花与主角步态 · 2026-11-23

Codex 内置 ImageGen 逐区编辑既有原创背景。提示限制改动花冠与花丛，保留道路、门口、围栏、建筑及画幅。原件为 1672 × 941 PNG，游戏使用 1600 × 900 同名 WebP。原件来自 Codex 的 `generated_images/01a207e1-3a82-7b41-8d0b-b7de31360431/`。供本地生产预览，公开发布条件待核查。

| 区域 | 项目 PNG | Codex 原件 |
| --- | --- | --- |
| 田地 | [farm-low-bloom-day.png](assets/source/generated/codex-art/farm-low-bloom-day.png) | `exec-12548c67-35e5-4a53-bf39-dd18ca53b5ae.png` |
| 牧场 | [ranch-low-bloom-day.png](assets/source/generated/codex-art/ranch-low-bloom-day.png) | `exec-816da96c-eefe-4a89-998d-b6ad79c77dd5.png` |
| 摊位 | [market-low-bloom-day.png](assets/source/generated/codex-art/market-low-bloom-day.png) | `exec-d48e7cf5-f371-4587-985c-93f55030b880.png` |
| 建造 | [build-low-bloom-day.png](assets/source/generated/codex-art/build-low-bloom-day.png) | `exec-afce33aa-590b-4acd-8b88-1a8efd07e36c.png` |
| 商城 | [shop-low-bloom-day.png](assets/source/generated/codex-art/shop-low-bloom-day.png) | `exec-67cb6ef3-8e14-4662-b852-c7de21c681d8.png` |
| 赌坊 | [gamble-low-bloom-day.png](assets/source/generated/codex-art/gamble-low-bloom-day.png) | `exec-94181283-a864-41a9-a815-aeacdbd3b6c9.png` |

[四向步态原图](assets/source/generated/codex-art/hero-walk-v2.png)以既有主角为角色参考，由 Codex 内置 ImageGen 生成。原件为 `generated_images/01a207e1-3b6c-7e93-b9a9-b0e66a3465b8/exec-86bcb938-8978-4113-bf0f-bda440b2ccf2.png`。通过透明度分离 16 个主体并统一脚底锚点，导出 [游戏图集](assets/game/characters/hero-walk-v2-frames.webp)，每帧 88 × 104。侧面收脚帧区分幅度较小。供本地生产预览，公开发布条件待核查。

## S05 公开构建素材审查 · 2026-11-24

- `dist/` 包含 28 张项目原创插图、场景、人物帧与界面图，使用前文登记的 Codex 原生生成及项目内裁切、合成。通过文件名和 SHA-256 核对均能映射至项目源文件，44 条原梗媒体、旧贴图和衍生文件哈希与发行媒体无交集。
- `assets/game/audio/audio-*.ogg` 的背景环境音与操作音由本项目离线合成。制作使用 NumPy、SciPy 的滤波噪声、振荡器与衰减共振，经 FFmpeg 编码为 Ogg Opus，未拼入外部采样。小音效由 Vite 内嵌，大音效作为静态文件。
- 马善政字体随附 [SIL OFL 1.1](public/licenses/ma-shan-zheng-OFL.txt)。游戏代码使用 Phaser 与其依赖 EventEmitter3，分别随附 [Phaser MIT](public/licenses/phaser-MIT.txt) 和 [EventEmitter3 MIT](public/licenses/eventemitter3-MIT.txt)。奇闻公开包为项目原创对白，素材候选与原梗参考图留在本地目录。

## 集市街赌坊 · 2026-11-24

[集市街合成背景](assets/archive/market-single-row/market-street-day.webp)由既有 Codex 原生 ImageGen 的[集市底图](assets/source/generated/codex-art/market-low-bloom-day.png)和[猜盅亭底图](assets/source/generated/codex-art/gamble-low-bloom-day.png)组成。按原图轮廓抠出紫瓦赌坊、保留灯笼与石阶，缩放后贴到集市石板街东侧，去掉来源图的湖水和地面，导出 1600 × 900 WebP。本轮提交的「保留市集和街面，只改最右柜台为紫檐、红灯笼的临街赌坊」原生绘图请求因 Codex 工作区额度用尽未出图。当前采用现有原创素材合成，供本地生产预览，公开发布条件待核查。

[御兽宗山门原图](assets/source/generated/codex-art/sect-gate.png)以宗门重开插图作为造型参考，由 Codex 内置 ImageGen 生成。原件为 `generated_images/01a207ea-1a07-7ca0-ba8e-bffec5c19c80/exec-45e8ed9e-6781-491a-b9ae-9541f150fcf8.png`。裁除画布空边并保留门洞透明，导出 [山门地图精灵](assets/game/props/sect-gate.webp) 342 × 312 WebP。供本地生产预览，公开发布条件待核查。

## 五只灵兽用户参考重制 · 2026-11-24

本节取代前文 2026-11-24「本地试玩贴图」和 Codex 灵兽动作表中的鸭子、刀盾犬、猫条目，并新增草地牛、咕咕嘎嘎。用户明确要求使用梗图参考、保持原物外形，并停止使用 Codex。角色名单固定为草地牛、咕咕嘎嘎、酱板鸭、刀盾犬、脆角猫；背手负鼠和功夫小猫仍为开场角色。解锁等级依次为 10／20／30／40／50。

| Asset ID | 角色 | 来源标题、作者与原始链接 | 平台与获取日期 | 许可、改编与署名 | 原始文件 | 衍生文件 | 制作方法 | 发布状态与备注 |
|:---|:---|:---|:---|:---|:---|:---|:---|:---|
| MEM-06-USER | 草地牛 | 用户在会话中提供的草地牛参考图；原作者、首发标题和原始发布链接未提供。 | 本地会话附件，2026-11-24 | 用户声明个人非商业使用；第三方修改、再分发和署名条件仍不明。 | [用户参考 JPG](assets/source/memes/mem-06-caodiniu-user-reference.jpg) | [透明主体](assets/game/memes/creatures/meme-cow.webp)、[三帧动作](assets/game/memes/creatures/meme-cow-frames.webp) | 手绘轮廓遮罩、边缘连通去草地、绿色度抠除、透明裁边；按原图分 48 条带做头部与四腿轻微位移。 | `prototype-only`。保留黑白花色、怒目和站姿；草绿色边缘可能仍有少量残余，公开发布前须人工复核并取得许可。 |
| MEM-07-USER | 咕咕嘎嘎 | 用户在会话中提供的企鹅装少女参考图；原作者、首发标题和原始发布链接未提供。 | 本地会话附件，2026-11-24 | 用户声明个人非商业使用；第三方修改、再分发和署名条件仍不明。 | [用户参考 JPG](assets/source/memes/mem-07-gugugaga-user-reference.jpg) | [透明主体](assets/game/memes/creatures/meme-penguin.webp)、[三帧动作](assets/game/memes/creatures/meme-penguin-frames.webp) | 主体范围约束、手绘轮廓与手臂孔洞、蓝色分量占优的边缘连通去雪、亮冷色残雪清理；分带做鳍翼和脚部轻摆。 | `prototype-only`。保留短发、闭眼笑脸、企鹅服和橙脚；合成动作不是原视频帧。 |
| MEM-03-DOUBAO | 酱板鸭 | 用户指定「原型就是豆包搞得」，以项目已有豆包长颈展翅原型为唯一视觉参考；原始提示词、作者和发布链接未提供。 | 项目已有原型，2026-11-24 核对 | 用户声明个人非商业使用；豆包输出及后续改编、再分发、署名条件仍不明。 | [豆包原型 WebP](assets/source/memes/mem-03-jiangbanya-doubao-prototype.webp) | [透明主体](assets/game/memes/creatures/meme-duck.webp)、[三帧动作](assets/game/memes/creatures/meme-duck-frames.webp) | 保留已有透明通道，仅在必要时清理黑色背景；透明裁边后按原图分带做两翼开合。 | `prototype-only`。未用文字重新设计角色；长颈、油亮鸭身和展翅轮廓来自既有原型。 |
| MEM-04-USER | 刀盾犬 | 用户在会话中提供的持刀举盾参考图；原作者、首发标题和原始发布链接未提供。 | 本地会话附件，2026-11-24 | 用户声明个人非商业使用；第三方修改、再分发和署名条件仍不明。 | [用户参考 PNG](assets/source/memes/mem-04-daodun-user-reference.png) | [透明主体](assets/game/memes/creatures/meme-dog.webp)、[三帧动作](assets/game/memes/creatures/meme-dog-frames.webp) | 边缘连通近白背景清理、透明裁边；分带微调持刀手与盾牌，保持刀盾同侧。 | `prototype-only`。未镜像换手；动作是 2D 局部位移，不是新增真实拍摄角度。 |
| MEM-05-USER-LATEST | 脆角猫 | 用户最新会话附件并明确「这个是脆角猫」；原作者、首发标题和原始发布链接未提供。 | 本地会话附件，2026-11-24 | 用户声明个人非商业使用；第三方修改、再分发和署名条件仍不明。 | [用户参考 JPG](assets/source/memes/mem-05-miaocuijiao-user-reference.jpg) | [透明主体](assets/game/memes/creatures/meme-cat.webp)、[三帧动作](assets/game/memes/creatures/meme-cat-frames.webp) | 边缘连通近黑背景清理、手绘轮廓遮罩、透明裁边；分带做耳部与头部轻动和身体起伏。 | `prototype-only`。灰狸花纹与两只空心玉米脆角来自用户最新参考；未使用前一批 Codex 样张。 |

- 处理脚本为 [build-meme-motion.mjs](scripts/assets/build-meme-motion.mjs)，使用无头 Chromium 的 Canvas 与 CDP，不调用图像生成模型。透明主体和 `1008 × 224` 三帧 WebP 已接入 `src/meme-art-preview.ts`。
- 本批次只有单张角色参考。三帧是原图基础上的程序化 2D 局部动作，**不是真实多视角、原视频抽帧或原拍摄者提供的额外角度**。不得把镜像或条带位移宣称为新视角。
- 用户否定的五张 `reference-motions-v2` Codex 样张已移入 `assets/rejected/codex-reference-motions-v2/`，不接入游戏，不进入任何构建。
- `npm run build:memes` 只生成 `.s04-meme-preview/`；默认 `npm run build` 的 `dist/` 继续使用原创中性灵兽。以上五项均为 `prototype-only`，在改编和随游戏公开分发许可明确前不得进入公开包。
- 2026-11-24 实测：`npm test` 37/37；公开构建与原梗试玩构建的 Chrome 回归各 8/8。原梗试玩截图保存在 `s05-evidence/meme-browser/`，覆盖五只灵兽列表、50 级牧场、骑乘、战斗和减少动态效果。

## 五只灵兽原梗素材替换 · 2026-11-24

用户指出上一版灵兽裁剪有棱有角、动作僵硬，要求联网搜索对应梗图并直接采用。本节取代上一节五行中草地牛、咕咕嘎嘎、刀盾犬、脆角猫的抠图与动作说明，也取代酱板鸭条带动作说明；五只灵兽的静态立绘、三帧图集和牧场列表小图已全部按本节重做。文件已迁入 `assets/game/memes/creatures/`，默认构建与 `meme-preview` 构建共用。

**授权记录：** 用户于 2026-11-24 明确确认“五张一并授权公开使用”，并指示接入公开构建。以下五项据此登记为 `cleared`，授权依据为项目方确认；原始平台作者、页面和许可仍待补充，若权利人提出异议再下架复核。

| Asset ID | 角色 | 来源标题、作者与原始链接 | 平台与获取日期 | 许可、改编与署名 | 原始文件 | 本轮衍生文件 | 制作方法 | 发布状态与备注 |
|:---|:---|:---|:---|:---|:---|:---|:---|:---|
| MEM-06-HDSLB | 草地牛 | B 站动态配图，作者、原始动态标题和页面地址待核；图片直链 [5384eec5…png](https://i0.hdslb.com/bfs/new_dyn/5384eec5b9df15369907d614c6de56cb1519944493.png@1192w.webp)。 | B 站，2026-11-24 | 项目方授权公开使用（2026-11-24）；原作者与平台许可待补充。 | [侧身草地牛 1072×1040](assets/source/memes/mem-06-caodiniu-hdslb-side-1072.webp) | [透明主体 854×872](assets/processed/memes/studies/mem-06-caodiniu-cutout.png)、[静态立绘](assets/game/memes/creatures/meme-cow.webp)、[三帧图集](assets/game/memes/creatures/meme-cow-frames.webp) | 保留漫画式怒目、黑白花色、前蹄抬起和完整四腿；`rembg` 去草后柔化边缘。 | `cleared`。不再使用旧的绿色键控和条带位移；原帖作者与许可待补充。 |
| MEM-07-BILI | 咕咕嘎嘎 | B 站视频《谁不想看一集咕咕嘎嘎的小企鹅啊!》配图，作者、BV 号和页面地址待核；图片直链 [a4c47c55…jpg](https://i0.hdslb.com/bfs/archive/a4c47c554bc0ceb58f2ca9547b201c6e27e9e8f9.jpg)。 | B 站，2026-11-24 | 项目方授权公开使用（2026-11-24）；原作者与平台许可待补充。 | [雪地坐姿 1920×1080](assets/source/memes/mem-07-gugugaga-bili-snow-1920.jpg) | [透明主体 770×921](assets/processed/memes/studies/mem-07-gugugaga-cutout.png)、[静态立绘](assets/game/memes/creatures/meme-penguin.webp)、[三帧图集](assets/game/memes/creatures/meme-penguin-frames.webp) | 保留黑企鹅连帽服、齐刘海、蓝眼、白肚和橙脚；雪地背景整体去除，手部与锁扣保留。 | `cleared`。裁剪只去背景，不改角色五官和服装。 |
| MEM-04-DAODUN | 刀盾犬 | 沿用上一节 [新浪财经报道](https://cj.sina.cn/articles/view/7241692819/1afa376930010460yo) 配图，扒卦社长，2026-11-19。 | 新浪，原图 2026-11-19 获取，2026-11-24 重抠 | 项目方授权公开使用（2026-11-24）；原作者与平台许可待补充。 | [持刀举盾 447×447](assets/source/memes/mem-04-daodun-knife-shield-sina.jpg) | [透明主体 375×233](assets/processed/memes/studies/mem-04-daodun-cutout.png)、[静态立绘](assets/game/memes/creatures/meme-dog.webp)、[三帧图集](assets/game/memes/creatures/meme-dog-frames.webp) | 裁掉原图顶部「我的刀盾」字幕，保留圆身柴犬、短腿、菜刀和盾牌；柔化边缘。 | `cleared`。不再使用 142×99 的低清用户参考和条带位移。 |
| MEM-05-GUAPI | 脆角猫 | 沿用 [瓜皮无耳表情包](assets/source/memes/mem-05-miaocuijiao-guapi-sina-no-ears.jpg) 与 [BB姬脆角原图](assets/source/memes/mem-05-miaocuijiao-corn-cones-bbji.png)；最早换耳改图作者和授权待核。 | 新浪／TapTap 报道图，2026-11-24 重抠 | 项目方授权公开使用（2026-11-24）；原作者与平台许可待补充。 | [无耳瓜皮 1206×1181](assets/source/memes/mem-05-miaocuijiao-guapi-sina-no-ears.jpg)、[两枚脆角 1080×1201](assets/source/memes/mem-05-miaocuijiao-corn-cones-bbji.png) | [猫头透明主体 993×988](assets/processed/memes/studies/mem-05-miaocuijiao-cat-cutout.png)、[脆角透明主体](assets/processed/memes/studies/mem-05-miaocuijiao-cone-cutout.png)、[静态立绘](assets/game/memes/creatures/meme-cat.webp)、[三帧图集](assets/game/memes/creatures/meme-cat-frames.webp) | 裁掉原图底部红色字幕条，对下缘做圆弧裁切和透明渐隐；两枚脆角分别旋转 −55° 立于头顶两侧，三帧做左右外摆。 | `cleared`。保留灰狸花纹、圆头和大眼；脆角取自原图，未用文字重绘。 |
| MEM-03-DOUBAO | 酱板鸭 | 沿用项目既有豆包长颈展翅原型；原始提示词、作者和发布链接未提供。 | 项目已有原型，2026-11-24 重导 | 项目方授权公开使用（2026-11-24）；原型生成条件与平台许可待补充。 | [豆包原型 414×700](assets/source/memes/mem-03-jiangbanya-doubao-prototype.webp) | [透明主体](assets/processed/memes/studies/mem-03-jiangbanya-cutout.png)、[静态立绘](assets/game/memes/creatures/meme-duck.webp)、[三帧图集](assets/game/memes/creatures/meme-duck-frames.webp) | 保留原透明通道，整体提亮约 25% 并清理边缘；三帧做整体轻摆，不再做翅膀条带开合。 | `cleared`。原报道只有手提袋中的烤鸭截图，未找到可站立的原始梗图；仍以既有原型为唯一视觉来源。 |

- 抠图流程：`rembg 2.0.87` + `u2netp.onnx`，关闭 alpha matting，先对 alpha 做 3×3 腐蚀再高斯羽化，避免上一版的硬边和色晕。狗图顶部字幕和白边单独清除；猫图底部红条先裁除再渐隐；企鹅的雪地和牛图的草地由整图去背处理。
- 图集合成脚本为 [build-spirit-sheets.py](scripts/assets/build-spirit-sheets.py)，使用项目 `agent` 环境。五组均为 `1008×224`、单帧 `336×224`、脚底基线 `220`；三帧是同一张原梗抠图上的轻微整体倾斜、升降和猫耳外摆，**不是新视角、原视频抽帧或拍摄者提供的额外角度**。
- 牧场列表小图直接取自动作图首帧并裁透明边，避免列表圆章里出现字幕、水印或与游戏内不一致的旧姿势。
- 对照总览：[五只灵兽三帧检查图](assets/processed/memes/studies/spirit-sheets-preview.png)。上一批 Codex 研究图、条带动作原图和旧边缘抠图保留在 `assets/processed/memes/studies/` 与 `assets/rejected/`，仅作历史记录，不再接入游戏。
- 本轮替换后五只灵兽均为 `cleared` 并进入默认 `npm run build`：草地牛和咕咕嘎嘎的 B 站原作者、页面和平台许可仍待补充；刀盾犬、脆角猫、酱板鸭的原报道与改图权利同样待补充。当前公开依据为用户 2026-11-24 的项目方授权。


## 经营界面新增原创美术 · 2026-11-27

两件素材均用 Codex 内置 ImageGen 新生成，取项目已有原创图作为风格参照。OpenAI 发布说明将当前 Codex 生图列入 Images 2.6，工具未返回细分型号。本轮参考素材来自项目自有的村庄和道具美术。详见[生成提示词](.planning/art-polish/prompts.md)。

| Asset ID | 用途 | 生成参考 | 原始文件 | 运行时文件 | 加工与发布状态 |
| --- | --- | --- | --- | --- | --- |
| UI-STALL-01 | 「我的摊位」近景插画 | [集市街原创背景](assets/archive/market-single-row/market-street-day.webp) | [原始 PNG](assets/source/generated/wu-village-interface/market-stall-vignette.png) | [画面 WebP](assets/game/ui/market-stall-vignette.webp) | 保持 3:1 构图并缩至 1080×360，作为项目自产界面插画，\`cleared\`。 |
| PROP-SEED-01 | 吴伯短工种袋，界面物品图和角色携带道具 | [农田原创背景](assets/archive/village-before-renewal/farm-low-bloom-day.webp)、[农田道具原图集](assets/game/props/farm-prop-frames.webp) | [原始 PNG](assets/source/generated/wu-village-interface/seed-delivery-bag.png) | [透明 WebP](assets/game/props/seed-delivery-bag.webp) | 保留 alpha，缩至 192×192，作为项目自产道具，\`cleared\`。 |

## 经营美术扩充 · 2026-11-27

以下 14 件由 Codex ImageGen 用项目原创美术为参考生成，状态均为 `cleared`。原稿与运行图分目录保存。详见[素材生成提示词](.planning/village-art-batch/prompts.md)。

| Asset ID | 用途 | 风格参考 | 未修改原稿 | 运行图 |
| --- | --- | --- | --- | --- |
| ART-WV-01 | 铜壶 | [seed-delivery-bag](assets/game/props/seed-delivery-bag.webp)、[farm-prop-frames](assets/game/props/farm-prop-frames.webp) | [PNG](assets/source/generated/village-art-batch/copper-watering-can.png) | [WebP](assets/game/props/interface/copper-watering-can.webp) |
| ART-WV-02 | 肥料罐 | [seed-delivery-bag](assets/game/props/seed-delivery-bag.webp)、[farm-prop-frames](assets/game/props/farm-prop-frames.webp) | [PNG](assets/source/generated/village-art-batch/fertilizer-crock.png) | [WebP](assets/game/props/interface/fertilizer-crock.webp) |
| ART-WV-03 | 除草 | [seed-delivery-bag](assets/game/props/seed-delivery-bag.webp)、[farm-prop-frames](assets/game/props/farm-prop-frames.webp) | [PNG](assets/source/generated/village-art-batch/pulled-weeds.png) | [WebP](assets/game/props/interface/pulled-weeds.webp) |
| ART-WV-04 | 除虫 | [seed-delivery-bag](assets/game/props/seed-delivery-bag.webp)、[farm-prop-frames](assets/game/props/farm-prop-frames.webp) | [PNG](assets/source/generated/village-art-batch/leaf-beetle.png) | [WebP](assets/game/props/interface/leaf-beetle.webp) |
| ART-WV-05 | 生长加速器 | [seed-delivery-bag](assets/game/props/seed-delivery-bag.webp)、[farm-prop-frames](assets/game/props/farm-prop-frames.webp) | [PNG](assets/source/generated/village-art-batch/growth-accelerator.png) | [WebP](assets/game/props/interface/growth-accelerator.webp) |
| ART-WV-06 | 茶肆图纸 | [seed-delivery-bag](assets/game/props/seed-delivery-bag.webp)、[farm-prop-frames](assets/game/props/farm-prop-frames.webp)、[build-low-bloom-day](assets/archive/village-before-renewal/build-low-bloom-day.webp) | [PNG](assets/source/generated/village-art-batch/teahouse-blueprint.png) | [WebP](assets/game/props/interface/teahouse-blueprint.webp) |
| ART-WV-07 | 农具货架 | [market-street-day](assets/archive/market-single-row/market-street-day.webp)、[farm-low-bloom-day](assets/archive/village-before-renewal/farm-low-bloom-day.webp) | [PNG](assets/source/generated/village-art-batch/shop-tools.png) | [WebP](assets/game/ui/vignettes/shop-tools.webp) |
| ART-WV-08 | 灵果货架 | [market-street-day](assets/archive/market-single-row/market-street-day.webp) | [PNG](assets/source/generated/village-art-batch/shop-fruits.png) | [WebP](assets/game/ui/vignettes/shop-fruits.webp) |
| ART-WV-09 | 图纸货架 | [market-street-day](assets/archive/market-single-row/market-street-day.webp)、[build-low-bloom-day](assets/archive/village-before-renewal/build-low-bloom-day.webp) | [PNG](assets/source/generated/village-art-batch/shop-plans.png) | [WebP](assets/game/ui/vignettes/shop-plans.webp) |
| ART-WV-10 | 摊位货架 | [market-street-day](assets/archive/market-single-row/market-street-day.webp) | [PNG](assets/source/generated/village-art-batch/shop-goods.png) | [WebP](assets/game/ui/vignettes/shop-goods.webp) |
| ART-WV-11 | 茶肆项目 | [build-low-bloom-day](assets/archive/village-before-renewal/build-low-bloom-day.webp) | [PNG](assets/source/generated/village-art-batch/build-teahouse.png) | [WebP](assets/game/ui/vignettes/build-teahouse.webp) |
| ART-WV-12 | 竹篱项目 | [build-low-bloom-day](assets/archive/village-before-renewal/build-low-bloom-day.webp)、[farm-low-bloom-day](assets/archive/village-before-renewal/farm-low-bloom-day.webp) | [PNG](assets/source/generated/village-art-batch/build-bamboo-fence.png) | [WebP](assets/game/ui/vignettes/build-bamboo-fence.webp) |
| ART-WV-13 | 牧场入口 | [ranch-low-bloom-day](assets/archive/village-before-renewal/ranch-low-bloom-day.webp) | [PNG](assets/source/generated/village-art-batch/ranch-gate.png) | [WebP](assets/game/ui/vignettes/ranch-gate.webp) |
| ART-WV-14 | 牧场石圈 | [ranch-low-bloom-day](assets/archive/village-before-renewal/ranch-low-bloom-day.webp)、[story-breakthrough](assets/game/story/story-breakthrough.webp) | [PNG](assets/source/generated/village-art-batch/pact-ring.png) | [WebP](assets/game/story/story-pact-ring.webp) |

## 主线演出与农田四季 · 2026-11-27

使用 Codex 内置 Images 生成。剧情图为项目原创设定的关键帧，四季图以原农田为条件编辑，特效图为透明图层。场景与道具参考均为项目内原创美术。原始 PNG 留在源文件区，运行时使用 WebP，本批生成资源记为 `cleared`。

| 素材 ID | 用途 | 原创参考 | 原始 PNG | 运行时 WebP |
| --- | --- | --- | --- | --- |
| ART-SF-01 | 掌柜递出线索 | [build-teahouse](assets/game/ui/vignettes/build-teahouse.webp)、[story-memory](assets/game/story/story-memory.webp) | [PNG](assets/source/generated/story-seasons/tea-clue.png) | [WebP](assets/game/story/story-tea-clue.webp) |
| ART-SF-02 | 碑下发现半枚铜令 | [story-memory](assets/game/story/story-memory.webp)、[build-low-bloom-day](assets/archive/village-before-renewal/build-low-bloom-day.webp) | [PNG](assets/source/generated/story-seasons/stone-clue.png) | [WebP](assets/game/story/story-stone-clue.webp) |
| ART-SF-03 | 循灵息追到旧牧场 | [story-memory](assets/game/story/story-memory.webp)、[ranch-low-bloom-day](assets/archive/village-before-renewal/ranch-low-bloom-day.webp) | [PNG](assets/source/generated/story-seasons/spirit-trail.png) | [WebP](assets/game/story/story-spirit-trail.webp) |
| ART-SF-04 | 放慢呼吸接住回声 | [story-pact-ring](assets/game/story/story-pact-ring.webp)、[story-breakthrough](assets/game/story/story-breakthrough.webp) | [PNG](assets/source/generated/story-seasons/pact-listen.png) | [WebP](assets/game/story/story-pact-listen.webp) |
| ART-SF-05 | 铜令嵌入旧碑座 | [story-memory](assets/game/story/story-memory.webp)、[story-rebuilt](assets/game/story/story-rebuilt.webp) | [PNG](assets/source/generated/story-seasons/sect-foundation.png) | [WebP](assets/game/story/story-sect-foundation.webp) |
| ART-SF-06 | 握住门闩等待开门 | [story-rebuilt](assets/game/story/story-rebuilt.webp)、[story-memory](assets/game/story/story-memory.webp) | [PNG](assets/source/generated/story-seasons/sect-latch.png) | [WebP](assets/game/story/story-sect-latch.webp) |
| ART-SF-07 | 农田 · 春 | [farm-low-bloom-day](assets/archive/village-before-renewal/farm-low-bloom-day.webp) | [PNG](assets/source/generated/story-seasons/farm-spring.png) | [WebP](assets/archive/village-before-renewal/farm-spring.webp) |
| ART-SF-08 | 农田 · 夏 | [farm-low-bloom-day](assets/archive/village-before-renewal/farm-low-bloom-day.webp) | [PNG](assets/source/generated/story-seasons/farm-summer.png) | [WebP](assets/archive/village-before-renewal/farm-summer.webp) |
| ART-SF-09 | 农田 · 秋 | [farm-low-bloom-day](assets/archive/village-before-renewal/farm-low-bloom-day.webp) | [PNG](assets/source/generated/story-seasons/farm-autumn.png) | [WebP](assets/archive/village-before-renewal/farm-autumn.webp) |
| ART-SF-10 | 农田 · 冬 | [farm-low-bloom-day](assets/archive/village-before-renewal/farm-low-bloom-day.webp) | [PNG](assets/source/generated/story-seasons/farm-winter.png) | [WebP](assets/archive/village-before-renewal/farm-winter.webp) |
| ART-SF-11 | 播种飞籽 | [copper-watering-can](assets/game/props/interface/copper-watering-can.webp)、[fertilizer-crock](assets/game/props/interface/fertilizer-crock.webp) | [PNG](assets/source/generated/story-seasons/sow-seeds.png) | [WebP](assets/game/props/farm-effects/sow-seeds.webp) |
| ART-SF-12 | 翻土尘团 | [copper-watering-can](assets/game/props/interface/copper-watering-can.webp)、[fertilizer-crock](assets/game/props/interface/fertilizer-crock.webp) | [PNG](assets/source/generated/story-seasons/earth-puff.png) | [WebP](assets/game/props/farm-effects/earth-puff.webp) |
| ART-SF-13 | 浇水落地水花 | [copper-watering-can](assets/game/props/interface/copper-watering-can.webp)、[fertilizer-crock](assets/game/props/interface/fertilizer-crock.webp) | [PNG](assets/source/generated/story-seasons/water-splash.png) | [WebP](assets/game/props/farm-effects/water-splash.webp) |
| ART-SF-14 | 收获金叶 | [copper-watering-can](assets/game/props/interface/copper-watering-can.webp)、[fertilizer-crock](assets/game/props/interface/fertilizer-crock.webp) | [PNG](assets/source/generated/story-seasons/harvest-glint.png) | [WebP](assets/game/props/farm-effects/harvest-glint.webp) |

完整指令见[生成记录](.planning/story-seasons/prompts.md)。

## 沈砚战、集市夜景与灵兽互动 · 2026-11-27

使用 Codex 内置 Images 生成。夜景以原集市和摊位为条件编辑，沈砚沿用现有剧情设计，灵兽新增的图片为铃铛、光环与队印。五只灵兽仍使用此前已登记的原图衍生图集。本批资源按项目原创美术登记为 `cleared`。

| 素材 ID | 用途 | 项目参考 | 原始 PNG | 运行时 WebP |
| --- | --- | --- | --- | --- |
| ART-BNR-01 | 旧牧场对阵 | [story-enemy](assets/game/story/story-enemy.webp)、[story-reckoning](assets/game/story/story-reckoning.webp) | [PNG](assets/source/generated/battle-night-ranch/shen-arena.png) | [WebP](assets/game/ui/encounter/shen-arena.webp) |
| ART-BNR-02 | 沈砚持令 | [story-enemy](assets/game/story/story-enemy.webp)、[story-reckoning](assets/game/story/story-reckoning.webp) | [PNG](assets/source/generated/battle-night-ranch/shen-stance.png) | [WebP](assets/game/ui/encounter/shen-stance.webp) |
| ART-BNR-03 | 灵兽出招闪光 | [copper-watering-can](assets/game/props/interface/copper-watering-can.webp)、[story-pact-ring](assets/game/story/story-pact-ring.webp) | [PNG](assets/source/generated/battle-night-ranch/battle-strike.png) | [WebP](assets/game/ui/encounter/battle-strike.webp) |
| ART-BNR-04 | 心魔侵扰 | [copper-watering-can](assets/game/props/interface/copper-watering-can.webp)、[story-pact-ring](assets/game/story/story-pact-ring.webp) | [PNG](assets/source/generated/battle-night-ranch/battle-demon.png) | [WebP](assets/game/ui/encounter/battle-demon.webp) |
| ART-BNR-05 | 铜令反击 | [copper-watering-can](assets/game/props/interface/copper-watering-can.webp)、[story-pact-ring](assets/game/story/story-pact-ring.webp) | [PNG](assets/source/generated/battle-night-ranch/battle-counter.png) | [WebP](assets/game/ui/encounter/battle-counter.webp) |
| ART-BNR-06 | 敬杯果护佑 | 原创元素 | [PNG](assets/source/generated/battle-night-ranch/battle-ward.png) | [WebP](assets/game/ui/encounter/battle-ward.webp) |
| ART-BNR-07 | 退回牧场整队 | [story-pact-ring](assets/game/story/story-pact-ring.webp)、[ranch-low-bloom-day](assets/archive/village-before-renewal/ranch-low-bloom-day.webp) | [PNG](assets/source/generated/battle-night-ranch/shen-regroup.png) | [WebP](assets/game/story/story-shen-regroup.webp) |
| ART-BNR-08 | 集市主街夜景 | [market-street-day](assets/archive/market-single-row/market-street-day.webp) | [PNG](assets/source/generated/battle-night-ranch/market-street-night.png) | [WebP](assets/archive/market-single-row/market-street-night.webp) |
| ART-BNR-09 | 自家摊位灯火 | [market-stall-vignette](assets/game/ui/market-stall-vignette.webp)、[market-street-day](assets/archive/market-single-row/market-street-day.webp) | [PNG](assets/source/generated/battle-night-ranch/market-stall-night.png) | [WebP](assets/game/ui/encounter/market-stall-night.webp) |
| ART-BNR-10 | 牧场问候铃 | [copper-watering-can](assets/game/props/interface/copper-watering-can.webp)、[story-pact-ring](assets/game/story/story-pact-ring.webp) | [PNG](assets/source/generated/battle-night-ranch/spirit-greet.png) | [WebP](assets/game/ui/encounter/spirit-greet.webp) |
| ART-BNR-11 | 试骑脚边光环 | [copper-watering-can](assets/game/props/interface/copper-watering-can.webp)、[story-pact-ring](assets/game/story/story-pact-ring.webp) | [PNG](assets/source/generated/battle-night-ranch/spirit-mount.png) | [WebP](assets/game/ui/encounter/spirit-mount.webp) |
| ART-BNR-12 | 灵兽出战队印 | [copper-watering-can](assets/game/props/interface/copper-watering-can.webp)、[story-pact-ring](assets/game/story/story-pact-ring.webp) | [PNG](assets/source/generated/battle-night-ranch/spirit-party.png) | [WebP](assets/game/ui/encounter/spirit-party.webp) |

完整指令见[生成记录](.planning/battle-night-ranch/prompts.md)。

## 集市街区重做 · 2026-11-27

使用 Codex 内置 Images 生成，保留日夜原稿。运行时统一映射至 2520 × 720 世界坐标。旧单排构图的两张 WebP 已转入 [历史画面](assets/archive/market-single-row/)，供对照与原参考追溯。

| 素材 ID | 用途 | 原创参考 | 原始 PNG | 运行时 WebP |
| --- | --- | --- | --- | --- |
| ART-MN-01 | 三街区集市日景 | [旧集市日景](assets/archive/market-single-row/market-street-day.webp)、[玩家摊位](assets/game/ui/market-stall-vignette.webp) | [PNG](assets/source/generated/market-neighborhoods/market-day-panorama.png) | [WebP](assets/game/backgrounds/market-street-day-panorama.webp) |
| ART-MN-02 | 同一街区的夜景 | [三街区日景原稿](assets/source/generated/market-neighborhoods/market-day-panorama.png) | [PNG](assets/source/generated/market-neighborhoods/market-night-panorama.png) | [WebP](assets/game/backgrounds/market-street-night-panorama.webp) |

两项均为项目原创地图底图，状态为 `cleared`，详见[生成指令](.planning/market-neighborhoods/prompts.md)。

## 吴家村场景与大地图重建 · 2026-11-27

使用 Codex 内置 Images 生成了田地四季、牧场、工坊的独立日夜画面以及一张吴家村总览。昼夜各自保留原 PNG，运行时对齐原 1280×720 世界坐标。四张选点预览取自当版实际场景，经裁切缩成 384×216 WebP。旧田地、牧场和建造区底图归入 [历史画面](assets/archive/village-before-renewal/)。本批美术为项目原创，状态为 `cleared`。

| 素材 ID | 用途 | 项目参考 | 原始 PNG | 运行时 WebP |
| --- | --- | --- | --- | --- |
| ART-VR-01 | 春日田地日景 | [farm-spring](assets/archive/village-before-renewal/farm-spring.webp) | [PNG](assets/source/generated/village-atlas-renewal/farm-spring.png) | [WebP](assets/game/backgrounds/farm-spring-renewal-day.webp) |
| ART-VR-02 | 春日田地夜景 | [farm-spring](assets/source/generated/village-atlas-renewal/farm-spring.png) | [PNG](assets/source/generated/village-atlas-renewal/farm-spring-night.png) | [WebP](assets/game/backgrounds/farm-spring-renewal-night.webp) |
| ART-VR-03 | 夏日田地日景 | [farm-spring](assets/source/generated/village-atlas-renewal/farm-spring.png) | [PNG](assets/source/generated/village-atlas-renewal/farm-summer.png) | [WebP](assets/game/backgrounds/farm-summer-renewal-day.webp) |
| ART-VR-04 | 夏日田地夜景 | [farm-summer](assets/source/generated/village-atlas-renewal/farm-summer.png) | [PNG](assets/source/generated/village-atlas-renewal/farm-summer-night.png) | [WebP](assets/game/backgrounds/farm-summer-renewal-night.webp) |
| ART-VR-05 | 秋日田地日景 | [farm-autumn](assets/archive/village-before-renewal/farm-autumn.webp) | [PNG](assets/source/generated/village-atlas-renewal/farm-autumn.png) | [WebP](assets/game/backgrounds/farm-autumn-renewal-day.webp) |
| ART-VR-06 | 秋日田地夜景 | [farm-autumn](assets/source/generated/village-atlas-renewal/farm-autumn.png) | [PNG](assets/source/generated/village-atlas-renewal/farm-autumn-night.png) | [WebP](assets/game/backgrounds/farm-autumn-renewal-night.webp) |
| ART-VR-07 | 冬日田地日景 | [farm-winter](assets/archive/village-before-renewal/farm-winter.webp) | [PNG](assets/source/generated/village-atlas-renewal/farm-winter.png) | [WebP](assets/game/backgrounds/farm-winter-renewal-day.webp) |
| ART-VR-08 | 冬日田地夜景 | [farm-winter](assets/source/generated/village-atlas-renewal/farm-winter.png) | [PNG](assets/source/generated/village-atlas-renewal/farm-winter-night.png) | [WebP](assets/game/backgrounds/farm-winter-renewal-night.webp) |
| ART-VR-09 | 牧场日景 | [ranch-low-bloom-day](assets/archive/village-before-renewal/ranch-low-bloom-day.webp) | [PNG](assets/source/generated/village-atlas-renewal/ranch.png) | [WebP](assets/game/backgrounds/ranch-renewal-day.webp) |
| ART-VR-10 | 牧场夜景 | [ranch](assets/source/generated/village-atlas-renewal/ranch.png) | [PNG](assets/source/generated/village-atlas-renewal/ranch-night.png) | [WebP](assets/game/backgrounds/ranch-renewal-night.webp) |
| ART-VR-11 | 工坊日景 | [build-low-bloom-day](assets/archive/village-before-renewal/build-low-bloom-day.webp) | [PNG](assets/source/generated/village-atlas-renewal/workshop.png) | [WebP](assets/game/backgrounds/workshop-renewal-day.webp) |
| ART-VR-12 | 工坊夜景 | [workshop](assets/source/generated/village-atlas-renewal/workshop.png) | [PNG](assets/source/generated/village-atlas-renewal/workshop-night.png) | [WebP](assets/game/backgrounds/workshop-renewal-night.webp) |
| ART-VR-13 | 吴家村大地图 | [farm-spring](assets/archive/village-before-renewal/farm-spring.webp)、[ranch-low-bloom-day](assets/archive/village-before-renewal/ranch-low-bloom-day.webp)、[build-low-bloom-day](assets/archive/village-before-renewal/build-low-bloom-day.webp)、[market-street-day-panorama](assets/game/backgrounds/market-street-day-panorama.webp) | [PNG](assets/source/generated/village-atlas-renewal/atlas.png) | [WebP](assets/game/ui/atlas/wu-village-atlas.webp) |

[田地预览](assets/game/ui/atlas/farm-preview.webp)、[牧场预览](assets/game/ui/atlas/ranch-preview.webp)、[集市街预览](assets/game/ui/atlas/market-preview.webp)、[工坊预览](assets/game/ui/atlas/build-preview.webp)。更多追溯信息见[生成记录](.planning/village-atlas-renewal/prompts.md)。

## 热榜奇闻本地试玩道具 · 2026-11-27

使用 Codex 内置 Images 以原创指令生成糖葫芦陈列、粉笔圈和软布铃。画面没有使用热榜视频截图、音轨或人物肖像；刀盾犬的形象仍使用此前已经登记的梗图图集。三件原创道具为 `cleared`，与待人工审核的热梗事件内容包分别管理。

| 素材 ID | 用途 | 原始 PNG | 运行时 WebP |
| --- | --- | --- | --- |
| ART-HM-01 | 糖葫芦摊 | [PNG](assets/source/generated/hot-meme-preview/candied-skewer.png) | [WebP](assets/game/props/rumors/candied-skewer.webp) |
| ART-HM-02 | 摊前粉笔圈 | [PNG](assets/source/generated/hot-meme-preview/chalk-ring.png) | [WebP](assets/game/props/rumors/chalk-ring.webp) |
| ART-HM-03 | 刀盾犬布铃 | [PNG](assets/source/generated/hot-meme-preview/dog-bell.png) | [WebP](assets/game/props/rumors/dog-bell.webp) |

热点来源见[候选台账](.planning/hot-meme-preview/sources.json)，生成指令见[道具记录](.planning/hot-meme-preview/prompts.md)。

## 吴家村第二批热梗道具 · 2026-11-27

以首批项目自有道具为画风参考，通过 ImageGen 生成三张原创透明底道具，再紧裁、缩放为游戏 WebP。原图保留于 `assets/source/generated/hot-meme-wave-2/`。无网络原帖图像、图标、肖像或音轨。发布状态 `cleared` 指原创道具资产，关联的候选事件仍走奇闻内容审核。

| Asset ID | 道具 | 原图 | 游戏文件 | 发布状态 |
| --- | --- | --- | --- | --- |
| ART-HM-04 | 召唤面摊青瓷面碗 | `noodle-bowl.png` | `assets/game/props/rumors/noodle-bowl.webp` | `cleared` |
| ART-HM-05 | 云团脆酥 | `crisp-pastry.png` | `assets/game/props/rumors/crisp-pastry.webp` | `cleared` |
| ART-HM-06 | 灯巷冰封玫瑰 | `frozen-rose.png` | `assets/game/props/rumors/frozen-rose.webp` | `cleared` |

切块托盘、取景框、脚印板、量鼻木尺、脆角猫小旗、鲁青图纸和发财舞红穗为 `src/rumor-art.ts` 的项目原创 Canvas 道具。刀盾犬和脆角猫复用原有来源台账与帧图。
