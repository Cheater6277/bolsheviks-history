'use strict'
;(()=>{
 const $=q=>document.querySelector(q)
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 const list=(arr,f)=>arr.map(f).join('')
 const ext=(url,label)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`
 const number=n=>String(n).padStart(2,'0')
 const volume=['','第一卷','第二卷','第三卷','第四卷']
 const people=new Map(LIFE_INDEX.map(p=>[p.id,p]))
 const longReads=['lenin','krupskaya','trotsky','kollontai','stalin','bukharin','zhukov']
 const stories=longReads.map(id=>LIVES.find(b=>b.id===id)).filter(Boolean)
 for(const b of stories)people.get(b.id).bio=b
 const recordGroups=['左翼','德意志帝国','芬波','英美法','轴心国','基层']
 const shelves=['俄德社会民主派','德意志帝国','芬兰与波兰','英国、美国与法国','轴心国','矿井、农田与前线']
 const shelf=p=>shelves[recordGroups.indexOf(p.record?.group)]
 const bioOf=p=>p.bio||p.record
 const subjects=LIFE_INDEX.filter(p=>p.record)
 const caption=p=>ext(p.photoUrl,p.credit)+(p.license?'　'+ext(p.license,'查看影像许可'):'')
 function essays(p){
  if(p.record)return p.record.sections.map(s=>({role:s.period,question:s.title,body:s.body,refs:s.refs.map(i=>({title:p.record.sources[i-1][0],url:p.record.sources[i-1][1]}))}))
  const early=window.EARLY_LIVES?.[p.id]
  if(!early)return p.profiles
  return [{...early,role:early.period,question:early.title},...p.profiles]
 }
 const chapters=new Map(HISTORY_DIRECTORY.filter(e=>e.type==='chapter').map(c=>[c.id,c]))
 const url=(vol,type,id)=>(vol===1?'index':'volume-'+vol)+'.html#'+type+'/'+id
 const photo=(p,load='lazy')=>`<img src="${p.src}" alt="" loading="${load}">`
 const prefs=(name,init)=>{try{return JSON.parse(localStorage.getItem('lives-'+name))??init}catch{return init}}
 const save=(name,value)=>{try{localStorage.setItem('lives-'+name,JSON.stringify(value))}catch{}}
 let size=prefs('size',19),night=prefs('night',false),active,filter=0
 const root=$('#main'),panel=$('#panel')
 function apply(){
  document.documentElement.classList.toggle('night',night)
  document.documentElement.style.setProperty('--body-size',size+'px')
 }
 function entry(b,i){
  const p=people.get(b.id)
  return `<a class="lifeCard" href="#${p.id}">
   <div>${photo(p)}<span>${number(i+1)}</span></div>
   <div><small>${p.years}</small><h3>${p.name}</h3><p>${esc(b.title)}</p></div><span aria-hidden="true">↗</span></a>`
 }
 function tile(p){
  return `<a class="face" href="#${p.id}">${photo(p)}<span><strong>${p.name}</strong><time>${p.years}</time><small>${esc(p.record?.role||p.profiles[0].role)}</small></span></a>`
 }
 function home(){
  const last=prefs('last',{}),recent=people.get(last.id)
  return `<section class="album"><div class="frame stage">
   <div><div class="folio"><i></i> 布尔什维克　/　人物传记</div>
   <h1>时代人物志</h1>
   <p>列宁和马尔托夫为党章的第一条争执不下。一个常年替党送报的铁路工人，算不算党员？三十二年后，顿巴斯一座煤矿里，三人分工采出的煤记在了谁的名下？</p>
   <div class="begin"><a href="#meetings">从一场争论读起 <span>↓</span></a><a href="#index">全部 ${people.size} 人 ↓</a></div>
   ${recent?`<a class="resumeLife" href="#${recent.id}/${last.landmark||1}">接着读 · ${recent.name}　→</a>`:''}</div>
   <div class="prints">${list(['luxemburg','lenin','plekhanov'],id=>{const p=people.get(id);return `<a href="#${id}">${photo(p,'eager')}<span>${p.name} <i>${p.years}</i></span></a>`})}</div>
  </div></section>
  <section class="frame encounters" id="meetings">
    <div class="lifeHeading"><h2>同时代的人</h2><span>人物对读　/　沿事件找人</span></div>
    <nav class="shelfShortcuts" aria-label="按群体浏览">${list(shelves,(s,i)=>`<a href="#index" data-shelf="${i+6}">${s} ↘</a>`)}</nav>
    ${window.partyDebate?.render()||''}
    ${window.historyCases.deck()}
  </section>
  <section class="frame" id="portraits"><div class="lifeHeading"><h2>人物长传</h2><span>书信、回忆与档案　/　俄汉对读</span></div>
  <div class="featured">${list(stories,entry)}</div></section>
  <section class="frame" id="index"><div class="lifeHeading"><h2>人物索引</h2><button data-action="search">查找人物　⌕</button></div>
  <div class="filters">${list(['全部','革命与内战','新经济政策','工业化与清洗','卫国战争','人物小传',...shelves],(s,i)=>`<button data-filter="${i}">${s}</button>`)}</div>
  <div id="faceResult" aria-live="polite"></div><div id="faces"></div></section>`
 }
 function showFaces(){
  const filtered=LIFE_INDEX.filter(p=>!filter||(filter>5?p.record?.group===recordGroups[filter-6]:filter===5?!p.bio:
   p.profiles.some(t=>t.vol===filter)||p.record?.chapters.some(n=>chapters.get(n)?.vol===filter)))
  $('#faceResult').textContent=filter?'本组 '+filtered.length+' 人':''
  $('#faces').innerHTML=list(filtered,tile)
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.filter)===filter))
 }
 const refList=(b,refs)=>list([...new Set(refs)],n=>{
  const [label,link,note]=b.sources[n-1]
  return `<div class="reference"><span>${number(n)}</span><div>${ext(link,label)}<p>${esc(note)}</p></div></div>`
 })
 const anchor=(p,id,name)=>`<a href="#${p.id}/${id}">${esc(name)}</a>`
 const original=(b)=>`<section class="testimony" data-place="voice">
  <div class="folio">俄文原录　/　中译</div>
  <blockquote lang="ru">«${esc(b.voice.ru)}»</blockquote>
  <p>${esc(b.voice.zh)}</p><cite>${ext(b.sources[b.voice.ref-1][1],b.voice.by)}</cite>
  <small>${esc(b.voice.note)}</small></section>`
 function explainTie(b,i){
  const [id,label,detail,n]=b.ties[i],other=people.get(id)
  const otherBio=bioOf(other)
  const counter=otherBio?.ties.find(([target])=>target===(b.id||active.id))
  const paired=counter?`<details><summary>对读${other.name}传中的记录</summary><p>${esc(counter[2])}</p>${counter[3]?ext(otherBio.sources[counter[3]-1][1],otherBio.sources[counter[3]-1][0]):''}</details>`:''
  return `<h3>${other.name}　<span>${esc(label)}</span></h3>
  <p>${esc(detail)}</p>${paired}<div>${n?ext(b.sources[n-1][1],'材料 '+number(n)):'<a href="#'+active.id+'/sources">本传史料</a>'}<a href="#${id}">读${other.name}${other.bio?'传':'小传'} →</a></div>`
 }
 function graph(p){
  const b=bioOf(p)
  return `<section class="network" data-place="ties">
  <h2>${p.name}的关系图谱</h2><small>点选人物查看合作、冲突或历史对照。对照人物未必曾经见面。</small>
  <div class="branches"><div class="subject">${photo(p)}<b>${p.name}</b></div>
  <div class="contacts">${list(b.ties,([id,label],i)=>`<button data-tie="${i}" aria-pressed="${i===0}" aria-controls="tie">
  ${photo(people.get(id))}<b>${people.get(id).name}</b><span>${esc(label)}</span></button>`)}</div></div>
  <div id="tie" aria-live="polite">${explainTie(b,0)}</div></section>`
 }
 function chapterLinks(p){
  const ids=[...new Set([...(bioOf(p)?.chapters||[]),...p.profiles.flatMap(e=>e.chapters)])].sort((a,b)=>a-b)
  return `<details class="also"><summary>对照四卷主线 · ${ids.length} 章</summary>${list(ids,id=>{
   const ch=chapters.get(id)
   return `<a href="${url(ch.vol,'chapter',id)}"><span>${number(id)}</span>${esc(ch.title)} ↗</a>`
  })}</details>`
 }
 function toc(p){
  const b=p.bio
  return `<nav aria-label="生平目录" class="chapternav">
  ${anchor(p,'top',p.name+' · '+p.years)}
  ${b?anchor(p,'origins','家庭与教育')+list(b.sections,(s,i)=>anchor(p,i+1,s.period+'　'+s.title))+anchor(p,'voice','俄文原录与中译')+anchor(p,'parallel','生平对读')+anchor(p,'ties','关系图谱'):list(essays(p),(t,i)=>anchor(p,i+1,t.question))}
  ${p.record?anchor(p,'ties','关系图谱'):''}
  ${window.historyVoices.filter('person',p.id).length?anchor(p,'recordings','历史原声'):''}
  ${anchor(p,'sources','资料与相关章节')}</nav>`
 }
 function profile(p){
  const b=p.bio
  const long=!!b
  const base=long?stories.map(s=>people.get(s.id)):p.record?subjects.filter(x=>x.record.group===p.record.group):LIFE_INDEX.filter(x=>!bioOf(x))
  const book=bioOf(p)
  const meetings=window.historyCases.rows.filter(r=>r[5].split(' ').includes(p.id))
  const next=base[(base.indexOf(p)+1)%base.length]
  const incoming=LIFE_INDEX.filter(x=>bioOf(x)?.ties.some(t=>t[0]===p.id)&&!book?.ties.some(t=>t[0]===x.id))
  const split=b?.voice.after!=null?b.voice.after-1:b?Math.max(0,b.sections.findIndex(s=>s.refs.includes(b.voice.ref))):-1
  return `<article class="life">
   <div class="biocover"><div class="frame">
    <div class="nameplate"><a href="#${long?'portraits':'index'}">← ${long?'人物长传':'人物索引'}</a>
    <div class="folio">${long?'长传　/　'+number(base.indexOf(p)+1):shelf(p)||'人物小传'}　　${p.years}</div>
    <h1>${p.name}</h1><p>${esc(p.ru)}</p></div>
    <figure><button data-action="portrait" aria-label="查看${p.name}的配图与来源">${photo(p,'eager')}<span>↗</span></button>${p.imageLabel?'<figcaption>'+p.imageLabel+'</figcaption>':''}</figure>
    <div class="subtitle">${esc(b?.title||p.record?.role||p.profiles[0].role)}</div>
   </div></div>
   <div class="frame lifeLayout">
    <aside>${toc(p)}</aside>
    <div class="lifeText">
     <div class="lifeTools"><button data-action="contents">${long?'生平':'本篇'}目录</button><button data-annotations hidden>随文注解</button>${book?anchor(p,'ties','关系图谱 ↓'):anchor(p,'sources','资料 ↓')}</div>
     ${b?`<div class="prose"><p class="opening">${esc(b.lead)}</p></div>
     <dl data-place="origins">${list([['姓名',p.full],['生卒',[b.born,b.died].join(' — ')],['出生地',b.place],['家庭',b.family],['教育',b.education],['兴趣',b.interest]],([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`)}</dl>
     ${list(b.sections,(s,i)=>`<section class="prose" data-place="${i+1}">
      <time>${esc(s.period)}</time><h2>${esc(s.title)}</h2>${list(s.paragraphs,t=>`<p>${esc(t)}</p>`)}
      <details><summary>本节出处 · ${s.refs.length}</summary>${refList(b,s.refs)}</details>
     </section>${i===split?original(b):''}`)}
     <div data-place="parallel">${window.historyScenes.render('person',p.id)}</div>
     ${window.historyVoices.render('person',p.id)}
     ${graph(p)}`:
     `<p class="realname">${p.full}</p>
     ${p.record?`<div class="prose"><p class="opening">${esc(p.record.intro)}</p></div>`:''}
     ${list(essays(p),(t,i)=>`<section class="prose" data-place="${i+1}">
       <time>${p.record?'':(volume[t.vol]||"早年")+'　/　'}${esc(t.role)}</time><h2>${esc(t.question)}</h2>
       ${list(t.body,x=>`<p>${esc(x)}</p>`)}
       <details><summary>本节出处 · ${t.refs.length}</summary>${list(t.refs,r=>ext(r.url,r.title))}</details>
      </section>`)}
     ${p.record?graph(p):''}`}
     ${list(incoming,s=>`<a class="crosslife" href="#${s.id}/ties-${bioOf(s).ties.findIndex(t=>t[0]===p.id)}">见${s.name}传 · 人物对读 →</a>`)}
     ${!long?window.historyVoices.render('person',p.id):''}
     <section class="lifeSources" data-place="sources">
     <h2>资料与相关章节</h2>
     ${book?`<details class="allSources"><summary>书信、回忆与研究 · ${book.sources.length}</summary>${refList(book,book.sources.map((_,i)=>i+1))}</details>`:''}
     <details><summary>${p.imageLabel?'配图':'肖像'}与来源</summary>${caption(p)}</details>
     ${meetings.length?`<details class="also" open><summary>同一事件中的不同人物</summary>${list(meetings,([n,date,,title])=>`<a href="#meetings/${n}">${date}　${esc(title)} →</a>`)}</details>`:''}
     ${p.record?.world.length?`<details class="also" open><summary>对照国际史</summary>${list(p.record.world,id=>`<a href="world.html#${id}">${WORLD_DOSSIERS.find(c=>c.id===id)?.title} ↗</a>`)}</details>`:''}
     ${p.profiles.length?`<details><summary>${long?'各卷人物专题':'本卷人物档案'} · ${p.profiles.length}</summary>${list(p.profiles,t=>`<a href="${url(t.vol,'person',t.id)}">${volume[t.vol]}　${esc(t.question)} ↗</a>`)}</details>`:''}
     ${chapterLinks(p)}
     </section>
     <nav class="turn"><a href="#index">← 全部人物</a><a href="#${next.id}">下一篇 · ${next.name} →</a></nav>
    </div>
   </div></article>`
 }
 function modal(title,html){
  $('#panelTitle').textContent=title
  $('#body').innerHTML=html
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
 }
 function search(q){
  const query=q.trim().toLowerCase()
  const matches=LIFE_INDEX.filter(p=>[p.name,p.ru,p.full,p.years,p.record?.role,p.record?.intro,p.record?.keywords,shelf(p),...essays(p).flatMap(t=>[t.role,t.question,...t.body]),p.bio?.title,p.bio?.place,...(p.bio?.sections||[]).flatMap(s=>[s.title,...s.paragraphs])].join(' ').toLowerCase().includes(query))
  $('#count').textContent='找到 '+matches.length+' 人'
  $('#results').innerHTML=list(matches,tile)
 }
 function options(){
  const choice=(key,val,label,selected)=>`<button data-${key}="${val}" aria-pressed="${selected}">${label}</button>`
  modal('阅读设置',`<div class="option"><h3>正文字号</h3>${list([16,17,19,21,24],n=>choice('size',n,n,size===n))}<h3>纸张</h3>${choice('night',0,'浅色',!night)+choice('night',1,'夜读',night)}</div><p class="sample">沿着书信与回忆，走进他们还不知道自己将成为谁的年代。</p>`)
 }
 function contents(){
  modal('人物目录',(active?toc(active):'')+`<div class="menuList"><a href="#meetings">同时代的人　·　事件对读</a><a href="#index">全部人物 · ${people.size}</a>${list(stories,b=>`<a href="#${b.id}">${people.get(b.id).name}　·　${esc(b.title)}</a>`)}<a href="index.html#guide">四卷主线 ↗</a><a href="world.html">国际史别册 ↗</a></div>`)
  window.readerLayout.markMenu(panel,root.querySelector('.chapternav .current'))
 }
 function select(i){
  document.querySelectorAll('[data-tie]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.tie)===i))
  $('#tie').innerHTML=explainTie(bioOf(active),i)
 }
 document.addEventListener('click',e=>{
  const el=e.target.closest('button,a')
  if(!el)return
  if(el.matches('a')&&panel.open)panel.close()
  if(el.matches('a')&&el.getAttribute('href')===location.hash){e.preventDefault();jump()}
  const d=el.dataset
  if(d.tie){
   select(Number(d.tie))
   history.replaceState({...history.state,contact:Number(d.tie)},'','#'+active.id+'/ties-'+d.tie)
  }
  if(d.shelf){filter=Number(d.shelf);showFaces()}
  if(d.filter){filter=Number(d.filter);showFaces()}
  if(d.size||d.night){
   if(d.size)save('size',size=Number(d.size))
   else save('night',night=d.night==='1')
   window.readerLayout.keepPlace(apply)
   options()
   progress()
   panel.querySelector(d.size?'[data-size][aria-pressed=true]':'[data-night][aria-pressed=true]').focus({preventScroll:true})
  }
  switch(d.action){
   case 'portrait':modal(active.name,`<figure>${photo(active,'eager')}<figcaption>${caption(active)}</figcaption></figure>`);break
   case 'contents':contents();break
   case 'search':modal('查找人物','<input type="search" aria-label="查找人物" placeholder="姓名、原文、职务或经历"><div id="count"></div><div id="results"></div>');search('');$('#body input').oninput=e=>search(e.target.value);$('#body input').focus();break
   case 'type':options();break
   case 'music':window.historyMusic.open();break
   case 'close':panel.close();break
  }
 })
 let places=[],currentKey,frame
 const historyPositions=new Map()
 function jump(){
  const [id,suffix='']=location.hash.slice(1).split('/')
  const [mark,tie]=suffix.split('-')
  if(id==='meetings'&&window.historyCases.rows.some(row=>row[0]===+suffix)){
   window.historyCases.restore({event:suffix})
   $('.caseDeck').scrollIntoView()
   return
  }
  const element=active?places.find(el=>el.dataset.place===mark):['portraits','index','meetings'].includes(id)?document.getElementById(id):null
  if(active&&mark==='ties'&&bioOf(active)?.ties[tie])select(Number(tie))
  if(mark==='sources'&&active&&bioOf(active))document.querySelector('.allSources').open=true
  if(element)element.scrollIntoView()
  else scrollTo(0,0)
 }
 function progress(){
  window.readerLayout.mastProgress(active?.name)
  if(!active)return
  const mark=places.filter(el=>el.getBoundingClientRect().top<innerHeight*.35).at(-1)?.dataset.place||'top'
  for(const a of root.querySelectorAll('.chapternav a'))a.classList.toggle('current',a.hash==='#'+active.id+'/'+mark)
  save('last',{id:active.id,landmark:mark})
 }
 function snapshot(){
  return {y:scrollY,filter,cases:window.historyCases.remember(),opened:Array.from(root.querySelectorAll('details'),el=>el.open)}
 }
 function savePosition(){
  if(currentKey===history.state?.peopleKey)history.replaceState({...history.state,portrait:snapshot()},'')
 }
 addEventListener('pagehide',savePosition)
 document.addEventListener('click',e=>{
  const link=e.target.closest('a')
  if(link&&link.pathname!==location.pathname)savePosition()
 })
 function render(){
  if(panel.open)panel.close()
  if(currentKey)historyPositions.set(currentKey,snapshot())
  if(!history.state?.peopleKey)history.replaceState({peopleKey:Math.random().toString(36).slice(2)},'')
  const key=currentKey=history.state.peopleKey
  const p=people.get(location.hash.slice(1).split('/')[0])
  if(active!==p||!root.children.length){
   active=p
   root.innerHTML=p?profile(p):home()
   if(!p)showFaces()
   window.readingNotes.attach(root,0,p?.id)
   document.title=(p?p.name+' · ':'')+'时代人物志 · 布尔什维克人物传记'
   $('.skip').href=p?'#'+p.id+'/1':'#portraits'
   places=Array.from(root.querySelectorAll('[data-place]'))
  }
  root.focus({preventScroll:true})
  const previous=historyPositions.get(key)||history.state.portrait
  if(previous){
   if(!p&&previous.filter!==filter){filter=previous.filter;showFaces()}
   window.historyCases.restore(previous.cases)
   if(p&&bioOf(p)?.ties[history.state.contact])select(history.state.contact)
   root.querySelectorAll('details').forEach((el,i)=>{el.open=!!previous.opened[i]})
  }
  const to=()=>previous?window.historyCases.returnTo(previous.y,previous.cases?.marker):jump()
  to();progress()
  const y=scrollY
  document.fonts.ready.then(()=>{if(key===currentKey&&Math.abs(y-scrollY)<4){to();progress()}})
 }
 history.scrollRestoration='manual'
 addEventListener('hashchange',render)
 addEventListener('resize',progress)
 addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;progress()})},{passive:true})
 apply()
 render()
})()
