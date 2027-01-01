// 检查八卷的交叉导航及支线数据，不发起网络请求。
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
assert.equal(ids.size,82)
for(const id of ['khrushchev','brezhnev','gorbachev'])assert.ok(ids.has(id),id)
assert.equal(CROSS_PEOPLE.length,ids.size)
const extraLives=LIFE_INDEX.filter(p=>p.record)
assert.equal(extraLives.length,34)
for(const p of extraLives){
 const r=p.record
 assert.ok(fs.statSync(p.src).size>5000&&p.photoUrl.startsWith('https://')&&p.credit,p.id)
 assert.ok(r.group&&r.intro&&r.role&&r.sections.length>=3&&r.sources.length>=2,p.id)
 assert.ok(r.chapters.length&&r.chapters.every(n=>item('chapter',n))&&r.world.every(k=>companion.some(c=>c.id===k)),p.id)
 for(const [title,url,description] of r.sources)assert.ok(title&&description&&new URL(url).protocol.startsWith('http'),p.id)
 assert.ok(r.ties.length>=2,p.id)
 for(const [key,relation,article] of r.ties)assert.ok(ids.has(key)&&key!==p.id&&relation&&article,p.id+' → '+key)
 for(const section of r.sections)assert.ok(section.title&&section.period&&section.body.length&&section.body.join('').length>=90&&section.refs.length&&section.refs.every(n=>r.sources[n-1]),p.id+' / '+section.title)
}
for(const f of ['borders','empires'])require('../data/'+f+'.js')
const supplements={...BORDER_TEXT,...EMPIRE_TEXT}
assert.equal(Object.keys(supplements).length,6)
for(const [key,s] of Object.entries(supplements)){
 assert.ok(companion.some(c=>c.id===key)&&s.title&&s.paragraphs.length>=2,key)
 for(const [t,u] of [s.source,...(s.moreSources||[])])assert.ok(t&&/^https?:$/.test(new URL(u).protocol),key)
}
console.log('新编人物传记',extraLives.length,'篇',extraLives.flatMap(p=>p.record.sections).length,'节',extraLives.flatMap(p=>p.record.ties).length,'条关系，国际史补叙',Object.keys(supplements).length,'节')
global.LIVES=[]
for(const [,file] of fs.readFileSync('people.html','utf8').matchAll(/src="(data\/lives-\w+\.js)"/g))require('../'+file)
assert.equal(LIVES.length,12)
assert.equal(new Set(LIVES.map(p=>p.id)).size,12)
require('../data/international-history.js')
const article=SECOND_INTERNATIONAL
const longById=new Map(LIVES.map(b=>[b.id,b]))
for(const id of article.five){
 const b=longById.get(id)
 assert.ok(b.sections.length>=8&&b.sources.length>=12&&b.voice.lang===(id==='plekhanov'?'ru':'de'),id)
 assert.ok(b.sections.flatMap(s=>s.paragraphs).join('').length>3000,id)
 assert.ok(b.voice.after>0&&b.voice.after<=b.sections.length,id)
}
const cited=new Set()
for(const s of article.sections){
 assert.ok(s.title&&s.body.length>=3&&s.refs.length>=2)
 for(const k of s.refs)cited.add(k)
}
for(const [n,year,title,sides] of article.debates){
 assert.ok(article.sections[n-1]&&sides.length>=2&&year&&title)
 for(const [id,i,heading,body,k] of sides){
  assert.ok(longById.get(id).sections[i-1]&&heading&&body,id)
  assert.ok(article.sections[n-1].refs.includes(k),k)
 }
}
for(const [k,t,a,b,refs] of article.comparison)assert.ok(k&&t&&a&&b&&refs.split(' ').every(r=>cited.has(r)),k)
assert.deepEqual(cited,new Set(Object.keys(article.sources)))
for(const [label,link,note] of Object.values(article.sources))assert.ok(label&&note&&new URL(link).protocol==='https:',label)
console.log(article.name,article.sections.length,'节',article.debates.length,'组论战',cited.size,'条资料')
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
 assert.equal(path.steps.length,pages.length)
 path.steps.forEach(([,n,,key],i)=>{
  assert.equal(item('chapter',n).vol,i+1)
  assert.equal(item(...key.split('/')).vol,i+1)
 })
}
for(const [n,postwar] of [[5,books[4]],[6,books[5]],[7,books[6]],[8,books[7]]]){
assert.deepEqual(Array.from(postwar.CHAPTERS,c=>c.id),n===5?[37,38,39,40,41,42,43]:n===6?[44,45,46,47,48,49,50]:n===7?[51,52,53,54,55,56,57]:[59,60,61,62,63,64,65,66,58])
for(const c of postwar.CHAPTERS){
 if(n===5){
  const {i,n:part,title}=c.parallel
  const links=c.sections.flatMap(s=>s.from?[s.from]:[])
  assert.ok(links.length,'第'+c.id+'章缺少档案选编')
  for(const [id,j] of [...links,[i,part]]){
   const turn=fs.readFileSync('data/turn/'+id+'.html','utf8')
   const excerpt=turn.split('<section id="s'+j+'">')[1]?.split('</section>')[0]
   assert.ok(excerpt,'第'+c.id+'章原节链接错误 '+id+'/'+j)
   if(id===i&&j===part)assert.ok(excerpt.includes('<h2>'+title+'</h2>'),title)
  }
  const event=postwar.EVENTS.find(e=>e.chapter===c.id)
  const keyword=['复员','换币','柏林','战俘','党章','肯吉尔','汽轮'][c.id-37]
  assert.ok(event.body.join('').includes(keyword),'第'+c.id+'章事件取材节错位')
  const cited=new Set(Array.from([c.lead,...c.sections.flatMap(s=>s.body)].join('').matchAll(/\[(\d+)\]/g),m=>new URL(c.sources[+m[1]-1][1]).hostname))
  for(const domain of ['istmat.org','sorgesu.com'])assert.ok([...cited].some(host=>host===domain||host.endsWith('.'+domain)),'第'+c.id+'章缺少'+domain)
 }
 const used=new Set()
 for(const p of [c.lead,...c.sections.flatMap(s=>s.body)]){
  const links=Array.from(p.matchAll(/\[(\d+)\]/g),m=>Number(m[1]))
  // 终章以完整论证为单位，在引述和史实处标注，避免给思想实验逐句附会出处。
  if(c.id<58)assert.ok(links.length,c.id+' 缺少段落出处 '+p.slice(0,24))
  for(const n of links){
   assert.ok(postwar.REFS['p'+c.id+'n'+n],c.id+' 引注 '+n+' 无来源')
   used.add(n)
  }
 }
 if(c.id>=58){
  for(const {title,body} of c.sections)assert.ok(body.some(p=>/\[\d+\]/.test(p)),title+' 缺少本节对读依据')
  for(const doc of c.documents)for(const [title,url] of doc.more||[])assert.ok(title&&new URL(url).protocol==='https:')
 }
 assert.equal(used.size,c.sources.length,c.id+' 来源表有未使用的条目')
 for(const [name,url] of c.sources){
  assert.ok(name&&url)
  if(/^https?:/.test(url))new URL(url)
  else if(/^data\/turn\/\d+\.html(?:#s\d+)?$/.test(url)){
   const [file,part]=url.split('#')
   assert.ok(fs.existsSync(file),url)
   if(part)assert.ok(fs.readFileSync(file,'utf8').includes('<section id="'+part+'">'),url)
  }else {
   const [file,chapter]=url.split('#chapter/')
   assert.ok(fs.existsSync(file)&&pages[item('chapter',chapter).vol-1]===file,url)
  }
 }
 assert.ok(c.documents.length>=2)
 c.documents.forEach((doc,i)=>{
  const d=postwar.DOCS.find(d=>d.id===c.docs[i])
  if(c.id===58)assert.ok(c.sections[doc.part-1]?.body.some(p=>p.includes('['+doc.ref+']')),doc.name+' 缺少小节对读')
  assert.ok(doc.text&&doc.zh&&doc.note&&doc.lang&&d.url===c.sources[doc.ref-1][1],c.title)
 })
 assert.ok(fs.existsSync(postwar.PHOTOS.find(f=>f.id===c.photo).src))
}
for(const [a,b,title,guide,chapter] of postwar['VOL'+n+'_BRIDGES']){
 assert.ok(item('doc',a).vol<n&&item('doc',b).vol===n&&title&&guide)
 assert.ok(postwar.CHAPTERS.find(c=>c.id===chapter).docs.includes(b))
}
console.log('第'+n+'卷',postwar.CHAPTERS.length,'章',postwar.DOCS.length,'份文献，引注与跨卷对读通过检查')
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
require('../data/songs.js')
for(const part of ['civil','build','late','vocal'])require('../data/songs-'+part+'.js')
for(const song of SONGBOOK){
 assert.ok(song.title&&song.ru&&song.credit&&song.story&&song.year&&song.era&&song.links.length,song.id)
 for(const [,url] of song.links)assert.ok(/^https?:/.test(url),song.id+' 资料链接')
 assert.ok(song.length>0&&!song.listen,song.id+' 必须有完整的本地播放数据')
 assert.ok(song.question&&song.note&&song.cover&&song.cues.length,song.id)
 for(const [t] of song.cues)assert.ok(t>=0&&t<song.length,song.id+' 曲目标记')
 tracks.push(song.id)
}
assert.equal(new Set(SONGBOOK.map(s=>s.id)).size,SONGBOOK.length)
assert.equal(SONGBOOK.length,35)
assert.equal(tracks.length,49)
const takes=Object.entries(VOCAL_EDITIONS)
assert.equal(takes.length,14)
assert.deepEqual(fs.readdirSync('assets/vocals').filter(f=>f.endsWith('.mp3')).sort(),takes.map(([id])=>id+'.mp3').sort())
for(const [id,v] of takes){
 assert.ok(tracks.includes(id)&&v.vocal&&v.credit&&v.note&&v.links[0][1].startsWith('https://'),id)
 assert.ok(v.cues.every(([at])=>at>=0&&at<v.length),id)
}
assert.equal(new Set(tracks).size,tracks.length)
for(const file of tracks)assert.ok(fs.statSync('assets/music/'+file+'.mp3').size>100000)
const solo=fs.readdirSync('assets/piano').filter(f=>f.endsWith('.mp3'))
assert.equal(solo.length,34)
for(const file of solo)assert.ok(tracks.includes(file.slice(0,-4))&&fs.statSync('assets/piano/'+file).size>100000)
require('../data/voices.js')
assert.equal(new Set(HISTORY_VOICES.map(s=>s.id)).size,HISTORY_VOICES.length)
for(const v of HISTORY_VOICES){
 assert.ok(v.title&&v.date&&v.url&&v.credit&&v.context&&v.chapters.length,v.id)
 assert.ok(v.chapters.every(n=>Number.isInteger(n)&&n>=1&&n<=36),v.id)
 assert.ok((v.world||[]).every(key=>companion.some(c=>c.id===key)),v.id)
 if(v.src)assert.ok(v.src.startsWith('assets/voices/')&&fs.statSync(v.src).size>10000&&v.ru&&v.zh&&v.license,v.id)
}
require('../data/scenes.js')
historySceneData.addChapterScenes(books[5].CHAPTERS)
historySceneData.addChapterScenes(books[6].CHAPTERS)
historySceneData.addChapterScenes(books[7].CHAPTERS)
const {sheets,parallels}=historySceneData
const byPerson=new Map(LIVES.map(b=>[b.id,b.sections]))
const linked=new Set()
for(const [year,a,i,b,j,description] of parallels){
 assert.ok(year&&description&&byPerson.get(a)?.[i-1]&&byPerson.get(b)?.[j-1],year+' '+a+' / '+b)
 linked.add(a);linked.add(b)
}
assert.equal(linked.size,LIVES.length)
const verifySheet=(id,lookup)=>{
 const s=sheets[id]
 assert.ok(s?.title&&s.guide&&s.stages.length>1,'缺图解 '+id)
 for(const [date,title,,sources,caption] of s.stages){
  assert.ok(date&&title&&caption&&sources,'缺图注 '+id)
  for(const key of sources.split(' '))assert.ok(lookup(key),'图解出处 '+id+' / '+key)
 }
}
for(const [i,book] of books.entries()){
 const refs=book[i?'VOL'+(i+1)+'_REFS':'REFS']
 for(const c of book.CHAPTERS)verifySheet(c.id,k=>refs[k])
}
for(const c of companion)verifySheet(c.id,n=>c.sources[n-1])
console.log('图解',Object.keys(sheets).length+linked.size,'组，原声',HISTORY_VOICES.length,'项，新增曲目',SONGBOOK.length,'首')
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
assert.equal(books[0].RESEARCH_READINGS.length,books.length)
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
console.log(READING_NOTES.length,'条随文注解，八组研究对读、跨卷路线、支线、',tracks.length,'首音乐及',HISTORY_DIRECTORY.length,'条检索数据通过检查')
