# 从源码到浏览器

**页面先能读，操作随后到。** Astro 把内容、标题和插画写入静态 HTML。只有需要记住选择的区域才交给 Vue。正文直接在浏览器里读，不用等首页的菜单启动。

## 改内容，先找这一处

| 想改什么 | 去哪里 | 需要留心 |
| --- | --- | --- |
| 名字、签名、简介、磁带、导航、栏目顺序 | [site.ts](../src/site.ts) | 签名和简介各分两行，保持自己的标点。兴趣项按数组顺序生成 A 面编号。 |
| 喜欢的作品 | [site/home.ts](../src/site/home.ts) 的 `favorites` | `name` 用全名，`shortName` 放封套，`lines` 是海报上的两行字。`art` 对应[插画](../src/components/FavoriteArt.astro)里 `sleeve-` 后面的名字。 |
| 添加项目 | [site/home.ts](../src/site/home.ts) 的 `projects` | 增加一个项目，填好唯一的 `repo`、名称、说明、语言、标签和许可。`repo` 只写 `作者/仓库`。编号、分组和效果器自动跟随。 |
| 添加朋友 | [site/friends.ts](../src/site/friends.ts) | `url` 用完整网址。将头像放入 [assets/friends](../src/assets/friends/) 并导入。`avatar`、`signature`、`tags` 都可省，没头像时显示首字。 |
| 新文章 | [content/blog](../src/content/blog/) | 直接放 Markdown。分类、日期和旧链接见[写作说明](writing.md)。 |

## 首页的节拍由谁控制

[首页](../src/pages/index.astro)决定段落顺序，和昼夜切换共用 [site.css](../src/styles/site.css) 的 `--beat`。[HomeTrack](../src/components/HomeTrack.astro)管留白与对齐，[TrackSeam](../src/components/TrackSeam.astro)管段落之间的切换。各屏只读当前段的 `data-playing` 与方向，互相不调用。

| 段落 | 画面 | 谁记着当前选择 |
| --- | --- | --- |
| 前奏 | [HomeIntro](../src/components/HomeIntro.astro) 排列 [头像](../src/components/Portrait.astro)、[字标](../src/components/Wordmark.astro)和[六根弦](../src/components/GuitarStrings.astro) | [strum.ts](../src/lib/strum.ts) 第一次触碰才采样。每一拨只算一次距离和衰减，余振结束停止请求帧。 |
| 主歌 | [HomeVerse](../src/components/HomeVerse.astro) 提供简介、[磁带](../src/components/Cassette.astro)与[背景](../src/components/Riverbank.astro) | [InterestTape](../src/components/InterestTape.vue) 用一个序号切换贴纸和短句。 |
| 副歌 | [HomeChorus](../src/components/HomeChorus.astro) 提供[吉他](../src/components/ElectricGuitar.astro)和矢量图形。[海报](../src/components/ChorusPoster.vue)与封套复用同一份线稿。 | [ChorusMenu](../src/components/ChorusMenu.vue) 分开保存鼠标预览和点击固定的选择。移开时回到固定项。 |
| 尾奏 | [HomeOutro](../src/components/HomeOutro.astro) 提供背景和项目。[效果器](../src/components/ProjectPedal.vue)只显示传入的铭牌与档位。 | [ProjectRack](../src/components/ProjectRack.vue) 用名单中的绝对序号推导当前组。通常一组两项，视窗高度不超过 `38rem` 时一组一项。触屏把预览按钮和仓库链接分开，关闭脚本时保留全部链接。 |

四段的 HTML 一起送到浏览器。后三段用 `client:load` 并行请求菜单脚本。这样只看首屏也会下载后三段的脚本，换来第一次翻页时能更早操作菜单。交互准备期间，浏览器可以暂缓排版远处的段落。菜单接手后恢复正常布局，保留每段的实际高度。键盘方向由 [menuFocus.ts](../src/lib/menuFocus.ts) 处理，项目组与友链共用[切换按钮](../src/components/TrackControls.vue)和[编号规则](../src/lib/track.ts)。

[章节导航](../src/components/HomeChapters.astro)给出普通锚点。[homePaging.ts](../src/lib/homePaging.ts)测量页眉和各段的实际高度。只有四段都能放进视窗，逐屏模式才接管滚轮。读者可切回连续滚动。主题与浏览模式分别记在本机，浏览器禁用存储时仍可在当前页切换。

## 一篇文章走三条路

[内容集合](../src/content.config.ts)校验日期与标签。[posts.ts](../src/lib/posts.ts)渲染标题、检查重名、排序。开发时重新读文件，生产构建时复用结果。高亮时合并相邻的同色文字，昼夜两种颜色都和外层相同的部分直接继承。

1. [归档](../src/pages/blog/index.astro)只把列表用得到的字段交给 [PostBrowser](../src/components/PostBrowser.vue)。[分类](../src/components/PostCategories.vue)在宽度小于 `56rem` 时沿琴弦横排，按实际标签宽度判断是否溢出。溢出后交给浏览器横滑，点选、键盘换项和返回时让当前项回到视野内。[列表](../src/components/PostList.vue)处理链接和焦点。搜索索引到第一次输入时才生成。
2. [正文](../src/pages/blog/%5Bslug%5D.astro)直接输出每篇文章。[目录](../src/components/ArticleOutline.astro)从渲染后的标题取链接，滚动时查找阅读线以上的最后一个标题。宽度达到 `55rem` 后目录放在左侧。窄屏进入正文时用 `data-reading` 让页眉和目录共用一行，展开目录不改变正文位置。[阅读工具](../src/components/ReadingTools.astro)补上小节链接和长代码的折行开关。[阅读样式](../src/styles/reading.css)单独维护。
3. [RSS](../src/pages/rss.xml.ts) 和[站点地图](../src/pages/sitemap.xml.ts)复用同一组公开链接。站点地址和旧入口的跳转写在 [astro.config.mjs](../astro.config.mjs)。

[readingPosition.ts](../src/lib/readingPosition.ts)负责回来时接上进度。浏览器后退读取当前历史条目。点正文中的返回链接则从当前标签页取一次记录，只有来源与刚打开的文章一致才恢复。

## 友链如何转动

[Friend 页面](../src/pages/friends.astro)在构建时生成多种宽度的 AVIF 头像。浏览器根据唱片中心的尺寸与屏幕像素密度，为当前朋友选一张图。首页与友链都为不支持 AVIF 的浏览器提供 WebP。切换时使用独立的图片节点。新图还在路上，唱片中央先露出当前名字的首字。[FriendRecord](../src/components/FriendRecord.vue)用播放位置算出当前朋友，[唱机](../src/components/Turntable.vue)只接收当前头像、名字和角度。[FriendTracks](../src/components/FriendTracks.vue)只排出离唱针最近的五个位置。矮横屏显示中间三行，给唱片和签名留出位置。关闭脚本后列出所有原始链接。

[wheelInput.ts](../src/lib/wheelInput.ts)只判断滚轮和拖动手势。分类在两端停下，友链首尾相接。短拖先取消链接点按，再判断距离够不够换项，手指松开不会顺带打开网站。

## 共用的外壳

[SiteLayout](../src/layouts/SiteLayout.astro)在首帧决定昼夜主题。[site.css](../src/styles/site.css)定义颜色、字库、固定页眉高度和减少动效规则。[导航](../src/components/Header.astro)负责访问页面，[签名](../src/components/Autograph.astro)只负责重播[笔迹](../src/assets/moyue.svg)。

首页、友链和归档引入 [ThemeRipple](../src/components/ThemeRipple.astro)。手动换色时，View Transition 分开捕获旧画面和唱片的日夜两面。截图前裁掉唱片容器在页面上的绘制，避免两面重叠时闪出月亮。唱片翻过来后，新颜色从中心铺开，当前段落或选中友链的 `data-theme-pulse` 随后回弹一次。

Chromium 和 WebKit 只遮罩旧画面，确保手指可以直接点到新页面。Firefox 对新画面做圆形裁剪，避免旧画面出现矩形缺口。归档传入 `quiet`，减小唱片和虚化幅度，缩短转场。正文不引入组件。浏览器不支持转场或读者选择减少动效时，直接应用配色。

三个入口共用 Vue 运行时与输入处理脚本。渲染入口和运行时打在一起，浏览器拿到入口就能执行。签名、文章目录和阅读工具使用带版本指纹的脚本，跨页复用浏览器缓存。正文页不加载 Vue。只有主导航开启了预取，浏览文章列表时不下载每篇正文。

本地命令和发布步骤见 [README](../README.md)。
