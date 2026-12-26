import {copyFileSync,existsSync,mkdirSync,lstatSync,writeFileSync} from 'node:fs';
import {basename,dirname,join,resolve} from 'node:path';
import MarkdownIt from 'markdown-it';
import {getDay,read,slug,splitPost} from '../src/content.mjs';

const [, , file, tags] = process.argv;
if (!file) {
  console.error('Usage: npm run post -- path/to/draft.md ["标签一,标签二"]');
  process.exit(1);
}
const source=resolve(file);
const {title,date,tags:initial,body,summary}=splitPost(read(source));
const labels=tags ? tags.split(/[,，]/).map(s=>s.trim()).filter(Boolean) : initial;
if (!labels.length || labels.some(s=>/[\r\n]/.test(s)||!slug(s))) throw Error('请检查文章标签。');
const short=Array.from(slug(title)).slice(0,66).join('');
if (!short) throw Error('标题需要包含文字或数字。');
const folder=join('content','posts',getDay(date).replaceAll('-','/'),short);
if (existsSync(folder)) throw Error('已有同名文章，未覆盖 '+folder);
const images=new Set();
for (const token of new MarkdownIt().parse(body,{})) {
  for (const child of token.children || []) {
    if (child.type!=='image') continue;
    const name=decodeURIComponent(child.attrGet('src')).replace(/^\.\//,'');
    const path=join(dirname(source),name);
    if (basename(name)!==name || name.startsWith('.') || !/\.(png|jpe?g|webp|gif|avif)$/i.test(name)
        || !existsSync(path) || !lstatSync(path).isFile())
      throw Error('请将引用的图片和草稿放在同一目录，使用相对链接。缺少文件 '+name);
    images.add(name);
  }
}
const header=['---','title: '+title,'date: '+date,'tags: '+labels.join(', ')];
if (summary) header.push('summary: '+summary);
mkdirSync(dirname(folder),{recursive:true});
mkdirSync(folder);
for (const filename of images) copyFileSync(join(dirname(source),filename),join(folder,filename));
const dest=join(folder,'index.md');
writeFileSync(dest,[...header,'---','',body,''].join('\n'),{flag:'wx'});
console.log('Created',dest,'with',images.size,'images. Preview with npm test && npm start.');
