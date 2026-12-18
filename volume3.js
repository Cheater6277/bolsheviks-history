'use strict'
// 第三卷封面、文献对照与统计图。渲染调用共用阅读器的资料和路由。
function volumeHero(last){
 return `<section class="hero thirdHero">
 <div class="art" aria-hidden="true">
   <div class="sky"></div><div class="sun"></div>
   <img class="miners" src="assets/v3/archive/miner.jpg" alt="" fetchpriority="high">
   <div class="fade"></div>
 </div>
 <div class="wrap heroIn">
   <div class="heroText">
    <div class="kicker"><b>第三卷</b><i></i><span>1928 — 1939</span></div>
    <h1>钢铁与面包</h1>
    <h2>从第一个五年计划到二战爆发</h2>
    <p>苏联建起了巨型工厂，也培养了数百万工人。为什么站在机器旁的人，越来越难决定何时可以让它停下？</p>
    <div class="heroActions"><a class="primary" href="#chapter/${last||17}">${last?'继续阅读':'开始阅读'}${icon('next',21)}</a><button class="outline" data-action="intro">${icon('book',19)}卷首导言</button></div>
   </div>
   <a class="credit" href="#photo/v3-miner" aria-label="查看封面合影及拼贴说明" title="查看封面合影及拼贴说明">${icon('photo',16)}封面原图 · 斯达汉诺夫与工友${icon('open',13)}</a>
 </div></section>`
}
function choices(kind,items){
 return '<div class="filters">'+join(items,(title,i)=>`<button data-choice="${kind}" data-option="${i}" aria-pressed="${!i}">${title}</button>`)+'</div>'
}

function volumeIntro(){
 showPanel('卷首导言',`<div class="prose"><small>第三卷　1928 — 1939</small>
 <h2>面包少了一块，谁能让机器停下来？</h2>
 <p>1932 年春，伊万诺沃工业州削减口粮配给，纺织工人停下了机器。到了七月，政治警察在维丘加罢工案的侦查报告里，转引了被告尤尔金的一句话。“我们要求召开全厂大会或工人代表会议。”</p>
 <p>为什么开会也得争取？第一卷里，工厂停工、工人返乡，一个以无产阶级名义执政的党眼看自己的社会基础在消失。第二卷里，党试图用城乡交换重建这层基础。到了第三卷，厂房和工人的数目都大幅增加。再回到机器旁，问一问谁有权召集大会、改动定额、撤换代表，答案就复杂起来。</p>
 <p>我们先去计划机关看国家怎样计算自己还剩多少时间，再看农户怎样计算还能吃几顿饭。粮食离开村庄，农民却可能在车站被送回。党掌握了动员全国的力量，党内曾经有权争论方向的人，却要在法庭上说明自己为何成了敌人。这几件事的联系，需要一件一件去查。</p></div>
 <a class="primary" href="#chapter/17">进入第十七章 ${icon('next')}</a>`)
}
function volumeNotes(){
 showPanel('编写说明',`<div class="prose"><h2>时间与疆界</h2>
 <p>本卷起于 1928 年 10 月 1 日第一个五年计划期的起算，止于 1939 年 9 月 1 日德国入侵波兰。终点指欧洲大战爆发。中国战场的战争早已开始。各章围绕问题展开，日期有交叠。</p>
 <h2>谁留下了记录</h2>
 <p>正文各节末尾列出依据。文献卡片按所列俄文版本摘译，〔〕是补出的语境。节本、报刊刊本、政治警察转述、审讯与事后回忆有不同的局限。我们保留工人和农民的要求，同时交代是谁记录和转交了这些话。</p>
 <p>饥荒各地的起点和损失估算口径不同。政治警察的分类、拦截人数和批准限额都不能直接换算成死亡人数。书中对不同立场的重建、首页问题和各节理论解释属于编者判断。讨论国家的危险，仍须追问谁有权决定让哪些人承担代价。</p>
 <h2>图像与对读</h2>
 <p>封面是两张照片的当代拼贴，点开图注可查原片与图像来源。资料库可以并排对读三卷的俄文选段。正文、摘译和图片随书保存，外部原文链接需联网。收藏、搜索和续读按卷分别处理，阅读记录只留在本机浏览器。</p></div>
 <a class="outline" href="#archive/refs">浏览参考资料 ${icon('next')}</a>`)
}
const voices3=[
 ['1932　开会','strike',19,'谁有权把全厂的人召集到一起？','工人对口粮不满，为什么提出一个关于会议的要求？给每个人补一点面包可以解决今天的困难。让工人自己选出代表，下次减少配给时，厂方就得面对一个仍在场的对手。'],
 ['1935　定额','record',22,'谁的最好成绩会变成明天的标准？','一个班组重新分工，熟练工可以少停几次风镐。会议上留下了破纪录者的姓名。等到推广这项经验，普通班组能否先问清配了几个助手，工具和巷道是不是一样？'],
 ['1936　结社','rights',22,'一个工人组织能否反对它的领导核心？','把宪法第 126 条的前后两部分连起来读。公民享有组织团体的权利，党被确认为所有劳动者组织的领导核心。假如工会和党组织在定额上有冲突，谁能作最后决定？'],
 ['1938　离职','labour',26,'换一家厂和改变这家厂，哪一件更难？','一名熟练工人可以提前通知厂方，去别处找待遇更好的工作。留下的人却要自己承担原有的定额。个人能移动，同伴能否约定条件，让厂方也遵守？']
]
function debate(){
 return `<section class="wrap more debate" data-widget="debate">${headLine('工人能决定什么？','<span class="edition">四份文献　/　原文与摘译</span>')}${choices('debate',voices3.map(a=>a[0]))}<div class="change" aria-live="polite">${debateView(0)}</div></section>`
}
function debateView(i){
 const [,id,chapter,question,reading]=voices3[i],d=get('doc','v3-'+id)
 return `<div class="issue"><small>${d.date}　/　${d.author}</small><h3>${question}</h3>
 <div class="readPair"><p lang="ru">${esc(d.ru)}</p><p>${esc(d.zh)}</p></div>
 <div class="ruling"><p>${reading}</p><div><a class="moreLink" href="#doc/${d.id}">查阅原文 ${icon('open',16)}</a><a class="moreLink" href="#chapter/${chapter}">读第${numeral[chapter]}章 ${icon('next',17)}</a></div></div></div>`
}


// 每组数列保留自己的分母和时间单位。切换统计时，同一数列的比较尺度保持不变。
const tables3={
 metal:{
 caption:'回看两个计划期　/　冶金', title:'钢铁产量何时开始跃升？',options:['钢','生铁','轧材'],
 desc:'全苏年产量，单位为万吨。原表分别统计炼铁、炼钢和轧制三个环节。这里按自然年选点，不能把三个环节相加当作新增金属。',
 labels:['1928 年','1932 年','1937 年'],max:1800,precision:0,sets:[[430,590,1770],[330,620,1450],[340,440,1300]],
 remarks:['到 1932 年，钢产量比 1928 年增加约 37%。再过五年，年产量已是 1932 年的三倍。决议中的工业总产值目标不能拿一种产品直接验收。','生铁的增幅先于钢。高炉多出一吨铁，还需要炼钢炉、运输、熟练工人和时间，才会变成工厂要用的钢材。','轧材已经接近用料部门需要的形状。一项吨数仍然答不了，有多少合用的钢轨按时运到了工地？'],
 note:'三组数据使用同一刻度。1956 年统计集回编，能帮助检验后来形成的生产能力。1929 年决定采用哪一种计划时，表中后两列都还不存在。',ref:'output approval allen'},

 rolls:{
 caption:'1930　/　集体农庄', title:'三月的入社比例，到七月还剩多少？',
 options:['北高加索','乌克兰三地带','伊万诺沃地区'],
 desc:'加入集体农庄的农户数，占该地区 1929 年春农户数的百分比。三地都用同一条 0 至 100% 的刻度。',
 labels:['1 月 20 日','3 月 10 日','7 月 20 日'], max:100,precision:1,unit:'%',
 sets:[[48.1,85.0,60.2],[17.2,67.2,30.9],[5.4,32.9,6]],
 remarks:['北高加索这行不含民族区。七月的比例仍高于一月，但已经比三月低了 24.8 个百分点。','这一行合计草原、右岸与左岸三地带。三月十户中将近七户入社，七月只剩三户左右。','伊万诺沃－沃兹涅先斯克州从很低的起点迅速扩张，七月又接近一月。与北高加索相比，不能从一条全国曲线推断地方经历。'],
 note:'同一地区三个日期的在册数字可以反映净变化。要知道哪一户何时退出、退出后能否取回牲畜，还须查申请书和村里的分配记录。',ref:'rolls appeal'},
 jobs:{
 caption:'1928 — 1937　/　劳动统计',title:'工厂里究竟多了多少人？',
 options:['大工业工人','工业生产人员','女工和女职员'],
 desc:'单位为万人。切换统计对象后，横条仍用同一刻度。请留意每张表怎样定义一个在工业中工作的人。',
 labels:['1928 年','1932 年','1937 年'],max:1050,precision:[0,1,2],
 sets:[[290,580,740],[377.3,800.0,1011.2],[79.57,204.31,329.80]],
 remarks:['大工业工人从 290 万增至 740 万，净增约 450 万。1937 年相当于 1928 年的约 2.55 倍。这两次点数不能告诉我们有多少人中途回乡。','这里数的是工业生产人员的年平均数，包括职员。表注还计入建筑工地的附属工业企业。不能把比第一张表多出来的人全算成新进厂的工人。','大工业女工和女职员，按各年 1 月 1 日人数统计。近十年间增加约 250 万。要知道有多少女工能当选为工人代表，另须有提名、选举与罢免的记录。'],
 note:'三张表互有重叠，不可相加。年初人数与全年平均数的口径不同，也不宜相除求比重。资料依切换次序列出。',ref:'industry staff female'},
 loss:{
 caption:'1930 年代初　/　人口损失',title:'一条饥荒估算需要交代哪些边界？',
 options:['乌克兰','哈萨克草原','俄罗斯联邦'],
 desc:'先辨认研究所指的人群、时段和损失类型，再读数字。',
 summaries:[
 ['约 390 万人','1932 — 1934　·　苏维埃乌克兰境内的超额死亡','人口学者估计，实际死亡比假定没有这场饥荒时多约 390 万。同期还估算出约 60 万出生缺额。这一项指原本预期会出生而没有出生的人，不能加到死亡人数里。','loss compareLoss'],
 ['约占三分之一','1930 年代初　·　以哈萨克族人口为分母','奥阿永的研究用这一比例说明哈萨克人因饥荒遭受的死亡损失。共和国境内还生活着其他族群。逃过边境的人从当地登记中消失，死亡估算还得处理这种迁移。','steppe ryskulov'],
 ['分地区、分月看','1932 — 1933　·　俄罗斯联邦境内的重灾区','比较北高加索、下伏尔加等地的超额死亡率，再读萨拉托夫来报，能看见两个尺度的差别。报告说得出哪处食堂停了供应，人口表能追踪一个地区哪些月份死亡集中。用一地的高峰外推全境会严重失真。','compareLoss lower saratov']
 ]},
 intercept:{
 caption:'1933 年 3 月　/　政治警察报告附表',title:'哪一个机关把人送了回去？',
 options:['全表合计','四地机关','其余机关'],desc:'自行动开始至 3 月 13 日，单位为人。横条按每页最大数缩放。第二条所指的人已包括在第一条内。',
 keys:['拦截','送回居住地'],
 sets:[
 [['合计',219460,186588]],
 [['乌克兰',37924,34433],['中央黑土区',43965,39008],['北高加索',47217,36611],['下伏尔加',10939,9866]],
 [['白俄罗斯',1477,464],['外高加索',7302,2037],['西部州',5115,4097],['中伏尔加',283,253],['交通部门',65238,59819]]
 ],
 remarks:['全表合计包含九个报送单位。切换后可以核对各行。','乌克兰机关报送的人数只占表内一部分。一个离乡寻找食物的人，可能在越过行政边界之后才遭拦截。','交通部门单列一行。报告机构所在地区不能直接当作被拦者的籍贯。'],
 note:'仅抄录可按行复核合计的两列。原表其他分类与合计存在出入，不用两列之差推算逮捕或死亡人数。',ref:'intercept flight'},
 routes:{
 caption:'1937 — 1938　/　审查程序',title:'一份材料送到哪里，谁来决定生死？',
 options:['第 00447 号','波兰行动','军事审判庭名单'],desc:'沿着文件的去向，辨认三种程序中的决定权。',
 summaries:[
 ['地方三人小组','行动命令　→　地方侦查材料　→　三人小组记录','中央规定打击对象和限额，地方可以申请追加。具体到一个人的姓名，翻开加里宁州的决定，可以看见三人小组依据案卷作出处置。被告没有机会在会上对质。','operation quotas limit','photo/v3-troika','看三人小组记录'],
 ['送往莫斯科的“相册”','早期程序　→　地方分批编册　→　中央核准','地方机关按类别汇编摘要，报内务人民委员和苏联检察长审批。翻到命令中每十天编一次名单的规定，试想一段摘要能保留多少质疑侦查结论的材料。这套程序后来有变化。','poland','doc/v3-polish','读第 00485 号命令'],
 ['先于法庭的批示','内务机关呈送　→　领导人圈批　→　交军事审判庭','叶若夫在 1938 年 7 月 26 日送上名单。对照呈件与批示，原列的 139 人中有一人被划去，剩下 138 人。要核实每个人最后的遭遇，还需逐人追查判决和执行记录。','signed page','photo/v3-list','看呈件与批示']
 ]}
}
const chapterTables={17:[2,'metal'],18:[0,'rolls'],19:[0,'jobs'],20:[2,'loss'],21:[1,'intercept'],24:[2,'routes']}
function chapterTool(chapter,part){
 const pair=chapterTables[chapter]
 if(!pair||pair[0]!==part)return ''
 const key=pair[1],r=tables3[key]
 return `<section class="chart record" data-widget="${key}"><small>读史料　/　${r.caption}</small><h2>${r.title}</h2>
 <p>${r.desc}</p>${choices(key,r.options)}<div class="change" aria-live="polite">${recordView(key,0)}</div>
 ${r.note?'<p>'+r.note+'</p>'+sources(r.ref):''}</section>`
}
function recordView(key,index){
 const r=tables3[key]
 if(r.summaries){
  const [title,scope,remark,refs,href,label]=r.summaries[index]
  return `<div class="recordNote"><h3>${title}</h3><small>${scope}</small><p class="remark">${remark}</p>${href?`<a class="moreLink" href="#${href}">${label} ${icon('next',16)}</a>`:''}${sources(refs)}</div>`
 }
 const rows=r.keys?r.sets[index]:r.sets[index].map((value,i)=>[r.labels[i],value])
 const ceiling=r.max||Math.max(...rows.map(row=>row[1]))
 const format=v=>r.keys?v.toLocaleString('en-US'):v.toFixed(r.precision[index]??r.precision)+(r.unit||'')
 return `${r.keys?`<div class="keyRow">${join(r.keys,v=>'<span>'+v+'</span>')}</div>`:''}
 <div class="paired">${join(rows,([label,...values])=>`<div><strong>${label}</strong><div>${join(values,(v,j)=>`<div class="track"><i style="width:${100*v/ceiling}%"></i><b><span class="assist">${r.keys?.[j]||r.options[index]}</span>${format(v)}</b></div>`)}</div></div>`)}</div>
 <p class="remark">${r.remarks[index]}</p>`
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
