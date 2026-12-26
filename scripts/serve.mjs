import { createServer } from 'node:http';
import { readFile,stat } from 'node:fs/promises';
import { extname,resolve,sep } from 'node:path';
import { site } from '../src/content.mjs';

const port=Number(process.env.PORT || 4173);
const root=resolve('dist');
const mime={'.html':'text/html; charset=UTF-8','.css':'text/css','.js':'application/javascript',
  '.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json','.xml':'application/xml',
  '.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.avif':'image/avif','.gif':'image/gif'};
createServer(async(req,res)=>{
  res.setHeader('Content-Security-Policy',"default-src 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'");
  res.setHeader('Cache-Control','no-store');
  try {
    const u=new URL(req.url,'http://localhost');
    if ((u.pathname==='/'&&site.pathname!=='/')||u.pathname===site.pathname.slice(0,-1)) {
      res.writeHead(302,{Location:site.pathname});return res.end();
    }
    if (!u.pathname.startsWith(site.pathname)) throw Error('path');
    let path=resolve(root,decodeURIComponent(u.pathname.slice(site.pathname.length)));
    if (path!==root && !path.startsWith(root+sep)) throw Error('path');
    if ((await stat(path)).isDirectory()) {
      if (!u.pathname.endsWith('/')) {
        res.writeHead(302,{Location:u.pathname+'/'+u.search});return res.end();
      }
      path+='/index.html';
    }
    const body=await readFile(path);
    res.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'});res.end(body);
  } catch {
    res.writeHead(404,{'content-type':'text/html; charset=UTF-8'});
    res.end(await readFile(resolve(root,'404.html')).catch(()=>'Build with npm run build first.'));
  }
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+site.pathname));
