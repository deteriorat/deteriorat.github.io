import {absolute,escape as e,site,url,tagPath} from './content.mjs';

export const author = 'deteriorat';
export const motto = 'Keep on Keeping on';
export const github = 'https://github.com/'+author;
const paths = {
  search:'<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/>',
  arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
  external:'<path d="M5 19 19 5M6 5h13v13"/>',
  back:'<path d="M21 12H4l7-7m-7 7 7 7"/>',
  up:'<path d="M12 21V3m-7 7 7-7 7 7"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  apps:'<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>',
  theme:'<circle cx="12" cy="12" r="9"/><path fill="currentColor" d="M12 3v18a9 9 0 0 0 0-18"/>',
  save:'<path d="M5 3h14v18l-7-5-7 5Z"/>',
  share:'<path d="M14 3h7v7m0-7L10 14M10 5H4v15h15v-6"/>',
  rss:'<path d="M3 11a10 10 0 0 1 10 10M3 4a17 17 0 0 1 17 17"/><circle fill="currentColor" cx="5" cy="19" r="1.5"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h2m-2 7h2m-2 7h2"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v7l5 2"/>',
  code:'<path d="m7 6-6 6 6 6m10-12 6 6-6 6M15 3 9 21"/>',
  book:'<path d="M3 4q5-1 9 2 4-3 9-2v15q-5-1-9 2-4-3-9-2Zm9 2v15"/>',
  language:'<path d="M2 5h13M8 2v3m4 0Q11 13 3 17M6 8q1 4 6 7m1 6 4.5-11L22 21m-7-4h5"/>',
  pen:'<path d="M3 21l1-6L16 3q1-1 2 0l3 3q1 1 0 2L9 20ZM14 5l5 5M4 15l5 5"/>',
  calendar:'<path d="M3 6h18v15H3zM3 11h18M8 3v6m8-6v6"/>',
  github:'<path fill="currentColor" stroke="none" d="M12 .5C5.65.5.5 5.66.5 12c0 5.08 3.3 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.14c-3.2.7-3.87-1.35-3.87-1.35-.52-1.32-1.28-1.67-1.28-1.67-1.04-.72.08-.7.08-.7 1.16.08 1.76 1.19 1.76 1.19 1.03 1.75 2.69 1.25 3.35.95.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.16 1.19A11.04 11.04 0 0 1 12 6.06c.97 0 1.94.13 2.86.39 2.19-1.5 3.16-1.19 3.16-1.19.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.06.78 2.14v3.13c0 .3.2.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.66 18.35.5 12 .5Z"/>',
};
export const icon = name => `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24">${paths[name]}</svg>`;
const sections = [['','文章'],['archives/','归档'],['tags/','标签'],['series/','专题'],['project/','项目'],['about/','关于']];
const app = site.pathname!=='/' ? `<a href="/" class="square" title="返回应用导航" aria-label="返回应用导航">${icon('apps')}</a>` : '';
const btn = (id,iconName,label) => `<button type="button" disabled data-interactive class="square" data-${id} title="${label}" aria-label="${label}">${icon(iconName)}</button>`;
export const tags = p=>p.tags.map(t=>`<a class="tag" href="${url(tagPath(t))}">${e(t)}</a>`).join('');
export const date = p => `<time datetime="${p.date}">${p.day.replaceAll('-','.')}</time>`;
export const eyebrow = text=>`<div class="eyebrow">${e(text)}</div>`;
export const titleBar = (heading,english,extra='')=>`<header class="page-heading">
  ${eyebrow(english)}<div class="line"><h1>${e(heading)}</h1><i></i>${extra}</div>
</header>`;

const search = `<dialog aria-labelledby="search-title" id="finder">
  <form method="dialog" class="dialog-title"><h2 id="search-title">搜索文章</h2>
    <button class="square" aria-label="关闭搜索">${icon('close')}</button></form>
  <div class="query">${icon('search')}<input type="search" id="query" placeholder="搜索标题、标签或正文" maxlength="100" role="combobox" aria-controls="matches" aria-autocomplete="list" aria-expanded="true" autocomplete="off" aria-label="搜索标题、标签或正文" autofocus></div>
  <div class="search-state" role="status"></div><div class="results" id="matches" role="listbox" aria-label="文章结果"></div>
</dialog>`;

export const bookmark = p=>`<button type="button" disabled data-interactive class="bookmark square" data-save="${e(p.path)}" aria-pressed="false" title="稍后读" aria-label="稍后读 · ${e(p.title)}">${icon('save')}</button>`;
export function layout({title,path,body,active='',article,description='deteriorat 的个人博客，记录计算机笔记、论文阅读、篮球和旅途。',canonical=path,noindex=false}) {
  const full = title ? title + ' · '+author : author+' · 个人博客';
  return `<!doctype html>
<!-- deteriorat / lime / cool / standard / contours / standard / calm
     主视觉为旧电脑、键盘和篮球
     个人博客，围绕文章检索、归档与阅读展开 -->
<html lang="zh-CN" data-ef-accent="lime" data-ef-paper="cool" data-ef-cut="standard" data-ef-ground="contours" data-ef-density="standard" data-ef-motion="calm" data-root="${url()}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${e(full)}</title>
<meta name="author" content="${author}">
<meta name="description" content="${e(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${absolute(canonical)}">`}
<meta property="og:type" content="${article?'article':'website'}">
<meta property="og:title" content="${e(full)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:image" content="${absolute('assets/avatar.jpg')}">
<meta property="og:url" content="${absolute(canonical)}">
${article ? `<meta property="article:published_time" content="${article.date}">` : ''}
<link rel="icon" type="image/jpeg" href="${url('assets/avatar.jpg')}">
<link rel="alternate" type="application/rss+xml" title="${author} RSS" href="${url('feed.xml')}">
<link rel="preload" href="${url('assets/saira-latin.woff2')}" as="font" type="font/woff2" crossorigin>
<script src="${url('assets/theme.js')}"></script>
<link rel="stylesheet" href="${url('assets/style.css')}">
<script defer src="${url('assets/blog.js')}"></script>
</head>
<body id="page-top">
<a class="skip" href="#main">跳到正文</a>
<header class="top">
 <div class="top-inner frame">
  <a class="brand" href="${url()}"><img width="40" height="40" src="${url('assets/avatar.jpg')}" alt=""><span>${author}</span></a>
  <nav aria-label="博客导航">${sections.map(([k,name])=>`<a href="${url(k)}"${active===k?' aria-current="page"':''}>${name}</a>`).join('')}</nav>
  <div class="actions">
    <button type="button" disabled data-interactive class="open-search" aria-label="搜索文章" title="搜索文章 (/)" data-search>${icon('search')}<span>搜索</span><kbd>/</kbd></button>
    <a class="square quick-saved" href="${url('saved/')}" aria-label="稍后读" title="稍后读">${icon('save')}</a>
    ${btn('theme','theme','切换深浅色')}${app}
  </div>
 </div>
 ${article?'<progress class="progress" value="0" aria-label="阅读进度" max="100"></progress>':''}
</header>
<main id="main" class="frame" tabindex="-1">${body}</main>
<footer class="frame footer">
 <span>© ${author}</span>
 <div><a href="${github}">${icon('github')}GitHub</a><a href="${url('feed.xml')}">${icon('rss')}RSS</a>
 <a class="square" href="#page-top" aria-label="回到顶部" title="回到顶部">${icon('up')}</a></div>
</footer>
${search}<div role="status" id="notice" hidden></div>
</body>
</html>\n`;
}
