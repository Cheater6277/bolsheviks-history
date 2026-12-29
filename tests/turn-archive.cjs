// Shared finding aid. Keep each note associated with the interpretation that cites it.
module.exports=(generate,stories,css,h)=>{
 const records=new Map()
 for(const book of stories)for(const [id,n] of Object.entries(book.notes)){
  const entry=records.get(n.url)||{url:n.url,source:new URL(n.url).hostname.replace(/^www\./,''),rows:[]}
  const key='data-note="'+id+'"'
  const places=book.sections.flatMap((s,j)=>s.body.includes(key)?[[j+1,s.name]]:[])
  if(book.lead.includes(key))places.unshift([0,'开篇'])
  if(!places.length)throw Error('缺失档案正文位置 '+n.label)
  entry.rows.push({...n,id,book:book.i,places})
  records.set(n.url,entry)
 }
 const list=[...records.values()],local=list.filter(r=>r.source==='sorgesu.com')
 const options=stories.map(b=>'<option value="'+b.i+'">'+b.i+'　'+h(b.title)+'</option>').join('')
 const cards=list.map(r=>'<li data-books="'+r.rows.map(n=>n.book).join(' ')+'" data-site="'+r.source+'"><small>'+r.source+'　'+h(r.url.match(/ISTMAT-\d+/)?.[0]||'')+'</small><h2><a target="_blank" rel="noopener" href="'+h(r.url)+'">'+h(r.rows[0].label)+' ↗</a></h2>'+
 r.rows.map(n=>'<div data-part="'+n.book+'"><p>'+h(n.why)+'</p>'+n.places.map(([k,t])=>'<a href="'+n.book+'.html#'+(k?'s'+k:'start')+'">第'+n.book+'篇 · '+h(t)+' →</a>').join('')+'</div>').join('')+'</li>').join('\n')
 generate('data/turn/archive.html',`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>全辑史料索引 · 新经济政策的终局</title>
<style>${css}
main{max-width:880px;padding:44px 0}h1{margin:8px 0 20px}
form{display:grid;gap:12px;grid-template-columns:1.5fr 1fr;align-items:center;margin-block:30px 8px}
input,select{max-width:100%;min-width:0;font:inherit;padding:10px;background:var(--panel);color:var(--ink);border:1px solid var(--rule)}
input[type=search]{grid-column:1/-1}
label{padding:12px 0;cursor:pointer}
ol{list-style:none;padding:0}
li{border-top:1px solid var(--rule);padding:20px 0}
h2{margin:.24em 0;font-size:22px}
li p{color:var(--dim);margin:4px 0}
li div a{display:inline-block;font-size:15px;padding:10px 16px 4px 0}
@media(max-width:650px){form{display:flex;flex-direction:column;align-items:stretch}label{padding:0}}
</style></head><body id="top">
<header><div><a class="logo" href="../../index.html"><b>★</b> 布尔什维克</a><a href="1.html#series">全辑五篇</a><a href="#top">页首 ↑</a></div></header>
<main><small>1927—1930　 /　 新经济政策的终局</small><h1>全辑史料索引</h1>
<p>按链接合并为 ${list.length} 条，其中 ${local.length} 条来自苏俄历史原始文献库。点击题名查阅外站材料，点击节名回到用过这份材料的正文。书目信息可离线查看。</p>
<form hidden style="display:none"><input type="search" placeholder="查题名、机构、年份、档案编号或节名" aria-label="查找史料"><select aria-label="按篇筛选"><option value="">全辑五篇</option>${options}</select><label><input type="checkbox"> 仅苏俄历史原始文献库</label></form>
<output aria-live="polite"></output><ol>${cards}</ol></main>
<script>
const form=document.querySelector('form'),rows=[...document.querySelectorAll('li')]
form.hidden=false
form.style.display=''
form.onsubmit=e=>e.preventDefault()
function filter(){
 const [q,book,source]=form.elements
 const words=q.value.trim().toLowerCase().split(/\\s+/)
 let found=0
 for(const item of rows){
  const ok=(!book.value||item.dataset.books.split(' ').includes(book.value))&&(!source.checked||item.dataset.site==='sorgesu.com')&&words.every(word=>item.textContent.toLowerCase().includes(word))
  item.hidden=!ok
  if(ok)found++
 }
 document.querySelector('output').textContent=found?'找到 '+found+' 条材料':'未找到匹配的材料，请更换关键词或取消筛选。'
}
form.oninput=filter
filter()
</script></body></html>\n`)
}
