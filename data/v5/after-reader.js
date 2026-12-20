'use strict'
function volumeHero(last){
 return `<section class="hero postHero">
 <div class="art" aria-hidden="true"><img src="assets/v5/37.jpg" fetchpriority="high" alt=""></div>
 <div class="wrap heroIn"><div class="heroText">
 <div class="kicker"><b>第五卷</b><i></i><span>1945 — 1954</span></div>
 <h1>胜利以后</h1><h2>从复员列车到核电站</h2>
 <p>从柏林回来的人，要重新找工作、找房子，找回自己支配一天的权利。国家还在动员。和平从哪一天开始？</p>
 <div class="heroActions"><a class="primary" href="#chapter/${last||37}">${last?'继续阅读':'开始阅读'}${icon('next',21)}</a><button class="outline" data-action="intro">${icon('book',19)}卷首导言</button></div>
 <a class="postLast" href="#chapter/44">全书终章　谁有权代表劳动者 ${icon('next',17)}</a>
 </div><a class="credit" href="#photo/v5-plate-37">${icon('photo',16)}莫斯科 · 迎接复员军人，1945 年 ${icon('open',13)}</a></div></section>`
}
function volumeIntro(){
 showPanel('卷首导言',`<div class="prose"><small>第五卷　1945 — 1954</small><h2>今天可以回家了吗</h2>
 <p>上一卷结束在柏林。这一卷从一张开往家乡的车票开始。打仗时服从同一道命令的两个人，回来以后，一个坐到了办公室的桌子后面，另一个拿着证明到桌前排队。两个人还在为同一个目标工作吗？</p>
 <p>前三章读复员、饥荒和欧洲的战后分裂。接着把视线移到东北和朝鲜半岛。沿着莫斯科发出的电报，看看它在盟友那里能换到多少服从。最后回来读一次党代会、一场罢工和实验室里的夜班。</p>
 <p>第 43 章的两项工程把正文收在 1954 年。第 44 章回望五卷，延伸至苏联解体和今天的劳动。读到不同意的地方，可以点正文的红色注号查出处，再读原件摘译。</p>
 <a class="inlineLink" href="#chapter/37">从复员法读起 ${icon('next',17)}</a>
 <a class="inlineLink" href="#chapter/44">直接读全书终章 ${icon('next',17)}</a></div>`)
}
function volumeNotes(){
 showPanel('本卷史料与读法',`<div class="prose"><h2>文件、回忆与判断</h2><p>注号在每章从头起算，点按查阅来源。文献页列出短摘和本站译文。俄文转录、英译本、研究者整理与数据库在题注中分别标明，完整外部原件需联网查看。</p>
 <p>日期按公历。章节循问题展开，时间会有重叠。封面照片拍于 1945 年 8 月，终章照片为 1989 年莫斯科集会，不是正文写到的西伯利亚矿区。</p><a class="inlineLink" href="#archive">浏览全卷文献 ${icon('next',16)}</a></div>${method()}`)
}
function debate(){
 return `<section class="wrap postTail"><div><small>1914 至今　/　全书终章</small><h2>谁有权代表劳动者</h2>
 <p>1989 年，一群矿工走出了以自己命名的工人大会。为什么到了表决那一刻，他们得先离开会场，才能让彼此的声音被听见？</p>
 <a href="#chapter/44">从两封信读起 ${icon('next',20)}</a></div>${poster('v5-plate-44')}</section>`
}
function currentChoices(){return document.querySelector('[data-hours]')?.value}
function restoreChoices(value){
 const el=document.querySelector('[data-hours]')
 if(el){el.value=value;hoursBalance(el)}
}
function hoursBalance(el){
 const box=el.closest('.postCalc'),extra=Number(el.value),left=80-extra
 box.style.setProperty('--postgain',left/80*100+'%')
 box.querySelector('output').textContent=extra+' 小时'
 box.querySelector('.calcTotal').textContent='全组实际节省 '+left+' 小时'
 box.querySelector('.calcDetail').textContent='保留 10 个岗位，工资不变，平均每人每周工作 '+(40-left/10)+' 小时。'+(left?'每人可多出 '+left/10+' 小时自由时间。':'若只看主工序，仍会误以为省了两份全职工作。')
}
function postCalc(){
 return `<aside class="postCalc" style="--postgain:75%">
 <small>工时试算　/　假设案例</small><h2>八十小时去了哪里</h2>
 <p>10 人每周各工作 40 小时。新工具让主工序从 400 小时减到 320 小时。维持原有产量和质量，还得加上等待、复核与返工。</p>
 <label for="addBack">加回遗漏的劳动 <output for="addBack">20 小时</output></label>
 <input id="addBack" data-hours type="range" min="0" max="80" step="5" value="20">
 <div class="postScale"><span>0 小时</span><span>80 小时</span></div>
 <div class="postBalance" aria-hidden="true"></div>
 <div aria-live="polite"><strong class="calcTotal">全组实际节省 60 小时</strong><p class="calcDetail">保留 10 个岗位，工资不变，平均每人每周工作 34 小时。每人可多出 6 小时自由时间。</p></div>
 <details><summary>谁承担了复核劳动？</summary><p>这里假定所有任务由原班组分担。若复核转给合同工，应把他们的工时和工资一并纳入谈判。试算只核对劳动时间，没有扣除设备、能源与培训成本。</p></details></aside>`
}
function postText(c,s){
 return esc(s).replace(/\[(\d+)\]/g,(_,n)=>`<button type="button" class="postCite" aria-label="查阅第 ${n} 条出处" data-source="p${c.id}n${n}"><sup>[${n}]</sup></button>`)
}
function afterReading(c){
 const id=c.id,prev=id===37?'volume-4.html#chapter/36':'#chapter/'+(id-1),next=get('chapter',id+1)
 const prevLabel=id===37?'上一卷':'上一章',nextLabel=next?(id===43?'全书终章':'下一章'):'回看五卷',nextURL=next?'#chapter/'+next.id:'#guide'
 const minutes=Math.ceil([c.lead,...c.sections.flatMap(s=>s.body)].join('').length/300)
 const topics=ESSAYS.filter(e=>e.chapters.includes(id))
 const card=(s,i)=>{
  const refs=[...new Set([...(i?[]:[c.lead]),...s.body].flatMap(p=>Array.from(p.matchAll(/\[(\d+)\]/g),m=>'p'+id+'n'+m[1])))]
  const records=c.documents.flatMap((d,j)=>refs.includes('p'+id+'n'+d.ref)?[c.docs[j]]:[])
  return `<section class="prose"><h2 data-serial="${pad(i+1)}">${esc(s.title)}</h2>${join(s.body,p=>'<p>'+postText(c,p)+'</p>')}
  ${sources(refs.join(' '))}</section>${records.length?'<div class="postRecords">'+join(records,k=>'<a href="#doc/'+k+'">'+icon('book',17)+'<span>'+esc(get('doc',k).title)+'</span>'+icon('open',15)+'</a>')+'</div>':''}
  ${id===44&&i===10?postCalc():''}`
 }
 return `<article class="reading wrap postRead">
 ${topActions('chapter',c)}
 <div class="readHead">${poster(c.photo,'',false)}<div><small><b>第${id}章</b><i>${c.range}</i><span>约 ${minutes} 分钟</span></small><h1>${c.title}</h1><p>${c.question}</p></div></div>
 <a class="readCredit" href="#photo/${c.photo}">${icon('photo',14)}配图 · ${pic(c.photo).title}　${pic(c.photo).date}</a>
 <div class="measure"><nav class="pageTurns" aria-label="翻章"><a href="${prev}">${icon('prev',16)}${prevLabel}</a><button data-action="sections" aria-label="本章小节目录"><span>第 ${id} 章 · </span>小节目录<small class="pagePercent" aria-hidden="true"></small></button><button data-annotations hidden>本章注解</button><a href="${nextURL}">${nextLabel}${icon('next',16)}</a></nav>
 <p class="lead">${postText(c,c.lead)}</p>
 ${join(c.sections,card)}
 <nav class="endNav" aria-label="接续主线"><a href="${prev}">${icon('prev',18)}${prevLabel}</a><a href="${nextURL}"><span><small>${nextLabel}</small>${next?.title||'从革命到战后重建'}</span>${icon('next',22)}</a></nav>
 ${window.historyScenes.render('chapter',id)}
 <section class="related">${headLine('本章文献','<a class="moreLink" href="#archive/compare/'+c.docs.slice(0,2).join('/')+'">并排阅读 '+icon('book',17)+'</a>')}
 ${join(c.docs.map(k=>get('doc',k)),docRow)}
 ${join(bridges.filter(b=>b[4]===id),([a,b,q])=>`<a class="inlineLink across" href="#archive/compare/${a}/${b}"><span>跨卷对读</span>${q}${icon('next',17)}</a>`)}</section>
 <section class="related">${headLine('关联人物')}<div class="miniPeople">${join(c.people.map(k=>get('person',k)),p=>`<a href="#person/${p.id}"><img src="${p.src}" alt="">${p.name}</a>`)}</div></section>
 <section class="related">${headLine('本章事件')}${join(EVENTS.filter(e=>e.chapter===id),eventRow)}</section>
 ${topics.length?'<section class="related">'+headLine('相关专题')+join(topics,e=>`<a class="inlineLink" href="#essay/${e.id}"><span>${e.tag}</span>${e.title}${icon('next',17)}</a>`)+'</section>':''}
 ${chapterFork(c)}
 <a href="#research/5" class="studyLink"><small>史学与文献</small><span>${window.RESEARCH_READINGS[4].title}</span>${icon('next',18)}</a>
 </div></article><div id="progress"></div>`
}
document.addEventListener('click',event=>{
 const key=event.target.closest('.postCite')?.dataset.source
 if(!key||!REFS[key])return
 const [chapter,n]=key.slice(1).split('n')
 const c=get('chapter',+chapter),j=c.documents.findIndex(d=>d.ref===+n)
 showPanel('第 '+chapter+' 章 · 注 '+n,`<div class="postNote">${refLine(key)}${j>=0?docExcerpt(c.docs[j]):''}</div>`)
})
document.addEventListener('input',e=>{if(e.target.matches('[data-hours]'))hoursBalance(e.target)})
