import assert from 'node:assert/strict';
import {readdirSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {parse} from 'parse5';
import {absolute,loadPosts,read,site,tagSlug,url} from '../src/content.mjs';

const files=new Set(readdirSync('dist',{recursive:true}).filter(f=>statSync(join('dist',f)).isFile()));
const pages=new Map();
const refs=[];
function visit(n,fn) {
  fn(n);
  for (const child of n.childNodes || []) visit(child,fn);
}
for (const file of files) {
  if (!file.endsWith('.html')) continue;
  const content=read(join('dist',file));
  const doc=parse(content,{onParseError:error=>{throw Error(file+': '+error.code+' on line '+error.startLine)}});
  const ids=new Set();
  let titles=0,h1=0;
  const current=new URL(file,site);
  visit(doc,n=>{
    if (!n.tagName) return;
    if (n.tagName==='title') titles++;
    if (n.tagName==='h1') h1++;
    for (const {name,value} of n.attrs) {
      if (name==='id') {
        assert(value&&!ids.has(value),file+': duplicate id '+value);
        ids.add(value);
      }
      assert(!name.startsWith('on')&&name!=='style',file+': inline attribute '+name);
      if (!['src','href'].includes(name)) continue;
      assert(value,file+': missing URL');
      const target=new URL(value,current);
      if (target.origin!==site.origin) {
        assert(n.tagName==='a'&&['http:','https:','mailto:','tel:'].includes(target.protocol),file+': external asset or invalid link '+value);
        continue;
      }
      if (target.pathname==='/'&&site.pathname!=='/'&&n.tagName==='a') continue;
      assert(target.pathname.startsWith(site.pathname),file+': outside mount '+value);
      let local=decodeURIComponent(target.pathname.slice(site.pathname.length));
      if (local===''||local.endsWith('/')) local+='index.html';
      refs.push({file,local,hash:decodeURIComponent(target.hash.slice(1))});
    }
    if (n.tagName==='script') assert(n.attrs.some(a=>a.name==='src'),file+': inline JS');
    if (n.tagName==='img') assert(n.attrs.some(a=>a.name==='alt'),file+': missing alt text');
  });
  assert.equal(titles,1,file+': missing or duplicate title');
  assert.equal(h1,1,file+': missing or duplicate heading');
  pages.set(file,ids);
}
for (const {file,local,hash} of refs) {
  assert(files.has(local),file+' links to missing '+local);
  if (hash) assert(pages.get(local)?.has(hash),file+' links to missing '+local+'#'+hash);
}
const posts=loadPosts();
const search=JSON.parse(read('dist/search.json'));
const feed=read('dist/feed.xml'), map=read('dist/sitemap.xml');
assert.equal(search.length,posts.length);
assert.equal((feed.match(/<item>/g)||[]).length,posts.length);
let images=0,sections=0;
for (const [i,p] of posts.entries()) {
  assert.equal(search[i].url,url(p.path));
  assert.equal(search[i].text,p.text);
  assert(feed.includes('<link>'+absolute(p.path)+'</link>'));
  assert(map.includes('<loc>'+absolute(p.path)+'</loc>'));
  assert(read('dist/'+p.path+'share.svg').startsWith('<svg'));
  assert(search[i].tags.every(t=>files.has('tags/'+tagSlug(t)+'/index.html')));
  for (const {id} of p.headings) {
    assert(pages.get(p.path+'index.html').has(id));
    sections++;
  }
  images+=p.media.length;
}
assert.equal(new Set(['C','C++','C#','hello word','hello-word'].map(tagSlug)).size,5);
console.log(`Verified ${pages.size} pages, ${refs.length} references, ${sections} headings, ${posts.length} feed entries and ${images} post images.`);
