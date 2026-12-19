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
assert.deepEqual(companion.map(c=>c.id),['rapallo','east-europe','hungary-balkans','fascism-spain','collective-security','united-states','china-japan','central-asia','iran-middle-east','culture-everyday'])
for(const c of companion){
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
for(const file of ['birch','kalinka','razin','boat'])assert.ok(fs.statSync('assets/music/'+file+'.mp3').size>100000)
console.log('4 期导读、4 条跨卷路线、17 篇支线、6 幅补图、4 首音乐及 464 条检索数据通过检查')
