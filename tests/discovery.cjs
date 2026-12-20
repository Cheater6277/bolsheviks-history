// 检查四卷的交叉导航及支线数据，不发起网络请求。
const {loadVolume,directory,pages,atlas,worldDirectory}=require('./build-index.cjs')
const fs=require('node:fs')
const assert=require('node:assert/strict')
global.window=global
require('../data/guide.js')
require('../data/trails.js')
require('../data/directory.js')
assert.deepEqual(directory(),HISTORY_DIRECTORY,'请先运行 npm run index')
assert.deepEqual(worldDirectory(),WORLD_DOSSIERS,'请先运行 npm run index 同步别册')
const books=pages.map(loadVolume)
const groups={people:'PEOPLE',events:'EVENTS',chapters:'CHAPTERS',docs:'DOCS'}
const check=(book,key,id)=>assert.ok(book[groups[key]].some(t=>t.id===id),key+'/'+id)
const item=(type,id)=>HISTORY_DIRECTORY.find(e=>e.type===type&&String(e.id)===String(id))
const companion=atlas()
require('../data/world-cases.js')
require('../data/people-index.js')
const portraits=require('./build-index.cjs').portraits()
assert.deepEqual(LIFE_INDEX,JSON.parse(JSON.stringify(portraits)),'请先运行 npm run index 同步人物册')
const ids=new Set(LIFE_INDEX.map(p=>p.id))
assert.equal(ids.size,45)
global.LIVES=[]
for(const [,file] of fs.readFileSync('people.html','utf8').matchAll(/src="(data\/lives-\w+\.js)"/g))require('../'+file)
assert.equal(new Set(LIVES.map(p=>p.id)).size,7)
assert.equal(Object.keys(EARLY_LIVES).length,12)
for(const [id,s] of Object.entries(EARLY_LIVES)){
 assert.ok(ids.has(id)&&s.period&&s.title&&s.body.length>=2&&s.refs.length>=2,id)
 for(const ref of s.refs)assert.ok(ref.title&&new URL(ref.url).protocol.startsWith('http'),id)
}
for(const b of LIVES){
 assert.ok(ids.has(b.id)&&b.lead&&b.born&&b.died&&b.place&&b.family&&b.education&&b.interest,b.id)
 assert.ok(b.sections.length>=6&&b.chapters.every(n=>item('chapter',n)),b.id)
 assert.ok(b.ties.length>=3&&b.voice.ru&&b.voice.zh&&b.voice.note&&b.sources[b.voice.ref-1],b.id)
 for(const [id,label,note,n] of b.ties)assert.ok(ids.has(id)&&id!==b.id&&label&&note&&b.sources[n-1],id)
 for(const [name,link,note] of b.sources)assert.ok(name&&note&&/^https?:$/.test(new URL(link).protocol))
 for(const part of b.sections)assert.ok(part.title&&part.period&&part.paragraphs.length>=2&&part.refs.length&&part.refs.every(i=>b.sources[i-1]),b.id)
}
console.log('人物册',ids.size,'人',LIVES.length,'部长传',LIVES.flatMap(b=>b.sections).length,'节',LIVES.flatMap(b=>b.ties).length,'条人物关系记录')
assert.deepEqual(companion.map(c=>c.id),['rapallo','east-europe','hungary-balkans','fascism-spain','collective-security','united-states','china-japan','central-asia','iran-middle-east','culture-everyday'])
for(const c of companion){
 const d=WORLD_CASES[c.id]
 assert.ok(d.city&&d.xy.length===2&&d.title&&d.quote&&d.translation&&d.paragraphs.length===2,c.id)
 assert.ok(c.sections[d.at-1]&&c.sources[d.ref-1]&&ids.has(d.person),c.id)
 if(d.more)assert.equal(new URL(d.more[1]).protocol,'https:')
 assert.ok(c.title&&c.question&&c.lead&&c.closing&&c.sections.length>=4)
 assert.equal(c.voices.length,2)
 assert.ok(c.chapters.length&&c.chapters.every(n=>item('chapter',n)))
 for(const s of c.sections)assert.ok(s.title&&s.paragraphs.length>=2&&s.refs.length)
 for(const v of c.voices)assert.ok(v.name&&v.text)
 const used=new Set([...c.sections.flatMap(s=>s.refs),...c.voices.map(v=>v.ref)])
 assert.deepEqual(used,new Set(c.sources.map((_,i)=>i+1)),c.id)
 for(const [name,url,note] of c.sources)assert.ok(name&&new URL(url).protocol==='https:'&&note)
}
console.log('世界与苏联',companion.length,'章',companion.flatMap(c=>c.sections).length,'节',companion.flatMap(c=>c.sources).length,'条来源，引用与主线互链通过')
const know=new Set()
for(const [i,b] of books.entries()){
 for(const e of b.EVENTS)for(const k of ['people','docs'])for(const id of e[k])check(b,k,id)
 for(const p of b.PEOPLE)assert.ok(b.EVENTS.some(e=>e.people.includes(p.id)),p.id)
 for(const c of b.CHAPTERS)assert.ok(c.people.length&&c.docs.length)
 const g=HISTORY_GUIDE[i]
 check(b,'people',g.person);check(b,'events',g.event);check(b,'docs',g.doc)
 for(const no of [g.photo,...g.chapters])check(b,'chapters',no)
 assert.ok(HISTORY_TRAILS.filter(t=>t.vol===i+1).length>=4)
}
for(const path of HISTORY_PATHS){
 assert.equal(path.steps.length,4)
 path.steps.forEach(([,n,,key],i)=>{
  assert.equal(item('chapter',n).vol,i+1)
  assert.equal(item(...key.split('/')).vol,i+1)
 })
}
for(const t of HISTORY_TRAILS){
 assert.ok(!know.has(t.id));know.add(t.id)
 const b=books[t.vol-1]
 assert.ok(b.PHOTOS.some(p=>p.id===t.photo))
 for(const k in groups)for(const id of t[k])check(b,k,id)
 assert.equal(t.parts.length,3)
 for(const a of t.parts)assert.ok(a.length>=3&&a.every(Boolean))
 for(const [name,url,note] of t.refs)assert.ok(name&&/^https?:$/.test(new URL(url).protocol)&&note)
}
for(const [id,plates] of Object.entries(SIDE_VIEWS)){
 assert.ok(know.has(id))
 for(const [key,title,credit,url,dots] of plates){
  assert.ok(title&&credit&&url.startsWith('https://'))
  assert.ok(fs.statSync('assets/sides/'+key+'.jpg').size>3000)
  for(const [what,x,y,intro] of dots)assert.ok(what&&intro&&x>0&&y>0&&x<100&&y<100)
 }
}
const tracks=['birch','kalinka','razin','boat','pedlars','eyes','warsaw','tsar','internationale','dubinushka','oak','khatynka','borodino','internationale-strings']
for(const file of tracks)assert.ok(fs.statSync('assets/music/'+file+'.mp3').size>100000)
for(const [,file] of fs.readFileSync('world.html','utf8').matchAll(/src="(data\/(?:[a-z]+-)?notes\.js)"/g))require('../'+file)
const variants=new Set(HISTORY_DIRECTORY.filter(t=>t.type==='person').map(t=>t.title))
const targets=new Set([...HISTORY_DIRECTORY.filter(t=>['event','person','chapter'].includes(t.type)).map(t=>String(t.id)),...companion.map(c=>c.id),...Object.keys(NOTE_SOURCES)])
for(const [kind,names,body,...links] of READING_NOTES){
 assert.ok(kind&&names&&body.length>18&&links.length,names)
 for(const n of names.split('|')){
  assert.ok(n.length>1&&!variants.has(n),'重叠或空白的注解词头 '+n)
  variants.add(n)
 }
 for(const link of links)assert.ok(targets.has(String(link)),'注解去向无效 '+names+' → '+link)
}
for(const study of books[0].RESEARCH_READINGS){
 assert.ok(study.body.length>=2&&study.refs.length>=2)
 for(const [label,url] of study.refs)assert.ok(label&&new URL(url).protocol==='https:')
 for(const id of study.chapters)assert.ok(item('chapter',id))
}
for(const [id,t] of Object.entries(books[0].PAPER_TRAILS)){
 const curr=books[item('chapter',+id).vol-1]
 assert.ok(curr.CHAPTERS.find(c=>c.id===+id).sections[t.part])
 for(const [date,title,copy,source,url] of t.items){
  assert.ok(date&&title&&copy)
  if(url)assert.equal(new URL(url).protocol,'https:')
  else check(curr,'events',source)
 }
}
console.log(READING_NOTES.length,'条随文注解，四组研究对读、跨卷路线、支线、',tracks.length,'首音乐及',HISTORY_DIRECTORY.length,'条检索数据通过检查')
