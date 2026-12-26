// Optional, run with full Git history before editing imported articles.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {parseFragment} from 'parse5';
import {loadPosts,read,visible} from '../src/content.mjs';

const original='469ee6d162f0e2f58fb840f676e847a8f0e0ab94';
const git=(...args)=>execFileSync('git',args);
const old=file=>git('show',original+':'+file);
const text=n=>n.value??(n.childNodes||[]).map(text).join('');
const attr=(node,name)=>node.attrs?.find(a=>a.name===name)?.value;
const before=n=>attr(n,'class')==='gutter'?'':n.value??(n.childNodes||[]).map(before).join('');
const normalize=s=>s.replace(/[\s\u200b]/gu,'');
const all=(n,check)=>[...(check(n)?[n]:[]),...(n.childNodes||[]).flatMap(child=>all(child,check))];
const html=git('ls-tree','-r','--name-only','-z',original).toString().split('\0').filter(f=>f.endsWith('.html'));
for (const path of html) assert(existsSync('dist/'+path),'Missing old URL: '+path);
assert.deepEqual(old('assets/blogImg/deteriorat.jpg'),readFileSync('dist/assets/avatar.jpg'),'Avatar changed');
const posts=loadPosts();
const legacy=JSON.parse(old('content.json'));
let code=0,anchors=0,media=0,missing=0;
for (const p of legacy) {
  const post=posts.find(item=>item.path===p.path);
  assert(post,'Post not found: '+p.path);
  assert.equal(post.title,p.title);
  assert.equal(post.date,p.date);
  assert.deepEqual(post.tags,p.tags.map(t=>t.name));
  const file=p.path+'index.html';
  const current=read('dist/'+file);
  const page=old(file).toString().split('<section class="markdown-content">')[1].split('</section>')[0];
  const doc=parseFragment(page.replace('-s <s>:', '-s &lt;s&gt;:').replace('-E <E>:', '-E &lt;E&gt;:')
    .replace('-b <b>:', '-b &lt;b&gt;:').replace('</b></E></s></p>', '</p>'));
  const result=parseFragment(post.html);
  const title=post.titleAnchor?post.title:'';
  assert(normalize(before(doc))===normalize(title+visible(result)),'Body changed: '+file);
  const originalCode=all(doc,n=>n.tagName==='td'&&attr(n,'class')==='code')
    .map(td=>all(td,n=>attr(n,'class')==='line').map(text).join('\n'));
  const currentCode=all(result,n=>n.tagName==='pre').map(n=>text(n).replace(/\n$/,''));
  assert.deepEqual(currentCode,originalCode,'Code changed: '+file);
  code+=currentCode.length;
  for (const heading of all(doc,n=>/^h[1-6]$/.test(n.tagName)&&attr(n,'id'))) {
    const id=attr(heading,'id');
    assert(current.includes(' id="'+id+'"'),p.title+' lacks '+id);
    anchors++;
  }
  for (const name of post.media) {
    assert.deepEqual(old(p.path+name),readFileSync('dist/'+p.path+name));
    media++;
  }
  missing+=post.missingFiles.length;
}
console.log(`Hexo verified: ${html.length} routes, ${legacy.length} articles, ${anchors} fragments, ${code} code blocks, ${media} image files. ${missing} historical image references have no file.`);
