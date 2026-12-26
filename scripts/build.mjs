import {chmodSync,copyFileSync,cpSync,existsSync,mkdirSync,mkdtempSync,renameSync,rmSync,writeFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import QRCode from 'qrcode';
import {absolute,escape as e,loadPosts,site,tagSlug,tagPath,url} from '../src/content.mjs';
import {author,motto} from '../src/layout.mjs';
import {postPage} from '../src/article.mjs';
import {catalog} from '../src/catalog.mjs';

const posts = loadPosts();
const out = mkdtempSync('.dist-');
const pages = new Set();
function write(file,value) {
  const path=join(out,file);
  mkdirSync(dirname(path),{recursive:true});
  writeFileSync(path,value,{flag:'wx'});
}
function page(path,html) {
  write(path.endsWith('.html')?path:path+'index.html',html);
  if (!['404.html','saved/'].includes(path) && !path.match(/^archives\/.*page\//)) pages.add(path);
}
try {
  cpSync('static',out,{recursive:true,filter:path=>!path.split('/').some(s=>s.startsWith('.'))});
  catalog(posts,page);
  for (const [i,post] of posts.entries()) {
    page(post.path,postPage(post,posts[i-1],posts[i+1]));
    for (const filename of post.media) {
      const path = post.path+filename;
      copyFileSync(join('content/posts',path),join(out,path));
    }
    const svg = await QRCode.toString(absolute(post.path),{type:'svg',margin:4,errorCorrectionLevel:'M'});
    write(post.path+'share.svg',svg);
  }
  const index = posts.map(({title,day,path,tags,text,summary})=>({title,day,path,url:url(path),tags,summary,text}));
  write('search.json',JSON.stringify(index));
  write('content.json',JSON.stringify(posts.map(({title,date,path,tags})=>({
    title,date,path,tags:tags.map(name=>({name,slug:tagSlug(name),permalink:absolute(tagPath(name))}))
  }))));
  write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages].map(path=>`<url><loc>${e(absolute(path))}</loc></url>`).join('\n')}
</urlset>
`);
  write('feed.xml',`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${author} · 个人博客</title>
<link>${absolute()}</link>
<description>${motto}</description>
<language>zh-CN</language>
<atom:link href="${absolute('feed.xml')}" rel="self" type="application/rss+xml"/>
<lastBuildDate>${new Date(posts[0].date).toUTCString()}</lastBuildDate>
${posts.map(p=>`<item><title>${e(p.title)}</title>
<link>${e(absolute(p.path))}</link><guid>${e(absolute(p.path))}</guid>
<pubDate>${new Date(p.date).toUTCString()}</pubDate>
${p.tags.map(t=>`<category>${e(t)}</category>`).join('')}
<description>${e(p.summary)}</description></item>`).join('\n')}
</channel>
</rss>
`);
  chmodSync(out,0o755);
  if (existsSync('dist')) rmSync('dist',{recursive:true});
  renameSync(out,'dist');
} finally {
  rmSync(out,{recursive:true,force:true});
}
console.log(`Built ${posts.length} articles at ${site.href}. ${pages.size} public URLs in sitemap.xml.`);
