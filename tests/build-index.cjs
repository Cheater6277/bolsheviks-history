// 从各卷实际加载的数据生成小型检索目录。正文、译文和注释仍各自只有一个底本。
const fs=require('node:fs'), vm=require('node:vm')
const pages=['index.html','volume-2.html','volume-3.html','volume-4.html']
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
 return [...people.values()]
}
module.exports={loadVolume,pages,directory,atlas,worldDirectory,portraits}
if(require.main===module){
 const items=directory()
 const exportList=(name,rows)=>'window.'+name+'=[\n'+rows.map(t=>JSON.stringify(t)).join(',\n')+'\n]\n'
 fs.writeFileSync('data/directory.js','// 生成方式见 tests/build-index.cjs\n'+exportList('HISTORY_DIRECTORY',items)+exportList('WORLD_DOSSIERS',worldDirectory()))
 console.log('跨卷目录共',items.length,'条')
 const people=portraits()
 fs.writeFileSync('data/people-index.js','// 由四卷人物条目合编，运行 npm run index 更新\n'+exportList('LIFE_INDEX',people))
 console.log('人物册共',people.length,'人')
}
