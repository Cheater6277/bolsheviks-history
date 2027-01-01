// 独立于页面渲染，检查所有资料之间的引用。
const assert = require('node:assert/strict')
const fs = require('node:fs')
global.window = global
const second=process.argv.includes('--second')
const third=process.argv.includes('--third')
const fourth=process.argv.includes('--fourth')
assert.ok([second,third,fourth].filter(Boolean).length<=1,'一次仅校验一卷')
const volume=fourth?4:third?3:second?2:1
const first=[1,9,17,27][volume-1]
// 按各卷 HTML 实际引入的顺序加载数据，避免测试给页面补上本来缺失的依赖。
const page=volume===1?'index.html':'volume-'+volume+'.html'
const html=fs.readFileSync(page,'utf8')
for(const [,file] of html.matchAll(/<script\s+src=["'](data\/(?:v\d+\/)?[a-z]+\.js)["']/g))require('../'+file)
assert.equal(CHAPTERS[0].id,first,page+' 卷次不符')
if(volume>=1&&volume<=3){
 const text=fs.readFileSync('data/text/book-'+volume+'.html','utf8')
 for(const c of CHAPTERS){
  const {i,n,title}=c.parallel
  const turn=fs.readFileSync('data/turn/'+i+'.html','utf8')
  const section=turn.split('<section id="s'+n+'">')[1]?.split('</section>')[0]
  assert(section?.includes('<h2>'+title+'</h2>'),'第 '+c.id+' 章对读小节失配')
  const article=text.split('<article id="chapter-'+c.id+'">')[1]?.split('</article>')[0]
  assert(article?.includes('../turn/'+i+'.html#s'+n+'"'),'文字版缺少对读链接')
  for(const [pos,origins] of Object.entries(c.extracts||{})){
   assert(c.sections[pos]&&origins.length,'选编小节失配')
   for(const [num,part] of origins){
    assert(fs.readFileSync('data/turn/'+num+'.html','utf8').includes('<section id="s'+part+'">'),'档案选编原文失配')
    assert(article.includes('../turn/'+num+'.html#s'+part+'"'),'文字版缺少选编链接')
   }
  }
  const hosts=new Set()
  for(const s of c.sections){
   for(const key of s[3].split(' '))hosts.add(new URL(REFS[key][2]).hostname.replace(/^www\./,''))
  }
  for(const host of ['istmat.org','sorgesu.com'])assert(hosts.has(host),'第 '+c.id+' 章缺少 '+host+' 引注')
  for(const p of [c.lead,...c.sections.flatMap(s=>s.slice(1,3)),c.reading[2]].join('\n').split('\n')){
   const escaped=p.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
   assert(article.includes('<p>'+escaped+'</p>'),'请重建文字版，第 '+c.id+' 章 '+p.slice(0,15))
  }
 }
}
if(volume>1){
 const earlier=Array.from({length:volume-1},(_,i)=>window['VOL'+(i+1)+'_DOCS'])
 const previous=earlier.flat()
 const bridges=window['VOL'+volume+'_BRIDGES']
 const all=[...previous,...DOCS]
 assert.equal(DOCS.length,fourth?30:third?29:24)
 assert.equal(all.length,fourth?102:third?72:43)
 assert.equal(new Set(all.map(d=>d.id)).size,all.length,'跨卷文献 ID 重复')
 assert.ok(bridges.length)
 for(const [a,b,question,guide,i] of bridges) {
   check(previous,a);check(DOCS,b);check(CHAPTERS,i)
   assert.ok(question&&guide)
 }
 const review=fs.readFileSync('notes/第'+'一二三四'[volume-1]+'卷文献校勘.md','utf8')
 for(const d of DOCS){
   assert.ok(review.includes(d.id),d.id+' 未列入校勘记录')
   assert.ok(review.includes(d.url),d.id+' 校勘记录缺少 '+d.url)
   if(fourth&&d.backup)assert.ok(review.includes(d.backup),d.id+' 校勘记录缺少互校来源')
 }
 assert.deepEqual(CHAPTERS.map(c=>c.id),Array.from({length:second?8:10},(_,i)=>first+i))
 for(const [index,c] of CHAPTERS.entries()){
   assert.ok(ESSAYS.some(e=>e.chapters.includes(c.id)),'本章缺少专题 '+c.id)
   assert.ok(PAIRS[index].slice(0,2).every(d=>c.docs.includes(d)),'对读未在本章列出 '+c.id)
 }
 if(third||fourth){
   assert.equal(bridges.length,5)
   for(const [i,list] of earlier.entries()){
     assert.ok(bridges.some(([id])=>list.some(d=>d.id===id)),'跨卷对读缺少卷 '+(i+1))
   }
   if(fourth){
     assert.equal(PEOPLE.length,18)
     assert.equal(PHOTOS.length,30)
     assert.ok(EVENTS.some(t=>t.date==='1939.09.01'),'缺少欧洲战争爆发节点')
     assert.equal(EVENTS.at(-1).date,'1945.05.09')
     for(const c of CHAPTERS)for(const id of c.docs){
       assert.ok(DOCS.find(d=>d.id===id)?.chapters.includes(c.id),id+' 未回链第 '+c.id+' 章')
     }
     for(const d of DOCS){
       assert.match(d.ru,/[а-яё]/i)
       assert.match(d.zh,/[\u4e00-\u9fff]/)
       assert.ok(CHAPTERS.some(c=>c.docs.includes(d.id)),d.id+' 未在章节中选读')
     }
   }else{
     assert.equal(EVENTS[0].date,'1928.10.01')
     assert.equal(EVENTS.at(-1).date,'1939.09.01')
   }
   for(const item of [...PEOPLE,...EVENTS]){
     assert.ok(item.body.length>=2&&item.question&&item.refs?.length,item.id+' 缺正文、提问或出处')
   }
   for(const c of CHAPTERS)for(const id of c.people){
     assert.ok(PEOPLE.find(p=>p.id===id)?.chapters.includes(c.id),id+' 未回链第 '+c.id+' 章')
   }
 }
}
const hrefs = new Set()
const link = u=>{assert.match(u,/^https?:\/\//); new URL(u);hrefs.add(u)}
function check(list,id){
 assert.ok(list.some(t=>t.id===id),'找不到关联项 '+id)
}
for(const list of [PHOTOS,CHAPTERS,PEOPLE,DOCS,EVENTS,ESSAYS]){
 assert.equal(new Set(list.map(t=>t.id)).size,list.length)
 for (const t of list){
   assert.match(String(t.id),/^[a-z0-9-]+$/)
   if (t.src) assert.ok(fs.statSync(t.src).size>500,t.src)
   if (t.fullSrc)assert.ok(fs.statSync(t.fullSrc).size>fs.statSync(t.src).size)
   for(const [url] of t.related||[])link(url)
   if (t.url) link(t.url)
   if (t.backup) link(t.backup)
   if (t.photoUrl) link(t.photoUrl)
   for (const r of t.refs||[]) {assert.ok(r.title);link(r.url)}
   for (const id of t.chapters||[]) check(CHAPTERS,id)
   for (const id of t.docs||[]) check(DOCS,id)
   for (const id of t.people||[]) check(PEOPLE,id)
   for (const photo of [t.photo,t.other].filter(Boolean))check(PHOTOS,photo)
 }
}
for (const c of CHAPTERS) {
 assert.ok(EVENTS.filter(t=>t.chapter===c.id).length>=2)
 assert.equal(c.lens.length,4)
}
EVENTS.forEach((t,i)=>{
 check(CHAPTERS,t.chapter)
 assert.match(t.date,/^19\d\d\.\d\d\.\d\d$/)
 const iso=t.date.replaceAll('.','-')
 assert.equal(new Date(iso).toISOString().slice(0,10),iso,t.id+' 日期不合法')
 if(i)assert.ok(t.date>=EVENTS[i-1].date,t.id+' 事件顺序有误')
})
for(const t of [...CHAPTERS,...ESSAYS]){
 const paras=[...(t.sections||t.body)]
 if(t.reading)paras.push(t.reading)
 for(const p of paras)for(const k of p.at(-1).split(' '))assert.ok(REFS[k],k)
}
for(const t of DOCS)assert.ok(t.ru&&t.zh&&t.source&&t.note&&t.ruTitle)
Object.values(REFS).forEach(r=>link(r[2]))

assert.equal(PAIRS.length,CHAPTERS.length)
for(const [a,b,question,guidance] of PAIRS) {
 check(DOCS,a);check(DOCS,b)
 assert.notEqual(a,b)
 assert.ok(question&&guidance)
}
console.log(CHAPTERS.length,'章 /', ESSAYS.length,'专题 /',PEOPLE.length,'人 /',EVENTS.length,'事件 /',DOCS.length,'份文献 /',PHOTOS.length,'项图片资料 /',hrefs.size,'个不同的外链，结构检查通过')
