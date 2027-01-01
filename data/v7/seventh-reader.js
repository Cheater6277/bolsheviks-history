'use strict'
function seventhClosing(){
 return `<section class="wrap postTail"><div><small>第八卷　/　1982 — 1991</small><h2>改革与解体</h2>
 <p>一位书记被免职以后，选民还能不能把他送回会场？接班的干部逐渐学会向别处争取支持。</p>
 <a href="volume-8.html#chapter/59">莫斯科机床厂的调试工 →</a></div>${poster('v7-plate-57')}</section>`
}
function seventhCover(last){
 return `<section class="hero postHero sevenHero">
 <div class="art" aria-hidden="true"><div class="sevenStrip"><img ${bookImage('assets/v7/55.jpg','figure')} alt=""><img ${bookImage('assets/v7/52.jpg','figure')} alt=""></div><img class="sevenFace" ${bookImage('assets/v7/57.jpg','hero')} alt=""><i></i></div>
 <div class="wrap heroIn"><div class="heroText">
 <div class="kicker"><b>第七卷</b><i></i><span>1964 — 1982</span></div>
 <h1>鼎盛与停滞</h1><h2>勃列日涅夫的十八年</h2>
 <p>一名苏共中央干部听说，彼尔姆每周只在星期五凭票分肉。他想起了电视里总书记出访的盛况。能和美国平起平坐的国家，为什么越来越难办好一户人家的晚饭？</p>
 <div class="heroActions"><a class="primary" href="#chapter/${last||51}">${last?'继续阅读':'开始阅读'}${icon('next',21)}</a><button class="outline" data-action="intro">${icon('book',19)}卷首导言</button></div>
 <a class="postLast" href="volume-8.html#chapter/59">接读第八卷　改革与解体 ${icon('next',17)}</a>
 </div><a class="credit" href="#photo/v7-plate-57">${icon('photo',16)}封面拼贴 · 勃列日涅夫，1973 年 ${icon('open',13)}</a></div></section>`
}
function seventhIntro(){
 showPanel('卷首导言',`<div class="prose"><small>第七卷　/　1964 — 1982</small><h2>彼尔姆的星期五</h2>
 <p>1974 年 12 月 14 日，苏共中央国际部副部长切尔尼亚耶夫听说，彼尔姆居民一周只有星期五能凭票领一次肉。他随即想到电视里那些出访的新闻。一个人从办公室回家，路上要经过食品店。这段路，能把两种国家大事接在一起。</p>
 <p>这条日记记下了他的疑虑。翻到第 52 章，可以核对俄文原句和这一年的日期。再走进油田和农庄，看增加的外汇收入怎样变成粮食，为什么又不一定能变成肉。</p>
 <p>本卷各章在时间上重叠。可以沿着工厂的线索读第 51、53 和 57 章，也可以从乌苏里江转到美苏谈判桌，最后去喀布尔。到 1982 年，两条线上的人都在问，谁能让一项已经开始执行的决定停下来？</p>
 <a class="inlineLink" href="#doc/v7-52-1">读彼尔姆的消息 ${icon('next',17)}</a>
 <a class="inlineLink" href="#chapter/51">读柯西金的改革 ${icon('next',17)}</a>
 <a class="inlineLink" href="#chapter/57">读干部与工人的代表 ${icon('next',17)}</a></div>`)
}
function seventhNotes(){
 showPanel('第七卷的史料',`<div class="prose"><h2>当事人的数字与今天的估算</h2><p>一份电报能证明有人拒收机器，无法证明有多少工厂这样做。经济数据请留意当年公布的指标、后来编定的统计表和研究者的估算。不同口径没有拼接成同一条曲线。</p><p>珍宝岛的声明保留了双方各自的地名。阿富汗的省城和村庄数字出自一份内部报告，不能当作可精确划界的实控地图。图中的比较、试算和时间线为本站编制。</p><p>短摘译文随正文保存。点击角标核对具体版本，部分材料经由转录或英译。外部全文需联网。</p><a class="inlineLink" href="#archive">查阅本卷档案 ${icon('next',17)}</a></div>${method()}`)
}
const seventhCases={
 52:[/州委说没有肉卖|七十六公斤/,'供应　/　三个尺度','谁知道一座城市有没有肉',[
  ['星期五','彼尔姆的一条消息','一星期哪天能领肉，由企业发给谁？日记作者听到了这个说法，没有亲自去各家商店盘点。',[1]],
  ['一座州','另一个工业区的销售记录','统计能让我们看见较长时段里的变化。斯维尔德洛夫斯克州的记录仍不能给邻近的彼尔姆每一张票作证。',[13,14]],
  ['全国','产量不能折算成等候时间','全国生产的肉还要经过采购、运输、零售和单位分配。总量增加的年份，某个工人可去商店的那一小时仍可能空手而归。',[15,19]]
 ]],
 53:[/比尔森.*人事|职工委员会.*解散|斯柯达.*人事/,'比尔森　/　1969','谁决定斯柯达厂的主管人选',[
  ['3 月 31 日','委员会否决了留任建议','职工委员会撤下人事、远景规划和生产三名主管，其中人事和远景规划两个职位另行招选。',[1]],
  ['7 月','原先的决定被改变','在上级施压后，委员会同意两人任职。人事主管暂留，等待替代人选。投票机构仍在，作决定的余地缩小了。',[1]],
  ['9 月 26 日','争论被移到登记之前','候选人登记须事先同有关党组织商谈。到 11 月 11 日，委员会决定解散。',[20]]
 ]],
 54:[/机场.*疏散|北京.*疏散/,'边境与首都　/　1969','一场冲突中的三次联络',[
  ['3 月 21 日','没有接通的电话','东德驻华大使 4 月 2 日的电报记载，柯西金未能接通毛泽东。他当晚打给苏联驻华代办，表示必要时也可以同周恩来谈。',[9]],
  ['9 月 11 日','北京机场的会谈','柯西金与周恩来讨论怎样让双方部队在有争议的地段脱离接触。先让枪声停下来，并不意味着双方同意了国界的位置。',[9,13]],
  ['10 月 20 日','同一天的两手准备','边界谈判重开。此前北京要求部分老同志完成战备疏散的期限也落在这一天。谈判与备战同时发生。',[10]]
 ]],
 55:[/运载工具.*弹头|卡特.*弹头/,'欧洲　/　1979—1981','换一枚导弹，怎么算才公平',[
  ['莫斯科','数运载工具','把旧发射装置撤下，再换上新的。按件数看，替换可以不增加总数。',[20]],
  ['华盛顿','数弹头，也看射程','能机动、携带多枚弹头的 SS-20 改变了需要防备的目标。即使发射装置不增加，另一方也会认为威胁上升。',[21,22]],
  ['零点方案','从哪一天算起','苏方拆掉现役的几种中程导弹，美方放弃尚未执行的部署计划。账面上都可以归零，两方需要放弃的东西很不同。',[23]]
 ]],
 56:[/空村|房屋完好/,'内部报告　/　1981 年 11 月','喀布尔控制了多少地方',[
  ['省级城市','29 座中的 29 座','谢德罗夫转述党务顾问会议的估计，阿富汗政府掌握全部省级主要城市。条带按城市数计算。',[19],100],
  ['村庄','3.5 万座中的约 5000 座','换成村庄，报告估计约七分之一在政府手里。条带按村庄数计算，不代表人口或面积。',[19],100/7],
  ['一座空村','房屋完好，居民去了哪里','目击者能看见留下的房子，却得走到巴基斯坦的难民营，才听见居民讲述离村的理由。军事控制的统计没有告诉我们，农户敢不敢回来过冬。',[20]]
 ]],
 57:[/选票上多出来|季赫温.*选票/,'列宁格勒州　/　候选人名单','从席位到提名',[
  ['州委席位','1981 年，工人占 23.3%','按当年州委全体委员计算。五年前为 24.8%。这些比例记录委员的职业，不能说明候选人由谁提出。',[6],23.3],
  ['区委书记','22 人中有 5 人连任三届','这里只看研究者追踪的区委书记，统计他们在州委的任期。人员仍在流动，调动并不一定意味着离开干部队伍。',[6],500/22],
  ['工厂选票','1973 年多了三个姓，1975 年多了四个','季赫温两次厂党委选举，在选票上补写名单以外的人。记录没有给出他们的当选人数。这里也没有足够材料计算补写者的比例。',[6]]
 ]]
}
function seventhPanel(c,[label,title,text,refs,rate]){
 const bar=rate===undefined?'':`<div class="sevenGauge" role="img" aria-label="约 ${Math.round(rate*10)/10}%"><i style="width:${rate}%"></i></div>`
 return `<strong>${title}</strong>${bar}<p>${postText(c,text+refs.map(n=>'['+n+']').join(''))}</p>`
}
// 随正文的统计表。月额与人日均按原表显示，不能互乘反推家庭收入。
const farmMeasures=[
 ['农庄月报酬','全苏集体农庄庄员月均劳动报酬',3,1,'卢布','1965 至 1970 年，月均报酬多了 23.6 卢布。两年的平均出勤天数相同。'],
 ['全年出勤','每名庄员全年平均劳动量',1,0,'人日','1970 至 1980 年，集体生产平均每人每年多用 27 个工作日。自家菜地上的活另算。'],
 ['每日报酬','集体农庄每一人日的平均报酬',2,2,'卢布','从 1970 年到 1980 年，平均每工作一天多得 1.62 卢布。这里的人日按实际工作日计算。'],
 ['国营农场月薪','全苏国营农场职工月均工资',4,1,'卢布','1980 年，国营农场职工的平均月工资比集体农庄庄员的月均劳动报酬高 31.2 卢布。两种身份的劳动时间和计酬办法有别。']
]
function farmBars(rows,index){
 const [,label,col,digits,unit,info]=farmMeasures[index]
 // 两个月额共用一个标尺。天数和每日金额分别从零起算。
 const scale=col>=3?150:col===1?270:6
 return `<strong>${label}（${unit}）</strong><ol>${join(rows,row=>`<li><span>${row[0]}</span><span class="farmRule" aria-hidden="true"><i style="width:${100*row[col]/scale}%"></i></span><b>${row[col].toFixed(digits)}</b></li>`)}</ol><p>${info}</p>`
}
function farmChart(c,data){
 return `<aside class="farmLedger" aria-label="全苏农业劳动报酬对照">
 <small>苏联劳动统计　/　1965 — 1980</small>
 <h3>农庄的出勤与报酬</h3>
 <div class="deskTabs" role="group" aria-label="统计口径">${join(farmMeasures,([label],j)=>`<button type="button" data-farm-view="${j}" aria-pressed="${j===0}">${label}</button>`)}</div>
 <div class="farmSeries" aria-live="polite" aria-atomic="true">${farmBars(data.rows,0)}</div>
 <footer>按当年卢布计，不含自留地收入。两张月收入图共用刻度。<br>苏联国家统计委员会，1988 年，第 205 页 ${postText(c,'['+data.ref+']')}</footer>
 </aside>`
}
document.addEventListener('click',e=>{
 const button=e.target.closest('.farmLedger [data-farm-view]')
 if(!button||button.getAttribute('aria-pressed')==='true')return
 const ledger=button.closest('.farmLedger')
 const data=get('chapter',52).sections.find(s=>s.farmPay).farmPay
 for(const t of ledger.querySelectorAll('[data-farm-view]'))t.setAttribute('aria-pressed',String(t===button))
 ledger.querySelector('.farmSeries').innerHTML=farmBars(data.rows,+button.dataset.farmView)
})
function seventhExercise(c,i){
 if(c.id===51&&i===c.sections.findIndex(s=>/利别尔曼/.test(s.title)))return `<aside class="sixDesk sevenDesk" data-case="51">
 <small>《真理报》　/　1962 年的提案</small><h2>把目标报低，计奖档次会怎样变？</h2>
 <p>工厂实际资金利润率固定为 15%。拖动年度目标，在利别尔曼的例子里，超过目标的部分只计一半。${postText(c,'[2]')}</p>
 <label>上报目标 <output>10%</output><input type="range" data-target min="5" max="15" step="1" value="10" aria-label="上报的利润率目标"></label>
 <div class="deskResult" aria-live="polite">${bonusTable(10)}</div>
 <a class="inlineLink" href="#doc/v7-51-3">核对报纸上的原话 ${icon('next',16)}</a></aside>`
 const record=seventhCases[c.id]
 if(!record||c.sections.findIndex(s=>record[0].test(s.title))!==i)return ''
 const [,tag,title,parts]=record
 return `<aside class="sixDesk sevenDesk" data-case="${c.id}"><small>${tag}</small><h2>${title}</h2><div class="deskTabs" role="group" aria-label="${title}">${join(parts,([label],j)=>`<button data-view="${j}" aria-pressed="${!j}">${label}</button>`)}</div><div class="deskResult" aria-live="polite">${seventhPanel(c,parts[0])}</div></aside>`
}
function bonusTable(n){
 return `<strong>按 ${(n+15)/2}% 的档次计奖</strong><div class="sevenGauge"><i style="width:${100*n/15}%"></i><b style="width:${50*(15-n)/15}%"></b></div>
 <p>目标 ${n}%　＋　超额部分 ${15-n}% ÷ 2</p><p>这是确定计奖档次的利润率。奖金的卢布金额还要看适用的奖励表。只有 10% 和 15% 两个目标是文中的例子，其他档位按同一规则试算。</p>`
}
document.addEventListener('input',e=>{
 if(!e.target.matches('.sevenDesk [data-target]'))return
 const card=e.target.closest('.sevenDesk'),n=Number(e.target.value)
 card.querySelector('output').value=n+'%'
 card.querySelector('.deskResult').innerHTML=bonusTable(n)
})
document.addEventListener('click',e=>{
 const b=e.target.closest('.sevenDesk [data-view]')
 if(!b)return
 const card=b.closest('.sevenDesk'),n=Number(card.dataset.case)
 for(const t of card.querySelectorAll('[data-view]'))t.setAttribute('aria-pressed',String(t===b))
 card.querySelector('.deskResult').innerHTML=seventhPanel(get('chapter',n),seventhCases[n][3][+b.dataset.view])
})
