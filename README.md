<p align="center">
  <a href="https://qmoyue.github.io/"><img src="docs/art/anon.svg" alt="ANON · Moyue 的个人博客" width="100%"></a>
</p>

<p align="center">
  <a href="https://github.com/Qmoyue/Qmoyue.github.io/actions/workflows/pages.yml"><img src="https://github.com/Qmoyue/Qmoyue.github.io/actions/workflows/pages.yml/badge.svg?branch=main" alt="Pages"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/Astro-7-ff2548?style=flat-square&amp;logo=astro&amp;logoColor=white&amp;labelColor=121216" alt="Astro 7"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/Vue-3-174aea?style=flat-square&amp;logo=vuedotjs&amp;logoColor=white&amp;labelColor=121216" alt="Vue 3"></a>
  <a href=".node-version"><img src="https://img.shields.io/badge/Node.js-24-34343e?style=flat-square&amp;logo=nodedotjs&amp;logoColor=white&amp;labelColor=121216" alt="Node.js 24"></a>
  <a href="pnpm-lock.yaml"><img src="https://img.shields.io/badge/pnpm-11-34343e?style=flat-square&amp;logo=pnpm&amp;logoColor=white&amp;labelColor=121216" alt="pnpm 11"></a>
</p>

<p align="center">
  <strong>平静之下藏着摇滚。</strong><br>
  <a href="https://qmoyue.github.io/">HOME</a>　/　<a href="https://qmoyue.github.io/blog/">BLOG</a>　/　<a href="https://qmoyue.github.io/friends/">FRIEND</a>　/　<a href="https://qmoyue.github.io/rss.xml">RSS</a>
</p>

**Anon** 是 Moyue 的个人博客。想认识我，试着划过首页的六根弦。来找文章，打开 [Blog](https://qmoyue.github.io/blog/) 按 <kbd>/</kbd> 就能搜。

## A 面　从第一根弦开始

| [01　Intro · 前奏](https://qmoyue.github.io/#intro) | [03　Chorus · 副歌](https://qmoyue.github.io/#chorus) |
| :--- | :--- |
| [![夜间首页，头像和字标之间穿过六根弦](docs/art/intro.jpg)](https://qmoyue.github.io/#intro) | [![日间副歌，电吉他和七张作品封套](docs/art/chorus.jpg)](https://qmoyue.github.io/#chorus) |
| **[Blog · 文章](https://qmoyue.github.io/blog/)** | **[Friend · 友链](https://qmoyue.github.io/friends/)** |
| [![白底蓝色的分类选单和文章列表](docs/art/blog.jpg)](https://qmoyue.github.io/blog/) | [![黑胶边缘的友链选单](docs/art/friends.jpg)](https://qmoyue.github.io/friends/) |

首页还藏着两段。[主歌](https://qmoyue.github.io/#verse)里，换一面磁带，读一句兴趣背后的话。[尾奏](https://qmoyue.github.io/#outro)里，效果器上的铭牌对应一个真实项目。按 **Rewind**，回到最初那两行字。

> 梦是现实的延续，<br>
> 现实是梦的终结。

## B 面　在本地开声

使用 Node.js 24 和 pnpm 11。确切版本见 [.node-version](.node-version) 和 [package.json](package.json)。

```sh
git clone https://github.com/Qmoyue/Qmoyue.github.io.git Anon
cd Anon
pnpm install --frozen-lockfile
pnpm dev
```

打开终端给出的本地地址。写文章只需在 [src/content/blog](src/content/blog/) 放一个 Markdown 文件。目录决定分类，文件名决定网址，第一行可以直接写标题。

| 想做的事 | 从这里开始 |
| --- | --- |
| 写文章、加分类，保住发出去的链接 | [写作说明](docs/writing.md) |
| 改项目、兴趣、封套或友链 | [内容与组件](docs/architecture.md) |
| 看懂重音、留白和动效的取舍 | [设计手记](docs/home-review.md) · [使用约定](docs/requirements.md) |
| 提交改动、检查预览、发布 | [协作指南](AGENTS.md) · [Pages 工作流](.github/workflows/pages.yml) |

## 试音与发布

```sh
pnpm check
pnpm exec playwright install chromium
pnpm test
pnpm preview
```

首次运行测试前安装 Chromium。`pnpm test` 先构建，再用浏览器走真实页面。只想生成静态文件时运行 `pnpm build`。提交到 `main` 后，GitHub Pages 发布通过检查的同一份 `dist/`。

文章、头像和朋友的资料各有归属。复用代码时请换成你自己的内容，并在 [Astro 配置](astro.config.mjs) 里改好站点地址。
