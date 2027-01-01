'use strict'
function eighthCover(last){
 return `<section class="hero postHero eightHero">
 <div class="art" aria-hidden="true"><img ${bookImage('assets/turn9/t45a.jpg','hero')} alt=""><span>1991<span>МОСКВА · 20 VIII</span></span></div>
 <div class="wrap heroIn"><div class="heroText"><div class="kicker"><b>第八卷</b><i></i><span>1982 — 1991</span></div>
 <h1>改革与解体</h1><h2>谁来兑现改革的承诺</h2>
 <p>一九八九年，罢工的矿工把煤炭部长请到了广场。两年后，他们已经可以在两个政府之间挑选谈判对手。谁还付得出工资，调得动车皮？</p>
 <div class="heroActions"><a class="primary" href="#chapter/${last||59}">${last?'继续阅读':'开始阅读'}${icon('next',21)}</a><button class="outline" data-action="intro">${icon('book',19)}卷首导言</button></div>
 <a class="postLast" href="#chapter/58">全书终章　谁能以劳动者的名义作决定 ${icon('next',17)}</a>
 </div><a class="credit" href="#photo/v8-plate-65">${icon('photo',16)}莫斯科白宫附近，1991.08.20 ${icon('open',13)}</a></div></section>`
}
function eighthIntro(){
 showPanel('卷首导言',`<div class="prose"><small>第八卷　/　1982 — 1991</small><h2>矿工为什么要再选一次代表</h2>
 <p>调试工舒宁告诉安德罗波夫，干了六年，每天还要学。总书记到车间追问厂长没有讲清楚的事。八年以后，矿工还会向政府提出要求，只是他们可以另挑一个政府。</p>
 <p>要知道这个党为什么从内部瓦解，不妨从厂、矿和村子出发。提名、表决、签一份合同，哪些事一个单位办得成，哪些还得有个共同的国家？</p>
 <a class="inlineLink" href="#chapter/59">安德罗波夫　从机床厂问起 →</a>
 <a class="inlineLink" href="#chapter/60">公开化　从商店到电灯厂文化宫 →</a>
 <a class="inlineLink" href="#chapter/61">东欧剧变　从波兰村庄到柏林关卡 →</a>
 <a class="inlineLink" href="#chapter/62">工人　从贮灰场读到煤矿的转隶 →</a>
 <a class="inlineLink" href="#chapter/63">苏共　书记、候选人和退党申请 →</a>
 <a class="inlineLink" href="#chapter/64">共和国　从波罗的海人链到高加索换村 →</a>
 <a class="inlineLink" href="#chapter/65">八月政变　矿工按班次商量停工 →</a>
 <a class="inlineLink" href="#chapter/66">解体　银行、农田和劳动手册 →</a>
 <a class="inlineLink" href="data/text/book-8.html">打开第八卷文字版 →</a></div>`)
}
function eighthNotes(){
 showPanel('第八卷的史料',`<div class="prose"><h2>同一场会议，三种证据</h2>
 <p>会上提出的建议、正式文本和半年以后的执行报告，能回答的问题各不相同。报纸发表过一段问答，不能保证工人说的每句话都登上了报纸。第六十三章里登记的八十人，同最后留下来表决的八十人，未必是同一批人。</p>
 <p>各节资料列明所据版本。IstMat 和 Sorgesu 有时提供同一底本。文中有删节、重排的长篇选段，可沿节末链接核对原节和原注。</p>
 <a class="inlineLink" href="data/turn/44.html">第十二辑通读　矿工的代表走进了会场 ↗</a><a class="inlineLink" href="data/turn/45.html">第十三辑通读　联盟的最后一年 ↗</a></div>`)
}
function eighthClosing(){
 return `<section class="wrap postTail"><div><small>1914 — 1991　/　全书终章</small><h2>谁能以劳动者的名义作决定</h2><p>五十二个签名想要开成一次会，八十个留下表决的人没能作出决定。两场会议之间，隔着一个国家的生与死。</p><a href="#chapter/58">从两次会议读起 ${icon('next',20)}</a></div>${poster('v8-plate-58')}</section>`
}
const eighthPairs={
 59:['企业超员','国家银行 · 1983','能算出多少家超员企业受了罚吗？',[['342 家','平均每季适用下调标准的企业数。工资资金拨付标准还受劳动生产率任务完成情况影响。'],['3,977 家','报告列出的超员企业数，共超计划 9.2 万人。这里没有给出同一季度两份名单的交集。']]],
 61:['莫斯科该给谁发请帖','波兰议会 · 1989','谁能在 460 席的众议院组成多数？',[['选举结果','团结工会公民委员会赢得开放竞选的全部 161 席。单独离过半的 231 席还差 70 席。'],['重新结盟','统一农民党有 76 席，民主党有 27 席。三方合计 264 席。原来预留给执政联盟的席位并没有保证盟友继续支持它。']]],
 60:["名单上能添",'提名与当选','提名几个人，就能从几个人里选吗？',[['提名','提议允许列出多名候选人。上级机关还可以推荐人选。'],['当选','一张名单上能写几个人，和投票时是否真有几个人可选，需要分别查证。']]],
 62:["直接订货以后",'统计年鉴','98.6% 和 19% 各按什么算？',[['按供货额','98.6%　全国工业合同供货完成率。分母是约定供应的产品总额。'],['按企业数','19%　未完整履约的企业和联合体所占比重。一个大厂少交一件也可能在内。']]],
 63:["同一所学院",'学院会议','八十人等于八十人吗？',[['重新登记','党委安排重新登记，80 人办理。名单没有随报告公布。'],['留下表决','会议表决时剩 80 人，正反票数相同。没有证据说明这就是登记的 80 人。']]],
 64:["白票、灰票",'同一天的选票','赞成留在什么样的联盟？',[['白票','70.2%　乌克兰参加联盟公投者中的赞成比例。所问的是更新后的联邦。'],['灰票','约 80.17%　共和国问卷以乌克兰国家主权宣言为条件。两种赞成在当时可以相容。']]],
 65:["谁在替中央书记处",'州委收到密电以后','电报走了多远？',[['19 日 16 时','代理书记收到中央密电。指示要求党员协助紧急状态委员会。'],['19 日 18 时','与苏维埃主席团开会，另两位书记同企业负责人碰面。'],['20 日 9 时','党内征询仍在继续。这份报告作于事后，记不下所有参加者的想法。']]],
 66:["阿拉木图的十一份",'独联体','三份文件各决定了什么？',[['12 月 8 日','三国签协定，确认苏联停止存在。其他共和国尚未共同署名。'],['12 月 21 日','十一国在阿拉木图签议定书。各自批准的日期还要另查。'],['1993 年','一月二十二日通过宪章。独联体没有取得对成员国的超国家权力。']]]
}
// 数值和注释都取自紧邻的正文。第 64 章采用中央委员会公布的分母，不按有效票重算。
const eighthTables={
 64:['三月二十一日','1991.03.17　全联盟公投','同一批赞成票，两种分母',[
  ['按投票人数','含 2,757,817 张无效票。中央公投委员会采用这一口径。',[['参加投票',148574606]]],
  ['按在册人数','包含在册未投票者。六个共和国只在部分地方设站，在册人数不能代表全体居民。',[['列入名册',185647355]]]
 ]],
 65:['农庄开会的时间','1990.03　俄罗斯共和国','庄员每天有多少自由时间？',[
  ['工作日','女庄员的家务平均占 4 小时 09 分，男庄员为 1 小时 24 分。私人副业劳动另计。',[['女庄员',64],['男庄员',147]]],
  ['休息日','女庄员平均仍要做 7 小时 16 分家务。这里是三月抽样的日均数，不能代替农忙季的记录。',[['女庄员',192],['男庄员',334]]]
 ]]
}
function eighthTable(id,item){
 const [,label,title,variants]=item, vote=id===64
 const render=([name,value])=>{
  const ratio=vote?113512812/value:value/360
  const amount=vote?(ratio*100).toFixed(1)+'%':Math.floor(value/60)+' 小时 '+String(value%60).padStart(2,'0')+' 分'
  return `<div class="timeRow8"><span>${name}</span><strong>${amount}</strong><span class="measure8" aria-hidden="true"><i style="width:${ratio*100}%"></i></span>${vote?'<small>113,512,812 票 ／ '+value.toLocaleString('en-US')+' 人</small>':''}</div>`
 }
 return `<figure class="table8" aria-labelledby="title8-${id}"><figcaption><small>${label}</small><h3 id="title8-${id}">${title}</h3></figcaption>
 <div class="switch8" role="group" aria-label="${title}">${join(variants,([key],j)=>`<button type="button" data-table8="${j}" aria-controls="values8-${id}-${j}" aria-pressed="${j===0}">${key}</button>`)}</div>
 <div class="variants8" aria-live="polite" aria-atomic="true">${join(variants,([key,note,rows],j)=>`<div class="variant8" id="values8-${id}-${j}"${j?' hidden':''}>${join(rows,render)}<div class="note8">${note}</div></div>`)}</div>
 <small>${vote?'资料　中央公投委员会通报 · 百分比按人数计算':'家庭时间调查 · 满格为 6 小时'}</small></figure>`
}
document.addEventListener('click',e=>{
 const b=e.target.closest('.table8 [data-table8]')
 if(!b||b.getAttribute('aria-pressed')==='true')return
 const fig=b.closest('.table8')
 for(const el of fig.querySelectorAll('[data-table8]'))el.setAttribute('aria-pressed',String(el===b))
 for(const el of fig.querySelectorAll('.variant8'))el.hidden=el.id!==b.getAttribute('aria-controls')
})
function eighthExercise(c,i){
 const task=eighthPairs[c.id]
 const section=c.sections[i].title,extra=eighthTables[c.id]
 if(extra&&section.startsWith(extra[0]))return eighthTable(c.id,extra)
 if(!task||!section.startsWith(task[0]))return ''
 const [,label,q,answers]=task
 return `<aside class="evidence8" data-eighth="${c.id}"><small>${label}　/　材料对读</small><h3>${q}</h3><div role="group" aria-label="${q}">${join(answers,([key],j)=>`<button type="button" aria-pressed="${j===0}" data-evidence="${j}">${key}</button>`)}</div><p aria-live="polite">${answers[0][1]}</p></aside>`
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('.evidence8 button')
 if(!btn)return
 const box=btn.closest('.evidence8'),row=box.querySelector('p')
 for(const b of box.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===btn))
 row.textContent=eighthPairs[box.dataset.eighth][3][btn.dataset.evidence][1]
 if(row.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)row.animate([{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:180})
})
