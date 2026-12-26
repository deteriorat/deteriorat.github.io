/**
 * One-time importer for the last published Hexo tree, not part of the build.
 * Reads historical files through git and never overwrites a current post.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { parseFragment } from 'parse5';

const original = '469ee6d162f0e2f58fb840f676e847a8f0e0ab94';
const fromGit = file => execFileSync('git', ['show', original + ':' + file]);
const attr = (node, name) => node.attrs?.find(a=>a.name===name)?.value;
const rawText = node => node.value ?? node.childNodes.map(rawText).join('');
const descendants = (node, name) => node.tagName===name ? node : node.childNodes?.map(n=>descendants(n,name)).find(Boolean);
const escapeText = s => s.replace(/[\\`*_[\]<>~&]/g, '\\$&')
  .replace(/(^|\n)(\s*)([#+>-])(?=\s)/g,'$1$2\\$3').replace(/(^|\n)(\s*)(\d+)\.(?=\s)/g,'$1$2$3\\.');
const posts = JSON.parse(fromGit('content.json'));
const anchors = {}, missing = {};
const blocks = ['h1','h2','h3','h4','h5','h6','ol','p','figure'];
for (const {title,path,tags,date} of posts) {
  const file = join('content/posts',path,'index.md');
  if (existsSync(file)) throw Error('Refusing to overwrite '+file);
  mkdirSync(join('content/posts',path),{recursive:true});
  const page = fromGit(path+'index.html').toString();
  const source = page.split('<section class="markdown-content">')[1].split('</section>')[0];
  // Hexo interpreted <s>, <E> and <b> from cache simulator command syntax as tags.
  const body = parseFragment(source.replace('-s <s>:', '-s &lt;s&gt;:').replace('-E <E>:', '-E &lt;E&gt;:')
    .replace('-b <b>:', '-b &lt;b&gt;:').replace('</b></E></s></p>', '</p>'));
  anchors[path] = {};
  const md = n => {
    if (n.nodeName==='#text') return escapeText(n.value.replace(/^\t+/, ''));
    const tag = n.tagName;
    if (tag==='br') return '\n';
    if (tag==='figure') {
      const code = n.childNodes.flatMap(t=>t.tagName==='table'?[t]:[])[0];
      const tds = descendants(code, 'tr').childNodes.filter(c=>c.tagName==='td');
      const lines = descendants(tds.at(-1),'pre').childNodes.filter(c=>c.tagName==='span').map(rawText);
      const language = attr(n,'class').split(' ').at(-1).replace('c++','cpp');
      return ['```'+language,...lines,'```'].join('\n');
    }
    if (tag==='img') {
      const name = basename(decodeURIComponent(attr(n,'src')).replaceAll('\\','/'));
      if (name.startsWith('image-')) {
        (missing[path] ||= []).push(name);
      } else writeFileSync(join('content/posts',path,name), fromGit(path+name));
      return '!['+(attr(n,'alt')||'')+'](./'+name+')';
    }
    if (tag==='ol') {
      const start = Number(attr(n,'start')||1);
      return n.childNodes.filter(c=>c.tagName==='li').map((c,i)=>{
        const marker = (i+start)+'. ';
        return marker + md(c).trim().replaceAll('\n','\n'+' '.repeat(marker.length));
      }).join('\n');
    }
    if (tag==='code') return '`'+rawText(n)+'`';
    if (tag==='a' && attr(n,'class')==='headerlink') return '';
    const inside = n.childNodes.map(md).join('');
    if (tag==='strong'||tag==='em') {
      if (/^[∪∩：→.:]$/.test(inside.trim())) return inside;
      const kind=tag==='strong'?'**':'*';
      return inside.replace(/^(\s*)(.*?)(\s*)$/s,(_,before,text,after)=>text?before+kind+text+kind+after:' ');
    }
    if (tag==='a') {
      const u=new URL(attr(n,'href'));
      if (u.hostname==='www.bilibili.com') u.search='';
      return '['+inside+']('+u.href+')';
    }
    if (/^h[1-6]$/.test(tag)) {
      if (!inside.trim()) return '';
      const label = rawText(n).trim();
      if (attr(n,'id')) (anchors[path][label] ||= []).push(attr(n,'id'));
      return '#'.repeat(Number(tag[1]))+' '+inside.trim();
    }
    if (tag==='p') return inside.trim().replace(/\n[ \t]+/g,'\n')+'\n\n';
    if (tag==='li') return inside;
    throw Error('Unknown tag '+n.nodeName);
  };
  const contents = body.childNodes.map(n=>{
    if (n.nodeName==='#text' && !n.value.trim()) return '';
    if (!blocks.includes(n.tagName)) throw Error('Unknown block '+n.nodeName);
    return md(n).trim();
  }).filter(Boolean).join('\n\n');
  const header = ['---','title: '+title,'date: '+date,'tags: '+tags.map(t=>t.name).join(', '),'---'].join('\n');
  writeFileSync(file,header+'\n\n'+contents+'\n');
}
for (const [name, data] of Object.entries({anchors,missing}))
  writeFileSync('content/'+name+'.json',JSON.stringify(data,null,2)+'\n');
console.log('Imported',posts.length,'posts.',Object.values(missing).flat().length,'local-only images.');
