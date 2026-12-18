'use strict'
// 第四卷封面、文献对照与统计图。渲染调用共用阅读器的资料和路由。
function volumeHero(last){
 return `<section class="hero fourthHero">
 <div class="art" aria-hidden="true">
   <div class="sky"></div><div class="sun"></div>
   <img class="workers" src="assets/v4/archive/factory.jpg" alt="" fetchpriority="high">
   <div class="fade"></div>
 </div>
 <div class="wrap heroIn">
   <div class="heroText">
    <div class="kicker"><b>第四卷</b><i></i><span>1939 — 1945</span></div>
    <h1>人民与祖国</h1>
    <h2>从二战爆发到卫国战争胜利</h2>
    <p>1941 年，红军在边境溃败。命令追不上撤退的人群，谁把他们重新组织起来？他们保卫的祖国又是谁的？</p>
    <div class="heroActions"><a class="primary" href="#chapter/${last||27}">${last?'继续阅读':'开始阅读'}${icon('next',21)}</a><button class="outline" data-action="intro">${icon('book',19)}卷首导言</button></div>
   </div>
   <a class="credit" href="#photo/v4-factory" aria-label="查看封面合影及拼贴说明" title="查看封面合影及拼贴说明">${icon('photo',16)}封面原图 · 莫斯科弹药厂女工，1941 年${icon('open',13)}</a>
 </div></section>`
}
function choices(kind,items){
 return '<div class="filters">'+join(items,(title,i)=>`<button data-choice="${kind}" data-option="${i}" aria-pressed="${!i}">${title}</button>`)+'</div>'
}


function volumeIntro(){
 showPanel('卷首导言',`<div class="prose"><small>第四卷　1939 — 1945</small>
 <h2>他们保卫的是同一个祖国吗？</h2>
 <p>把第三卷末尾的两张纸带过来。一张是莫斯科和柏林签下的秘密议定书，几笔就把波兰和波罗的海国家划进不同的势力范围。另一张是劳动手册里薄薄的一页，记下一个人从哪里来，离开了哪家工厂。</p>
 <p>两年后，在基辅娘子谷，一名女演员丢掉了身份证件，留下劳动手册，因为上面没有写她属于哪个民族。欧洲的地图已经改了几次，她正设法改变自己被带往哪里。</p>
 <p>这两种行动的距离，是本卷要走的路。斯大林想给国家买下时间。前线的军人、湖上的司机和工厂的女工，有时在一夜之间就得决定怎样保住别人和自己的明天。一个以工农名义执政的国家依赖他们的判断，究竟肯把哪些决定交给他们？</p>
 <p>从第二十七章进入外交谈判，或者先翻到第三十二章的一段日记。等读到胜利日的家书，再回来想想，一场战争的结束给每个幸存者归还了什么。</p></div>
 <a class="primary" href="#chapter/27">进入第二十七章 ${icon('next')}</a>`)
}
function volumeNotes(){
 showPanel('编写说明',`<div class="prose"><h2>三道时间界线</h2>
 <p>1939 年 9 月 1 日德国入侵波兰，本卷从欧洲大战爆发回望 8 月谈判。中国的抗日战争此前早已开始。1941 年 6 月 22 日德国入侵苏联，苏联称之为伟大卫国战争的开端。收卷取莫斯科的 1945 年 5 月 9 日胜利日，亚洲战事当时仍在继续。</p>
 <h2>哪些话属于谁</h2>
 <p>条约、命令、报刊、日记和战后证词各自说明不同的问题。文献卡保留俄文短摘，中文由本项目摘译。〔〕补入语境，删节用省略号表示。普罗尼切娃的证词录于 1946 年，统计集与回忆也会晚于事件。网页在段末标明可展开查阅的依据。</p>
 <p>“不同立场”和专题中的解释由编者提出。苏联人民包括各加盟共和国和众多民族。抵抗侵略、支持政府、服从命令和有权改变命令需要分别举证。</p>
 <h2>影像和对读</h2>
 <p>封面由斯特伦尼科夫的莫斯科弹药厂女工照和乌斯季诺夫拍摄的街上行军照拼贴而成，拼贴采用 CC BY-SA 3.0 许可。照片页保留原片、署名和来源。资料库可选读四卷文献。检索、收藏和续读按卷分开。正文、图片和字体保存在本地，访问外部底本需联网。</p></div>
 <a class="outline" href="#archive/refs">浏览参考资料 ${icon('next')}</a>`)
}
const voices4=[
 ['日记　避难','diary',32,'走不到的防空洞，怎样成了一个去处？','一位母亲带着两个孩子。第一位路人陪她多走了一段，下一位带着通行证。两个人都没有全部的办法，她们却让一家人有了可去的地方。'],
 ['法令　上工','labour',31,'把一个母亲调去上班，谁接手她原来的工作？','条文还有条件，家里没有其他人能够照料。命令给工厂送来一名劳动者，同时要求它为孩子腾出地方。能不能连续出勤也取决于这张床位。'],
 ['证词　辨认','witness',33,'哪一张证件，还有机会让她活下来？','这是 1946 年的庭审证词。普罗尼切娃回忆的是 1941 年的娘子谷。把它同占领者的集合布告对读，可以看见当事人怎样在命令中寻找活路。'],
 ['家书　停火','letter',36,'枪声停下以后，战争在什么时候结束？','给父母的信里还有一个请求，请母亲寄来一本德语语法书。同一天的国家宣告让人听见胜利，这封信让人听见一个士兵开始为自己打算。']
]
function debate(){
 return `<section class="wrap more debate" data-widget="debate">${headLine('谁在讲述这场战争？','<span class="edition">四份文献　/　原文与摘译</span>')}${choices('debate',voices4.map(a=>a[0]))}<div class="change" aria-live="polite">${debateView(0)}</div></section>`
}
function debateView(i){
 const [,id,chapter,question,reading]=voices4[i],d=get('doc','v4-'+id)
 return `<div class="issue"><small>${d.date}　/　${d.author}</small><h3>${question}</h3>
 <div class="readPair"><p lang="ru">${esc(d.ru)}</p><p>${esc(d.zh)}</p></div>
 <div class="ruling"><p>${reading}</p><div><a class="moreLink" href="#doc/${d.id}">查阅原文 ${icon('open',16)}</a><a class="moreLink" href="#chapter/${chapter}">读第${numeral[chapter]}章 ${icon('next',17)}</a></div></div></div>`
}




// 日期、统计表和两份军令使用同一可恢复的切换控件。各组数值不跨单位比较。
const workshop={
 boundary:{ch:27,part:2,tag:'一条国界的三个时刻',title:'地图上的线，谁有权改？',
 intro:'按文件的先后切换。只有九月签字地图显示在本卷图录中，八月的势力范围还不是这张地图上的实线。',opts:['8 月 23 日','9 月 17 日','9 月 28 日'],
 scenes:[
 ['秘密划分','假如领土和政治安排发生变化','苏德商定各自的利益范围。文本以河流和边界标示范围，甚至把是否应当保留一个独立波兰留给两国处理。','v3-protocol','读第三卷的秘密议定书'],
 ['红军越境','宣布波兰国家已经不存在','照会把军事行动写成对居民的保护。命令由苏联政府发出，受保护的人没有在这份照会上签字。','v4-poland','读致波兰大使的照会'],
 ['重新划线','宣布排除第三国干预','立陶宛和波兰部分地区的归属又被交换。读签名地图上的笔画，再去看条约怎样称呼两位签字人以外的所有国家。','v4-frontier','读边界与友好条约']
 ],ref:'secret poland split frontier',extra:'map'},
 alarm:{ch:29,part:0,tag:'1941　/　预警和命令',title:'五天里，执行者有多少时间？',
 intro:'沿着三个文件留下的时间读。发报、译出、收悉和能够行动是不同的时刻。',opts:['6 月 17 日','21 日深夜','22 日夜间'],
 scenes:[
 ['情报转呈','“随时”','判断的是德军准备程度。消息非常急，却没有为某一机场的值班员规定疏散飞机的时刻。','v4-warning','查消息来自哪里'],
 ['战备指令','“不要上当”','要求作好准备，同时避免挑衅。跨夜下达使每个中转环节都可能占去一部分尚未开火的时间。','v4-alert','读两项并存的要求'],
 ['反击指令','“到 24 日结束前”','任务已有日期和地名。若指挥所还不清楚己方哪些部队可以调动，纸面上增加的确定性很难变成协调一致的行动。','v4-counter','核对苏瓦乌基段']
 ],ref:'heat alert counter bar'},
 industry:{ch:31,part:1,tag:'统计表　/　1940 — 1944',title:'后方比重上升，全国还剩多少？',intro:'查看同一时期三张表。横条只在当前表内比较，换表时单位和刻度随之改变。',opts:['钢与地域','工业用工','女性占比'],
 series:[
 {label:'苏联钢产量，百万吨',ticks:['1940','1941','1942','1943','1944'],values:[18.3,17.9,8.1,8.5,10.9],scale:20,dec:1,side:'乌拉尔以东占比',more:['21.4%','26.9%','56.2%','59.3%','54.5%'],note:'1940 至 1942 年，乌拉尔以东占比从约五分之一升至一半以上。用总量乘占比，产量约从 392 万吨升至 455 万吨。当地确实增产，全国钢产量也下降了一半以上。'},
 {label:'工业生产人员年平均数，万人',ticks:['1940','1941','1942','1943','1944'],values:[1096.7,1003.5,717.1,749.2,846.5],scale:1150,dec:1,note:'此表包括工业生产职员。即使到 1944 年，统计人数仍低于 1940 年。有人参军，有人身陷占领区，人数变化不能换算成死亡人数。'},
 {label:'工业工人及职员中女性的比例',ticks:['1940.01','1942.10','1943.10','1944.10'],values:[41,52,53,53],scale:100,unit:'%',note:'第一行是 1 月 1 日，其余是 10 月 1 日，原表没有 1941 年这一列。时点人数和年均人数不能直接相乘。占比提高可能同时来自女性进入和男性离开。'}
 ],ref:'prod work'},
 ration:{ch:32,part:0,tag:'配给记录　/　1941 年',title:'同一天的面包卡能领多少？',intro:'列宁格勒市区的每日面包定量，单位为克。按配给类别切换。刻度统一，档案没有为每个人记下实际领到和吃下的数量。',opts:['工人与技师','职员','儿童与家属'],
 series:[
 {label:'工人和工程技术人员',values:[800,600,500,400,300,250,350],note:'11 月 20 日，工人定量降到最初的不到三分之一。12 月 25 日首次上调，仍低于十月初。'},
 {label:'职员',values:[600,400,300,200,150,125,200],note:'11 月 20 日，职员定量同儿童和受扶养者一样。数字相等，排队、搬水和照顾家人的负担仍会不同。'},
 {label:'十二岁以下儿童',values:[400,300,300,200,150,125,200],side:'受扶养者',more:[400,300,250,200,150,125,200],note:'9 月 11 日，儿童与受扶养者分属两种定量。到 10 月 1 日，两列又相同了。这里的家属指按受扶养类别领卡的人。'}
 ].map(row=>({...row,scale:800,ticks:['07.18','09.02','09.11','10.01','11.13','11.20','12.25']})),ref:'cards ration diaries'},
 learning:{ch:34,part:1,tag:'条令修订　/　1942 年 10 月',title:'谁应为一次失败改变做法？',intro:'第 306 号命令批评旧条令里的两种要求。八天后，另一道命令追问坦克与步兵的协作。',opts:['八个连','排长的位置','脱离步兵'],
 scenes:[
 ['10 月 8 日','前沿八个连，后方十九个连','每格代表命令举例中的一个步兵连。红色表示攻击最前沿的连。其余十九个连难以充分使用自己的火力。这是文件中的示例，并非某场战斗的实测阵形。','tactics','核对第 306 号命令'],
 ['10 月 8 日','在前面的人看不到身后','排长冲在最前面，士兵看得见他，排长却未必看得见全排。开火、叫停或要求邻队支援，都需要观察位置与通信条件。','tactics','读命令所列第二项缺点'],
 ['10 月 16 日','谁来维持两支部队之间的联系？','坦克已到前面，步兵被火力压住。各自按原命令继续前进，仍可能使本应协同的行动变成各自受击。','v4-learn','读坦克使用命令']
 ],ref:'tactics learn defence'},
 loss:{ch:36,part:2,tag:'人口重建　/　1941 — 1945',title:'常说的二千六百六十万怎样估得？',intro:'以 1941 年 6 月 22 日和 1945 年 12 月 31 日为人口重建的两端。估算止于年末，超出本卷的五月终点。表中单位为百万人。',opts:['战前已出生','战时出生','两组合计'],
 sums:[[196.7,159.5,37.2,11.9,25.3],[16.4,11.0,5.4,4.1,1.3],[213.1,170.5,42.6,16,26.6]],
 notes:['先扣除活到统计终点的人，再扣除假设没有战争时仍会发生的死亡。第一行数字是开战时活着的这一组人口。','这一组只数实际出生的孩子。与和平时期相比少出生了多少人，是另一项估计，不能作为死亡人数加进来。','军民合在同一人口估算中。不能再加上阵亡或战俘死亡数字。迁移、婴儿死亡与通常死亡水平的假设都会影响结果。约数出自哈里森所列人口平衡表。'],ref:'dead pows'}
}
function chapterTool(chapter,part){
 const pair=Object.entries(workshop).find(([,item])=>item.ch===chapter&&item.part===part)
 if(!pair)return ''
 const [key,r]=pair
 return `<section class="chart record field" data-widget="${key}"><small>读史料　/　${r.tag}</small><h2>${r.title}</h2><p>${r.intro}</p>
 ${choices(key,r.opts)}<div class="change" aria-live="polite">${recordView(key,0)}</div>${sources(r.ref)}</section>`
}
function recordView(key,index){
 const r=workshop[key]
 if(r.scenes){
  const [tag,h,info,target,label]=r.scenes[index]
  const href=target==='tactics'?ext(REFS.tactics[2],label):`<a class="moreLink" href="${docLink(target)}">${label} ${icon('next',16)}</a>`
  const grid=key==='learning'&&!index?`<div class="units" aria-hidden="true">${'<i></i>'.repeat(27)}</div>`:''
  const link=r.extra&&index===2?`<a class="moreLink" href="#photo/v4-map">看签名地图 ${icon('open',15)}</a>`:''
  return `<div class="recordNote"><small>${tag}</small><h3>${h}</h3>${grid}<p class="remark">${info}</p><div class="seeMore">${href}${link}</div></div>`
 }
 if(r.sums){
  const values=r.sums[index]
  return `<dl class="lossTable">${join([['期初人口','期间出生','两组人口合计'][index],'活到统计终点','估计死亡总数','通常情况下预期死亡','超额死亡估计'],(v,i)=>`<div><dt>${v}</dt><dd>${[1,3].includes(i)?'− ':i?'= ':''}${values[i].toFixed(1)}</dd></div>`)}</dl><p class="remark">${r.notes[index]}</p>`
 }
 const row=r.series[index]
 return `<div class="scaleTitle"><span>${row.label}</span>${row.side?`<span>${row.side}</span>`:''}</div>
 <div class="dated">${join(row.ticks,(label,i)=>`<div><strong>${label}</strong><div class="track"><i style="width:${100*row.values[i]/row.scale}%"></i><b>${row.values[i].toFixed(row.dec||0)}${row.unit||''}</b></div>${row.more?`<em>${row.more[i]}</em>`:''}</div>`)}</div><p class="remark">${row.note}</p>`
}
function currentChoices(){
 return $$('[data-choice][aria-pressed="true"]').map(el=>[el.dataset.choice,el.dataset.option])
}
function restoreChoices(list){
 for(const [key,i] of list)document.querySelector('[data-choice="'+key+'"][data-option="'+i+'"]')?.click()
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-choice]')
 if(!btn||btn.getAttribute('aria-pressed')==='true')return
 const {choice,option}=btn.dataset
 const block=btn.closest('[data-widget]')
 for(const item of block.querySelectorAll('[data-choice]'))item.setAttribute('aria-pressed',item===btn)
 block.querySelector('.change').innerHTML=choice==='debate'?debateView(+option):recordView(choice,+option)
})
