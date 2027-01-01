// 合并本卷原稿和《档案长篇》选段，按首次出现重排本章引注。@篇.节 由标题复核。
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(p,'utf8').replaceAll('\r','').trim()
const notes=s=>Object.fromEntries(s.trim().split('\n').filter(Boolean).map(row=>{
 const [key,...fields]=row.split(' | ')
 assert.ok(/^\d+$/.test(key)&&fields.length===3,row)
 return [key,fields]
}))
const archive={}
for(const n of [44,45]){
 const parts=read('notes/turn/'+n+'.md').split('\n## ')
 archive[n]={refs:notes(parts.pop().replace(/^史料/,''))
 ,parts:parts.map(t=>t.trim().split('\n').filter(Boolean))}
}
const conclusion={}
require('node:vm').runInNewContext(read('data/v7/conclusion.js'),{window:{SEVENTH:{push:c=>conclusion.refs=Object.fromEntries(c.sources.map((s,i)=>[i+1,s]))}}})
archive[58]=conclusion
const desc=JSON.parse(read('notes/eight/records.json'))
const party=JSON.parse(read('notes/eight/party.json'))
const titleCheck={44:'1 2 四号 在本 普里 两个 四月 工厂 分掉 撤军 一九 三种 一份 寄给 第七 煤矿 部长 工资 保护 党刊',45:'通勤 一九 《共 换钞 宪法 白票 一座 八月 紧急 儿子 明斯 基辅 十月 沙波 十二 别洛 十二 报社'}
function parse(n){
 const [article,bib]=read('notes/eight/'+n+'.md').split('\n## 史料')
 const [head,...parts]=article.split(/\n(?=## |@\d+\.\d+\s)/)
 const [title,range,question,lead]=head.slice(2).split('\n').filter(Boolean)
 return {id:n,title,range,question,lead,refs:notes(bib),sections:parts.map(part=>{
  const m=part.trim().match(/^@(\d+)\.(\d+)$/)
  if(!m){
   const [title,...body]=part.trim().slice(3).split('\n').filter(Boolean)
   assert.ok(title&&body.length,part)
   return {title,body}
  }
  const [,k,j]=m
  const [title,...lines]=archive[k].parts[j]
  assert.ok(title.startsWith(titleCheck[k].split(' ')[j-1]),k+'/'+j+' '+title)
  const body=lines.map(line=>{
   if(line.startsWith('> ')){
    const [text,zh,ref]=line.slice(2).split(' | ')
    return text+'　／　'+zh+'['+ref+']'
   }
   return line
  }).map(s=>s.replace(/\[(\d+)\]/g,'['+k+'.$1]')
   .replace('三月的选票也遇上同一个难题。','到了三月，选票上遇到的也是国界问题。')
   .replace('刚刚争得选举和监督厂长权利的劳动集体','曾经参加厂内选举和监督的劳动集体')
   .replace('拉斯帕茨卡亚按行业批发价，基谢廖夫斯卡亚按结算价。','两家都是租赁企业。国家订货以内，拉斯帕茨卡亚按行业批发价，基谢廖夫斯卡亚按结算价。超过国家订货的产品，两家都可以按合同议价出售。')
   .replace('第四十一篇以来','档案长篇第四十一篇以来').replace('第十九篇写过','档案长篇第十九篇写过').replace('第二十七篇里','档案长篇第二十七篇里').replace('那年八月，作家','一九九一年八月，作家')
   .replace('在国内，给一个集体让出自己安排收入的权力，同时得过问它作了决定以后别的集体还能不能履行义务。在外交上，有一群人几乎同时把原来的问题倒了过来。','阿富汗战争给了苏联领导人一次实际的检验。'))
  return {title,body,from:[+k,+j]}
 })}
}
const out=Array.from({length:8},(_,i)=>{
 let ch=party[i]||parse(59+i)
 if(party[i]){
  ch.refs=Object.fromEntries(ch.sources.map((s,i)=>[i+1,s]))
  ch.lead+='[1]'
  ch.sections=ch.sections.map(([title,body,keys])=>{
   const p=body.split('\n').filter(Boolean)
   p[p.length-1]+=keys.split(' ').map(k=>'['+k+']').join('')
   return {title,body:p}
  })
 }
 const {id,title,range,question,refs}=ch
 const sources=[],keys=new Map()
 function get(key){
  if(!keys.has(key)){
   const [n,j]=key.split('.')
   const entry=j?archive[n].refs[j]:refs[n]
   assert.ok(entry?.[1],id+' missing source '+key)
   keys.set(key,sources.push(entry))
  }
  return keys.get(key)
 }
 const cite=s=>s.replace(/\[(\d+(?:\.\d+)?)\]/g,(_,key)=>'['+get(key)+']')
 const lead=cite(ch.lead)
 const sections=ch.sections.map(s=>({...s,body:s.body.map(cite)}))
 for(const k of Object.keys(refs))assert.ok(keys.has(k),id+' unused '+k)
 const [date,event,pair,...entries]=desc[i]
 const documents=entries.map(([key,name,text,zh,note,lang='俄文'])=>{
  assert.ok(keys.has(key),id+' document without ref '+key)
  return {ref:get(key),name,text,zh,note,lang}
 })
 const idx=sections.findIndex(s=>s.title.startsWith(event[3]))
 assert.ok(idx>=0,event[2])
 const [heading,guide,...steps]=JSON.parse(read('notes/eight/scenes.json'))[i]
 const scene=[heading,guide,...steps.map(([date,label,symbol,key,text])=>{
  assert.ok(keys.has(key),id+' scene '+key)
  return [date,label,symbol,get(key),text]
 })]
 return {id,date,range,title,question,lead,scene,event:[...event.slice(0,3),idx],pair,sections,sources,documents}
})
const file='data/v8/chapters.js'
const data='// 由 notes/eight 和档案长篇生成。npm run index\nwindow.EIGHTH='+JSON.stringify(out,null,2)+'\n'
if(process.argv.includes('--check'))assert.ok(fs.existsSync(file)&&read(file)===data.trim(),'请运行 npm run index 重新生成第八卷')
else fs.writeFileSync(file,data)
console.log('第八卷各章正文汉字数',out.map(c=>[c.lead,...c.sections.flatMap(s=>s.body)].join('').match(/\p{Script=Han}/gu).length).join(' / '))
