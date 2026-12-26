# deteriorat

Keep on Keeping on

个人博客源码。Markdown 文章经 Node.js 生成静态页面。网页使用本地字体、插画和脚本，搜索在浏览器内完成，稍后读、字号与主题偏好保存在当前浏览器。

## 本地运行

使用 Node.js 20.19 及以上版本，推荐 Node.js 22。

```sh
npm ci --ignore-scripts
export BLOG_URL=http://127.0.0.1:4173/blog/
npm test
npm start
```

打开 [本地博客](http://127.0.0.1:4173/blog/)。预览服务仅监听本机，工具栏上的应用导航按钮在实际的多应用站点中返回根路径。

## 写一篇新文章

可从 Markdown 编辑器导出草稿，或新建文本文件。开头使用以下简单格式，每项占一行。标签用逗号分隔。可选的 `summary` 用于列表、搜索和订阅摘要。

```markdown
---
title: 一场球之后
date: 2026-06-01
tags: 篮球, 随笔
summary: 从一个有争议的出界球说起。
---

# 一场球之后

正文从这里开始。
```

也可以省略头部，直接从一级标题开始。默认日期取上海时区的当天，默认标签是“随笔”。

```sh
npm run post -- ~/Downloads/draft.md
npm test
```

导入命令复制文章和直接引用的本地图片到 `content/posts/年/月/日/文章名/`。同名文章不会被覆盖。需要图片时，把原图和草稿放在一起，文件名使用相对路径，例如 `![战术图](./play.jpg)`。文章内原始 HTML 会按文本显示。代码块可使用语言标识，例如 `cpp`、`python` 和 `javascript`。

编辑已有文章时，直接修改目录中的 `index.md`。日期对应目录日期，修改标题时保留目录名可以继续使用原链接。导入与预览只影响本地文件。

## 发布

用博客的完整公开地址作为 `BLOG_URL`，包括子目录。执行 `npm test` 后上传 `dist/` 内的文件。未设置地址时使用 `https://deteriorat.github.io/`。发布后访问 `feed.xml` 订阅，`sitemap.xml` 提供公开页面清单。

```sh
BLOG_URL=https://example.org/blog/ npm test
```

部署到子目录时，静态服务器应保留带末尾斜杠的目录地址，并将本博客范围内的缺失页面映射到 `404.html`。切换站点地址后要重新构建，确保分享二维码、订阅和页面链接同步更新。

## 旧站迁移

旧站生成文件保留在 [原始提交](https://github.com/deteriorat/deteriorat.github.io/tree/469ee6d162f0e2f58fb840f676e847a8f0e0ab94)。新分支使用可编辑文章和静态生成器，保留了 31 篇文章、归档、分页、标签、项目和关于页面的路径。

- `scripts/import-hexo.mjs` 记录一次性导入方法。常规构建无需调用。
- `content/anchors.json` 记录原章节链接，`content/summaries.json` 保存旧文的导读。
- `content/missing.json` 列出原来仅指向本机的 44 个缺失图片引用。找到原图后，按清单中的文件名放在各自文章目录，构建时即会恢复显示。其余两张原文配图已保留。
- `npm test` 检查生成页面、内部链接、目录、图片、索引与订阅。首次迁移后可在包含完整 Git 历史的工作副本中运行 `npm run verify:migration`，比对旧文、代码、原图、章节与路径。主动修改旧文后，这项历史比对会报告差异。
- 归档页默认展开所选时间段的全部文章，旧版分页链接继续有效。原站的空专题页改为按标签汇集的阅读专题，项目页保留公开仓库链接。
- Saira 字体的许可见 [OFL](static/assets/saira-OFL.txt)。
