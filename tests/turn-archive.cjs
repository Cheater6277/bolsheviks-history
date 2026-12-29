// Shared finding aid. Keep each note associated with the interpretation that cites it.
module.exports=(generate,stories,css,h)=>{
 // A deliberately selective guide. The label identifies whose words survived and how.
 const witnesses={
  '6.1':'农民投书 · 托普基村三人联名要求另办农庄',
  '6.8':'家书摘抄 · 妻子写给丈夫的信',
  '6.15':'申诉摘要 · 库贝申讲述房屋被毁的经过',
  '6.18':'家书摘抄 · 罗戈娃的儿子从军营寄来剪报',
  '7.12':'报刊节录 · 拜谢伊托夫与舅舅梅萨加利',
  '8.1':'军邮摘报 · 寄给巴拉杜林与茹科夫的家乡消息',
  '8.2':'报纸内参 · 利特维诺夫看见的换粮车队',
  '8.3':'报纸内参 · 莫斯科匿名来信谈车站上的饥民',
  '8.26':'童年回忆 · 帕夫利奇卡与母亲藏起的玉米',
  '9.1':'申诉摘要 · 木工班长斯皮里多诺夫的家产',
  '9.2':'工人回忆 · 美国焊工约翰·斯科特在钢厂的见闻',
  '9.26':'口述与回忆转引 · 薇拉和古多夫的经历',
  '10.6':'回忆录节引 · 红色普梯洛夫工厂的公开信',
  '10.9':'工人回忆 · 罗伯特·罗宾逊的续约经历',
  '10.11':'军邮摘报 · 维丘加装卸工写给兄弟的信'
 }
 const records=new Map()
 for(const book of stories)for(const [id,n] of Object.entries(book.notes)){
  const entry=records.get(n.url)||{url:n.url,source:new URL(n.url).hostname.replace(/^www\./,''),rows:[]}
  const key='data-note="'+id+'"'
  const places=book.sections.flatMap((s,j)=>s.body.includes(key)?[[j+1,s.name]]:[])
  if(book.lead.includes(key))places.unshift([0,'开篇'])
  if(!places.length)throw Error('缺失档案正文位置 '+n.label)
  entry.rows.push({...n,id,book:book.i,places,witness:witnesses[book.i+'.'+id]})
  records.set(n.url,entry)
 }
 const list=[...records.values()],local=list.filter(r=>r.source==='sorgesu.com')
 if(list.flatMap(r=>r.rows).filter(row=>row.witness).length!==Object.keys(witnesses).length)throw Error('核对家书与回忆索引')
 const options=stories.map(b=>'<option value="'+b.i+'">'+b.i+'　'+h(b.title)+'</option>').join('')
 const cards=list.map(r=>'<li data-books="'+r.rows.map(n=>n.book).join(' ')+'" data-site="'+r.source+'"><small>'+r.source+'　'+h(r.url.match(/ISTMAT-\d+/)?.[0]||r.url.match(/istmat\.org\/node\/(\d+)/)?.[1]||'')+'</small><h2><a target="_blank" rel="noopener" href="'+h(r.url)+'">'+h(r.rows[0].label)+' ↗</a></h2>'+
 r.rows.map(n=>'<div data-part="'+n.book+'">'+(n.witness?'<strong>'+h(n.witness)+'</strong>':'')+'<p>'+h(n.why)+'</p>'+n.places.map(([k,t])=>'<a href="'+n.book+'.html#'+(k?'s'+k:'start')+'">第'+n.book+'篇 · '+h(t)+' →</a>').join('')+'</div>').join('')+'</li>').join('\n')
 generate('data/turn/archive.html',`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>两辑史料索引 · 布尔什维克</title>
<style>${css}
main{max-width:880px;padding:44px 0}h1{margin:8px 0 20px}
form{display:grid;gap:12px;grid-template-columns:1.5fr 1fr;align-items:center;margin-block:30px 8px}
input,select{max-width:100%;min-width:0;font:inherit;padding:10px;background:var(--panel);color:var(--ink);border:1px solid var(--rule)}
input[type=search]{grid-column:1/-1}
label{padding:12px 0;cursor:pointer}
ol{list-style:none;padding:0}
li{border-top:1px solid var(--rule);padding:20px 0}
h2{margin:.24em 0;font-size:22px}
li strong{display:block;color:var(--red);font:600 16px/1.6 var(--sans);margin-top:12px}
li p{color:var(--dim);margin:4px 0}
li div a{display:inline-block;font-size:15px;padding:10px 16px 4px 0}
@media(max-width:650px){form{display:flex;flex-direction:column;align-items:stretch}label{padding:0}}
</style></head><body id="top">
<header><div><a class="logo" href="../../index.html"><b>★</b> 布尔什维克</a><a href="1.html#series">第一辑</a><a href="6.html#series">第二辑</a><a href="#top">页首 ↑</a></div></header>
<main><small>1927—1933　 /　 档案长篇</small><h1>两辑史料索引</h1>
<p>按链接合并为 ${list.length} 条，其中 ${local.length} 条来自苏俄历史原始文献库。点击题名查阅外站材料，点击节名回到用过这份材料的正文。书目信息可离线查看。</p>
<form hidden style="display:none"><input type="search" placeholder="查题名、机构、年份、档案编号或节名" aria-label="查找史料"><select aria-label="按篇筛选"><option value="">两辑十篇</option><option value="set1">第一辑 · 新经济政策的终局</option><option value="set2">第二辑 · 集体化、饥荒与新工人阶级</option><option value="voices">第二辑选读 · 家书、申诉与回忆</option>${options}</select><label><input type="checkbox"> 仅苏俄历史原始文献库</label></form>
<p id="voicesNote" hidden>下列十五条选读包括亲笔来信的摘抄、机关转述和事后回忆。点击节名可读中文叙述，点击题名可核对来源。</p><output aria-live="polite"></output><ol>${cards}</ol></main>
<script>
const form=document.querySelector('form'),rows=[...document.querySelectorAll('li')]
form.hidden=false
form.style.display=''
form.onsubmit=e=>e.preventDefault()
const scope=form.querySelector('select')
if(/^#(set[12]|voices)$/.test(location.hash))scope.value=location.hash.slice(1)
const chosen=(value,no,personal)=>value==='voices'?personal:!value||(value==='set1'?no<=5:value==='set2'?no>5:value===no)
function filter(){
 const [q,book,source]=form.elements
 document.getElementById('voicesNote').hidden=book.value!=='voices'
 const words=q.value.trim().toLowerCase().split(/\\s+/)
 let found=0
 for(const item of rows){
  const title=(item.querySelector('small').textContent+' '+item.querySelector('h2').textContent).toLowerCase()
  let ok=false
  for(const part of item.querySelectorAll('[data-part]')){
   const haystack=title+' '+part.textContent.toLowerCase()
   part.hidden=!chosen(book.value,part.dataset.part,!!part.querySelector('strong'))||!words.every(word=>haystack.includes(word))
   if(!part.hidden)ok=true
  }
  if(source.checked&&item.dataset.site!=='sorgesu.com')ok=false
  item.hidden=!ok
  if(ok)found++
 }
 document.querySelector('output').textContent=found?'找到 '+found+' 条材料':'未找到匹配的材料，请更换关键词或取消筛选。'
}
form.oninput=filter
scope.addEventListener('change',()=>{
 if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+(scope.value.startsWith('set')||scope.value==='voices'?'#'+scope.value:''))
})
filter()
</script></body></html>\n`)
}
