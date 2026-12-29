// Produce one independent, script-optional reading document per chapter.
const fs=require('node:fs')
const {loadVolume}=require('./build-index.cjs')
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r','').trim()
const h=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad=n=>('0'+n).slice(-2)
const count=s=>(s.match(/\p{Script=Han}/gu)||[]).length
const dates=['1927','1925—1928','1928','1928—1929','1929—1930','1931—1933','1928—1933','1932—1933','1931—1933','1931—1933']
const links=[14,15,15,16,18,18,20,21,19,19]
const parts=require('./turn-parts.cjs')
const sets=['新经济政策的终局','集体化、饥荒与新工人阶级']
const group=i=>i>5?1:0
const images=[['v2-protest','v2-left'],['v2-market','v2-cooperative'],['v2-rub','v2-grain'],['v2-workers','v2-dam'],['v3-exile','v3-kulak'],['v3-wagon','v3-tractor'],['v3-steppe','v3-turk'],['v3-forced','v3-odessa'],['v3-ore','v3-tent'],['v3-weaver','v3-queue']]
const stats=[
 ['米高扬向费希尔谈美国设备','从美国进口设备 · 万卢布',[['1924/25',268.5,'全年'],['1925/26',435.6,'全年'],['1926/27',1902.6,'仅头九个月']],'前两个数字是全年，第三项只到第九个月。谈话中的全年预估未列入。',20,'米高扬向美国'],
 ['冬季到货以前','7月至11月集中收购谷物 · 百万普特',[['1926 年',340.1,'其中黑麦、小麦 274.3'],['1927 年',265.8,'其中黑麦、小麦 220.5'],['1928 年',296.5,'初步统计']],'这里只计算进入集中采购体系的粮食。同期收购量少了多少，不能直接用来衡量全国减产多少。',7,'十二月一日'],
 ['第107条下的追诉','截至1928年4月的司法统计 · 人',[['富农及商人',3691],['富裕农民',601],['中农',1038],['贫农',61],['工人及职员',18],['其他',188]],'共 5,597 名被追究责任者。分类沿用司法机关的称谓，无法由此得出被判刑或获释的比例。',9,'五月的粮食'],
 ['三台新机组','第一莫斯科国家电站 · 汽轮机功率（千瓦）',[['移去三台',8000,'旧机组合计'],['单台新机',17500,'额定功率'],['装入三台',52500,'按三台相加']],'比较的是机组功率。实际能送出去多少电，还受供水、锅炉与电网的限制。',2,'大口径水管'],
 ['没收财产的去向','截至1930年6月25日已报部分 · 万卢布',[['登记估值',11136,'涉及 191,035 户'],['不可分基金',8450,'约占 75.9%']],'2,801 个区中只有 1,269 个区提供了不完整的资料。两项均不代表全苏总额。',22,'三类处置'],
 ['尼古拉耶夫的两笔粮','普加乔夫区，1931 年结算 · 公斤',[['109 个劳动日',80,'按劳动日分得'],['无劳动能力者',250,'基金补助']],'全庄450户中有95户领过这种补助。报告特意选出这一例批评分配办法，不能用它估算一般庄员的收入。',12,'尼古拉耶夫的两笔粮'],
 ['雷斯库洛夫笔下的牲畜存数','哈萨克自治共和国 · 万头',[['1928 年',3200,'报告采用的基数'],['1932 年',539.7,'参考当年二月普查']],'报告另提到地方把起点估至四千万头。总头数包括多种牲畜，减少量包括调出、宰杀、死亡等，不能折作死亡数。',16,'两笔牲畜账'],
 ['供春季田间作业的口粮贷款','1933 年 2 月 18 日决定第五条 · 万普特',[['第聂伯罗彼得罗夫斯克州',100],['敖德萨州',80],['哈尔科夫州',30],['预留机动',20]],'合计230万普特。这里只列这次批准的黑麦、玉米口粮，不含种子和马料。不能据此推定实际发放数。',21,'基辅饥民表'],
 ['平炉的砌砖工期','马格尼托哥尔斯克，1933 年 · 天',[['1号 · 六月',30],['2号 · 八月',28],['3号 · 十月',16],['4号 · 十一月',14]],'斯科特说砌砖人数相同。缺少总工时、返工和炉衬规格，不能直接换算为人均产量。',2,'砌一座平炉'],
 ['大工业里的工人和职员','苏联 · 万人',[['1928 年',309.6],['1932 年',648.1]],'工人和职员合计。两个年份的差额不能用来估计期间所有进过厂的人数。',3,'两种工人统计']
]
const extra=[
 [8,['北高加索儿童之家','1933 年 5 月报告 · 人',[['定员',15000],['实收超过',17500,'超额至少 2,500 人']],'只计已开办的儿童之家。实收人数取下限，临时需要食品援助者和新增计划不在内。',27,'离家的孩子']],
 [10,['工人和家属的肉类定量','1931 年每月每人 · 公斤',[['特殊 · 工人',4.4],['职员及家属',2.2],['第一 · 工人',2.6],['职员及家属',1.3],['第二 · 工人',1],['职员及家属',1]],'相邻两行同属一个名单。第三名单没有这项凭票供应。表为规定定量，个别工种另计。',10,'定量供应怎样']],
 [6,['叶兰区马匹存数变化','下伏尔加叶兰区 · 匹',[['1930 年',16500],['1931 年',15173],['1932 年',7432],['1933 年',3981,'3 月 1 日']],'前三年没有注明统计月日。马匹存数还包括不能上犁的马。',30,'叶兰区']],
 [7,['新收成以前能调到多少粮','1932 年 5 月哈萨克斯坦追加征购 · 吨',[['中央任务',16380,'100万普特，约数'],['地方争取',6000,'含磨粉实物征收'],['中央预列',4000,'供给平衡的预计收入']],'同时存在的三种数字，均非最终入库量。', [7,8,9],'三天里的三份电文']],
 [9,['重工业的基本建设支出','1932 年全苏重工业 · 百万卢布',[['初定',7828.8],['调整',8247.2],['实际完成',7315.5]],'同一年度的两次计划与实绩，不能当作连续三年的增长率。',7,'财政人民委员部']]
]
const cite=i=>'<sup><a href="#n'+i+'" data-note="'+i+'" aria-label="注 '+i+'">'+i+'</a></sup>'
function parse(i){
 const raw=read('notes/turn/'+i+'.md')
 const [story,bib,...err]=raw.split(/^## 史料\s*$/m)
 if(!bib||err.length)throw Error('缺少书目 '+i)
 const notes={}
 for(const line of bib.split('\n').map(l=>l.trim()).filter(Boolean)){
  const [id,label,url,why,...bad]=line.split('|').map(t=>t.trim())
  if(!/^\d+$/.test(id)||notes[id]||!why||bad.length||!/^https?:\/\//.test(url))throw Error(line)
  new URL(url)
  notes[id]={label,url,why}
 }
 const sections=[],refs=new Set()
 let title,words=0,lead=''
 const mark=t=>{if(!notes[t])throw Error('无出处 '+i+' '+t);refs.add(t);return cite(t)}
 for(const line of story.split('\n').map(l=>l.trim()).filter(Boolean)){
  if(line.startsWith('# ')){title=line.slice(2);continue}
  if(line.startsWith('## ')){sections.push({name:line.slice(3),body:'',size:0});continue}
  const s=sections.at(-1)
  if(line.startsWith('> ')){
   const [ru,zh,id,...extra]=line.slice(2).split('|').map(t=>t.trim())
   if(!ru||!zh||!id||extra.length)throw Error('俄文引文格式 '+line)
   const quote='<details class="parallel"><summary>俄文对读</summary><blockquote lang="ru">'+h(ru)+'</blockquote>'+h(zh)+mark(id)+'</details>'
   if(s)s.body+=quote
   else lead+=quote
   continue
  }
  if(/[\[\]]/.test(line.replace(/\[\d+\]/g,'')))throw Error('注释格式 '+line.slice(-70))
  const html=h(line).replace(/\[(\d+)\]/g,(_,t)=>mark(t))
  words+=count(line)
  if(!s)lead+='<p>'+html+'</p>'
  else{s.body+='<p>'+html+'</p>\n';s.size+=count(line)}
 }
 if(!title||!lead||sections.length<8||words<14000)throw Error('检查篇幅 '+i+' '+words)
 for(const k of Object.keys(notes))if(!refs.has(k))throw Error('未引用 '+i+' '+k)
 return {i,title,words,lead,sections,notes,date:dates[i-1],back:links[i-1]}
}
function graph([title,unit,values,why,ref]){
 const max=Math.max(...values.map(v=>v[1]))
 return '<figure class="chart"><h3>'+title+'</h3><small>'+unit+'</small>'+
 values.map(([label,v,n])=>'<div class="bar"><span>'+label+'</span><span class="scale"><i style="width:'+v/max*100+'%"></i></span><b>'+v.toLocaleString('en-US')+'</b>'+(n?'<small>'+n+'</small>':'')+'</div>').join('')+
 '<figcaption>'+why+[ref].flat().map(cite).join('')+'</figcaption></figure>'
}
module.exports=function build(generate){
 const stories=dates.map((_,i)=>parse(i+1))
 const photos=[2,3].flatMap(n=>loadVolume('volume-'+n+'.html').PHOTOS)
 const css=read('tests/turn.css'),js=read('tests/turn.js')
 require('./turn-archive.cjs')(generate,stories,css,h)
 const path=n=>'../../volume-'+(n<17?2:3)+'.html#chapter/'+n
 const storyLinks=current=>stories.filter(b=>group(current)===group(b.i)).map(b=>'<a href="'+b.i+'.html"'+(current===b.i?' aria-current="page"':'')+'><i>'+pad(b.i)+'</i><span>'+h(b.title)+'</span></a>').join('')
 const photo=(id,inline=false)=>{
  const p=photos.find(img=>img.id===id)
  const thumb=p.src.replace('assets/','assets/thumbs/480/').replace(/\.(jpg|png)$/i,'.webp')
  const src=fs.existsSync(thumb)?thumb:p.src
  return '<figure class="'+(inline?'plate':'hero')+'"><a href="../../'+(p.fullSrc||p.src)+'" target="_blank"><img '+(inline?'loading="lazy" ':'')+'src="../../'+src+'" alt="'+h(p.title)+'"></a><figcaption><a target="_blank" href="'+h(p.url)+'">'+h(p.title)+'　'+h(p.date)+' ↗</a>'+(inline?'<p>'+h(p.note)+'</p>':'')+'</figcaption></figure>'
 }
 const index=stories.map(b=>({i:b.i,set:sets[group(b.i)],chapters:Object.keys(parts).filter(ch=>parts[ch].includes(b.i)).map(Number),title:b.title,date:b.date,count:b.words,topics:b.sections.map(s=>s.name)}))
 generate('data/turn-index.js','window.TURN_BOOK='+JSON.stringify(index)+'\n')
 for(const b of stories){
  const {title,i,words,sections,notes,lead,date,back}=b
  const image=images[i-1],next=stories[i],second=group(i),name=sets[second]
  const graphs=new Map()
  for(const stat of [stats[i-1],...extra.filter(([no])=>no===i).map(([,stat])=>stat)]){
   const graphNo=sections.findIndex(s=>s.name.includes(stat[5]))
   if(graphNo<0||graphs.has(graphNo)||[stat[4]].flat().some(r=>!notes[r]))throw Error('检查统计表 '+i+' '+stat[5])
   graphs.set(graphNo,graph(stat))
  }
  const menu=sections.map((s,j)=>'<a href="#s'+(j+1)+'"><i>'+pad(j+1)+'</i>'+h(s.name)+'</a>').join('')
  const refs=Object.entries(notes).map(([num,n])=>'<li value="'+num+'" id="n'+num+'"><a target="_blank" rel="noopener" href="'+h(n.url)+'">'+h(n.label)+' ↗</a><p>'+h(n.why)+'</p></li>').join('')
  const prose=sections.map((s,j)=>'<section id="s'+(j+1)+'"><small>'+pad(j+1)+'　/　'+pad(sections.length)+'　　 约 '+Math.ceil(s.size/300)+' 分钟</small><h2>'+h(s.name)+'</h2>'+s.body+(graphs.get(j)||'')+(j===(graphs.has(3)?5:3)?photo(image[1],true):'')+'</section>').join('\n')
  const forward=next?next.i+'.html':path(22)
  const forwardText=next?h(next.title):'斯达汉诺夫运动与工人代表权'
  const nav='<nav class="turn"><a href="'+(i===1?path(14):i-1+'.html')+'">← '+(i===1?'第14章':'上一篇')+'</a><a href="#bibliography">资料与注释</a><a href="'+forward+'">'+(next?'下一篇':'第22章')+' →</a></nav>'
  const book=storyLinks(i)
  const summary='<strong>第 '+pad(i)+' 篇</strong>　'+date+'　·　'+words.toLocaleString('en-US')+' 字　·　约 '+Math.ceil(words/300)+' 分钟'
  generate('data/turn/'+i+'.html',`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${h(title)} · 布尔什维克</title><link rel="icon" href="../../assets/star.svg">
<style>${css}</style></head><body id="top" data-story="${i}">
<header><div><a class="logo" href="../../index.html"><b>★</b> 布尔什维克</a><a href="${path(back)}">主线 · 第${back}章</a>
<a class="tocLink" href="#contents">目录</a><button id="type" hidden>Aa <span>阅读</span></button></div><i id="progress"></i></header>
<main><div class="front"><div class="title"><small>档案长篇 · 第${second?'二':'一'}辑　/　${name}</small><h1>${h(title)}</h1><p>${summary}</p>
<a href="#start" id="continue">开始阅读 ↓</a><a href="#series">浏览五篇</a></div>${photo(image[0])}</div>
<div class="layout"><aside id="contents"><details open><summary>篇内目录</summary>${menu}<a href="#bibliography">资料与注释　${Object.keys(notes).length}</a><a href="#series">本辑五篇</a>${second?'<a href="archive.html#voices">家书、申诉与回忆</a>':''}<a href="archive.html#set${second+1}">史料索引 ↗</a></details></aside>
<article id="start">${nav}<div class="lead">${lead}</div>${prose}
<a class="next" href="${forward}"><small>${next?(i===5?'进入第二辑':'下一篇')+'　/　'+next.date:'接读　/　第三卷第22章'} →</small><b>${forwardText}</b></a>
<section id="bibliography"><h2>资料与注释</h2><a href="archive.html#set${second+1}">按人物、机构或文献检索全辑 →</a><ol>${refs}</ol></section>
<section id="series"><small>${second?'第二辑　/　1931—1933':'第一辑　/　1927—1930'}</small><h2>${name}</h2>${book}<a href="${second?1:6}.html#series">${second?'← 第一辑':'第二辑 →'}　${sets[1-second]}</a></section>${nav}</article></div></main>
<footer><a href="${path(back)}">回到第${back}章</a><a href="#top">页首 ↑</a></footer>
<dialog id="panel"><div class="panelHead"><b></b><button id="close">关闭 ×</button></div><div id="panelBody"></div></dialog>
<script>${js}</script></body></html>\n`)
 }
 if(!process.argv.includes('--check')) console.log('档案长篇',stories.map(b=>b.words).join(' / '),'汉字')
}
