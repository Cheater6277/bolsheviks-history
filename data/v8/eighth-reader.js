'use strict'
function eighthCover(last){
 return `<section class="hero postHero eightHero">
 <div class="art" aria-hidden="true"><img ${bookImage('assets/turn9/t45a.jpg','hero')} alt=""><span>1991<span>МОСКВА · 20 VIII</span></span></div>
 <div class="wrap heroIn"><div class="heroText"><div class="kicker"><b>第八卷</b><i></i><span>1982 — 1991</span></div>
 <h1>改革与解体</h1><h2>最后一代苏共干部</h2>
 <p>一九八七年，党可以让叶利钦交出莫斯科市委的办公室。两年后，同一座城的选民又把他送回了大会堂。谁给了他第二次机会？</p>
 <div class="heroActions"><a class="primary" href="#chapter/${last||59}">${last?'继续阅读':'开始阅读'}${icon('next',21)}</a><button class="outline" data-action="intro">${icon('book',19)}卷首导言</button></div>
 <a class="postLast" href="volume-7.html#chapter/58">对读第 58 章　谁有权代表劳动者 ${icon('next',17)}</a>
 </div><a class="credit" href="#photo/v8-plate-65">${icon('photo',16)}莫斯科白宫附近，1991.08.20 ${icon('open',13)}</a></div></section>`
}
function eighthIntro(){
 showPanel('卷首导言',`<div class="prose"><small>第八卷　/　1982 — 1991</small><h2>被选出来的反对者</h2>
 <p>调试工舒宁告诉安德罗波夫，干了六年，每天还要学。总书记到车间追问厂长没有讲清楚的事。八年以后，矿工还会向政府提出要求，只是他们可以另挑一个政府。</p>
 <p>要知道这个党为什么从内部瓦解，可以沿着三条线读。每条线上，曾经帮助它执政的本领后来都被用到了新的地方。</p>
 <a class="inlineLink" href="#chapter/59">干部　从厂里问起，追到苏共二十八大 →</a>
 <a class="inlineLink" href="#chapter/62">工人　从贮灰场读到煤矿的转隶 →</a>
 <a class="inlineLink" href="#chapter/64">共和国　从人链读到独联体 →</a>
 <a class="inlineLink" href="data/text/book-8.html">打开第八卷文字版 →</a></div>`)
}
function eighthNotes(){
 showPanel('第八卷的史料',`<div class="prose"><h2>同一场会议，三种证据</h2>
 <p>会上提出的建议、正式文本和半年以后的执行报告，能回答的问题各不相同。报纸发表过一段问答，不能保证工人说的每句话都登上了报纸。第六十三章里两个相同的八十人，也不能凭人数断定为同一份名单。</p>
 <p>各节资料列明所据版本。IstMat 和 Sorgesu 有时提供同一底本。文中有删节、重排的长篇选段，可沿节末链接核对原节和原注。</p>
 <a class="inlineLink" href="data/turn/44.html">第十二辑通读　矿工的代表走进了会场 ↗</a><a class="inlineLink" href="data/turn/45.html">第十三辑通读　联盟的最后一年 ↗</a></div>`)
}
function eighthClosing(){
 return `<section class="wrap postTail"><div><small>1991 — 1993　/　尾声</small><h2>工龄比国家长</h2><p>一个人始终住在同一条街上，去过的两家工厂却分属两个国家。谁承认劳动手册上那行已经褪色的字？</p><a href="#chapter/66">读独联体的建立 ${icon('next',20)}</a></div>${poster('v8-plate-66')}</section>`
}
const eighthPairs={
 60:[9,'提名与当选','一名书记可以由几个人竞争？',[['提名','提议允许列出多名候选人。上级机关还可以推荐人选。'],['当选','一张名单上能写几个人，和投票时是否真有几个人可选，需要分别查证。']]],
 62:[4,'统计年鉴','两个百分数能相加吗？',[['按供货额','98.6%　全国工业合同供货完成率。分母是约定供应的产品总额。'],['按企业数','19%　未完整履约的企业和联合体所占比重。一个大厂少交一件也可能在内。']]],
 63:[0,'学院会议','八十人等于八十人吗？',[['重新登记','党委安排重新登记，80 人办理。名单没有随报告公布。'],['留下表决','会议表决时剩 80 人，正反票数相同。没有证据说明这就是登记的 80 人。']]],
 64:[5,'同一天的选票','赞成留在什么样的联盟？',[['白票','70.2%　乌克兰参加联盟公投者中的赞成比例。所问的是更新后的联邦。'],['灰票','约 80.17%　共和国问卷以乌克兰国家主权宣言为条件。两种赞成在当时可以相容。']]],
 65:[4,'州委收到密电以后','电报走了多远？',[['19 日 16 时','代理书记收到中央密电。指示要求党员协助紧急状态委员会。'],['19 日 18 时','与苏维埃主席团开会，另两位书记同企业负责人碰面。'],['20 日 9 时','党内征询仍在继续。这份报告作于事后，记不下所有参加者的想法。']]],
 66:[8,'独联体','成立能定在哪一天？',[['12 月 8 日','三国签协定，确认苏联停止存在。其他共和国尚未共同署名。'],['12 月 21 日','十一国在阿拉木图签议定书。各自批准的日期还要另查。'],['1993 年','一月二十二日通过宪章。独联体没有取得对成员国的超国家权力。']]]
}
function eighthExercise(c,i){
 const task=eighthPairs[c.id]
 if(!task||task[0]!==i)return ''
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
