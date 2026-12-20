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
 function essays(p){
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
  return `<a class="face" href="#${p.id}">${photo(p)}<span><strong>${p.name}</strong><time>${p.years}</time><small>${esc(p.profiles[0].role)}</small></span></a>`
 }
 function home(){
  const last=prefs('last',{}),recent=people.get(last.id)
  return `<section class="album"><div class="frame stage">
   <div><div class="folio"><i></i> 布尔什维克　/　人物传记</div>
   <h1>时代人物志</h1>
   <p>列宁翻看报馆的捐款记录，估算自己有多少追随者。朱可夫读着老兵的来信，逐页订正自己的战争回忆。</p>
   <div class="begin"><a href="#portraits">读人物长传 <span>↓</span></a><a href="#index">全部 ${people.size} 人 ↓</a></div>
   ${recent?`<a class="resumeLife" href="#${recent.id}/${last.landmark||1}">接着读 · ${recent.name}　→</a>`:''}</div>
   <div class="prints">${list(['kollontai','lenin','stalin'],id=>{const p=people.get(id);return `<a href="#${id}">${photo(p,'eager')}<span>${p.name} <i>${p.years}</i></span></a>`})}</div>
  </div></section>
  <section class="frame" id="portraits"><div class="lifeHeading"><h2>人物长传</h2><span>书信、回忆与档案　/　俄汉对读</span></div>
  <div class="featured">${list(stories,entry)}</div></section>
  <section class="frame" id="index"><div class="lifeHeading"><h2>人物索引</h2><button data-action="search">查找人物　⌕</button></div>
  <div class="filters">${list(['全部','革命与内战','新经济政策','工业化与清洗','卫国战争','人物小传'],(s,i)=>`<button data-filter="${i}">${s}</button>`)}</div>
  <div id="faces"></div></section>`
 }
 function showFaces(){
  const filtered=LIFE_INDEX.filter(p=>!filter|| (filter===5?!p.bio:p.profiles.some(t=>t.vol===filter)))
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
  const counter=other.bio?.ties.find(([target])=>target===b.id)
  const paired=counter?`<details><summary>对读${other.name}传中的记录</summary><p>${esc(counter[2])}</p>${ext(other.bio.sources[counter[3]-1][1],other.bio.sources[counter[3]-1][0])}</details>`:''
  return `<h3>${other.name}　<span>${esc(label)}</span></h3>
  <p>${esc(detail)}</p>${paired}<div>${ext(b.sources[n-1][1],'材料 '+number(n))}<a href="#${id}">读${other.name}${other.bio?'传':'小传'} →</a></div>`
 }
 function graph(p){
  const b=p.bio
  return `<section class="network" data-place="ties">
  <h2>${p.name}的关系图谱</h2><small>点选一位人物，查看两人相识、合作或分歧的记录。</small>
  <div class="branches"><div class="subject">${photo(p)}<b>${p.name}</b></div>
  <div class="contacts">${list(b.ties,([id,label],i)=>`<button data-tie="${i}" aria-pressed="${i===0}" aria-controls="tie">
  ${photo(people.get(id))}<b>${people.get(id).name}</b><span>${esc(label)}</span></button>`)}</div></div>
  <div id="tie" aria-live="polite">${explainTie(b,0)}</div></section>`
 }
 function chapterLinks(p){
  const ids=[...new Set([...(p.bio?.chapters||[]),...p.profiles.flatMap(e=>e.chapters)])].sort((a,b)=>a-b)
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
  ${window.historyVoices.filter('person',p.id).length?anchor(p,'recordings','历史原声'):''}
  ${anchor(p,'sources','资料与相关章节')}</nav>`
 }
 function profile(p){
  const b=p.bio
  const long=!!b
  const base=long?stories.map(s=>people.get(s.id)):LIFE_INDEX.filter(x=>!x.bio)
  const next=base[(base.indexOf(p)+1)%base.length]
  const incoming=stories.filter(s=>s.ties.some(t=>t[0]===p.id))
  const split=b?.voice.after!=null?b.voice.after-1:b?Math.max(0,b.sections.findIndex(s=>s.refs.includes(b.voice.ref))):-1
  return `<article class="life">
   <div class="biocover"><div class="frame">
    <div class="nameplate"><a href="#${long?'portraits':'index'}">← ${long?'人物长传':'人物索引'}</a>
    <div class="folio">${long?'长传　/　'+number(base.indexOf(p)+1):'人物小传'}　　${p.years}</div>
    <h1>${p.name}</h1><p lang="ru">${esc(p.ru)}</p></div>
    <figure><button data-action="portrait" aria-label="查看${p.name}的肖像与来源">${photo(p,'eager')}<span>↗</span></button></figure>
    <div class="subtitle">${esc(b?.title||p.profiles[0].role)}</div>
   </div></div>
   <div class="frame lifeLayout">
    <aside>${toc(p)}</aside>
    <div class="lifeText">
     <div class="lifeTools"><button data-action="contents">${long?'生平':'本篇'}目录</button><button data-annotations hidden>随文注解</button>${long?anchor(p,'ties','关系图谱 ↓'):anchor(p,'sources','资料 ↓')}</div>
     ${b?`<div class="prose"><p class="opening">${esc(b.lead)}</p></div>
     <dl data-place="origins">${list([['姓名',p.full],['生卒',[b.born,b.died].join(' — ')],['出生地',b.place],['家庭',b.family],['教育',b.education],['兴趣',b.interest]],([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`)}</dl>
     ${list(b.sections,(s,i)=>`<section class="prose" data-place="${i+1}">
      <time>${esc(s.period)}</time><h2>${esc(s.title)}</h2>${list(s.paragraphs,t=>`<p>${esc(t)}</p>`)}
      <details><summary>本节出处 · ${s.refs.length}</summary>${refList(b,s.refs)}</details>
     </section>${i===split?original(b):''}`)}
     <div data-place="parallel">${window.historyScenes.render('person',p.id)}</div>
     ${window.historyVoices.render('person',p.id)}
     ${graph(p)}`:
     `<p class="realname">${p.full}　·　${p.years}</p>
     ${list(essays(p),(t,i)=>`<section class="prose" data-place="${i+1}">
       <time>${volume[t.vol]||"早年"}　/　${esc(t.role)}</time><h2>${esc(t.question)}</h2>
       ${list(t.body,x=>`<p>${esc(x)}</p>`)}
       <details><summary>本节出处 · ${t.refs.length}</summary>${list(t.refs,r=>ext(r.url,r.title))}</details>
      </section>`)}
     ${list(incoming,s=>`<a class="crosslife" href="#${s.id}/ties-${s.ties.findIndex(t=>t[0]===p.id)}">见${people.get(s.id).name}传 · 两人关系 →</a>`)}`}
     ${!long?window.historyVoices.render('person',p.id):''}
     <section class="lifeSources" data-place="sources">
     <h2>资料与相关章节</h2>
     ${b?`<details class="allSources"><summary>书信、回忆与研究 · ${b.sources.length}</summary>${refList(b,b.sources.map((_,i)=>i+1))}</details>`:''}
     <details><summary>肖像与来源</summary>${ext(p.photoUrl,p.credit)}</details>
     <details><summary>${long?'各卷人物专题':'本卷人物档案'} · ${p.profiles.length}</summary>${list(p.profiles,t=>`<a href="${url(t.vol,'person',t.id)}">${volume[t.vol]}　${esc(t.question)} ↗</a>`)}</details>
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
  const matches=LIFE_INDEX.filter(p=>[p.name,p.ru,p.full,p.years,...essays(p).flatMap(t=>[t.role,t.question,...t.body]),p.bio?.title,p.bio?.place,...(p.bio?.sections||[]).flatMap(s=>[s.title,...s.paragraphs])].join(' ').toLowerCase().includes(query))
  $('#count').textContent='找到 '+matches.length+' 人'
  $('#results').innerHTML=list(matches,tile)
 }
 function options(){
  const choice=(key,val,label,selected)=>`<button data-${key}="${val}" aria-pressed="${selected}">${label}</button>`
  modal('阅读设置',`<div class="option"><h3>正文字号</h3>${list([16,17,19,21,24],n=>choice('size',n,n,size===n))}<h3>纸张</h3>${choice('night',0,'浅色',!night)+choice('night',1,'夜读',night)}</div><p class="sample">沿着书信与回忆，走进他们还不知道自己将成为谁的年代。</p>`)
 }
 function contents(){
  modal('人物目录',(active?toc(active):'')+`<div class="menuList"><a href="#index">全部人物 · ${people.size}</a>${list(stories,b=>`<a href="#${b.id}">${people.get(b.id).name}　·　${esc(b.title)}</a>`)}<a href="index.html#guide">四卷主线 ↗</a><a href="world.html">国际史别册 ↗</a></div>`)
  window.readerLayout.markMenu(panel,root.querySelector('.chapternav .current'))
 }
 function select(i){
  document.querySelectorAll('[data-tie]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.tie)===i))
  $('#tie').innerHTML=explainTie(active.bio,i)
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
   case 'portrait':modal(active.name,`<figure>${photo(active,'eager')}<figcaption>${ext(active.photoUrl,active.credit)}</figcaption></figure>`);break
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
  const element=active?places.find(el=>el.dataset.place===mark):['portraits','index'].includes(id)?document.getElementById(id):null
  if(active?.bio&&mark==='ties'&&active.bio.ties[tie])select(Number(tie))
  if(mark==='sources'&&active?.bio)document.querySelector('.allSources').open=true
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
 function render(){
  if(panel.open)panel.close()
  if(currentKey)historyPositions.set(currentKey,{y:scrollY,opened:Array.from(root.querySelectorAll('details'),el=>el.open)})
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
  const previous=historyPositions.get(key)
  if(previous){
   if(p?.bio&&p.bio.ties[history.state.contact])select(history.state.contact)
   root.querySelectorAll('details').forEach((el,i)=>{el.open=!!previous.opened[i]})
  }
  const to=()=>previous?scrollTo(0,previous.y):jump()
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
