'use strict'
function volumeHero(last){
 if(current.no===8)return eighthCover(last)
 if(current.no===7)return seventhCover(last)
 if(current.no===6)return sixthCover(last)
 return `<section class="hero postHero">
 <div class="art" aria-hidden="true"><img ${bookImage('assets/v5/37.jpg','hero')} alt=""></div>
 <div class="wrap heroIn"><div class="heroText">
 <div class="kicker"><b>第五卷</b><i></i><span>1945 — 1954</span></div>
 <h1>胜利以后</h1><h2>从复员列车到核电站</h2>
 <p>从柏林回来的人，要重新找工作、找房子，找回自己支配一天的权利。国家还在动员。和平从哪一天开始？</p>
 <div class="heroActions"><a class="primary" href="#chapter/${last||37}">${last?'继续阅读':'开始阅读'}${icon('next',21)}</a><button class="outline" data-action="intro">${icon('book',19)}卷首导言</button></div>
 <a class="postLast" href="volume-8.html#chapter/58">全书终章　谁能以劳动者的名义作决定 ${icon('next',17)}</a>
 </div><a class="credit" href="#photo/v5-plate-37">${icon('photo',16)}莫斯科 · 迎接复员军人，1945 年 ${icon('open',13)}</a></div></section>`
}
function volumeIntro(){
 if(current.no===8)return eighthIntro()
 if(current.no===7)return seventhIntro()
 if(current.no===6)return sixthIntro()
 showPanel('卷首导言',`<div class="prose"><small>第五卷　1945 — 1954</small><h2>今天可以回家了吗</h2>
 <p>一九四六年，莫斯科一个复员军官的女儿带回一张庆祝红军生日的戏票。她没有裙子穿。父亲托工会求购，领到一张买胶套鞋的凭证。他给莫洛托夫写了一封信，问当初为什么去打仗。</p>
 <p>沿着这些信往下读，庄员能请上级撤换一个主席，工人能把菜地旁的路带进合同谈判。可等他们想再开一次会，看上回的决定到底办了没有，谁有权把人召回来？这个问题在波兰的计票站、朝鲜战场和基辅的实验室，还会有很不同的答案。</p>
 <p>第 43 章的两项工程把正文收在 1954 年。下一卷从苏联复查旧案写到赫鲁晓夫下台。读到不同意的地方，可以点正文的红色注号查出处，再读原件摘译。</p>
 <a class="inlineLink" href="#chapter/37">从那张戏票读起 ${icon('next',17)}</a>
 <a class="inlineLink" href="volume-8.html#chapter/58">直接读哲学终章 ${icon('next',17)}</a></div>`)
}
function volumeNotes(){
 if(current.no===8)return eighthNotes()
 if(current.no===7)return seventhNotes()
 if(current.no===6)return sixthNotes()
 showPanel('本卷史料与读法',`<div class="prose"><h2>文件、回忆与判断</h2><p>注号在每章从头起算，点按查阅来源。文献页列出短摘和本站译文。俄文转录、英译本、研究者整理与数据库在题注中分别标明，完整外部原件需联网查看。</p>
 <p>日期按公历。章节循问题展开，时间会有重叠。封面照片拍于 1945 年 8 月，卷末的建设者邮票发行于 1956 年，晚于正文叙述的两项工程。</p><a class="inlineLink" href="#archive">浏览全卷文献 ${icon('next',16)}</a></div>${method()}`)
}
function debate(){
 if(current.no===8)return eighthClosing()
 if(current.no===7)return seventhClosing()
 if(current.no===6)return sixthClosing()
 return `<section class="wrap postTail"><div><small>1954 — 1964　/　第六卷</small><h2>解冻与权力</h2>
 <p>赫鲁晓夫让全党听到了关于大清洗的秘密报告。若能追究一个已故领袖的责任，能否追究在任领导人的责任？</p>
 <a href="volume-6.html">进入第六卷 ${icon('next',20)}</a></div><img ${bookImage('assets/v6/50.jpg','figure')} alt="赫鲁晓夫与航天员，1963 年"></section>`
}
function currentChoices(){return document.querySelector('[data-hours]')?.value}
function restoreChoices(value){
 const el=document.querySelector('[data-hours]')
 if(el){el.value=value;hoursBalance(el)}
}
function hoursBalance(el){
 const box=el.closest('.postCalc'),plan=Number(el.value),free=120-plan
 const span=n=>n===0?'0 分钟':(n>=60?Math.floor(n/60)+' 小时':'')+(n%60?' '+n%60+' 分钟':'')
 box.style.setProperty('--postgain',free/120*100+'%')
 box.querySelector('output').textContent=span(plan)
 box.querySelector('.calcTotal').textContent='每人提前下班 '+span(free)
 const end=16*60+plan
 el.setAttribute('aria-valuetext',span(plan))
 box.querySelector('.calcDetail').textContent='这班工人可以在 '+pad(Math.floor(end/60))+'∶'+pad(end%60)+' 收工。'+
  (free===0?'新定额用完了全部时间。':free===120?'要让人真的回家，末班车也得提前两小时。':'新定额占用 '+span(plan)+'，余下的时间由工人自己安排。')
}
function postCalc(){
 return `<aside class="postCalc" style="--postgain:50%">
 <small>工时演算　/　两班人的共同决定</small><h2>省下的两个钟头</h2>
 <p>假设一家工厂原定傍晚六点收工。改进工艺以后，下午四点就能交完货。工资和岗位不变，这班工人愿意把多少时间放进新定额？</p>
 <label for="addBack">交给新定额 <output for="addBack">1 小时</output></label>
 <input id="addBack" data-hours type="range" min="0" max="120" step="15" value="60" aria-valuetext="1 小时" aria-label="交给新定额的分钟数">
 <div class="postScale"><span>0 分钟</span><span>120 分钟</span></div>
 <div class="postBalance" aria-hidden="true"></div>
 <div aria-live="polite"><strong class="calcTotal">每人提前下班 1 小时</strong><p class="calcDetail">这班工人可以在 17∶00 收工。新定额占用 1 小时，余下的时间由工人自己安排。</p></div>
 <details><summary>若复核交给了另一班人</summary><p>假定十个人各省下两小时，外包的五个人却得各多干四小时去复核。全厂一天也没有少用一分钟。等两班人坐在一起，刚才的决议还算数吗？</p></details></aside>`
}
function postText(c,s){
 const buttons=value=>value.replace(/\[(\d+)\]/g,(_,n)=>`<button type="button" class="postCite" aria-label="查阅第 ${n} 条出处" data-source="p${c.id}n${n}"><sup>[${n}]</sup></button>`)
 const safe=esc(s)
 if(![5,6,7,8].includes(current.no))return buttons(safe)
 // 让句尾与第一条引注同排，下一条引注仍可单独换行。
 const end=safe.match(/([\u3400-\u9fff]{1,3}[。！？][”」]?)(\[\d+\])((?:\[\d+\])*)$/)
 if(!end)return buttons(safe)
 return buttons(safe.slice(0,end.index))+'<span class="citeTail">'+end[1]+buttons(end[2])+'</span>'+buttons(end[3])
}
function postEvidence(s,refs){
 const notes=sources(refs.join(" "))
 if(![5,6,7,8].includes(current.no))return notes
 const [n,part]=s.from||[]
 const article=n>=900?turnLabel({i:n})+"第"+(n%100)+"篇":"第"+n+"篇"
 const original=n&&part?`<a class="extractLink" href="${turnRoot}${n}.html#s${part}" aria-label="选编自《档案长篇》${article}第${part}节">档案长篇 · ${article}第${part}节 ↗</a>`:""
 return `<div class="sectionEvidence">${notes}${original}</div>`
}
function afterReading(c){
 const id=c.id,next=CHAPTERS[CHAPTERS.indexOf(c)+1],first=id===current.first
 const prev=nodeUrl(chapterNeighbor(id,-1))
 const prevLabel=first?'上一卷':'上一章',nextLabel=next?(next.id===58?'全书终章':'下一章'):followingVol?'下一卷':'回看八卷'
 const nextURL=next?'#chapter/'+next.id:followingVol?followingVol.file+'#chapter/'+followingVol.first:'#guide'
 const minutes=Math.ceil([c.lead,...c.sections.flatMap(s=>s.body)].join('').length/300)
 const topics=ESSAYS.filter(e=>e.chapters.includes(id))
 const shownRecords=new Set()
 const card=(s,i)=>{
  const refs=[...new Set([...(i?[]:[c.lead]),...s.body].flatMap(p=>Array.from(p.matchAll(/\[(\d+)\]/g),m=>'p'+id+'n'+m[1])))]
  const records=c.documents.flatMap((d,j)=>{
   if(d.part||!refs.includes("p"+id+"n"+d.ref)||(current.no>=5&&current.no<=7&&shownRecords.has(j)))return []
   shownRecords.add(j)
   return [c.docs[j]]
  })
  return `<section class="prose" data-endpart="${i+1}"><h2 data-serial="${pad(i+1)}">${esc(s.title)}</h2>${join(s.body,(p,k)=>'<p>'+postText(c,p)+'</p>'+(current.no===7&&s.farmPay&&k===1?farmChart(c,s.farmPay):''))}
  ${id===58?closingTexts(c,i):''}${postEvidence(s,refs)}</section>${records.length?'<div class="postRecords">'+join(records,k=>'<a href="#doc/'+k+'">'+icon('book',17)+'<span>'+esc(get('doc',k).title)+'</span>'+icon('open',15)+'</a>')+'</div>':''}
  ${id===58?closingReturn(i):''}${s.worktime?postCalc():current.no===8?eighthExercise(c,i):current.no===7?seventhExercise(c,i):current.no===6?sixthExercise(c,i):''}`
 }
 return `<article class="reading wrap postRead" data-volume="${current.no}">
 ${topActions('chapter',c)}
 <div class="readHead">${poster(c.photo,'hero')}<div><small><b>${id===58?'全书终章':'第'+id+'章'}</b><i>${c.range}</i><span>约 ${minutes} 分钟</span></small><h1>${c.title}</h1><p>${c.question}</p></div></div>
 <a class="readCredit" href="#photo/${c.photo}">${icon('photo',14)}配图 · ${pic(c.photo).title}　${pic(c.photo).date}</a>
 <div class="measure"><nav class="pageTurns" aria-label="翻章"><a href="${prev}">${icon('prev',16)}${prevLabel}</a><button data-action="sections" aria-label="本章小节目录"><span>${id===58?'终章':'第 '+id+' 章'} · </span>小节目录<small class="pagePercent" aria-hidden="true"></small></button><button data-annotations hidden>本章注解</button><a href="${nextURL}">${nextLabel}${icon('next',16)}</a></nav>
 ${longRead(c.id)}
 <p class="lead">${postText(c,c.lead)}</p>
 ${id===58?closingGuide(c):id===50&&current.no===6?sixthGuide(c):''}
 ${join(c.sections,card)}
 ${c.parallel&&typeof archiveParallel==='function'?archiveParallel(c):''}
 <nav class="endNav" aria-label="接续主线"><a href="${prev}">${icon('prev',18)}${prevLabel}</a><a href="${nextURL}"><span><small>${nextLabel}</small>${next?.title||followingVol?.title||'从革命到联盟解体'}</span>${icon('next',22)}</a></nav>
 ${window.historyScenes.render('chapter',id)}
 <section class="related">${headLine('本章文献','<a class="moreLink" href="#archive/compare/'+c.docs.slice(0,2).join('/')+'">并排阅读 '+icon('book',17)+'</a>')}
 ${join(c.docs.map(k=>get('doc',k)),docRow)}
 ${join(bridges.filter(b=>b[4]===id),([a,b,q])=>`<a class="inlineLink across" href="#archive/compare/${a}/${b}"><span>跨卷对读</span>${q}${icon('next',17)}</a>`)}</section>
 <section class="related">${headLine('关联人物')}<div class="miniPeople">${join(c.people.map(k=>get('person',k)),p=>`<a href="#person/${p.id}"><img ${bookImage(p.src)} alt="">${p.name}</a>`)}</div></section>
 <section class="related">${headLine('本章事件')}${join(EVENTS.filter(e=>e.chapter===id),eventRow)}</section>
 ${topics.length?'<section class="related">'+headLine('相关专题')+join(topics,e=>`<a class="inlineLink" href="#essay/${e.id}"><span>${e.tag}</span>${e.title}${icon('next',17)}</a>`)+'</section>':''}
 ${chapterFork(c)}
 ${worldLinks(c.id)}
 <a href="#research/${current.no}" class="studyLink"><small>史学与文献</small><span>${window.RESEARCH_READINGS[current.no-1].title}</span>${icon('next',18)}</a>
 </div></article><div id="progress"></div>`
}
document.addEventListener('click',event=>{
 const key=event.target.closest('.postCite')?.dataset.source
 if(!key||!REFS[key])return
 const [chapter,n]=key.slice(1).split('n')
 const c=get('chapter',+chapter),j=c.documents.findIndex(d=>d.ref===+n)
 showPanel(chapterLabel(+chapter)+' · 注 '+n,`<div class="postNote">${refLine(key)}${j>=0?docExcerpt(c.docs[j]):''}</div>`)
})
document.addEventListener('input',e=>{if(e.target.matches('[data-hours]'))hoursBalance(e.target)})

/* Preserve older bookmarks and saved citations when the epilogue moves. */
function oldEpilogueKey(key,vol){
 const old={5:44,6:51,7:58}[vol]
 if(!old||typeof key!=='string')return key
 return key.replace(new RegExp('^chapter/'+old+'(?=/|$)'),'chapter/58')
  .replace(new RegExp('v'+vol+'-'+old+'-(\\d+)(?=/|$)','g'),'v8-58-$1')
  .replace('v'+vol+'-plate-'+old,'v8-plate-58')
  .replace('v'+vol+'-event-'+old,'v8-event-58')
  .replace('person/v'+vol+'-lenin','person/v8-lenin')
  .replace(/^person\/v[67]-gorbachev$/,'person/v8-gorbachev')
}
function isOldFinale(key,vol){
 return (vol===7&&/^chapter\/58(?:\/|$)/.test(key))||oldEpilogueKey(key,vol)!==key
}
function forwardEpilogue(){
 const key=location.hash.slice(1)
 if(!isOldFinale(key,current.no))return false
 location.replace('volume-8.html#'+oldEpilogueKey(key,current.no))
 return true
}
function transferEpilogue(vol,chapter){
 try{
  const from='bolsheviks-v'+vol+'-',to='bolsheviks-v8-'
  const list=JSON.parse(localStorage.getItem(from+'saved')||'[]')
  const older=list.filter(k=>isOldFinale(k,vol))
  if(older.length){
   const newer=JSON.parse(localStorage.getItem(to+'saved')||'[]')
   localStorage.setItem(to+'saved',JSON.stringify([...new Set([...newer,...older.map(k=>oldEpilogueKey(k,vol))])]))
   localStorage.setItem(from+'saved',JSON.stringify(list.filter(k=>!older.includes(k))))
  }
  if(localStorage.getItem(from+'last')===String(chapter)){
   if(!localStorage.getItem(to+'last'))localStorage.setItem(to+'last','58')
   localStorage.removeItem(from+'last')
  }
 }catch{/* 浏览器禁止存储时，直达链接仍可使用。 */}
}
transferEpilogue(5,44)
transferEpilogue(6,51)
transferEpilogue(7,58)
