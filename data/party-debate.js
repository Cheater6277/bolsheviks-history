// 只比较历史上实际提出的主张。引号内是篇名，人物主张均为编者转述。
;(()=>{
 'use strict'
 const entries=[
  {
   year:'1903',label:'党员资格',place:'伦敦 · 俄国社会民主工党二大',
   title:'替党送报的人算不算党员？',
   prompt:'设想一位铁路工人，认同党纲，出钱支持党，还按指示长期运送地下报刊，唯独没加入支部。',
   sides:[
    ['martov','马尔托夫','算。他一直在为党做事。','在秘密工作中，一个人可以长期受组织指导，却不便正式加入。党章得给这样的同志留个位置。','党章第一条通过稿','https://www.marxists.org/history/international/social-democracy/rsdlp/1903/rules.htm'],
    ['lenin','列宁','还差一步。他须加入一个党组织。','协助者可以有很多，党员的责任却必须有人核实。只有本人在一个组织内工作，组织才有明确的权力约束他，他也能在内部参与决定。','列宁的党章草案','https://www.marxists.org/archive/lenin/works/1903/2ndcong/7.htm']
   ],
   result:'表决记录 · 谁是多数派？',
   note:'列宁的措辞被否决，马尔托夫的措辞获通过。普列汉诺夫支持列宁，托洛茨基支持马尔托夫。后来部分代表离席，到选举领导机关时多数已经换边。布尔什维克（多数派）和孟什维克（少数派）的叫法来自后一阶段。',
   tally:[['列宁',23,28,0],['马尔托夫',28,22,1]],
   source:['二大第 23 次会议记名表决','https://www.marxists.org/history/international/social-democracy/rsdlp/1903/ch23.htm'],
   more:['plekhanov','普列汉诺夫']
  },
  {
   year:'1914',label:'战争拨款',place:'柏林 · 德意志帝国议会',
   title:'救济伤兵和继续打仗，能否分开？',
   prompt:'8 月，德国社民党团支持政府为战争筹款。到 12 月，政府再次要钱，党团里有人决定公开反对。',
   sides:[
    ['ebert','艾伯特','支持拨款，保卫国家。','艾伯特支持 8 月党团的决定。党团声明把俄国沙皇专制视为威胁，主张保卫德国的独立，同时反对征服战争。替党团宣读声明的哈阿兹本人却反对拨款。','8 月 4 日党团声明','https://germanhistorydocs.org/de/das-wilhelminische-kaiserreich-und-der-erste-weltkrieg-1890-1918/die-sozialisten-unterstuetzen-den-krieg-4-august-1914'],
    ['liebknecht','李卜克内西','救济太少，军费却不能再给。','8 月他还在遵守党团纪律。到 12 月，他在书面解释中把两笔钱分开。救济金可以再加，政府却不能以反对沙皇为由，把德国工人送去征服别国。','12 月 2 日表决说明','https://www.marxists.org/deutsch/archiv/liebknechtk/1914/12/reichstag.htm']
   ],
   result:'从一张反对票到党组织分裂',
   note:'1914 年 12 月 2 日，李卜克内西是全院唯一投反对票的人。1915 年反对继续拨款的议员越来越多，其中还有素来主张渐进改革的伯恩施坦。1917 年，反战派另组德国独立社会民主党。战前的理论派别和战时的投票阵线没有重合。',
   source:['德国历史博物馆 · 战时党争','https://www.dhm.de/lemo/kapitel/kaiserreich/innenpolitik/spd2'],
   more:['bernstein','伯恩施坦']
  },
  {
   year:'1918',label:'政权归属',place:'柏林 · 十一月革命之后',
   title:'工兵代表会能否投票把权力交给议会？',
   prompt:'德皇下台，各地工人和士兵选出代表。全国代表大会要决定，是由代表会执政，还是选举制宪的国民议会。',
   sides:[
    ['luxemburg','卢森堡','争取由工兵代表会执政。','她希望工人把决定工厂和国家事务的权力握在自己手里。但在选举已成定局以后，她又主张共产党参选，去争取信任议会的工人。','卢森堡的两次表态','https://www.dhm.de/lemo/biografie/rosa-luxemburg'],
    ['ebert','艾伯特','请全国选民决定政体。','来自工厂和军营的代表已经帮助组成临时政府。艾伯特希望及早举行全国选举，让没有在工厂和军营里选出代表的人也能决定德国的政体。','艾伯特年表','https://www.dhm.de/lemo/biografie/friedrich-ebert']
   ],
   result:'代表大会和建党大会作出了什么决定？',
   note:'12 月，全国工兵代表大会支持在次年 1 月 19 日选举国民议会。到德国共产党成立大会上，主张参选的卢森堡又输给了要求抵制选举的党内多数。工兵代表会与议会能否并存的争论，同年也在列宁和考茨基之间展开。',
   source:['全国工兵代表大会记录综述','https://www.dhm.de/lemo/kapitel/weimarer-republik/revolution-191819/reichsraetekongress-1918'],
   more:['kautsky','考茨基']
  }
 ]
 const source=(label,url)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`
 const bio=(id,name)=>`<a href="people.html#${id}">读${name}传 →</a>`
 function statement(entry,index){
  const [id,name,title,description,label,url]=entry.sides[index]
  return `<div class="pdText"><strong>${title}</strong><p>${description}</p><div class="pdLinks">${bio(id,name)}${source(label,url)}</div></div>`
 }
 function tally(rows){
  if(!rows)return ''
  return `<div class="pdVotes">${rows.map(([name,yes,no,abs])=>`<div><b>${name}案</b><span>赞成 ${yes}　反对 ${no}　弃权 ${abs}</span>
    <i aria-hidden="true" style="grid-template-columns:${yes}fr ${no}fr ${abs}fr"><i></i><i></i><i></i></i></div>`).join('')}</div>`
 }
 function debate(entry){
  return `<div class="pdSpread">
   <div class="pdTopic"><small>${entry.place}</small><h3>${entry.title}</h3><p>${entry.prompt}</p></div>
   <div class="pdChoices"><div role="group" aria-label="切换人物立场">${entry.sides.map(([id,name],i)=>{
    const photo=window.CROSS_PEOPLE.find(p=>p.id===id)?.src
    return `<button type="button" data-debate-side="${i}" aria-pressed="${i===0}">${photo?`<img src="${photo}" alt="" loading="lazy">`:''}${name}</button>`
   }).join('')}</div>
   <div class="pdStatement" aria-live="polite">${statement(entry,0)}</div></div>
  </div><details class="pdOutcome"><summary>${entry.result}</summary>${tally(entry.tally)}<p>${entry.note}</p>
  <div class="pdLinks">${source(...entry.source)}${bio(...entry.more)}</div></details>`
 }
 function render(){
  return `<section class="partyDebate" aria-label="俄德社会主义者的三场争论">
   <div class="pdDates" role="group" aria-label="选择争论">${entries.map((entry,i)=>`<button type="button" aria-pressed="${i===0}" data-debate-year="${entry.year}"><b>${entry.year}</b><span>${entry.label}</span></button>`).join('')}</div>
   <div class="pdPage" aria-live="polite">${debate(entries[0])}</div>
  </section>`
 }
 document.addEventListener('click',ev=>{
  const btn=ev.target.closest('[data-debate-year],[data-debate-side]')
  if(!btn||btn.getAttribute('aria-pressed')==='true')return
  const root=btn.closest('.partyDebate')
  if(!root)return
  btn.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
  const year=root.querySelector('[data-debate-year][aria-pressed="true"]').dataset.debateYear
  const entry=entries.find(d=>d.year===year)
  if(btn.dataset.debateYear)root.querySelector('.pdPage').innerHTML=debate(entry)
  else root.querySelector('.pdStatement').innerHTML=statement(entry,Number(btn.dataset.debateSide))
 })
 window.partyDebate={render}
})()
