 'use strict'
function installChapters(vol,chapters,pairs,events,citations){
 window.CHAPTERS=chapters.map((c,i)=>{
  const photo='v'+vol+'-plate-'+c.id
  const people=PEOPLE.filter(t=>t.chapters.includes(c.id)).map(t=>t.id)
  c.sources.forEach(([title,url,note],j)=>{
   citations['p'+c.id+'n'+(j+1)]=['第 '+c.id+' 章　/　注 '+(j+1),title,url,note||'按资料题名查看所据文本，正文方括号内序号与本条对应。']
  })
  const docs=c.documents.map((d,j)=>{
   const id='v'+vol+'-'+c.id+'-'+(j+1)
   const [source,url]=c.sources[d.ref-1]
   const date=d.name.match(/\d{4}/)?.[0]||(c.id===43&&j===2?'1954':'回忆录')
   DOCS.push({id,date,author:d.lang+' · 第 '+c.id+' 章',language:d.lang,title:d.name,ruTitle:source,ru:d.text,zh:d.zh,note:d.note,chapters:[c.id],url,source})
   return id
  })
  PAIRS.push([docs[0],docs[1],pairs[i],c.question])
  return {...c,people,photo,docs}
 })
 window.EVENTS=events.map(([date,place,title,idx],i)=>{
  const c=CHAPTERS[i],section=c.sections[idx],index=new Set()
  const body=section.body.map(p=>p.replace(/\[(\d+)\]/g,(_,n)=>{index.add(+n);return ''}))
  const refs=Array.from(index,n=>{const [title,url]=c.sources[n-1];return {title,url}})
  return {id:'v'+vol+'-event-'+c.id,date,place,title,chapter:c.id,people:c.people,photo:c.photo,question:section.title,body,refs,docs:c.docs}
 }).sort((a,b)=>a.date.localeCompare(b.date))
}
;(()=>{
 const chapters=window.POSTWAR.slice().sort((a,b)=>a.id-b.id)
 const citations={}
 for(const key of ['sorge','body','hegel','lacan','zizek','repeat'])citations[key]=window.VOL4_REFS[key]
 window.VOL1_DOCS=window.DOCS
 window.PHOTOS=window.VOL5_PHOTOS.slice(0,7)
 window.PEOPLE=window.VOL5_PEOPLE.map(p=>({...p,chapters:p.chapters.filter(n=>n<44)})).filter(p=>p.chapters.length)
 window.VOL5_DOCS=window.DOCS=[]
 window.PAIRS=[]
 window.REFS=window.VOL5_REFS=citations
 const pairs=[
 '法律许诺的工作，谁能实际领到？','计划与粮食部的报告怎样面对歉收？','布拉格和贝尔格莱德能拒绝什么？','莫斯科和华盛顿各为谁设下条件？',
 '作家和经济学家如何回应批评？','停止惩罚与撤回定额有多难？','什么算作机器第一次工作？']
 window.VOL5_BRIDGES=[
  ['v4-letter','v5-37-2','战争中的家书与复员后的申诉','士兵能向家里要什么？伤残军人又能向国家要什么？把两封信的收件人和结尾放在一起读。',37],
  ['v3-exit','v5-38-2','两次粮荒，粮食和人如何流动','对照迁移限制与征购报告。文件作者掌握的是人口的去向，还是能调动的粮食？',38],
  ['v2-letter','v5-41-2','两位领导人晚年的政治顾虑','一位在谈领导层的矛盾，一位在讨论经济规律。留意两种争论各自能有哪些人参与。',41],
  ['v3-speed','v5-42-1','工业速度和工人的劳动定额','把全国要赶上的年数换算成建筑工需要多干的活。两份记录跨越了国界，计算成本的人也随之改变。',42],
 ]
 const events=[
 ['1945.06.23','莫斯科','第一批复员的法律保障',1],
 ['1947.12.16','苏联各地','货币改革与取消配给制',5],
 ['1948.06','柏林','封锁西柏林与空运',3],
 ['1953.07.27','板门店','朝鲜停战与俘虏遣返',5],
 ['1952.10','莫斯科','苏共十九大与中央领导机构改组',5],
 ['1954.05—06','肯吉尔','特别营囚犯的抗争',5],
 ['1954.06','奥布宁斯克','核电站的第一股蒸汽',2],
 ]
 installChapters(5,chapters,pairs,events,citations)
 window.ESSAYS=[
 {id:'v5-wait',title:'等待的代价',tag:'时间与生存',sub:'谁能叫别人再等一个冬天？',photo:'v5-plate-38',chapters:[37,38],docs:['v5-37-1','v5-38-2'],
 lead:'生活里有两种很不同的欠债。一笔工资迟发了，账面上还有补发的数目。儿童因为吃不饱耽误了发育，下一年丰收也补不回原来那个冬天。',
 body:[
 ['有期限的承诺','复员法给地方安排工作的义务规定了期限。这使一个到了车站的军人，有了可以掐着日子去要求兑现的根据。但先要能证明自己属于法律承认的那一类人。','把身份证明交给谁，几天能拿回来，等候期间在哪里生活，这些常被法律摘要省略的细节，实际规定一家人能把希望维持多久。','p37n4 p37n15'],
 ['没有共同的明年','计划的一个必要本领是把若干年的时间放进同一张表。要是所有资源当年吃光，来年可能既无种子又无运输。难处是，报表把人能不能等下去，当作一个已经知道的量。','若允许受影响的家庭报告哪一个条件先要失效，允许当地有权先救急，计划会遇到更多争执。它也会得到一份从仓库里永远查不到的知识。','p38n2 p38n7']]},
 {id:'v5-audit',title:'谁能修改定额',tag:'劳动与技术',sub:'从工地的工资袋到实验室的值班表',photo:'v5-plate-42',chapters:[42,43],docs:['v5-42-1','v5-43-1'],
 lead:'计量劳动需要有人知道一项工作怎样做。争论从第二步开始。测得的最快一次，为什么有资格变成下一次的最低要求？',
 body:[
 ['当速度成为工资','东柏林工地的一次定额调整，放到计件工资里，就是同样多的劳动换回多少钱的问题。管理者口中的生产率，在工人的家里会变成一笔精确的短缺。','两个角度都可以计算。只有一方能发出通知时，另一方就不得不争取让自己的计算成为一次政治讨论。','p42n1'],
 ['机器省下的时间','电子管充分预热后机器可以连续运算。由谁在夜里陪着机器，怎样核对一个可疑结果，都不在它的额定运算速度之内。','要知道这次进步使谁自由了一点，应当把程序员、值班者、检修员以及替他们照看家庭的人，一起放回计算里。','p43n1 p43n2']]}
 ]
})()
