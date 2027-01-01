// 纯 HTML 备用读本与交互版共用正文、节标题和注释。每卷只请求一个文件。
const {pages,loadVolume,chapterLabel}=require('./build-index.cjs')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=(href,label)=>'<a href="'+esc(href)+'">'+esc(label)+'</a>'
const sheet=n=>'book-'+n+'.html'
const anchor=id=>'#chapter-'+id
const para=s=>s.split('\n').map(p=>'<p>'+esc(p)+'</p>').join('')
// 在文字版中回读各卷时，保留无脚本、相对路径和章内定位。
const textRef=url=>url.startsWith("data/turn/")?"../"+url.slice(5):url.replace(/^(?:index|volume-(\d+))\.html#chapter\/(\d+)$/,(_,n,id)=>sheet(n||1)+anchor(id))
const row=([label,url,note])=>'<li>'+link(textRef(url),label)+(note?'<p>'+esc(note)+'</p>':'')+'</li>'
function article(c,refs){
 const old=new Map()
 // 第五卷以后的方括号是章内引注。记录每节第一次引用的位置，长注表可以回到原处。
 const annotated=c.id>=37
 const returns=new Map()
 function cited(p,part){
  if(!annotated)return para(p)
  const linked=para(p).replace(/\[(\d+)\]/g,(_,ref)=>{
   if(!c.sources[Number(ref)-1])throw Error('未找到注释 '+c.id+' / '+ref)
   if(!returns.has(ref))returns.set(ref,new Map())
   const back=returns.get(ref),id='cite-'+c.id+'-'+ref+'-'+part
   const first=!back.has(part)
   if(first)back.set(part,link('#'+id,part?'第'+part+'节':'导语'))
   return '<a class="textCite" '+(first?'id="'+id+'" ':'')+'href="#note-'+c.id+'-'+ref+'" aria-label="本章注释 '+ref+'">['+ref+']</a>'
  })
  return linked.replace(/([\u3400-\u9fff]{1,3}[。！？][”」]?)(<a class="textCite"[^>]*>\[\d+\]<\/a>)/g,'<span class="citeTail">$1$2</span>')
 }
 const lead=cited(c.lead,0)
 function citations(keys){
  return keys.split(' ').filter(Boolean).map(key=>{
   const [where,what,href,note]=refs[key]
   if(!old.has(key))old.set(key,[where+' · '+what,href,note])
   const n=[...old.keys()].indexOf(key)+1
   return link('#note-'+c.id+'-'+n,'['+n+']')
  }).join(' ')
 }
 const partId=i=>'part-'+c.id+'-'+(i+1)
 const serial=i=>String(i+1).padStart(2,'0')
 const toc=c.sections.length<4?'':'<details class="parts"><summary>本章目录　'+c.sections.length+' 节</summary>'+
  c.sections.map((s,i)=>link('#'+partId(i),serial(i)+'　'+(s.title||s[0]))).join('')+'</details>'
 const sections=c.sections.map((s,i)=>{
  const heading='<h3 id="'+partId(i)+'" data-serial="'+serial(i)+'">'+esc(s.title||s[0])+'</h3>'
  const from=(c.extracts?.[i]||[]).map(([n,j])=>link('../turn/'+n+'.html#s'+j,'选编自《档案长篇》第'+n+'篇第'+j+'节 ↗')+' · ').join('')
  if(s.body){
   const [n,j]=s.from||[]
   const article=n>=900?'第'+Math.floor(n/100)+'辑第'+n%100+'篇':'第'+n+'篇'
   const origin=n&&j?'<small>'+link('../turn/'+n+'.html#s'+j,'选编自《档案长篇》'+article+'第'+j+'节 ↗')+'</small>':''
   return heading+s.body.map(p=>cited(p,i+1)).join('')+origin
  }
  return heading+para(s[1])+para(s[2])+'<small>'+from+citations(s[3])+'</small>'
 }).join('\n')
 const lens=c.reading?'<h3>'+esc(c.reading[1])+'</h3>'+para(c.reading[2])+'<small>'+citations(c.reading[3])+'</small>':''
 const parallel=c.parallel?link('../turn/'+c.parallel.i+'.html#s'+c.parallel.n,'档案长篇对读 · '+c.parallel.title+' →'):''
 const sources=(c.sources||[...old.values()]).map((r,i)=>{
  const list=returns.get(String(i+1))
  const back=list?'<div class="citeReturn">返回 '+[...list.values()].join(' ')+'</div>':''
  // 将第七卷对读原文放回所据注目。离线时仍能查阅节录、译文和版本说明。
  const extracts=c.id>=51&&c.id<=66&&c.id!==58?c.documents.filter(d=>d.ref===i+1).map(d=>
   '<details class="textExtract"><summary>原文对读 · '+esc(d.name)+'</summary><b>'+esc(d.lang)+'</b>'+
   para(d.text)+'<b>中译</b>'+para(d.zh)+(d.note?'<small>'+esc(d.note)+'</small>':'')+'</details>'
  ).join(''):''
  return row(r).replace('<li>','<li id="note-'+c.id+'-'+(i+1)+'">').replace('</li>',extracts+back+'</li>')
 }).join('')
 return '<p class="question">'+esc(c.question)+'</p>'+lead+toc+sections+lens+parallel+
  '<details open><summary>本章资料与注释</summary><ol>'+sources+'</ol></details>'
}
module.exports=function generateText(titles,generate){
 const all=pages.map(page=>loadVolume(page))
 const parts=all.flatMap(({CHAPTERS},i)=>CHAPTERS.map(c=>({id:c.id,title:c.title,url:sheet(i+1)+anchor(c.id)})))
 const order=new Map(parts.map((p,i)=>[p.id,i]))
 const finale=parts[order.get(58)]
 const go=(index,word)=>{
  const p=parts[index]
  return p?link(p.url,p===finale?'全书终章 →':word):link('#top','本卷目录')
 }
 const css=require('node:fs').readFileSync('tests/text.css','utf8').replaceAll('\r','')
 for(const [i,{CHAPTERS,REFS}] of all.entries()){
  const [title,period]=titles[i]
  const name=title+' · 布尔什维克文字版'
  const nav=pages.map((p,j)=>link(sheet(j+1),'一二三四五六七八'[j])).join('')
  const toc=CHAPTERS.map(c=>link(anchor(c.id),(c.id===58?chapterLabel(c.id):c.id)+'　'+c.title)).join('\n')
  // 旧收藏可从第七卷直接抵达终章。旧注号和节次在重写后不再一一对应。
  const moved=i===6&&!CHAPTERS.some(c=>c.id===58)
  const redirect=moved?`<script>(function(){
 function follow(){if(/^#(?:chapter-58$|(?:note|part|cite)-58-)/.test(location.hash))location.replace('${finale.url}')}
 addEventListener('hashchange',follow)
 follow()
})()</script>`:''
  const notice=moved?'<p id="chapter-58">全书终章已移至第八卷。'+link(finale.url,'阅读《'+finale.title+'》 →')+'</p>':''
  const articles=CHAPTERS.map(c=>{
   const at=order.get(c.id)
   const turn='<nav>'+go(at-1,'← 上一章')+link('#top','目录')+go(at+1,'下一章 →')+'</nav>'
   return '<article id="chapter-'+c.id+'"><small>'+chapterLabel(c.id)+'　 /　'+esc(c.range||c.date)+'</small><h2>'+esc(c.title)+'</h2>'+turn+
    (require('./turn-parts.cjs')[c.id]||[]).map(i=>link('../turn/'+i+'.html','档案长篇 · 第'+i+'篇 →')).join('　')+
    article(c,REFS)+turn+link('../../'+pages[i]+'#chapter/'+c.id,'打开本章交互版 ↗')+'</article>'
  })
  generate('data/text/'+sheet(i+1),'<!doctype html>\n<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+name+'</title>\n'+redirect+'<style>'+css+'</style>\n<body id="top"><main><small>★　布尔什维克　 /　文字版</small><nav aria-label="切换卷次">'+nav+'</nav><h1>'+title+'</h1><b>'+period+'</b><div class="contents">'+toc+'</div>'+notice+link('../../'+pages[i],'打开交互版 ↗')+'\n'+articles.join('\n')+'</main></body></html>\n')
 }
}
