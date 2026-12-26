(() => {
  'use strict';
  const $=(selector,root=document)=>root.querySelector(selector);
  const all=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
  const root=document.documentElement;
  const base=root.dataset.root;
  // Only enable dynamic actions in the same JS task that binds their handlers.
  for (const button of all('button[data-interactive]')) button.disabled=false;
  const notice=$('#notice');
  const saveKey='blog:saved:'+base;
  let noteTimer;
  function notify(text) {
    clearTimeout(noteTimer);
    notice.hidden=false;
    notice.textContent=text;
    noteTimer=setTimeout(()=>notice.hidden=true,2500);
  }
  function write(key,value) {
    try {
      localStorage.setItem(key,value);
      return true;
    } catch {
      notify('浏览器无法保存数据，请检查存储设置。');
      return false;
    }
  }
  $('button[data-theme]').addEventListener('click',()=>{
    root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
    write('vl-theme',root.dataset.theme);
  });

  function savedSet() {
    try {
      const data=JSON.parse(localStorage.getItem(saveKey));
      if (Array.isArray(data)) return new Set(data.filter(item=>typeof item==='string'));
    } catch { /* Local storage may be blocked. */ }
    return new Set();
  }
  const savedPage=$('#saved');
  function renderSaves() {
    const saved=savedSet();
    for (const counter of all('[data-saved-count]')) counter.textContent=saved.size;
    for (const button of all('[data-save]')) {
      const pressed=saved.has(button.dataset.save);
      button.setAttribute('aria-pressed',pressed);
      button.title=pressed?'移出稍后读':'稍后读';
    }
    if (savedPage) {
      const cards=all('.entry',savedPage);
      for (const card of cards) card.hidden=!saved.has(card.dataset.path);
      const empty=cards.every(card=>card.hidden);
      savedPage.hidden=empty;
      $('#empty-saved').hidden=!empty;
    }
  }
  for (const button of all('[data-save]')) {
    button.addEventListener('click',()=>{
      const saved=savedSet(), path=button.dataset.save;
      const removing=saved.delete(path);
      if (!removing) saved.add(path);
      if (!write(saveKey,JSON.stringify([...saved]))) return;
      renderSaves();
      notify(removing?'已移出稍后读':'已加入稍后读');
      if (savedPage) ($('.entry:not([hidden]) [data-save]',savedPage) || $('#empty-saved a')).focus();
    });
  }
  renderSaves();
  window.addEventListener('pageshow',()=>{
    renderSaves();
    try {
      root.dataset.theme=localStorage.getItem('vl-theme')==='dark'?'dark':'light';
      root.dataset.size=localStorage.getItem('blog:text-size') || 'medium';
    } catch {}
  });
  window.addEventListener('storage',e=>{
    if (e.key===saveKey||!e.key) renderSaves();
    if (e.key==='vl-theme') root.dataset.theme=e.newValue==='dark'?'dark':'light';
    if (e.key==='blog:text-size') root.dataset.size=e.newValue || 'medium';
  });

  for (const dialog of all('dialog')) {
    dialog.addEventListener('click',e=>{
      if (e.target!==dialog) return;
      const area=dialog.getBoundingClientRect();
      if (e.clientX<area.left||e.clientX>area.right||e.clientY<area.top||e.clientY>area.bottom) dialog.close();
    });
  }

  const finder=$('#finder'), field=$('#query'), status=$('.search-state'), results=$('.results');
  let index=null,selected=-1,loading=false;
  const normalize=s=>s.toLowerCase().replace(/\s+/g,' ');
  function select(n) {
    const options=results.children;
    if (!options.length) return;
    options[selected]?.removeAttribute('aria-current');
    options[selected]?.setAttribute('aria-selected','false');
    selected=(n+options.length)%options.length;
    const item=options[selected];
    item.setAttribute('aria-current','true');
    item.setAttribute('aria-selected','true');
    field.setAttribute('aria-activedescendant',item.id);
    item.scrollIntoView({block:'nearest'});
  }
  function highlight(node,text,terms) {
    const value=normalize(text);
    let pos=0;
    // No user-provided regular expressions or HTML.
    while (pos<text.length) {
      const match=terms.map(t=>[value.indexOf(t,pos),t]).filter(([i])=>i>=0).sort((a,b)=>a[0]-b[0])[0];
      if (!match) break;
      const [i,t]=match;
      node.append(text.slice(pos,i));
      const mark=document.createElement('mark');
      mark.textContent=text.slice(i,i+t.length);
      node.append(mark);
      pos=i+t.length;
    }
    node.append(text.slice(pos));
  }
  function search() {
    if (!index) return;
    selected=-1;
    field.removeAttribute('aria-activedescendant');
    const terms=[...new Set(normalize(field.value).trim().split(' ').filter(Boolean))];
    let matches=[];
    for (const article of index) {
      if (!terms.every(t=>article.words.some(s=>s.includes(t)))) continue;
      const score=terms.reduce((sum,t)=>sum+[8,4,2,1][article.words.findIndex(s=>s.includes(t))],0);
      matches.push({article,score});
    }
    if (!terms.length) matches=matches.slice(0,6);
    matches.sort((a,b)=>b.score-a.score);
    status.textContent=terms.length?(matches.length?`找到 ${matches.length} 篇文章`:'没有匹配的文章，试试更短的关键词。'):'最近发布';
    results.replaceChildren();
    results.scrollTop=0;
    matches.forEach(({article:a},i)=>{
      const el=document.createElement('a');
      el.id='post-'+i;
      el.href=a.url;
      el.setAttribute('role','option');
      el.setAttribute('aria-selected','false');
      el.tabIndex=-1;
      const head=document.createElement('strong'),meta=document.createElement('span'),summary=document.createElement('p');
      highlight(head,a.title,terms);
      meta.textContent=a.day+' · '+a.tags.join(' / ');
      const term=terms.find(t=>a.words[3].includes(t)&&!a.words.slice(0,3).some(s=>s.includes(t)));
      if (term) {
        const place=a.words[3].indexOf(term);
        const start=Math.max(0,place-24),end=place+term.length+58;
        highlight(summary,(start?'…':'')+a.text.slice(start,end)+(end<a.text.length?'…':''),terms);
      } else highlight(summary,a.summary,terms);
      el.append(head,meta,summary);
      results.append(el);
    });
  }
  async function openFinder() {
    if ($('dialog[open]')) return;
    field.value='';
    finder.showModal();
    field.focus();
    if (index) return search();
    if (loading) return;
    loading=true;
    status.textContent='正在读取文章…';
    const request=new AbortController(),timer=setTimeout(()=>request.abort(),12000);
    try {
      const response=await fetch(base+'search.json',{mode:'same-origin',credentials:'omit',signal:request.signal});
      if (!response.ok) throw Error();
      const data=await response.json();
      index=data.filter(p=>typeof p.url==='string' && p.url.startsWith(base) && new URL(p.url,location.origin).origin===location.origin)
        .map(p=>({...p,words:[p.title,p.tags.join(' ')+' '+p.day,p.summary,p.text].map(normalize)}));
      search();
    } catch {
      index=null;
      status.textContent='读取文章失败，请重新打开搜索。';
    } finally {clearTimeout(timer);loading=false}
  }
  all('[data-search]').forEach(button=>button.addEventListener('click',openFinder));
  document.addEventListener('keydown',e=>{
    if (e.isComposing||e.altKey||$('dialog[open]')||e.target.closest('input,textarea,[contenteditable]')) return;
    if ((e.key==='/'&&!e.metaKey&&!e.ctrlKey)||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')) {
      e.preventDefault();
      openFinder();
    }
  });
  field.addEventListener('input',search);
  field.addEventListener('keydown',e=>{
    if (e.isComposing) return;
    if (e.key==='Escape') {
      e.preventDefault();
      finder.close();
      return;
    }
    if (!results.childElementCount) return;
    if (e.key==='Enter') {
      e.preventDefault();
      results.children[Math.max(0,selected)].click();
    }
    if (e.key==='ArrowDown'||e.key==='ArrowUp') {
      e.preventDefault();
      select(e.key==='ArrowDown'?selected+1:(selected<0?-1:selected-1));
    }
  });

  const article=$('#article');
  if (!article) return;
  $('button[data-size]').addEventListener('click',()=>{
    const size=({small:'medium',medium:'large',large:'small'})[root.dataset.size]||'large';
    root.dataset.size=size;
    if (write('blog:text-size',size)) notify(({small:'小号正文',medium:'标准正文',large:'大号正文'})[size]);
    queueUpdate();
  });

  // navigator.clipboard is unavailable on ordinary HTTP.
  async function copy(text,container) {
    try {await navigator.clipboard.writeText(text);return true} catch {}
    const previous=document.activeElement;
    const helper=document.createElement('textarea');
    helper.className='copy-helper';
    helper.readOnly=true;
    helper.value=text;
    container.append(helper);
    try {
      helper.focus({preventScroll:true});
      helper.select();
      helper.setSelectionRange(0,text.length);
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      helper.remove();
      previous?.focus({preventScroll:true});
    }
  }
  for (const button of all('[data-wrap]')) {
    button.addEventListener('click',()=>{
      const wrapped=button.closest('figure').classList.toggle('wrapped');
      button.setAttribute('aria-pressed',wrapped);
    });
  }
  for (const button of all('[data-copy]')) {
    button.addEventListener('click',async()=>{
      const code=$('code',button.closest('figure'));
      if (await copy(code.textContent,document.body)) {
        button.textContent='已复制';
        setTimeout(()=>button.textContent='复制代码',2000);
      } else {
        const range=document.createRange();
        range.selectNodeContents(code);
        const selection=window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        notify('代码已选中，请手动复制。');
      }
    });
  }
  const share=$('#share'),address=$('input',share),shareStatus=$('[role=status]',share);
  $('[data-share]').addEventListener('click',()=>{
    shareStatus.textContent='';
    share.showModal();
  });
  address.addEventListener('click',()=>address.select());
  $('[data-link]').addEventListener('click',async()=>{
    if (await copy(address.value,share)) shareStatus.textContent='链接已复制';
    else {
      address.focus();
      address.select();
      shareStatus.textContent='链接已选中，请手动复制。';
    }
  });

  const top=$('.top'),progress=$('.progress'),nav=$('.outline .toc-links');
  const links=nav ? all('a',nav) : [];
  const headings=links.map(link=>document.getElementById(decodeURIComponent(link.hash.slice(1))));
  for (const a of all('.portable a')) a.addEventListener('click',()=>a.closest('details').open=false);
  let queued=false,active=-1;
  function update() {
    queued=false;
    const area=article.getBoundingClientRect();
    const topEdge=top.offsetHeight;
    const span=area.height-window.innerHeight+topEdge;
    progress.value=span<=0?100:Math.max(0,Math.min(100,(topEdge-area.top)*100/span));
    if (!nav || !nav.offsetHeight) return;
    let i=headings.findIndex(el=>el.getBoundingClientRect().top>topEdge+36);
    i=i<0?headings.length-1:Math.max(0,i-1);
    if (progress.value===100&&span>0) i=headings.length-1;
    if (i===active) return;
    links[active]?.removeAttribute('aria-current');
    active=i;
    const link=links[active];
    link.setAttribute('aria-current','location');
    const delta=link.getBoundingClientRect().top-nav.getBoundingClientRect().top;
    if (delta<0||delta+link.offsetHeight>nav.clientHeight)
      nav.scrollTop+=delta-nav.clientHeight/3;
  }
  function queueUpdate() {
    if (queued) return;
    queued=true;
    requestAnimationFrame(update);
  }
  window.addEventListener('scroll',queueUpdate,{passive:true});
  window.addEventListener('resize',queueUpdate);
  if (window.ResizeObserver) new ResizeObserver(queueUpdate).observe(article);
  queueUpdate();
})();
