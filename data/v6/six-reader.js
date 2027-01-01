'use strict'
function sixthCover(last){
 return `<section class="hero postHero sixHero">
 <div class="art" aria-hidden="true"><img ${bookImage('assets/v6/50.jpg','hero')} alt=""></div>
 <div class="wrap heroIn"><div class="heroText">
 <div class="kicker"><b>第六卷</b><i></i><span>1954 — 1964</span></div>
 <h1>解冻与权力</h1><h2>赫鲁晓夫的十年</h2>
 <p>在莫斯科，代表们听到一份揭露大清洗的报告。在布达佩斯，工人选出自己的委员会。承认过去错了以后，谁能决定明天怎么办？</p>
 <div class="heroActions"><a class="primary" href="#chapter/${last||44}">${last?'继续阅读':'开始阅读'}${icon('next',21)}</a><button class="outline" data-action="intro">${icon('book',19)}卷首导言</button></div>
 <a class="postLast" href="volume-8.html#chapter/58">全书终章　谁能以劳动者的名义作决定 ${icon('next',17)}</a>
 </div><a class="credit" href="#photo/v6-plate-50">${icon('photo',16)}莫斯科 · 赫鲁晓夫与航天员，1963 年 ${icon('open',13)}</a></div></section>`
}
function sixthIntro(){
 showPanel('卷首导言',`<div class="prose"><small>第六卷　/　1954 — 1964</small><h2>一封可以寄出的信</h2>
 <p>一家人等了十几年，终于能为 1937 年被捕的亲人要求复查。谁能找出当年的批示？谁能替他证明工龄？直到拿着平反证明回去找工作、找住处，那些当年把他带走的人还在不在原来的岗位上？</p>
 <p>第 44 章从复查人员的卷宗写起。往后几章里，工人委员会要决定什么时候复工，农庄得为新交到手里的机器付款，古巴也得问谁有权同美国谈妥撤弹。</p>
 <p>第 50 章回到 1964 年十月的权力交接。卷末专论延伸到勃列日涅夫时期，把一个钻井工长的两项纪录同企业奖金、家庭消费和经济增速放在一起，追问日子好起来以后，改动办事办法为什么更难了。</p>
 <a class="inlineLink" href="#chapter/44">秘密报告的来历 ${icon('next',17)}</a>
 <a class="inlineLink" href="#chapter/46">经济改革的得失 ${icon('next',17)}</a>
 <a class="inlineLink" href="#chapter/50">十月交接与卷末专论 ${icon('next',17)}</a></div>`)
}
function sixthNotes(){
 showPanel('第六卷的史料',`<div class="prose"><h2>会议过程与会后公报</h2><p>这十年的文件里，许多决定先后留下了谈话笔记、速记记录、报纸公报和事后回忆。它们各有读者。闭门会的记录能说明谁在场发言，未必能复原会前私下商议的内容。</p>
 <p>章节注号独立起算。点按红色数字查看出处，文献页保留短摘和本站译文，并标明经由英译或出版转录的材料。站外全文需联网。照片按原图题记说明，日历和席位试算是本站编制的阅读辅助。</p><a class="inlineLink" href="#archive">阅读档案与译文 ${icon('next',16)}</a></div>${method()}`)
}
function sixthClosing(){
 return `<section class="wrap postTail"><div><small>1964 — 1982　/　第七卷</small><h2>鼎盛与停滞</h2>
 <p>一批机器造好了，收货的厂却不肯要。沿着第 50 章的工资账，再看工业部、农庄和外贸机关怎样分担增长放慢的代价。</p>
 <a href="volume-7.html">进入第七卷 ${icon('next',20)}</a></div><img ${bookImage('assets/v7/57.jpg','figure')} alt="勃列日涅夫"></section>`
}
const sixthDesks={
 44:['秘密报告里的埃赫','同一人，三种记录','翻阅埃赫的卷宗',[
 ['1937','呈报清单','在他自己被捕以前，埃赫也曾参与选择镇压对象。先查那时的姓名和职务，再看后来怎样书写受害者。',9],
 ['申诉','被告向谁求助','埃赫在给斯大林的信中否认指控，说明供词如何取得。这封信当时没有救下他。',8],
 ['1956','党代会听见了什么','报告把当年的申诉变成揭露刑讯的证据。若只读这份报告，就看不见同一个人在早年镇压中扮演的角色。',8]]],
 45:['苏军开始撤离','十月的布达佩斯','主席团改变主意的两天',[
 ['10 月 30 日','撤出市区','苏共中央主席团讨论撤军与谈判。把军队撤出布达佩斯和把军队全部撤出匈牙利，是两个不同的决定。',11],
 ['10 月 31 日','莫斯科改弦更张','赫鲁晓夫要求重新考虑前一天的立场。此时纳吉政府还没有发表正式退出华沙条约的声明。',12],
 ['11 月 1 日','中立声明','纳吉政府得知新增苏军入境，宣布中立并退出华沙条约。把这一步移到十月三十一日以前，会倒置因果关系。',13]]],
 46:['拖拉机交给农庄','一台拖拉机的账','换了所有人，谁承担费用',[
 ['改组以前','机器拖拉机站','国营站拥有设备和技术人员，为农庄提供机械作业。农庄付出代价，却难以自行支配农忙时的机器。',6],
 ['出售以后','集体农庄','能自己安排拖拉机，是一项真实收益。购置、维护和组织机手也成了农庄自己的开支。',6],
 ['隔年再算','两座农庄可能得出相反答案','比较机器的成色、买价和还款期限，再问农庄有没有现金和修理能力。只看所有权转移，算不出谁从中受益。',7]]],
 47:['六月一日，收购价','新切尔卡斯克','同一户人家的两笔账',[
 ['买菜','商店的标价','全国提高部分食品零售价格，增加农产品收购激励的政策也改变了城镇家庭的伙食费。',8],
 ['上工','车间的定额','计件工人做同样长的班次，如果定额上调，挣到原来的钱就得再多做几件。',9],
 ['合在一起','谁能受理两笔账','定价机关可以说它没有动工资，工厂可以说它没有涨肉价。对于一家人，两笔变动却在同一张饭桌上相遇。',10]]],
 48:['电台归谁','北京会谈','把“共同使用”写进协议前',[
 ['电台','出资和所有权','承担建站费用的一方，未必就能在对方领土上享有指挥权。中方追问建成后的归属。',1],
 ['舰队','合作的不同理解','联合作战、提供技术和共同拥有舰队是三种安排。听两国领导人怎样澄清自己原本以为谈妥的事。',8],
 ['分歧公开','解释过去的权力','两党后来各自列举对方早年的错误。倒回去读会谈纪要，可以分辨当场的争执和后来才形成的评价。',19]]],
 49:['十月二十八日，两封信','1962 年 10 月 28 日','同一项决定，三个首都',[
 ['莫斯科','先让导弹离岛','赫鲁晓夫公开宣布拆卸并运回苏联导弹。信写给肯尼迪，执行命令的是驻古苏军。',16],
 ['华盛顿','没有写在公开信里的交换','美方私下谈及撤走部署在土耳其的导弹。美苏各自公布的文字都不足以独立说明谈判条件。',14],
 ['哈瓦那','五项要求仍然在桌上','卡斯特罗提出取消经济封锁、归还关塔那摩基地等条件。古巴能否拒绝在自己领土上接受检查，是下一轮争论。',18]]]
}
function sixthGuide(c){
 const n=c.sections.findIndex(s=>s.title.startsWith('卷末专论'))+1
 return n?`<button class="sixGuide" data-hop="[data-endpart='${n}']"><span><small>卷末专论　/　1965 — 1982</small><strong>经济改革、家庭生活与停滞</strong></span>${icon('down',19)}</button>`:''
}
function sixthChart(rows,unit,max,source){
 return `<strong>${unit}</strong><ol class="sixChart">${rows.map(([label,num])=>`<li><span>${label}</span><i aria-hidden="true"><b style="width:${num/max*100}%"></b></i><em>${num}</em></li>`).join('')}</ol><p>${source}</p>`
}
function sixthSeries(i){
 if(i===2)return sixthChart([['1961–65',6.5],['1966–70',7.8],['1971–75',5.7],['1976–80',4.3],['1981–85',3.6]],'生产的国民收入 · 年均增幅（%）',10,'按可比价格，每组五年。横轴从 0 到 10%。末组跨越勃列日涅夫任期。见注 45。')
 const a=i?[29,64,76,78]:[17,43,77,82]
 return sixthChart([1965,1970,1975,1976].map((y,k)=>[y,a[k]]),'城镇每百户家庭 · '+(i?'洗衣机':'冰箱')+'（台）',100,'年末家中已有的台数，横轴从 0 到 100 台。末两行只相隔一年。见注 44。')
}
function sixthExercise(c,i){
 if(c.id===50&&c.sections[i].title.startsWith('冰箱'))return `<aside class="sixDesk"><small>统计对读　/　家庭与国家</small><h2>家里添了什么，经济增长多快</h2>
 <div class="deskTabs" role="group" aria-label="切换统计口径">${['冰箱','洗衣机','国民收入'].map((t,k)=>`<button data-six-series="${k}" aria-pressed="${k===0}">${t}</button>`).join('')}</div>
 <div class="deskResult" aria-live="polite" aria-atomic="true">${sixthSeries(0)}</div></aside>`
 // 小节扩写后位置会变化。每项互动只在与它相连的论述之后出现。
 const desk=sixthDesks[c.id]
 const anchor=c.id===50?'全民国家的许诺':desk?.[0]
 if(!anchor||!c.sections[i].title.startsWith(anchor))return ''
 if(c.id===50)return `<aside class="sixDesk voteDesk"><small>1961　/　党章第二十五条</small><h2>有多少人必须换届离开</h2>
 <p>假设有一个 60 席、席位不增减的委员会。点选层级，按党章的最低更新比例重新排座。图中人数为演算示例。</p>
 <div class="deskTabs"><button data-vote="4" aria-pressed="true">中央委员会</button><button data-vote="3" aria-pressed="false">州委</button></div>
 <div class="deskResult" aria-live="polite">${voteCount(4)}</div>
 <a class="inlineLink" href="#doc/v6-50-1">核对俄文条款 ${icon('open',14)}</a></aside>`
 const [,kicker,title,pages]=desk
 return `<aside class="sixDesk" data-desk="${c.id}"><small>${kicker}</small><h2>${title}</h2>
 <div role="group" class="deskTabs" aria-label="${title}">${join(pages,([label],n)=>`<button data-stepdesk="${n}" aria-pressed="${n===0}">${label}</button>`)}</div>
 <div class="deskResult" aria-live="polite">${deskText(c,pages[0])}</div></aside>`
}
function voteCount(f){
 const count=60/f
 return `<div class="seatSheet" aria-hidden="true">${Array.from({length:60},(_,i)=>i<count?'<i class="newSeat"></i>':'<i></i>').join('')}</div><strong>至少换入 ${count} 人　·　${f===4?'四':'三'}分之一</strong><p>红色为最低更新席位。其余 ${60-count} 人至多可以留任。这个比例能改变成员构成，无法告诉我们谁能提名、谁有权随时撤换代表。</p>`
}
function deskText(c,[label,title,p,ref]){
 return `<strong>${title}</strong><p>${postText(c,p+'['+ref+']')}</p>`
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-stepdesk],[data-vote],[data-six-series]')
 if(!b)return
 const box=b.closest('.sixDesk'),id=Number(box.dataset.desk)
 for(const t of box.querySelectorAll('.deskTabs button'))t.setAttribute('aria-pressed',String(t===b))
 box.querySelector('.deskResult').innerHTML=b.hasAttribute('data-six-series')?sixthSeries(+b.dataset.sixSeries):b.dataset.vote?voteCount(Number(b.dataset.vote)):deskText(get('chapter',id),sixthDesks[id][3][Number(b.dataset.stepdesk)])
})
