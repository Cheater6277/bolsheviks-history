'use strict'
function closingLinks(list){
 return `<div class="closingLinks">${join(list,([title,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ${icon('open',13)}</a>`)}</div>`
}
// 每条路径的第一站沿用既有导读入口，节号也用于文字版锚点。
const closingRoutes=[
 ['workPath','工人怎样成为历史主体？',[[5,'矿上的学徒'],[2,'传单的来路'],[3,'查厂里的旧账'],[41,'八小时与阶级意识'],[49,'先锋党']]],
 ['commandPath','受托者怎样替工人作了主？',[[31,'内战中的一个团'],[4,'托洛茨基的两次回答'],[6,'工会与午休时间'],[12,'会场上的追问'],[40,'指挥权的归还']]],
 ['partyPath','苏共失去的权力到了谁手里？',[[24,'接收机关的人'],[25,'矿工的委托'],[27,'共和国与银行'],[28,'以谁的名义相信']]],
 ['legacyPath','列宁主义的哪些经验值得继承？',[[14,'战友的联署'],[17,'谈判的资格'],[37,'两厂怎样议事'],[45,'合作社的账'],[124,'留给下一班的时间']]],
 ['teachPath','谁来教育先锋党？',[[50,'女工与布尔什维克'],[51,'非党工人表决'],[52,'村里的改选'],[53,'被收走的报纸'],[54,'围城救助'],[55,'全票通过以后'],[56,'证人再度开口'],[57,'走不开的挤奶工'],[58,'书记参加罢工'],[59,'教育者也须受教育']]],
 ['statePath','国家怎样开始消亡？',[[60,'军邮局的委任状'],[61,'轮换公务'],[62,'村里的警察和法院'],[63,'斯大林的两次答辩'],[64,'军代表拒收坦克'],[65,'一百穗黑麦'],[66,'车站的同志审判会'],[67,'养蜂人的发言'],[68,'矿工的房间'],[69,'先锋党怎样使自己不再必要']]],
 ['workerPath','为什么有矿工支持叶利钦？',[[70,'矿工怎样交权'],[71,'列宁论罢工'],[72,'一班人的面包卡'],[73,'职工选厂长'],[74,'谁来签工资协定'],[75,'罢工中发煤'],[76,'反对自由派的选民'],[77,'保卫社会主义的工人'],[78,'顿巴斯的两项要求'],[79,'胜利中的自我否定']]],
 ['ownershipPath','工人会成为集体资本家吗？',[[80,'工人自己的资本'],[81,'国有化的第二天'],[82,'机床搬了两遍'],[83,'选举与任命'],[84,'向谁罢工'],[85,'第十一个人'],[86,'煤层与投资'],[87,'鞋厂的会计员'],[88,'矿井的三成'],[89,'关厂以后']]],
 ['planPath','国民经济计划由谁制定？',[[90,'七台机床'],[91,'计委的职权'],[92,'消失的田地'],[93,'两次损耗'],[94,'东迁的次序'],[95,'厂里的合同'],[96,'春播计划'],[97,'计委的日历'],[98,'分开表决'],[99,'谁能要求重算']]],
 ['marketPath','社会主义还需要市场吗？',[[100,'卖不掉的长袜'],[101,'列宁谈买卖'],[102,'托拉斯的债'],[103,'三种面包价'],[104,'价值规律'],[105,'商店退货'],[106,'利润与奖金'],[107,'自治与信贷'],[108,'挤奶工的灯'],[109,'合作社的雇员'],[110,'一股一票'],[111,'谁能走开']]],
 ['timePath','怕落后挨打，还能少上夜班吗？',[[112,'保卫工厂'],[113,'十年期限'],[114,'两班倒'],[115,'原子工程'],[116,'积存的两小时'],[117,'三个星期六'],[118,'苏联的订单'],[119,'军官的信'],[120,'兵工厂门口'],[121,'转产的工资'],[122,'无止境的赶超'],[123,'能够停下来的那一班']]]
]
function closingGuide(c){
 const paths=c.sections.map((s,i)=>[i+1,s.title])
 const ref=n=>c.sources[c.bookRefs[n]-1][1],mp=n=>ref(10).split('#')[0]+'#page='+n
 const books=[
  ['国防、积累与自由时间','把赶超的期限、工人的假期和销毁导弹的日期放在一起读。留意哪些缩时办法能保住原收入。',[['十年赶超',ref('speedRu')],['战后远景',ref('38.13')],['六小时和五小时',ref('stHours')],['南斯拉夫缩时',ref('yuVek')],['耶塞尼采',ref('jesAug')],['普拉船厂',ref('shipPula')],['冰岛会后',ref('polit86')],['中导条约',ref('inf87')],['政府报告',ref('budget89')],['工资与转产',ref('wage91')],['黑格尔 · 无限',ref('badInf')],['齐泽克 · 罪感',ref('ziGuilt')],['马克思 · 自由王国',ref('realm12')]]],
  ['市场、自治与雇佣劳动','在合作社打工、参加社员大会、买下股份，各能决定些什么？对读条文、农场访谈和当时的争论。',[['马克思 · 商品',ref('valMarx')],['列宁谈买卖',ref('len29ru')],['国营托拉斯',ref('trustM')],['斯大林论价值规律',ref('stPrice')],['柯西金改革',ref('51.6')],['奖金分配',ref('51.13')],['南斯拉夫《实践》',ref('yuPraxis')],['银行由谁管理',ref('yuArt39')],['齐比诺访谈',ref('zyb')],['莫斯科合作社代表大会',ref('coopMsk')],['合作社法',ref('coopLaw')],['股东大会',ref('stock90')],['黑格尔 · 市民社会',ref('heMarket')],['齐泽克 · 互被动',ref('belief')]]],
  ['从一张排班表到全国计划','对读列宁的提议、计委的实际核算和南斯拉夫的供电协议。哪些分歧可以请人复算，哪些得由承担后果的人决定？',[['七台机床',ref('kanRu')],['国家计委条例',ref('gp21')],['列宁 · 复议',ref('lenRus')],['征粮电报',ref('grainWire')],['光学工业',ref('optic36')],['五年计划',ref('pl79')],['1977 · 宪法',ref('supGov')],['变更订货',ref('sovPl88')],['电业职工',ref('yuGrid')],['用户代表',ref('yuVote')],['塔姆汽车厂',ref('tamPlan')],['黑格尔 · 公开议事',ref('hePlan')],['齐泽克 · 知识',ref('ziPlan')]]],
  ['工厂归谁，谁能决定关厂','从马克思的合作工厂读到南斯拉夫的矿井、发动机厂和鞋厂。再看苏联的租赁企业，分清参加管理、分配收益和取得财产。',[['马克思 · 合作工厂',ref('ownCapital')],['共同计划',ref('marxCommon')],['南斯拉夫管理法',ref('manage50')],['煤矿罢工',ref('strikeYu')],['两座工厂',ref('tamLife')],['就业研究',ref('empYu')],['1974 · 宪法',ref('yu74')],['地区间投资',ref('yuFund')],['博罗沃',ref('boro')],['苏联租赁立法',ref('lease89')],['煤矿改组',ref(23)],['黑格尔 · 同业公会',ref('heCorp')],['齐泽克 · 向谁罢工',ref('ziYu')]]],
  ['一九九一年，矿工支持了什么','把两位罢工组织者和一位卡拉干达矿工的说法放在一起，再查谁能给钢厂发煤、谁在选举中得了票。',[['戈利科夫访谈',ref('62.16')],['谢尔盖耶夫回顾',ref('serg91')],['卡拉干达矿工',ref('karMiner')],['四月的保险协议',ref('ins91')],['六月 · 州委报告',ref('kemo')],['七月 · 代表调查',ref('pollK')],['乌拉尔工人',ref('wrk90')],['企业法',ref('factory90')],['三方协定',ref('partner')],['列宁论罢工',ref('unTrade')],['黑格尔论语言',ref('speech')],['齐泽克论剧变',ref('postWall')]]],
  ['国家怎样开始消亡','对照《国家与革命》里两个不同的时间，再读列宁的轮换办法和斯大林的两次答辩。士兵们替军邮委员定的期限，怎样才算到了？',[['列宁 · 第一章',ref('sr1')],['第三章 · 邮政',ref('sr3')],['第五章 · 分配',ref(9)],['士兵的提议',ref('mail132')],['1919 · 党纲草案',ref('s19draft')],['斯大林 · 1930',ref('s30st')],['1939 · 十八大',ref('s39st')],['1961 · 党纲',ref('prog61')],['黑格尔论扬弃',ref('h96')],['条件与活动',ref('h148')],['齐泽克论列宁',ref('seize')],['互被动',ref('belief')]]],
  ['谁来教育先锋党','先比较《提纲》第三条的两个版本，再看非党工人怎样评议党员，州委全会怎样听见罢工的理由。',[['马克思 · 手稿',ref('thOriginal')],['恩格斯 · 刊本',ref('thEng')],['两版中译',ref('thCN')],['列宁《论清党》',ref('lenp')],['黑格尔论经验',ref('hegExp')],['评判与承认',ref('judge50')],['齐泽克论空姿态',ref('zappear')],['斯大林主义',ref('zmean')],['矿工与州委',ref('kuz91')],['列宁格勒声明',ref('len90')]]],
  ['从自在阶级到自为阶级','马克思和列宁怎样界定政治斗争？跟着巴布什金试写一份传单，再读列宁答坦纳、黑格尔论同业团体和齐泽克论党的必要。',[['马克思 · 法文',ref('marxFR')],['致博尔特',ref('bolte')],['《怎么办？》俄文',ref('len02')],['巴布什金回忆录',ref('bab99')],['论党的改组',ref('reorg05')],['列宁答坦纳',ref('tan20')],['法哲学 §256',ref(60)],['法哲学 §260',ref(55)],['齐泽克《重复列宁》',ref('rZ')],['神圣家族',ref('abolish')]]],
  ['内战中的纪律，胜利后的授权','列宁和托洛茨基对照读。再从黑格尔的犁、战场上的服从读到齐泽克所说的自愿，最后回到选民撤换代表的权利。',[['铁的纪律',ref('iron')],['列宁谈劳动',ref('tasks')],['托洛茨基谈水运',ref('tseT')],['法哲学 §328',ref('courage')],['逻辑学 · 目的论',ref('plough')],['齐泽克谈自愿',ref('grandma')],['列宁与自由',ref('actualFreedom')],['1918 年宪法',ref('rsfsr18')]]],
  ['一个政党如何培养出自己的掘墓人','从《宣言》的掘墓人到黑格尔笔下胜利一派的分裂。对读列宁在十大的一次发言和齐泽克对三十年代档案的解读，再看恩格斯为何坚持公职可以撤换。',[['共产党宣言',ref('manifesto')],['黑格尔 §575',ref('hegel575')],['列宁答梁赞诺夫',ref('ryazanov')],['当党自杀时',ref('suicide')],['行政权 §§295、297',ref('pr295')],['法兰西内战 · 导言',ref('commune')],['齐泽克谈行动的责任',ref('act')]]],
  ['马克思、列宁与公共开支','分配前须扣除什么？谁有能力参与管理？从两本书回看晚年列宁给监督者争取的时间。',[['哥达纲领批判',ref('gotha')],['国家与革命',ref(9)],['改组工农检查院',ref(19)]]],
  ['梅洛庞蒂《辩证法的历险》','从布列斯特的争论开始。第二章问演说者为何也鼓掌。第四章追到少数派服从的限度，第五章让工人干脆缺席。读到尾声，再回序言，看看批判掌权以后能否批判自身。页码依 1955 年法文版。',[
   ['序言全文',ref(29)],['第二章 · 77 页',ref(12)],['第四章 · 116 页',ref(10)],['第五章 · 167 页',ref(37)],['尾声 · 301 页',mp(210)],['结尾 · 337 页',ref(11)],['法文全书目录',ref(10).replace(/\.pdf#.*/,'.html')],['英译本借阅','https://archive.org/details/adventuresofdial00merl']]],
  ['梅洛庞蒂《知觉现象学》','第三部第三章〈自由〉。从 506 页起读雇农和佃农的遭遇，再看作者为什么要写俄国农民在 1917 年能够看见多远。',[['法文 · 自由',ref(4)]]],
  ['列宁的工会争论','先看争论中的即席发言，再看订正，最后读新经济政策下的提纲草案。把第三条一直读到第九条，留意哪一级组织有最后裁决权。',[['1920 · 发言',ref(2)],['中文全篇',c.documents[1].more[0][1]],['1921 · 订正',ref(36)],['1922 · 草案',ref(3)],['中文全篇',c.documents[2].more[0][1]]]],
  ['黑格尔与齐泽克《绝对反冲》','对读《逻辑学》俄译本第 21 页和《绝对反冲》导论开头。回到《精神现象学》第六章，读绝对自由怎样在政府的行动里变成一派。',[['本质论 · 俄译',ref(5)],['英文导论',ref(6)],...c.documents[11].more,['精神现象学 · 俄译',ref(15)]]],
  ['齐泽克《意识形态的崇高客体》','循英文版 164、196、225 页，读“人民”的循环定义、被告的忠诚，再读反官僚的要求如何被官僚接过去。',[['第四章',ref(13)],['信念与委托',ref('belief')],...c.documents[10].more]],
  ['拉康第十六研讨班与齐泽克《剩余享乐》','拉康的两次授课分别讲放弃享乐与阶级意识。齐泽克的英文试读本在序曲第 5—6 页讨论克制带来的满足。',[['1968 年 11 月 13 日',ref(17)],['1969 年 2 月 12 日',ref(14)],['《剩余享乐》试读',ref(18)]]]
 ]
 return `<aside class="closingGuide" aria-label="终章阅读路径">
 <details><summary>全部 ${paths.length} 节</summary>
 <div>${join(paths,([i,name])=>`<button data-hop="[data-endpart='${i}']"><span>${pad(i)}</span>${name}${icon('down',15)}</button>`)}</div>
 </details>
 <nav class="closingRoutes" aria-label="按问题跳读">
 ${join(closingRoutes,([key,question,steps])=>`<section>
 <button class="routeStart ${key}" data-hop="[data-endpart='${steps[0][0]}']"><span>${pad(steps[0][0])}</span>${esc(question)}${icon('down',15)}</button>
 <div>${join(steps,([n,text])=>`<button ${n===41?'class="classPath" ':''}data-hop="[data-endpart='${n}']" aria-label="第${n}节 · ${esc(c.sections[n-1].title)}">${esc(text)}</button>`)}</div>
 </section>`)}
 </nav>
 <a class="inlineLink" href="data/turn/45.html">档案长篇《联盟的最后一年》 ${icon('open',15)}</a></aside>
 <details class="closingShelf"><summary>${icon('book',19)} 读原著 <span>版本与章节定位</span>${icon('down',16)}</summary>
 <p>节末的摘译与导读可以离线阅读。以下链接打开原著，部分站点可能要求验证或登录。若电子本未自动跳页，可按所列纸本页码查找。</p>
 ${join(books,([name,desc,links])=>`<section><strong>${name}</strong><p>${desc}</p>${closingLinks(links)}</section>`)}
 </details>`
}
// 第85节的自拟算例。可分收入以份计，先汇总再四舍五入，第三种算法固定付给新来者四份。
if(typeof customElements!=='undefined'&&!customElements.get('factory-shares')){
 customElements.define('factory-shares',class extends HTMLElement{
  constructor(){
   super()
   this.addEventListener('input',e=>{
    if(!e.target.matches('input[type=range]'))return
    const more=e.target.valueAsNumber
    const share=(100+more)/11, fixed=(100+more-4)/10
    this.querySelector('[data-added]').textContent=more
    this.querySelector('[data-equal]').textContent=share.toFixed(2)
    this.querySelector('[data-fixed]').textContent=fixed.toFixed(2)
    this.querySelector('[data-result]').textContent=more<10?
     '平分时，原来十人每人少得 '+(10-share).toFixed(2)+' 份。要维持人均十份，还差 '+(10-more)+' 份。':
     more===10?'平分时，每人仍得十份。':'平分时，每人比原来多得 '+(share-10).toFixed(2)+' 份。'
   })
  }
 })
}
// 康托罗维奇表2列出两种整件排法。后两种排法和第二种订单用于比较，不属于原表。
const planRows=[
 ['各班配套',[[20,20],[36,36],[21,21]]],
 ['全厂分工',[[26,6],[60,0],[0,80]]],
 ['只做乙件',[[0,60],[0,90],[0,80]]],
 ['按新单分工',[[5,50],[60,0],[0,80]]]
]
function planSheet(index,need){
 const [,rows]=planRows[index],total=rows.reduce(([a,b],[x,y])=>[a+x,b+y],[0,0])
 const [a,b]=total, sets=Math.min(a,Math.floor(b/need))
 const tip=index===2?'乙件最多，缺了甲件，装配班只能等。':need===2?
 index===3?'铣床腾出工夫，多做乙件。甲件少了，成套交货反而多了。':'试试把铣床的时间重新分配，减少积下的甲件。':
 index===1?'没有添机器，三个班合起来比各自配套多交九套。':index===3?'这一班按另一份订单排产，乙件多出来了。':'让自动车床专做乙件，试试全厂能多交几套。'
 return `<table aria-label="各组机床一天的零件产量"><thead><tr><th>机床</th><th>甲件</th><th>乙件</th></tr></thead>
 <tbody>${[...rows,total].map(([x,y],i)=>`<tr><th scope="row">${['铣床 × 3','转塔车床 × 3','自动车床 × 1','合计'][i]}</th><td>${x}</td><td>${y}</td></tr>`).join('')}</tbody></table>
 <output><strong>${a+b} 件 · 可交 ${sets} 套</strong><br>余甲 ${a-sets} 件，乙 ${b-sets*need} 件。</output>
 <p>${tip}</p>`
}
if(typeof customElements!=='undefined'&&!customElements.get('production-plan')){
 customElements.define('production-plan',class extends HTMLElement{
  constructor(){
   super()
   this.addEventListener('click',e=>{
    const button=e.target.closest('button[data-choice]')
    if(!button)return
    for(const b of button.parentElement.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button))
    const value=key=>Number(this.querySelector('[data-'+key+'] [aria-pressed=true]').dataset.choice)
    this.querySelector('[data-sheet]').innerHTML=planSheet(value('shift'),value('order'))
   })
  }
 })
}
function productionPlan(){
 const choose=(name,i,on)=>`<button type="button" data-choice="${i}" aria-pressed="${on}">${name}</button>`
 return `<production-plan><details><summary>试算　七台机床，一天能交多少套？</summary>
 <p>先选排班，再改订单。看看谁的产量少了，谁的零件会积压。</p>
 <div data-shift role="group" aria-label="选择排班">${planRows.map(([name],i)=>choose(name,i,i===0)).join('')}</div>
 <div data-order role="group" aria-label="每套需要的零件">${choose('原单 · 一甲一乙',1,true)}${choose('新单 · 一甲两乙',2,false)}</div>
 <div data-sheet aria-live="polite" aria-atomic="true">${planSheet(0,1)}</div>
 <p>前两种排班照原书表二。后两种和新订单为本书设例，假定没有期初库存，余件不折算成套。</p>
 </details></production-plan>`
}
// 第110节采用全员出席的普通利润分配案，比较两个组织，不能当作转制表决程序。
if(typeof customElements!=='undefined'&&!customElements.get('labour-ballot')){
 customElements.define('labour-ballot',class extends HTMLElement{
  connectedCallback(){
   const slider=this.querySelector('input')
   if(!slider)return
   const draw=()=>{
    const votes=Number(slider.value)
    this.querySelector('[data-yes]').textContent=votes
    this.querySelector('[data-no]').textContent=100-votes
    this.querySelector('[data-votes]').textContent=votes
    this.querySelector('[data-bar]').style.width=votes+'%'
    this.querySelector('output').textContent=votes===50?'股东大会平票。没有过半，提议未通过。':votes>50?'股东大会通过。七个人手里的股份也过了半数。':'股东大会未通过。反对的三人手里有 '+(100-votes)+' 票。'
   }
   slider.oninput=draw
   draw()
  }
 })
}
function labourBallot(){
 return `<labour-ballot><details><summary>试算　七个人赞成，够不够？</summary>
 <p>少分一部分利润，留钱更新设备。十个人全到，七人同意，三人反对。试着只改七人持有的股数。</p>
 <label>赞成的七人合持　<b data-votes>40</b> 股<input type="range" min="7" max="97" value="40" aria-label="赞成的七人合持的普通股数"></label>
 <table aria-label="同一意见在两种组织中各有多少票"><thead><tr><th>计票办法</th><th>赞成</th><th>反对</th></tr></thead>
 <tbody><tr><th scope="row">社员每人一票<span aria-hidden="true"><i></i></span></th><td>7</td><td>3</td></tr>
 <tr><th scope="row">股东每股一票<span aria-hidden="true"><i data-bar></i></span></th><td data-yes>40</td><td data-no>60</td></tr></tbody></table>
 <output aria-live="polite"></output>
 <p>两家假设的企业。十位社员都有表决权，十位股东各持至少一股，合计一百股普通股。横线标出赞成票比例。股东会本案适用简单多数，不涉及修订章程或改组企业。</p>
 </details></labour-ballot>`
}
// 第117节只比较实物产量。整数以百分之一件计，避免把14%舍入成恰好持平。
if(typeof customElements!=='undefined'&&!customElements.get('week-shift')){
 customElements.define('week-shift',class extends HTMLElement{
  connectedCallback(){
   const slider=this.querySelector('input')
   if(!slider)return
   const draw=()=>{
    const rate=Number(slider.value),units=42*rate,gap=units-4800
    this.querySelector('[data-rate]').textContent=rate
    this.querySelector('[data-week]').textContent=(units/100).toFixed(2)
    this.querySelector('[data-newbar]').style.width=(units/50.4)+'%'
    this.querySelector('output').textContent='每周少做六小时，周产量'+(gap>0?'多':'少')+(Math.abs(gap)/100).toFixed(2)+' 个单位。'+(gap>0?'已经超过原来一周的产量。':'还没有补足原来一周的产量。')
   }
   slider.oninput=draw
   draw()
  }
 })
}
function weekShift(){
 return `<week-shift><details><summary>试算　六个钟头能省下来吗？</summary>
 <p>假定过去一小时出一个单位的钢。现在每周只干四十二小时。拖动滑块，让每小时的产量达到过去的九成、持平，或提高一成四。</p>
 <label>每小时产量为原来的　<b data-rate>100</b>%<input type="range" min="90" max="120" value="100" step="1" aria-label="每小时产量为原来的百分之几"></label>
 <table aria-label="缩时前后的周产量"><thead><tr><th>每周工时</th><th>周产量</th></tr></thead>
 <tbody><tr><th scope="row">48 小时<span aria-hidden="true"><i></i></span></th><td>48.00</td></tr>
 <tr><th scope="row">42 小时<span aria-hidden="true"><i data-newbar></i></span></th><td data-week>42.00</td></tr></tbody></table>
 <output aria-live="polite"></output>
 <p>要做足原来的量，每小时得做 48 ÷ 42，约为原来的 114.29%。这里假设人数、品种和销路不变。实际的订单、计酬和休假安排另有条件，不能从表里算出工资。</p></details></week-shift>`
}
function factoryShares(){
 return `<factory-shares>
 <details><summary>试算　多招一个人，谁能多分？</summary>
 <p>假设原来十人共分一百份。拖动滑块，改变第十一个人带来的可分收入。</p>
 <label>新增收入　<b data-added>6</b> 份<input aria-label="第十一个人新增的可分收入，单位为份" type="range" min="2" max="16" value="6"></label>
 <table aria-label="三种招工办法的分配比较"><thead><tr><th>办法</th><th>旧人每人</th><th>新人</th></tr></thead>
 <tbody><tr><td>不招人</td><td>10.00</td><td>—</td></tr>
 <tr><td>同权平分</td><td data-equal>9.64</td><td>同额</td></tr>
 <tr><td>付固定工资</td><td data-fixed>10.20</td><td>4.00</td></tr></tbody></table>
 <output data-result>平分时，原来十人每人少得 0.36 份。要维持人均十份，还差 4 份。</output>
 <p>数字为假定值。这里没给培训、少上夜班或厂外等待工作的人计价。</p></details>
 </factory-shares>`
}
// 前三组按原表分列，单位由千人换算为万人。三图使用同一标尺，不把年平均与元旦在册数相连。
function closingChart(c,part){
 if(part===117)return weekShift()
 if(part===110)return labourBallot()
 if(part===90)return productionPlan()
 if(part===85)return factoryShares()
 if(part!==5&&part!==40)return ''
 const labour=part===5
 const source=path=>c.sources.find(row=>row[1].includes(path))?.[1]
 const paper=source('/60117/')
 const caption=labour?'工厂里有多少工人？':'谁在地方苏维埃经常办事？'
 const groups=labour?[
  ['1917–22','年平均，含初级勤杂人员。只统计达到调查门槛的企业。',1917,[259.64,201.11,133.45,122.28,118.55,109.62],1,7],
  ['1923–29','各年元旦在册人数。统计范围也有变化，不能直接用 1923 年减去 1922 年。',1923,[143.46,154.87,178.19,226.17,236.58,253.19,278.87],4,11],
  ['1929–36','各年元旦人数，包括学徒。两表都列 1929 年。留意 1933 年初的回落。',1929,[278.87,311.62,425.64,527.13,513.97,521.50,565.83,617.30],6,13]
 ]:[
  ['工农','全体代表中，工人占 45.1%，集体农庄庄员占 18.5%。两项按公布数相加。',0,[63.6,48.8]],
  ['妇女','妇女约占代表的一半，在执行委员会成员中约占四成。',0,[49.5,39.5]],
  ['党员','含苏共预备党员。一名女车工也可以是党员，三组所占比例不能相加。',0,[42.8,68.5]]
 ]
 const key='endchart-'+part
 return `<figure class="closingStat">
 <figcaption id="${key}">${caption}</figcaption>
 <div class="closingScale">${labour?'工业工人数 · 万人':'1987 年俄罗斯共和国 · 各组在两类人员中所占比重'}</div>
 <div class="closingSeries" role="radiogroup" aria-labelledby="${key}">
 ${join(groups,([label,note,start,values,table,page],idx)=>{
  const link=labour?(paper&&paper.split('#')[0]+'#page='+page):source('/69098/')
  const id=key+'-'+idx
  return `<input type="radio" name="${key}" id="${id}" value="${idx}" aria-controls="${id}-data" ${idx?'':'checked'}>
  <label for="${id}">${label}</label>
  <div class="closingPanel" id="${id}-data">
   ${join(values,(v,k)=>`<div class="closingBar"><span>${labour?start+k:['全体代表','执委会成员'][k]}</span><i aria-hidden="true"><i style="width:${labour?v/6.5:v}%"></i></i><b>${labour?v.toFixed(2):v.toFixed(1)+'%'}</b></div>`)}
   <div class="closingNote">${note}</div>
   ${link?closingLinks([[(labour?'拉申 · 表 '+table:'地方选举统计 · 综合表')+'（俄文）',link]]):''}
  </div>`})}
 </div>
 </figure>`
}

function closingTexts(c,i){
 const docs=c.documents.map((d,j)=>({...d,key:c.docs[j]})).filter(d=>d.part===i+1)
 const lang={'法文':'fr','俄文':'ru','俄文转引':'ru','英文':'en','英译本':'en','访谈英译':'en','德文':'de','乌克兰文':'uk','克罗地亚文':'hr','塞尔维亚文':'sr-Latn','波斯尼亚文':'bs','斯洛文尼亚文':'sl'}
 return closingChart(c,i+1)+(docs.length?`<div class="closingTexts">${join(docs,d=>`
 <details class="closeReading"><summary><b>对读</b><span>${esc(d.name)}</span>${icon('down',16)}</summary>
 <div><small>${esc(d.lang)}摘录</small><blockquote lang="${lang[d.lang]||'und'}">${esc(d.text)}</blockquote>
 <small>中文摘译</small><blockquote>${esc(d.zh)}</blockquote><p>${esc(d.note)}</p>
 ${closingLinks([[d.ref===18?'英文试读':'打开所据文本',c.sources[d.ref-1][1]],...(d.more||[])])}
 <a href="#doc/${d.key}">在文献册中对读 ${icon('book',14)}</a></div>
 </details>`)}</div>`:'')+closingContinue(c,i+1)
}

function closingReturn(i){
 const rows={
  3:[1,5,'报务员上了战场','内战中的红军与白军'],
  7:[2,9,'谁支配通往巴统的铁路','格鲁吉亚争端'],
  11:[3,24,'地方追加的限额','大清洗的秘密行动'],
  13:[4,30,'没等到车的十一名职工','莫斯科保卫战'],
  14:[5,38,'领到粮卡以后','战后的饥荒'],
  16:[6,47,'谁能把两笔账放在一起','新切尔卡斯克'],
  18:[7,57,'名单外的姓名','干部的任期与工人的代表'],
  26:[8,66,'劳动手册越过国界','工龄比国家长']
 }
 const row=rows[i]
 if(!row)return ''
 const [vol,n,label,title]=row
 return '<a class="finaleBack" href="'+nodeUrl(chapterEntry(n))+'"><span>回读第'+numeral[vol]+'卷　·　'+title+'</span><b>'+label+' '+icon('open',16)+'</b></a>'
}

function closingContinue(c,part){
 for(const [,question,steps] of closingRoutes){
  const i=steps.findIndex(([n])=>n===part)
  if(i<0||i===steps.length-1)continue
  const next=steps[i+1][0]
  return `<button class="closingContinue" data-hop="[data-endpart='${next}']"><small>沿题跳读　${esc(question)}</small><span>${pad(next)}　${esc(c.sections[next-1].title)} ${icon('arrow',16)}</span></button>`
 }
 return ''
}
