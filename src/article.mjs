import {escape as e,url,absolute} from './content.mjs';
import {tags,icon,date,bookmark,layout} from './layout.mjs';

function contents(p,compact) {
  if (p.headings.length < 2) return '';
  const list = `<nav class="toc-links" aria-label="文章目录">${p.headings.map(h=>
      `<a href="#${encodeURIComponent(h.id)}" class="level-${h.level}">${e(h.label)}</a>`).join('')}</nav>`;
  return compact ? `<details class="portable"><summary>${icon('list')}文章目录<span>${p.headings.length}</span></summary>${list}</details>`
    : `<section class="panel outline"><h2>${icon('list')}文章目录</h2>${list}</section>`;
}
const adjacent = (p,older)=> p ? `<a href="${url(p.path)}">
  <span>${older?'较早一篇':'较新一篇'}</span><strong>${e(p.title)}</strong>
</a>`:'<div></div>';
export function postPage(p,newer,older) {
  const share = `<dialog id="share" aria-labelledby="share-title">
    <form method="dialog" class="dialog-title"><h2 id="share-title">分享文章</h2>
      <button class="square" aria-label="关闭分享">${icon('close')}</button></form>
    <p>${e(p.title)}</p>
    <img width="196" height="196" src="${url(p.path+'share.svg')}" alt="文章链接二维码">
    <label>文章链接<input readonly value="${absolute(p.path)}" dir="ltr"></label>
    <button type="button" disabled data-interactive class="primary" data-link>复制链接</button>
    <div role="status"></div>
  </dialog>`;
  const note = p.missingFiles.length ? `<p class="missing">原文中的 ${p.missingFiles.length} 张配图未随旧站保存。</p>` : '';
  const body = `<div class="reader">
    <div>
      <article id="article" data-path="${e(p.path)}">
        <header class="article-title">
          <div class="meta">${date(p)}${tags(p)}</div>
          <h1${p.titleAnchor?' id="'+e(p.titleAnchor)+'"':''}>${e(p.title)}</h1>
          <div class="byline">
           <a href="${url('about/')}">deteriorat</a><span>约 ${p.minutes} 分钟</span>
           <div class="controls">
            <button type="button" disabled data-interactive class="square" title="切换正文字号" aria-label="切换正文字号" data-size>Aa</button>
            ${bookmark(p)}
            <button type="button" disabled data-interactive class="square" data-share aria-label="分享文章" title="分享文章">${icon('share')}</button>
           </div>
          </div>
        </header>
        ${contents(p,true)}
        <div class="prose">${p.html}</div>
        ${note}
        <div class="end"><a class="more" href="${url('archives/')}">${icon('back')}全部文章</a>
          <a href="#page-top" class="more">回到顶部${icon('up')}</a></div>
      </article>
      <nav class="adjacent" aria-label="相邻文章">${adjacent(newer,false)}${adjacent(older,true)}</nav>
    </div>
    <aside class="reader-side">
      <a class="back more" href="${url()}">${icon('back')}返回博客首页</a>
      ${contents(p,false)}
      <a class="shelf" href="${url('saved/')}">${icon('save')}稍后读<span data-saved-count>0</span>${icon('arrow')}</a>
    </aside>
  </div>${share}`;
  return layout({path:p.path,title:p.title,article:p,body,description:p.summary});
}
