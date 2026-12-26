import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js';
import { parseFragment } from 'parse5';

export const read = file => readFileSync(file,'utf8');
const data = name => JSON.parse(read('content/'+name+'.json'));
const anchors = data('anchors'), missing = data('missing'), summaries = data('summaries');
export const site = new URL(process.env.BLOG_URL || 'https://deteriorat.github.io/');
if (!/^https?:$/.test(site.protocol) || site.username || site.password || site.search || site.hash)
  throw Error('BLOG_URL must be an HTTP(S) URL with no credentials, query or fragment');
if (!site.pathname.endsWith('/')) site.pathname += '/';
export const url = (path='') => site.pathname + encodeURI(path);
export const absolute = (path='') => site.origin + url(path);
export const escape = s => String(s).replace(/[&<>"']/g, x=>({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[x]));
export const slug = s => s.trim().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}_-]+/gu,'-').replace(/^-+|-+$/g,'');
// Keep the legacy "hello word" URL. Give punctuation its own spelling so
// C, C++ and C# remain distinct on case-insensitive development volumes.
export function tagSlug(tag) {
  if (tag==='hello word') return 'hello-word';
  const key=tag.normalize('NFC').replace(/[^\p{L}\p{M}\p{N}_-]/gu,s=>'~'+s.codePointAt(0).toString(16)+'~');
  return key==='hello-word' ? 'hello~2d~word' : key;
}
export const tagPath = tag => 'tags/'+tagSlug(tag)+'/';
export const getDay = d => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date(d));

export function splitPost(text) {
  const m = text.replace(/^\uFEFF/,'').replaceAll('\r\n','\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const fields = Object.create(null);
  if (m) {
    for (const line of m[1].split('\n').filter(Boolean)) {
      const pair = line.match(/^([a-z]+):\s*(.*?)\s*$/);
      if (!pair || Object.hasOwn(fields,pair[1])) throw Error('Invalid post header: '+line);
      fields[pair[1]] = pair[2];
    }
  }
  const body = (m ? m[2] : text).trim();
  const title = fields.title || body.match(/^#\s+([^\n]+)/)?.[1]?.trim();
  if (!title || !body) throw Error('A title and text are required');
  let date = fields.date || getDay(Date.now());
  const day = date.slice(0,10);
  if (!/^\d{4}-\d\d-\d\d$/.test(day) || new Date(day).toISOString().slice(0,10)!==day)
    throw Error('Expected a calendar date in YYYY-MM-DD format');
  if (date===day) date+='T00:00:00+08:00';
  if (!/T.*(Z|[-+]\d\d:\d\d)$/.test(date)) throw Error('A timestamp must include its time zone');
  const tags = [...new Set((fields.tags || '').split(/[,，]/).map(s=>s.trim()).filter(Boolean))];
  if (tags.some(t=>!slug(t))) throw Error('A tag must include letters or digits');
  return {title,date:new Date(date).toISOString(),tags:tags.length?tags:['随笔'],body,summary:fields.summary};
}

export function visible(n) {
  if (n.tagName==='figcaption'||n.attrs?.some(a=>a.name==='class'&&a.value==='image-gap')) return '';
  if (n.nodeName==='#text') return n.value;
  const space = /^(p|h[1-6]|pre|table|li|br|td|th|blockquote)$/.test(n.tagName) ? ' ' : '';
  return (n.childNodes||[]).map(visible).join('')+space;
}
const plain = html => visible(parseFragment(html)).replace(/\u200B/g,'').replace(/\s+/g,' ').trim();

const md = new MarkdownIt({html:false,breaks:true,linkify:false});
const standardImage=md.renderer.rules.image;
md.renderer.rules.image=(tokens,i,options,env,renderer)=>{
  const img=standardImage(tokens,i,options,env,renderer);
  if (tokens[i].meta?.linked) return img;
  return '<a class="illustrated" href="'+escape(tokens[i].attrGet('src'))+'" target="_blank" rel="noopener" title="打开原图">'+img+'</a>';
};
md.renderer.rules.missing_image=()=>'<span class="image-gap">旧站配图缺失</span>';
const standardLink = md.renderer.rules.link_open;
md.renderer.rules.link_open = (tokens,i,options,env,renderer) => {
  const target = tokens[i].attrGet('href');
  if (/^https?:\/\//i.test(target)) tokens[i].attrSet('rel','noreferrer');
  return standardLink ? standardLink(tokens,i,options,env,renderer) : renderer.renderToken(tokens,i,options);
};
md.renderer.rules.fence = (tokens,i) => {
  const tok=tokens[i], info = tok.info.trim().split(/\s+/)[0].toLowerCase();
  const lang = hljs.getLanguage(info) ? info : 'plaintext';
  const name = ({plaintext:'TEXT',cpp:'C++'})[lang] || lang.toUpperCase();
  const code = lang==='plaintext' ? escape(tok.content) : hljs.highlight(tok.content,{language:lang}).value;
  return `<figure class="code"><figcaption><span>${escape(name)}</span><button type="button" disabled data-interactive data-wrap aria-pressed="false">自动换行</button><button type="button" disabled data-interactive data-copy>复制代码</button></figcaption><pre tabindex="0" aria-label="${escape(name)} 代码"><code>${code}</code></pre></figure>\n`;
};

function parseMarkdown(post,folder) {
  const tokens = md.parse(post.body,{});
  const headings = [], media = new Set(), used = new Set(['main','page-top','finder','share','toc','article','notice','search-title','share-title','matches','query']);
  const missingFiles = [], history = structuredClone(anchors[post.path] || {});
  const ranks = [...new Set(tokens.filter(t=>t.type==='heading_open').map(t=>Number(t.tag[1])))].sort();
  let titleAnchor;
  for (const [i,t] of tokens.entries()) {
    if ((t.type==='td_open'||t.type==='th_open') && t.attrGet('style')) {
      const align=t.attrGet('style').split(':')[1];
      t.attrs=t.attrs.filter(([key])=>key!=='style');
      if (['left','center','right'].includes(align)) t.attrSet('class','align-'+align);
    }
    if (t.type==='inline') {
      let linked=false;
      for (const child of t.children) {
        if (child.type==='link_open') linked=true;
        if (child.type==='link_close') linked=false;
        if (child.type!=='image') continue;
        const filename=decodeURIComponent(child.attrGet('src')).replace(/^\.\//,'');
        if (basename(filename)!==filename || !/\.(png|jpe?g|webp|gif|avif)$/i.test(filename))
          throw Error('Use an image from the same folder as the post: '+filename);
        if (existsSync(join(folder,filename))) {
          media.add(filename);
          child.meta={linked};
          child.attrSet('src',url(post.path)+encodeURIComponent(filename));
          child.attrSet('loading','lazy');
          child.attrSet('decoding','async');
        } else if (missing[post.path]?.includes(filename)) {
          missingFiles.push(filename);
          child.type='missing_image'; child.content=''; child.children=null;
        } else throw Error('Missing image at '+post.path+filename);
      }
      if (t.children.every(n=>n.type==='text'&&!n.content.trim()) && tokens[i-1]?.type==='paragraph_open')
        tokens[i-1].hidden=tokens[i+1].hidden=true;
    }
    if (t.type!=='heading_open') continue;
    const label=plain(md.renderer.renderInline(tokens[i+1].children,md.options,{}));
    const prev = Object.hasOwn(history,label) ? history[label].shift() : null;
    const stem = prev || slug(label) || 'section';
    let id=stem,n=2;
    while(used.has(id)) id=stem+'-'+n++;
    used.add(id);
    if (i===0 && label===post.title) {
      titleAnchor = id;
      t.hidden=tokens[i+2].hidden=true;
      tokens[i+1].children=[];
      continue;
    }
    const level = ranks.indexOf(Number(t.tag[1]));
    t.attrSet('id',id);
    headings.push({id,label,level});
  }
  const top = Math.min(...headings.map(h=>h.level),6);
  let cursor=0, last=1;
  for (const [i,t] of tokens.entries()) {
    if (t.type!=='heading_open'||t.hidden) continue;
    const current = headings[cursor++];
    const depth = Math.min(2+current.level-top,last+1,6);
    current.level=depth-2;
    t.tag=tokens[i+2].tag='h'+depth;
    last=depth;
  }
  let html = md.renderer.render(tokens,md.options,{});
  // Two empty headings on the old site had working fragment links.
  const aliasBefore={
    '2023/03/31/evaluation/':'读A-survey-of-trajectory-distance-measures-and-performance-evaluation',
    '2023/02/24/操作系统复习/':'访问时间：',
  }[post.path];
  if (aliasBefore) html=html.replace(new RegExp('<h[2-6] id="'+aliasBefore+'"'),'<div id="-1"></div>$&');
  const summaryText = plain(html);
  const length = (summaryText.match(/[\p{Script=Han}\p{Script=Katakana}\p{Script=Hiragana}]|[a-zA-Z0-9_]+/gu)||[]).length;
  const minutes = Math.max(1,Math.ceil(length/320));
  const summary = post.summary || summaries[post.title] || summaryText.slice(0,92)+(summaryText.length>92?'…':'');
  return {titleAnchor,headings,media:[...media],html,summary,text:summaryText,minutes,length,missingFiles};
}

export function loadPosts() {
  const root = 'content/posts';
  const posts = readdirSync(root,{recursive:true}).filter(name=>name.endsWith('/index.md')).map(name=>{
    const path=dirname(name)+'/';
    if (!/^\d{4}\/\d\d\/\d\d\/[\p{L}\p{M}\p{N}_-]+\/$/u.test(path)) throw Error('Invalid article path: '+path);
    const post = {...splitPost(read(join(root,name))),path};
    post.day=getDay(post.date);
    if (!path.startsWith(post.day.replaceAll('-','/')+'/')) throw Error('Date does not match folder for '+path);
    return {...post,...parseMarkdown(post,join(root,path))};
  }).sort((a,b)=>b.date.localeCompare(a.date) || a.path.localeCompare(b.path));
  if (!posts.length) throw Error('No posts');
  return posts;
}
