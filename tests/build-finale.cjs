// 终章沿用旧书签 58，始终排在第八卷最后。正文中的旧文献号与其他章的来源键不随显示编号变化。
const fs=require('node:fs'), assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r','').trim()
const {sources:base,documents:original}=JSON.parse(read('notes/finale/texts.json'))
const links=JSON.parse(read('notes/finale/links.json'))
const [head,...blocks]=read('notes/finale/epilogue.md').split(/\n## /)
const [title,opening]=head.slice(2).trim().split('\n\n')
const cited=new Set([...read('notes/finale/epilogue.md').matchAll(/\[([\w.@]+)\]/g)].map(m=>m[1]))
const ids=new Map(),sources=[]
// 保持读原著入口和史料图解的文献键。不同版本或语种各保留一条。
for(const key of [...base.keys()].map(i=>String(i+1)).concat(Object.keys(links))){
 if(!cited.has(key))continue
 const row=base[Number(key)-1]||links[key]
 assert.ok(row[0]&&row[1],key)
 ids.set(key,sources.push(row))
}
function cite(s){
 return s.replace(/\[([^\]]+)\]/g,(_,k)=>{
  assert.ok(ids.has(k),'漏注 '+k)
  return '['+ids.get(k)+']'
 })
}
const sections=blocks.map((s,i)=>{
 const [title,...lines]=s.trim().split(/\n+/)
 assert.ok(lines.length>=4,title)
 return {title,body:lines.map(cite),...(i===17?{worktime:true}:{})}
})
assert.equal(sections.length,124)
assert.match(sections[30].title,/内战/)
assert.match(sections[40].title,/八小时/)
assert.match(sections[48].title,/先锋党/)
assert.match(sections[49].title,/女工/)
assert.match(sections[58].title,/教育先锋党/)
assert.match(sections[59].title,/军邮/)
assert.match(sections[68].title,/不再必要/)
assert.match(sections[69].title,/矿工/)
assert.match(sections[78].title,/否定/)
assert.match(sections[79].title,/资本家/)
assert.match(sections[88].title,/关门/)
assert.match(sections[89].title,/机床/)
assert.match(sections[98].title,/专家/)
assert.match(sections[99].title,/长袜/)
assert.match(sections[109].title,/股票/)
assert.match(sections[110].title,/织袜/)
assert.match(sections[111].title,/织机/)
assert.match(sections[116].title,/三个星期六/)
assert.match(sections[121].title,/已经尽力/)
assert.match(sections[123].title,/二十四小时/)
assert.ok(sections[17].title.includes('机器'))
assert.ok(sections[24].title.includes('舍维亚科夫矿'))
const documents=original.map(d=>{
 const part=d.part,ref=ids.get(String(d.ref))
 assert.ok(sections[part-1].body.some(s=>s.includes('['+ref+']')),d.name)
 return {...d,part,ref}
})
// 第八卷补订时，同一数字在本章的旧引注键和主线的现行序号中可能指向两份不同文件。
for (const [part,key,pattern] of [
 [75,'64.15',/联合声明/],
 [76,'kParty',/阿尔乔莫夫/],
 [78,'emergency91',/紧急状态委员会/],
 [78,'uaDec',/乌克兰.*独立公投/],
 [78,'66.14',/宪法监督委员会/]
]){
 const id=ids.get(key)
 assert.match(sources[id-1][0],pattern)
 assert.ok(sections[part-1].body.some(s=>s.includes('['+id+']')),key)
}
const chapter={
 id:58,date:'终章',range:'八卷回望 · 1914—1991',title,
 question:'让一个人有能力代表同志发言，和让他的同志有能力撤回委托，为什么成了两件难度悬殊的事？',
 lead:cite(opening),event:['1989.07','梅日杜列琴斯克','舍维亚科夫矿的工人大会',24],
 pair:'工人国家里的工人为什么还要自己组织起来？',
 sections,documents,sources,bookRefs:Object.fromEntries([...ids].filter(([k])=>Number(k)<38||['gotha','belief','manifesto','ryazanov','hegel575','suicide','commune','pr295','act','iron','tasks','tseT','actualFreedom','courage','plough','grandma','rsfsr18','marxFR','bolte','len02','bab99','reorg05','tan20','rZ','55','60','abolish','thOriginal','thCN','thEng','lenp','hegExp','judge50','zappear','zmean','len90','kuz91','sr1','sr3','s19draft','s30st','s39st','prog61','h148','h96','seize','mail132','unTrade','pollK','62.16','speech','postWall','factory90','kemo','partner','serg91','karMiner','ins91','wrk90','ownCapital','marxCommon','manage50','strikeYu','tamLife','ziYu','yu74','yuFund','empYu','boro','heCorp','lease89','kanRu','gp21','lenRus','grainWire','optic36','pl79','supGov','sovPl88','yuGrid','yuVote','tamPlan','hePlan','ziPlan','valMarx','len29ru','trustM','stPrice','51.6','51.13','yuPraxis','yuArt39','zyb','coopMsk','coopLaw','stock90','heMarket','speedRu','38.13','stHours','yuVek','jesAug','shipPula','polit86','inf87','budget89','wage91','badInf','ziGuilt','realm12'].includes(k)))
}
const out='// 生成来源 notes/finale，执行 npm run index\nwindow.EIGHTH.push('+JSON.stringify(chapter,null,2)+')'
const dest='data/v8/conclusion.js'
if(process.argv.includes('--check'))assert.equal(read(dest),out,'请重新生成终章')
else fs.writeFileSync(dest,out+'\n')
const size=[chapter.lead,...sections.flatMap(s=>s.body)].join('').match(/\p{Script=Han}/gu).length
console.log('全书终章',size,'汉字',sections.length,'节',sources.length,'条引注来源',documents.length,'份原文对读')
