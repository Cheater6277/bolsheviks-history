'use strict'
// 第二卷独有的封面、论争对照与史料读图。渲染调用共用阅读器的资料和路由。
function volumeHero(last){
 return `<section class="hero secondHero">
 <div class="art" aria-hidden="true">
   <div class="sky"></div><div class="sun"></div>
   <img class="garden" src="assets/v2/archive/gorki.jpg" alt="" fetchpriority="high">
   <div class="fade"></div>
 </div>
 <div class="wrap heroIn">
   <div class="heroText">
    <div class="kicker"><b>第二卷</b><i></i><span>1922 — 1928</span></div>
    <h1>一国与世界</h1>
    <h2>从苏联成立到第一个五年计划</h2>
    <p>等不到欧洲革命，苏联能否独自建成社会主义？当工厂需要机器、城市需要粮食，谁来支付工业化的第一笔钱？</p>
    <div class="heroActions"><a class="primary" href="#chapter/${last||9}">${last?'继续阅读':'开始阅读'}${icon('next',21)}</a><button class="outline" data-action="intro">${icon('book',19)}卷首导言</button></div>
   </div>
   <a class="credit" href="#photo/v2-gorki" aria-label="查看封面合影及拼贴说明" title="查看封面合影及拼贴说明">${icon('photo',16)}封面原图 · 高尔基庄园，1922 年 9 月${icon('open',13)}</a>
 </div></section>`
}
function volumeIntro(){
 showPanel('卷首导言',`<div class="prose"><small>第二卷　1922 — 1928</small>
 <h2>活下来以后，怎样安排明天？</h2>
 <p>第一卷结束时，布尔什维克保住了政权。一份由四个共和国签订的条约，给这个政权取了新名字。同一天，列宁开始口授一份笔记，警告条约许给弱小民族的权利可能落空。</p>
 <p>从这一天起，沿着两条线读。第一条跟着“我们”走。这个词什么时候指工人，什么时候指党，又什么时候指整个联盟？第二条跟着一袋粮走。谁把它看成来年的种子，谁把它看成可以出口换取机器的余粮？到 1928 年，两条线在收购站碰头。</p>
 <p>可以从第九章接着读，也可以先在首页切换斯大林与托洛茨基的四场争论。每章把史料、不同立场的重建和编者的理论解释分别标出。读到结尾，请把建设的许诺同谁有权拒绝垫付放在一起考虑。</p></div>
 <a class="primary" href="#chapter/9">进入第九章 ${icon('next')}</a>`)
}
function volumeNotes(){
 showPanel('编写说明',`<div class="prose"><h2>两端的日期</h2>
 <p>本卷从 1922 年 12 月 30 日写到 1928 年 10 月 1 日。章节依问题展开，日期有交叠。计划期起算与次年正式批准分列。少数后来编成的统计、回忆和跨年照片只作回证或环境参照。</p>
 <h2>怎样辨认一项判断</h2>
 <p>段末的资料可以展开查阅。俄文卡片由本项目摘译，省略处有省略号，〔〕内补出语境。转引、后来的自述和政治警察转述均另加说明。史料原件、学术研究与编者重建各有不同的证明范围。</p>
 <p>“不同立场”和首页论争对照均为编者概括。理论部分以生存处境、知觉和黑格尔式内在批判重读史料，无法替当事人作证。我们也不把政策挫败当作镇压的理由。</p>
 <h2>影像与阅读记录</h2>
 <p>封面采用当代拼贴，图像详情可读原片说明及权利标记。正文与图片可离线阅读，外部文献需联网。搜索、收藏、续读按卷分开，记录仅保存在本机浏览器。更多资料见项目 notes 目录下的校勘说明和图像索引。</p></div><a class="outline" href="#archive/refs">浏览参考资料 ${icon('next')}</a>`)
}

const disputes=[
 {tab:'一国社会主义',years:'1924 — 1928',chapter:12,ask:'没有新的革命胜利，国内建设能走到哪一步？',
 sides:[
 ['国内建设与国际保障可以分开','工农联盟和主要生产资料公有，使一国具备建成完整社会主义社会的条件。若要彻底排除外来干涉和复辟危险，仍需要别国工人取得胜利。','revise conference'],
 ['世界市场已经进入工厂内部','可以而且必须立即建设。只要工厂生产率还受国际分工、技术和成本约束，单靠境内的阶级关系，就无法判定社会主义是否可以完成。','inter abroad']],
 note:'斯大林的公式在 1924 年发生变化。此处用托洛茨基 1928 年的系统批评回看这场争论。'},
 {tab:'工业化',years:'1925 — 1927',chapter:13,ask:'先积累机器，还是先扩大买得起机器的市场？',
 sides:[
 ['从工农联盟中取得建设资金','十四大提出逐步具备制造机器的能力。当时斯大林同布哈林结盟，强调维持中农的合作，警惕过分加重农村负担损害工业市场。','xiv home'],
 ['用计划和外贸加快设备更新','联合反对派要求提高工业投资。它主张从富裕农户借取至少一亿五千万普特粮食，用出口收入换先进设备。托洛茨基后来明言这项借款带有强制性。','joint loan turn abroad']],
 note:'此处比较的是 1925 至 1927 年的方案。到 1928 年，斯大林自己开始为农民承担额外积累作公开辩护。'},
 {tab:'党内民主',years:'1923 — 1927',chapter:14,ask:'怎样区分纠正错误的批评与破坏统一的派别？',
 sides:[
 ['多数决议必须有约束力','斯大林把反对派另立组织、印发纲领和示威视作对统一的挑战。党内争论由此可以转入纪律程序，继续维持派别可能意味着失去党籍。','block xv unity'],
 ['机关也会切断党与工人的联系','托洛茨基要求党内基层和青年有机会批评领导机关。后来联合反对派以集体纲领争取支持，但这种党内民主仍有一党统治的边界。','course joint']],
 note:'1921 年禁止派别的决定早于两派决裂。不能由托洛茨基后来的抗议推断他一向支持多党竞争。'},
 {tab:'中国革命',years:'1927 年春夏',chapter:14,ask:'要争取盟友，就得留在同一个组织里吗？',
 sides:[
 ['区分蒋介石和武汉方面','上海清党后，斯大林认为还有力量可在武汉国民党内争取。共产党一旦退出，便可能把同盟者和活动阵地一起让给敌人。','wuhan cnDate'],
 ['组织独立与行动合作可以并存','托洛茨基四月的文稿主张分清退出与断绝合作。六月他又追问，为什么反对派迟迟没有把立即退出的要求向基层公开讲明。','front cn']],
 note:'中国参与者有自己的政治目的。可从第十四章重读湖南农会的行动和国共合作的破裂。'}
]
function choices(kind,items){
 return '<div class="filters">'+join(items,(title,i)=>`<button data-choice="${kind}" data-option="${i}" aria-pressed="${!i}">${title}</button>`)+'</div>'
}
function debate(){
 return `<section class="wrap more debate" data-widget="debate">${headLine('斯大林与托洛茨基','<span class="edition">论争对照　/　编者概述</span>')}${choices('debate',disputes.map(a=>a.tab))}<div class="change" aria-live="polite">${debateView(0)}</div></section>`
}
function debateView(which){
 const item=disputes[which]
 return `<div class="issue"><small>${item.years}</small><h3>${item.ask}</h3>
 <div class="voices">${join(item.sides,([stand,argument,refs],i)=>{
   const author=get('person',i?'v2-trotsky':'v2-stalin')
   return `<section><a class="voice" href="#person/${author.id}"><img src="${author.src}" alt="" loading="lazy"><span>${author.name} ${icon('open',15)}</span></a>
   <div><h4>${stand}</h4><p>${argument}</p>${sources(refs)}</div></section>`
 })}</div><div class="ruling"><p>${item.note}</p><a class="moreLink" href="#chapter/${item.chapter}">读第${numeral[item.chapter]}章 ${icon('next',17)}</a></div></div>`
}

const records={
 school:{caption:'1897 与 1920',title:'每千人中，有多少人识字？',options:['全体','女性','男性'],keys:['1897 年','1920 年'],labels:['欧洲俄国','北高加索','西西伯利亚','原表总平均'],
 sets:[[[229,330],[150,281],[108,218],[223,319]],[[136,255],[56,215],[46,134],[131,244]],[[326,422],[241,357],[170,307],[318,409]]],
 remarks:['原表总平均从每千人 223 人升至 319 人。到 1920 年，列宁所引的统计里仍有超过半数的人不识字。','以北高加索为例，每千名女性中识字者由 56 人增至 215 人。起点很低，增长幅度和已经达到的水平要分别看。','西西伯利亚 1920 年每千名男性中有 307 人识字，同区女性为 134 人。总平均会遮住这些差异。'],
 desc:'单位为每千人中的人数。最后一行照录原表，并非以上三行的算术平均。',note:'列宁 1923 年引用的历史分区和统计口径。两次统计相隔 23 年，不能把变化全部归给十月革命后的政策，也不能外推为苏联全国的学龄儿童识字率。',ref:'diary'},
 grain:{caption:'1926 与 1927',title:'从哪个月开始少收了粮？',options:['逐月收购','七月起累计'],keys:['1926 年','1927 年'],labels:['7 月','8 月','9 月','10 月','11 月'],
 sets:[[[12.4,15.7],[40.3,56.8],[70.2,69.4],[77.3,48.9],[74.1,29.7]]],
 remarks:['9 月当月刚低于上年，10 月差距拉大。11 月只收到上年同月的 40.1%。','9 月末累计仍多 19.0 百万普特，10 月末转为少 9.4。五个月合计从 274.3 降到 220.5 百万普特，下降约 19.6%。'],
 desc:'苏联中央收购的黑麦和小麦合计，单位为百万普特。每年取 7 至 11 月。',note:'据贸易人民委员部 1928 年 12 月 29 日回顾报告。网页的全谷物月表和合计有出入，这里只采用可复算的黑麦和小麦分表。收购量不能直接说明总产量、库存或农户动机。',ref:'totals'}
}
function recordView(key,index){
 const r=records[key],grain=key==='grain'
 const values=grain&&index?r.sets[0].map((row,i)=>row.map((_,series)=>r.sets[0].slice(0,i+1).reduce((sum,p)=>sum+p[series],0))):r.sets[index]
 const max=grain?(index?300:80):450
 return `<div class="keyRow">${join(r.keys,v=>'<span>'+v+'</span>')}</div>
 <div class="paired">${join(values,(row,i)=>`<div><strong>${r.labels[i]}</strong><div>${join(row,(v,j)=>`<div class="track"><i style="width:${100*v/max}%"></i><b><span class="assist">${r.keys[j]}</span>${v.toFixed(grain?1:0)}</b></div>`)}</div></div>`)}</div>
 <p class="remark">${r.remarks[index]}</p>`
}
function chapterTool(chapter,part){
 const key=chapter===10?'school':chapter===15?'grain':null
 if(!key||part!==0)return ''
 const r=records[key]
 return `<section class="chart record" data-widget="${key}"><small>读统计表　/　${r.caption}</small><h2>${r.title}</h2>
 <p>${r.desc}</p>${choices(key,r.options)}<div class="change" aria-live="polite">${recordView(key,0)}</div>
 <p>${r.note}</p>${sources(r.ref)}</section>`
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
