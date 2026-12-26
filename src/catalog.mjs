import {escape as e,tagPath,url} from './content.mjs';
import {author,motto,github,icon,layout,eyebrow,tags,date,titleBar,bookmark} from './layout.mjs';

const topics = [
  {id:'tech',name:'计算机与算法',icon:'code',tags:['project','并行编程','编译原理','系统结构','算法','笔记']},
  {id:'papers',name:'论文与科研',icon:'book',tags:['科研','论文']},
  {id:'life',name:'生活随笔',icon:'pen',tags:['hello word','随笔','游记','sws','游戏','篮球']},
  {id:'english',name:'英语学习',icon:'language',tags:['语言学习','diary']},
];
const projects = [
  ['HUST-AIOT-NUS2023','新加坡国立大学暑校的 AIoT 项目。','2023/07/11/sws2023project/'],
  ['PAlab','华中科技大学的课程实验。'],
  ['algorithm-practices','用 Python 做的算法练习。'],
  ['Leetcode-practice','LeetCode 算法题的 Python 解法。','2023/04/10/力扣每日一题/'],
  ['a-SAT-solve-program-based-on-dpll','数据结构课程设计，基于 DPLL 的 SAT 求解器。'],
  ['deteriorat.github.io','这个博客的源代码和文章。','2023/02/02/start/'],
];

const size = 10;
const count = n=>`<span class="count">${String(n).padStart(2,'0')}</span>`;
const link = (path,label,kind='arrow')=>`<a class="more" href="${url(path)}">${e(label)}${icon(kind)}</a>`;
const row = p=>`<div class="entry" data-path="${e(p.path)}">
  <div class="meta">${date(p)}${tags(p)}<span>约 ${p.minutes} 分钟</span></div>
  <h3><a href="${url(p.path)}">${e(p.title)}</a></h3>
  <p>${e(p.summary)}</p>
  ${bookmark(p)}
</div>`;
const entries = posts=>`<div class="entries">${posts.map(row).join('')}</div>`;
const indexRow = p=>`<a class="index-row" href="${url(p.path)}">
  <time datetime="${p.date}">${p.day.slice(5).replace('-','.')}</time>
  <strong>${e(p.title)}</strong><span>${e(p.tags[0])}</span>${icon('arrow')}</a>`;
const group = (list,fn)=>[...new Set(list.map(fn))].map(k=>[k,list.filter(p=>fn(p)===k)]);
const groupPath = label=>'archives/'+label.replace('-','/')+'/';
const pagePath = (base,page)=>page>1?base+'page/'+page+'/':base;
function pagination(base,page,total) {
  if (total<2) return '';
  return `<nav class="pagination" aria-label="翻页">${Array.from({length:total},(_,i)=>
    `<a href="${url(pagePath(base,i+1))}" ${page===i+1?'aria-current="page"':''}>${String(i+1).padStart(2,'0')}</a>`).join('')}
  ${page<total?link(pagePath(base,page+1),'下一页'):''}</nav>`;
}
const split = (main,aside)=>`<div class="columns"><section>${main}</section><aside class="side">${aside}</aside></div>`;
const hero = `<header class="hero">
 <div>
  ${eyebrow('Personal Blog')}
  <h1>${author}<span aria-hidden="true"></span></h1>
  <p class="motto" lang="en">${motto}</p>
  <div class="hero-links">
   <a class="primary" href="${url('archives/')}">全部文章${icon('arrow')}</a>
   <a href="${github}">${icon('github')}GitHub</a>
   <a href="${url('feed.xml')}">${icon('rss')}RSS</a>
  </div>
 </div>
 <div class="illustration"><img width="550" height="440" fetchpriority="high" alt="" src="${url('assets/cover.svg')}"></div>
</header>`;
const shelf = `<a class="shelf" href="${url('saved/')}">${icon('save')}稍后读<span data-saved-count>0</span>${icon('arrow')}</a>`;
const sectionHeading = (name,n,extra='')=>`<div class="section-heading"><h2>${e(name)}</h2>${count(n)}<i></i>${extra}</div>`;

export function catalog(posts,put) {
  const series=topics.map(t=>({...t,posts:posts.filter(p=>p.tags.some(k=>t.tags.includes(k)))})).filter(t=>t.posts.length);
  const allTags=[...new Set(posts.flatMap(p=>p.tags))].map(name=>[name,posts.filter(p=>p.tags.includes(name))]).sort((a,b)=>b[1].length-a[1].length);
  const tagList = current=>`<div class="tag-list">${allTags.map(([tag,items])=>
    `<a href="${url(tagPath(tag))}" ${current===tag?'aria-current="page"':''}>${e(tag)} <span>${items.length}</span></a>`).join('')}</div>`;
  const topicPath = t=>'series/'+t.id+'/';
  const chooser = current=>`<div class="panel topics">
    <div class="panel-heading"><h2>专题阅读</h2>${link('series/','全部')}</div>
    ${series.map(t=>`<a href="${url(topicPath(t))}" ${current===t.id?'aria-current="page"':''}>${icon(t.icon)}${t.name}${count(t.posts.length)}${icon('arrow')}</a>`).join('')}
   </div>`;
  const tagSide = current=>`<div class="panel smaller"><div class="panel-heading"><h2>文章标签</h2>${link('tags/','全部')}</div>${tagList(current)}</div>`;
  const make = (path,title,active,body,meta={})=>put(path,layout({path,title,active,body,...meta}));

  const total = Math.ceil(posts.length/size);
  for (let n=1;n<=total;n++) {
    const heading=n===1?hero:titleBar('文章 · 第 '+n+' 页','Posts',link('','回到首页','back'));
    make(pagePath('',n),n===1?'':'文章 · 第 '+n+' 页','',heading+
      split(sectionHeading(n===1?'最新文章':'全部文章',posts.length,link('archives/','归档'))+
        entries(posts.slice((n-1)*size,n*size))+pagination('',n,total),chooser()+shelf+tagSide()));
  }
  const years = group(posts,p=>p.day.slice(0,4));
  const months = group(posts,p=>p.day.slice(0,7));
  function archives(period,list) {
    const name=period?period.replace('-',' 年 ')+(period.includes('-')?' 月':' 年'):'文章归档';
    const base=period?groupPath(period):'archives/';
    const nav=`<div class="panel timeline">
      <div class="panel-heading"><h2>按月查看</h2>${link('archives/','全部')}</div>
      ${years.map(([year,items])=>`<a class="year" href="${url(groupPath(year))}">${year} 年${count(items.length)}</a>
        <div>${months.filter(([key])=>key.startsWith(year)).map(([key,batch])=>
          `<a href="${url(groupPath(key))}" ${period===key?'aria-current="page"':''}>${key.slice(-2)} 月${count(batch.length)}</a>`).join('')}</div>`).join('')}
    </div>`;
    // The archive opens with the entire period. Keep Hexo's numbered subpages usable too.
    for (let n=1;n<=Math.ceil(list.length/size);n++) {
      const items=n===1?list:list.slice((n-1)*size,n*size);
      const title=n===1?name:name+' · 第 '+n+' 页';
      const blocks=group(items,p=>p.day.slice(0,7)).map(([label,set])=>
        `<section class="month">${sectionHeading(label.replace('-',' / '),set.length)}
        <div class="index-list">${set.map(indexRow).join('')}</div></section>`).join('');
      make(pagePath(base,n),title,'archives/',titleBar(title,'Archive',n===1?`<span>${list.length} 篇</span>`:link(base,'完整归档'))+
        split(blocks,nav+shelf),{canonical:base});
    }
  }
  archives('',posts);
  for (const [key,items] of [...years,...months]) archives(key,items);

  make('tags/','文章标签','tags/',titleBar('文章标签','Tags',`<span>${allTags.length} 个标签</span>`)+
    `<div class="tag-grid">${allTags.map(([tag,list])=>`<a href="${url(tagPath(tag))}">
      <div><strong>${e(tag)}</strong>${count(list.length)}</div><p>${e(list[0].title)}</p>${icon('arrow')}</a>`).join('')}</div>`);
  for (const [tag,items] of allTags) make(tagPath(tag),tag,'tags/',
    titleBar(tag,'Tag',link('tags/','全部标签'))+split(sectionHeading('相关文章',items.length)+entries(items),tagSide(tag)+shelf));

  make('series/','专题阅读','series/',titleBar('专题阅读','Collections')+
    `<div class="topic-grid">${series.map(t=>`<section>${sectionHeading(t.name,t.posts.length,link(topicPath(t),'展开'))}
      <div class="index-list">${t.posts.slice(0,5).map(indexRow).join('')}</div></section>`).join('')}</div>`);
  for (const t of series) make(topicPath(t),t.name,'series/',titleBar(t.name,'Collection',link('series/','全部专题'))+
    split(sectionHeading('专题文章',t.posts.length)+entries(t.posts),chooser(t.id)+shelf));

  make('project/','开源项目','project/',titleBar('开源项目','Projects',`<a class="more" href="${github}?tab=repositories">GitHub${icon('external')}</a>`)+
    `<div class="project-grid">${projects.map(([name,summary,post])=>`<article class="panel">
      <div class="panel-heading">${icon('github')}<a href="${github}/${name}${name==='deteriorat.github.io'?'/tree/redesign/veridesk':''}">${icon('external')}<span>${name}</span></a></div>
      <p>${e(summary)}</p>${post && posts.some(p=>p.path===post)?link(post,'相关文章'):''}</article>`).join('')}</div>`);

  make('about/','关于我','about/',titleBar('关于我','About')+split(`<article class="panel bio">
    <div class="profile"><img src="${url('assets/avatar.jpg')}" width="120" height="120" alt="deteriorat 的头像">
    <div><h2>${author}</h2><p lang="en">${motto}</p></div></div>
    <p>这里写计算机课程、算法练习和论文阅读，也记下球场、游戏和旅途中的片段。</p>
    <p>从 <a href="${url(posts.at(-1).path)}">第一篇博客</a> 到现在，一共有 ${posts.length} 篇文章，分在 ${allTags.length} 个标签下。</p>
    <div class="hero-links"><a class="primary" href="${github}">${icon('github')}GitHub</a>${link('project/','开源项目')}${link('feed.xml','RSS','rss')}</div>
  </article>`,chooser()+shelf));

  make('saved/','稍后读','saved/',titleBar('稍后读','Reading list',link('','浏览文章'))+
    `<p class="hint">收藏只保存在当前浏览器中。再次点击书签即可移除。</p>
    <div id="saved" hidden><h2 class="sr-only">已收藏文章</h2>${entries(posts)}</div><div class="empty" id="empty-saved"><h2>还没有收藏的文章</h2>${link('archives/','去归档看看')}</div>`,{noindex:true});

  make('404.html','找不到页面',null,`<section class="empty error">${eyebrow('404')}<h1>找不到这个页面</h1>
    <p>可以试试文章标题，或者按日期查找。</p><div class="hero-links"><button class="primary" type="button" disabled data-interactive data-search>搜索文章${icon('search')}</button>${link('archives/','文章归档')}</div></section>`,{noindex:true});
}
