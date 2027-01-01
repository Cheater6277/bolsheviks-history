'use strict'
function seventhClosing(){
 return `<section class="wrap postTail"><div><small>1914 — 1991　/　哲学终章</small><h2>谁有权代表劳动者</h2>
 <p>1941 年，十一名职工没等到厂车，十三人在控告书上签了名。到了 1989 年，五百多名矿工联名写信，只有五十名工人获邀参加工人大会。谁能把同伴的遭遇说出来，又有权替同伴作决定？</p>
 <a href="#chapter/58">从两张名单读起 ${icon('next',20)}</a><a class="inlineLink" href="volume-8.html">接读第八卷　改革与解体 →</a></div>${poster('v7-plate-58')}</section>`
}
function closingLinks(list){
 return `<div class="closingLinks">${join(list,([title,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ${icon('open',13)}</a>`)}</div>`
}
function closingGuide(c){
 const paths=[[1,'第四六八厂的两张名单'],[5,'一个工人国家要重新招募工人'],[9,'谁把命令署在斯大林名下'],[12,'矿工退出了工人大会'],[13,'三月的多数，十二月的多数'],[17,'格里申娜可以不签字']]
 const ref=n=>c.sources[n-1][1],mp=n=>ref(10).split('#')[0]+'#page='+n
 const books=[
  ['梅洛庞蒂《辩证法的历险》','从布列斯特的争论开始。第二章问演说者为何也鼓掌。第四章追到少数派服从的限度，第五章让工人干脆缺席。读到尾声，再回序言，看看批判掌权以后能否批判自身。页码依 1955 年法文版。',[
   ['序言全文',ref(29)],['第二章 · 77 页',ref(12)],['第四章 · 116 页',ref(10)],['第五章 · 167 页',ref(37)],['尾声 · 301 页',mp(210)],['结尾 · 337 页',ref(11)],['法文全书目录',ref(10).replace(/\.pdf#.*/,'.html')],['英译本借阅','https://archive.org/details/adventuresofdial00merl']]],
  ['梅洛庞蒂《知觉现象学》','第三部第三章〈自由〉。从 506 页起读雇农和佃农的遭遇，再看作者为什么要写俄国农民在 1917 年能够看见多远。',[['法文 · 自由',ref(4)]]],
  ['列宁的工会争论','先看争论中的即席发言，再看订正，最后读新经济政策下的提纲草案。把第三条一直读到第九条，留意哪一级组织有最后裁决权。',[['1920 · 发言',ref(2)],['中文全篇',c.documents[1].more[0][1]],['1921 · 订正',ref(36)],['1922 · 草案',ref(3)],['中文全篇',c.documents[2].more[0][1]]]],
  ['黑格尔与齐泽克《绝对反冲》','对读《逻辑学》俄译本第 21 页和《绝对反冲》导论开头。回到《精神现象学》第六章，读绝对自由怎样在政府的行动里变成一派。',[['本质论 · 俄译',ref(5)],['英文导论',ref(6)],...c.documents[11].more,['精神现象学 · 俄译',ref(15)]]],
  ['齐泽克《意识形态的崇高客体》','循英文版 164、196、225 页，读“人民”的循环定义、被告的忠诚，再读反官僚的要求如何被官僚接过去。',[['第四章',ref(13)],...c.documents[10].more]],
  ['拉康第十六研讨班与齐泽克《剩余享乐》','拉康的两次授课分别讲放弃享乐与阶级意识。齐泽克的英文试读本在序曲第 5—6 页讨论克制带来的满足。',[['1968 年 11 月 13 日',ref(17)],['1969 年 2 月 12 日',ref(14)],['《剩余享乐》试读',ref(18)]]]
 ]
 return `<aside class="closingGuide" aria-label="终章阅读路径">
 <details><summary>从哪一节读起</summary>
 <div>${join(paths,([i,name])=>`<button data-hop="[data-endpart='${i}']"><span>${pad(i)}</span>${name}${icon('down',15)}</button>`)}</div>
 </details>
 <p><a class="inlineLink" href="volume-8.html#chapter/59">接读第八卷　1982—1991 →</a>本章回读十三辑中的档案与口述。要先了解联盟解体的经过，可从<a class="inlineLink" href="data/turn/45.html">第十三辑通读篇《联盟的最后一年》 ${icon('next',14)}</a>读起。</p></aside>
 <details class="closingShelf"><summary>${icon('book',19)} 读原著 <span>版本与章节定位</span>${icon('down',16)}</summary>
 <p>节末的摘译与导读可以离线阅读。以下链接打开原著，部分站点可能要求验证或登录。若电子本未自动跳页，可按所列纸本页码查找。</p>
 ${join(books,([name,desc,links])=>`<section><strong>${name}</strong><p>${desc}</p>${closingLinks(links)}</section>`)}
 </details>`
}
function closingTexts(c,i){
 const docs=c.documents.map((d,j)=>({...d,key:c.docs[j]})).filter(d=>d.part===i+1)
 const lang={'法文':'fr','俄文':'ru','俄文转引':'ru','英文':'en'}
 return docs.length?`<div class="closingTexts">${join(docs,d=>`
 <details class="closeReading"><summary><b>对读</b><span>${esc(d.name)}</span>${icon('down',16)}</summary>
 <div><small>${esc(d.lang)}摘录</small><blockquote lang="${lang[d.lang]||'und'}">${esc(d.text)}</blockquote>
 <small>中文摘译</small><blockquote>${esc(d.zh)}</blockquote><p>${esc(d.note)}</p>
 ${closingLinks([[d.ref===18?'英文试读':'打开所据文本',c.sources[d.ref-1][1]],...(d.more||[])])}
 <a href="#doc/${d.key}">在文献册中对读 ${icon('book',14)}</a></div>
 </details>`)}</div>`:''
}

function seventhCover(last){
 return `<section class="hero postHero sevenHero">
 <div class="art" aria-hidden="true"><div class="sevenStrip"><img ${bookImage('assets/v7/55.jpg','figure')} alt=""><img ${bookImage('assets/v7/52.jpg','figure')} alt=""></div><img class="sevenFace" ${bookImage('assets/v7/57.jpg','hero')} alt=""><i></i></div>
 <div class="wrap heroIn"><div class="heroText">
 <div class="kicker"><b>第七卷</b><i></i><span>1964 — 1982</span></div>
 <h1>鼎盛与停滞</h1><h2>勃列日涅夫的十八年</h2>
 <p>一名苏共中央干部听说，彼尔姆每周只在星期五凭票分肉。他想起了电视里总书记出访的盛况。能和美国平起平坐的国家，为什么越来越难办好一户人家的晚饭？</p>
 <div class="heroActions"><a class="primary" href="#chapter/${last||51}">${last?'继续阅读':'开始阅读'}${icon('next',21)}</a><button class="outline" data-action="intro">${icon('book',19)}卷首导言</button></div>
 <a class="postLast" href="#chapter/58">哲学终章　谁有权代表劳动者 ${icon('next',17)}</a>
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
 52:[4,'供应　/　三个尺度','谁知道一座城市有没有肉',[
  ['星期五','彼尔姆的一条消息','一星期哪天能领肉，由企业发给谁？日记作者听到了这个说法，没有亲自去各家商店盘点。',[1]],
  ['一座州','另一个工业区的销售记录','统计能让我们看见较长时段里的变化。斯维尔德洛夫斯克州的记录仍不能给邻近的彼尔姆每一张票作证。',[13,14]],
  ['全国','产量不能折算成等候时间','全国生产的肉还要经过采购、运输、零售和单位分配。总量增加的年份，某个工人可去商店的那一小时仍可能空手而归。',[15,19]]
 ]],
 53:[5,'比尔森　/　1969','谁决定斯柯达厂的主管人选',[
  ['3 月 31 日','委员会否决了留任建议','职工委员会没有采纳厂党委的意见，两名主管失去职位。空缺可以另行选人。',[1]],
  ['7 月','原先的决定被改变','在上级施压后，委员会同意两人任职。人事主管暂留，等待替代人选。投票机构仍在，作决定的余地缩小了。',[1]],
  ['9 月 26 日','争论被移到登记之前','候选人登记须事先同有关党组织商谈。到 11 月 11 日，委员会决定解散。',[1]]
 ]],
 54:[4,'边境与首都　/　1969','一场冲突中的三次联络',[
  ['3 月 21 日','没有接通的电话','东德档案保存的苏方通报里，柯西金试图直接联系毛泽东。要在交火后听见对方政府的意思，首先得确认由谁接电话。',[9]],
  ['9 月 11 日','北京机场的会谈','柯西金与周恩来讨论怎样让双方部队在有争议的地段脱离接触。先让枪声停下来，并不意味着双方同意了国界的位置。',[9,13]],
  ['10 月 20 日','同一天的两手准备','边界谈判重开。此前北京要求部分老同志完成战备疏散的期限也落在这一天。谈判与备战同时发生。',[10]]
 ]],
 55:[4,'欧洲　/　1979—1981','换一枚导弹，怎么算才公平',[
  ['莫斯科','数运载工具','把旧发射装置撤下，再换上新的。按件数看，替换可以不增加总数。',[20]],
  ['华盛顿','数弹头，也看射程','能机动、携带多枚弹头的 SS-20 改变了需要防备的目标。即使发射装置不增加，另一方也会认为威胁上升。',[21,22]],
  ['零点方案','从哪一天算起','苏方拆掉现役的几种中程导弹，美方放弃尚未执行的部署计划。账面上都可以归零，两方需要放弃的东西很不同。',[23]]
 ]],
 56:[5,'内部报告　/　1981 年 11 月','喀布尔控制了多少地方',[
  ['省级城市','29 座中的 29 座','谢德罗夫转述党务顾问会议的估计，阿富汗政府掌握全部省级主要城市。条带按城市数计算。',[19],100],
  ['村庄','3.5 万座中的约 5000 座','换成村庄，报告估计约七分之一在政府手里。条带按村庄数计算，不代表人口或面积。',[19],100/7],
  ['一座空村','房屋完好，居民去了哪里','目击者能看见留下的房子，却得走到巴基斯坦的难民营，才听见居民讲述离村的理由。军事控制的统计没有告诉我们，农户敢不敢回来过冬。',[20]]
 ]],
 57:[2,'列宁格勒州　/　候选人名单','从席位到提名',[
  ['州委席位','1981 年，工人占 23.3%','按当年州委全体委员计算。五年前为 24.8%。这些比例记录委员的职业，不能说明候选人由谁提出。',[6],23.3],
  ['区委书记','22 人中有 5 人连任三届','这里只看研究者追踪的区委书记，统计他们在州委的任期。人员仍在流动，调动并不一定意味着离开干部队伍。',[6],500/22],
  ['工厂选票','1973 年多了三个姓，1975 年多了四个','季赫温两次厂党委选举，在选票上补写名单以外的人。记录没有给出他们的当选人数。这里也没有足够材料计算补写者的比例。',[6]]
 ]]
}
function seventhPanel(c,[label,title,text,refs,rate]){
 const bar=rate===undefined?'':`<div class="sevenGauge" role="img" aria-label="约 ${Math.round(rate*10)/10}%"><i style="width:${rate}%"></i></div>`
 return `<strong>${title}</strong>${bar}<p>${postText(c,text+refs.map(n=>'['+n+']').join(''))}</p>`
}
function seventhExercise(c,i){
 if(c.id===51&&i===1)return `<aside class="sixDesk sevenDesk" data-case="51">
 <small>《真理报》　/　1962 年的提案</small><h2>把目标报低，计奖档次会怎样变？</h2>
 <p>工厂实际资金利润率固定为 15%。拖动年度目标，在利别尔曼的例子里，超过目标的部分只计一半。${postText(c,'[2]')}</p>
 <label>上报目标 <output>10%</output><input type="range" data-target min="5" max="15" step="1" value="10" aria-label="上报的利润率目标"></label>
 <div class="deskResult" aria-live="polite">${bonusTable(10)}</div>
 <a class="inlineLink" href="#doc/v7-51-3">核对报纸上的原话 ${icon('next',16)}</a></aside>`
 const record=seventhCases[c.id]
 if(!record||record[0]!==i)return ''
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
