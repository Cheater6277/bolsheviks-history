 'use strict'
function installChapters(vol,chapters,pairs,events,citations){
 window.CHAPTERS=chapters.map((c,i)=>{
  const photo='v'+vol+'-plate-'+c.id
  const label=c.id===58?'全书终章':'第 '+c.id+' 章'
  const people=PEOPLE.filter(t=>t.chapters.includes(c.id)).map(t=>t.id)
  c.sources.forEach(([title,url,note],j)=>{
   citations['p'+c.id+'n'+(j+1)]=[label+'　/　注 '+(j+1),title,url,note||'按资料题名查看所据文本，正文方括号内序号与本条对应。']
  })
  const docs=c.documents.map((d,j)=>{
   const id='v'+vol+'-'+c.id+'-'+(j+1)
   const [source,url]=c.sources[d.ref-1]
   const date=d.name.match(/\d{4}/)?.[0]||(c.id===43&&j===2?'1954':c.id===58?'论著':'回忆录')
   DOCS.push({id,date,author:d.lang+' · '+label,language:d.lang,title:d.name,ruTitle:source,ru:d.text,zh:d.zh,note:d.note,chapters:[c.id],url,source})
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
 // 事件与取材节按题名关联，原序号仅用于兼容缓存中的旧版章稿。
 const anchors=['从军队的供给名册','十二月十六日','柏林的货币','一名俘虏','十九大以后','肯吉尔','奥布宁斯克']
 const parallels=[
  [36,13,'在区市之间往返七十五天的申请','一名伤残军人请求修房。每个机关都转出了申请，七十五天究竟耽搁在哪儿？'],
  [38,20,'六百克面包的两位当事人','取走面包和丢了面包的两家人，谁能向谁主张权利？'],
  [40,22,'梅赛德斯保存下来的信','一名当年住在机场旁的女孩，怎样记得空运？'],
  [902,19,'三月十九日，莫斯科另拟一封信','停战的条件改变以前，先改了给盟友的哪句话？'],
  [903,18,'十一月二十七日，军事审判庭的会客室','到了一九五五年，家人终于等到答复。埃丝特究竟得知了哪些事实？'],
  [905,21,'谁能把一句话从墙报上划掉','从车间的墙报到中央的决议，谁有权作最后一次修改？'],
  [902,20,'让危险过去的人','战争已经停火，捷恰河沿岸的人还要等多久才敢放心用水？']
 ]
 chapters.forEach((c,pos)=>{
  const idx=c.sections.findIndex(s=>s.title.startsWith(anchors[pos]))
  if(idx>=0)events[pos][3]=idx
  const [i,n,title,question]=parallels[pos]
  c.parallel={i,n,title,question}
 })
 installChapters(5,chapters,pairs,events,citations)
 window.ESSAYS=[
 {id:'v5-wait',title:'等待的代价',tag:'时间与生存',sub:'谁能叫别人再等一个冬天？',photo:'v5-plate-38',chapters:[37,38],docs:['v5-37-1','v5-38-2'],
 lead:'生活里有两种很不同的欠债。一笔工资迟发了，账面上还有补发的数目。儿童因为吃不饱耽误了发育，下一年丰收也补不回原来那个冬天。',
 body:[
 ['有期限的承诺','复员法给城镇就业安置规定了一个月的期限，另列回村务农者的安排。这使一个到了车站的军人，有了可以掐着日子去要求兑现的根据。但先要能证明自己属于法律承认的那一类人。','把身份证明交给谁，几天能拿回来，等候期间在哪里生活，这些常被法律摘要省略的细节，实际规定一家人能把希望维持多久。','p37n4 p37n15'],
 ['没有共同的明年','计划的一个必要本领是把若干年的时间放进同一张表。要是所有资源当年吃光，来年可能既无种子又无运输。难处是，报表把人能不能等下去，当作一个已经知道的量。','若允许受影响的家庭报告哪一个条件先要失效，允许当地有权先救急，计划会遇到更多争执。它也会得到一份从仓库里永远查不到的知识。','p38n2 p38n7']]},
 {id:'v5-audit',title:'谁能修改定额',tag:'劳动与技术',sub:'从工地的工资袋到实验室的值班表',photo:'v5-plate-42',chapters:[42,43],docs:['v5-42-1','v5-43-1'],
 lead:'计量劳动需要有人知道一项工作怎样做。争论从第二步开始。测得的最快一次，为什么有资格变成下一次的最低要求？',
 body:[
 ['当速度成为工资','东柏林工地的一次定额调整，放到计件工资里，就是同样多的劳动换回多少钱的问题。管理者口中的生产率，在工人的家里会变成一笔精确的短缺。','两个角度都可以计算。只有一方能发出通知时，另一方就不得不争取让自己的计算成为一次政治讨论。','p42n1'],
 ['机器省下的时间','电子管充分预热后机器可以连续运算。由谁在夜里陪着机器，怎样核对一个可疑结果，都不在它的额定运算速度之内。','要知道这次进步使谁自由了一点，应当把程序员、值班者、检修员以及替他们照看家庭的人，一起放回计算里。','p43n1 p43n2']]}
 ]
})()
