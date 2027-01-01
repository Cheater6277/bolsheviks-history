// 从各卷实际加载的数据生成小型检索目录。正文、译文和注释仍各自只有一个底本。
const fs=require('node:fs'), vm=require('node:vm')
const pages=['index.html','volume-2.html','volume-3.html','volume-4.html','volume-5.html','volume-6.html','volume-7.html','volume-8.html']
// 章号也是旧书签的永久编号。卷内先后以 CHAPTERS 数组为准。
const chapterLabel=id=>id===58?'全书终章':'第 '+id+' 章'
function loadVolume(page){
 const ctx=vm.createContext({})
 ctx.window=ctx
 const html=fs.readFileSync(page,'utf8')
 for(const [,file] of html.matchAll(/<script src="(data\/(?:v\d+\/)?\w+\.js)"/g)){
  if(!['data/trails.js','data/guide.js','data/directory.js','data/voices.js','data/scenes.js','data/songs.js'].includes(file))vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file})
 }
 return ctx
}
function directory(){
 const items=[]
 for(const [index,page] of pages.entries()){
  const data=loadVolume(page)
  for(const [type,group] of Object.entries({chapter:'CHAPTERS',event:'EVENTS',person:'PEOPLE',essay:'ESSAYS',doc:'DOCS',photo:'PHOTOS'})){
   for(const t of data[group]){
    const {id}=t
    const item={vol:index+1,type,id,title:t.name||t.title}
    if(t.date||t.years)item.date=t.date||t.years
    if(type==='photo')item.src=t.src
    if(type==='person')Object.assign(item,{full:t.full,intro:t.body[0],src:t.src,ru:t.ru,question:t.question,role:t.role})
    if(type==='chapter')Object.assign(item,{src:data.PHOTOS.find(p=>p.id===t.photo).src,question:t.question})
    if(type==='chapter'&&id===58)item.label=chapterLabel(id)
    if(type==='event')Object.assign(item,{place:t.place,chapter:t.chapter})
    if(type==='doc')Object.assign(item,{author:t.author})
    items.push(item)
   }
  }
 }
 return items
}
function atlas(){
 const ctx=vm.createContext({ATLAS:[]})
 ctx.window=ctx
 for(const [,file] of fs.readFileSync('world.html','utf8').matchAll(/<script src="(data\/atlas-[a-z]+\.js)"/g)){
  if(file==='data/atlas-notes.js')continue
  vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file})
 }
 return JSON.parse(JSON.stringify(ctx.ATLAS))
}
function worldDirectory(){
 return atlas().map(({id,title,region,period,chapters,question,sections},i)=>({
  id,title,region,date:period,chapters,question,order:i+1,topic:region,headings:sections.map(s=>s.title)
 }))
}
function portraits(){
 const people=new Map()
 for(const [index,page] of pages.entries()){
  for(const person of loadVolume(page).PEOPLE){
   const id=person.id.replace(/^v\d-/,'')
   if(!people.has(id)){
    const {name,full,ru,years,src,photoUrl,credit}=person
    people.set(id,{id,name,full,ru,years,src,photoUrl,credit,profiles:[]})
   }
   const p=people.get(id)
   if(p.name!==person.name)throw Error('人物编号冲突 '+id)
   const {role,chapters,question,body,refs}=person
   p.profiles.push({id:person.id,vol:index+1,role,chapters,question,body,refs})
  }
 }
 const images=JSON.parse(fs.readFileSync('data/portrait-images.json','utf8'))
 const ctx=vm.createContext({PORTRAITS:[]})
 ctx.window=ctx
 for(const file of fs.readdirSync('data').filter(f=>/^portraits-[a-z]+\.js$/.test(f)).sort()){
  vm.runInContext(fs.readFileSync('data/'+file,'utf8'),ctx,{filename:file})
 }
 for(const record of JSON.parse(JSON.stringify(ctx.PORTRAITS))){
  const {id,name,full,ru,years,...extra}=record
  delete extra.wiki
  if(!people.has(id))people.set(id,{id,name,full,ru,years,...images[id],profiles:[]})
  const p=people.get(id)
  if(p.record||!p.src)throw Error('重名或缺少人物配图 '+id)
  p.record=extra
 }
 const keys=[
  ['plekhanov martov dan','俄国社会民主工党 俄国社民党 孟什维克 火星报'],
  ['bernstein kautsky luxemburg liebknecht ebert','德国社会民主党 德国社民党 SPD 第二国际'],
  ['luxemburg liebknecht','斯巴达克同盟 斯巴达克党 德国共产党 KPD'],
  ['wilhelm hindenburg ludendorff','德意志帝国 德皇 德国皇帝'],
  ['tojo hirohito matsuoka','日本军国主义 日本法西斯 日本帝国'],
  ['hitler ribbentrop','德国法西斯 纳粹党 纳粹德国'],
  ['stakhanov vinogradova angelina petrov','斯达汉诺夫运动 斯塔汉诺夫运动 基层干部'],
  ['chapaev pavlov afanasiev','基层军官 士官 红军'],
  ['chapaev','夏伯阳 恰巴耶夫'],['pilsudski','皮尔苏德斯基'],['paasikivi','帕西基维']
 ]
 for(const p of people.values())if(p.record)p.record.keywords=keys.filter(([ids])=>ids.split(' ').includes(p.id)).map(t=>t[1]).join(' ')
 return [...people.values()]
}
module.exports={loadVolume,pages,directory,atlas,worldDirectory,portraits,chapterLabel}
if(require.main===module){
 const items=directory(),people=portraits()
 const links=people.map(({id,name,full,ru,years,src,imageLabel,record,profiles})=>({id,name,full,ru,years,src,imageLabel,role:record?.role||profiles[0].role,...(record?{intro:record.intro,keywords:record.keywords,chapters:record.chapters,world:record.world,group:record.group,headings:record.sections.map(s=>s.title)}:{})}))
 const exportList=(name,rows)=>'window.'+name+'=[\n'+rows.map(t=>JSON.stringify(t)).join(',\n')+'\n]\n'
 fs.writeFileSync('data/directory.js','// 生成方式见 tests/build-index.cjs\n'+exportList('HISTORY_DIRECTORY',items)+exportList('WORLD_DOSSIERS',worldDirectory())+exportList('CROSS_PEOPLE',links))
 console.log('跨卷目录共',items.length,'条')
 fs.writeFileSync('data/people-index.js','// 由五卷及独立人物传记合编，运行 npm run index 更新\n'+exportList('LIFE_INDEX',people))
 console.log('人物册共',people.length,'人')
}
