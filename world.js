'use strict'
const $ = q => document.querySelector(q)
const list = (items,fn) => items.map(fn).join('')
const pad = n => String(n).padStart(2,'0')
const esc = s => String(s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const original = (type,id) => HISTORY_DIRECTORY.find(e=>e.type===type && e.id===id)
const href = e => (e.vol===1?'index':'volume-'+e.vol)+'.html#'+e.type+'/'+e.id
const external = (link,label) => `<a target="_blank" rel="noopener noreferrer" href="${esc(link)}">${esc(label)} ↗</a>`
const imageArchive = 'https://commons.wikimedia.org/wiki/File:'
const images = {
 rapallo:{src:'assets/world/rapallo.jpg',title:'德国总理维尔特与苏俄代表团',date:'1922.04',credit:'Bundesarchiv, Bild 183-R14433',license:'CC BY-SA 3.0 DE',terms:'https://creativecommons.org/licenses/by-sa/3.0/de/',url:imageArchive+'Bundesarchiv_Bild_183-R14433,_Vertrag_von_Rapallo.jpg'},
 'east-europe':'v4-winter',
 'hungary-balkans':{src:'assets/world/budapest.jpg',title:'布达佩斯，拉科齐大街上的五一游行',date:'1919.05.01',credit:'FOTO:FORTEPAN / Péchy László · 75873',license:'CC BY-SA 3.0',terms:'https://creativecommons.org/licenses/by-sa/3.0/',url:imageArchive+'Rákóczi_út,_1919._május_1-i_felvonulás._Fortepan_75873.jpg'},
 'fascism-spain':{src:'assets/world/madrid.jpg',title:'马德里郊区的国民军士兵',date:'1937.03（据图录）',credit:'波兰国家数字档案馆 · Concern Illustrated Daily Courier',license:'公共领域',url:imageArchive+'Nationalist_soldiers_raiding_Madrid,_March_1937.jpg'},
 'collective-security':'v4-pact','united-states':'ration','china-japan':'v2-canton',
 'central-asia':'v3-turk','iran-middle-east':'v4-convoy','culture-everyday':'v4-radio'
}
function picture(c){
 const img=images[c.id]
 return typeof img==='string'?original('photo',img):img
}
const books=window.ATLAS
const read = (label,d) => {
 try{return JSON.parse(localStorage.getItem('history-atlas-'+label))??d}catch{return d}
}
function save(label,data){
 try{localStorage.setItem('history-atlas-'+label,JSON.stringify(data))}catch{}
}
const panel=$('#panel')
const sizes=[16,18,20,22,24]
let size=read('size',1),night=read('night',false),active=null
function typography(){
 document.documentElement.style.setProperty('--body-size',(sizes[size]||18)+'px')
 document.documentElement.classList.toggle('night',night)
}
typography()
const row=(c,i)=>`<li><a href="#${c.id}">
 <span class="ordinal">${pad(i+1)}</span>
 <img ${bookImage(picture(c).src)} alt="">
 <div class="rowText"><small>${c.period}　/　${esc(c.region)}</small><h3>${esc(c.title)}</h3><p>${esc(c.question)}</p></div>
 <span aria-hidden="true" class="arrow">↗</span></a></li>`
$('#chapters').innerHTML=list(books,row)
const records=window.WORLD_CASES
const territory=window.territoryReader({esc,external})
const countryReader=window.countryReader({territory,books,esc,openPanel,sourceList,pad,list})
const {countries,places}=countryReader
const library=[...books,...countries]
const mapReader=window.historyMap({books,esc,sourceList,countries,places})
$('#countries').innerHTML=countryReader.directory()
const shelves=[['全册',books],['革命与政党',[0,2,3,6]],['边界与民族',[1,7,8]],['外交与战争',[0,1,3,4,5,6,8]],['劳动与生活',[5,6,7,9]]]
$('#shelves').innerHTML=list(shelves,([title],i)=>`<button data-shelf="${i}" aria-pressed="${!i}">${title}</button>`)
function chooseShelf(index){
 document.querySelectorAll('[data-shelf]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.shelf===index))
 document.querySelectorAll('#chapters li').forEach((el,i)=>el.hidden=index!==0&&!shelves[index][1].includes(i))
}
$('#cities').innerHTML=list(books,(c,i)=>`<button aria-controls="dispatch" data-point="${i}"><small>${pad(i+1)}</small>${records[c.id].city}</button>`)
function chooseCity(index){
 const c=books[index],d=records[c.id]
 document.querySelectorAll('[data-point]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.point===index))
 const img=picture(c)
 $('#archivePhoto').innerHTML=`<img ${bookImage(img.src,'figure')} alt="${esc(img.title)}"><figcaption>${esc(img.date)}　${esc(img.title)}</figcaption>`
 $('#dispatch').innerHTML=`<small>${pad(index+1)}　/　${d.date}　·　${d.city}</small>
  <h3>${esc(d.title)}</h3><p>${esc(d.translation)}</p>
  <div><a href="#${c.id}/document">读史料 →</a><a href="#${c.id}">进入第 ${pad(index+1)} 章 ↗</a></div>`
}
chooseCity(0)

function documentEssay(c){
 const d=records[c.id],p=original('person',d.person)||HISTORY_DIRECTORY.find(t=>t.type==='person'&&t.id.endsWith('-'+d.person))
 const ref=c.sources[d.ref-1]
 return `<section class="documentEssay" data-part="document">
  <div class="folio">史料细读　/　${d.date}</div>
  <h2>${esc(d.title)}</h2>
  <div class="letter"><blockquote lang="${d.lang}">${esc(d.quote)}</blockquote><p>${esc(d.translation)}</p>
   <cite>${esc(d.author)}</cite></div>
  ${list(d.paragraphs,text=>`<p>${esc(text)}</p>`)}
  <div class="essayLinks">${d.more?external(d.more[1],d.more[0]):''}${external(ref[1],ref[0])}</div>
  <div class="footpaths">${localLink(c,d.at,'回到第 '+d.at+' 节 · '+c.sections[d.at-1].title)}
   <a href="people.html#${d.person}"><img ${bookImage(p.src)} alt=""><span>人物延读 · ${p.title} ↗</span></a></div>
 </section>`
}


function photoLine(c,img){
 const credit=img.credit?external(img.url,img.credit)+' · '+(img.terms?external(img.terms,img.license):img.license):`<a href="${href(img)}">原图与出处 ↗</a>`
 return `<figure class="plate"><button data-action="photo" aria-label="查看整幅照片"><img ${bookImage(img.src,'hero')} alt="${esc(img.title)}"></button><figcaption>${esc(img.date)}　${esc(img.title)}<br>${credit}</figcaption></figure>`
}
function sourceList(c,ids){
 return list(ids,n=>{
   const [label,url,note]=c.sources[n-1]
   return `<div class="reference"><span>${pad(n)}</span><div>${external(url,label)}${note?`<p>${esc(note)}</p>`:''}</div></div>`
 })
}
const localLink=(c,id,title)=>`<a href="#${c.id}/${id}">${esc(title)}</a>`
function sectionsNav(c){
 if(c.country)return countryReader.nav(c)
 return `<nav class="localNav" aria-label="本章小节">${list(c.sections,(s,i)=>localLink(c,i+1,s.title))}${window.historyCases.extra(c.id)?localLink(c,'peoples',window.historyCases.extra(c.id).title):''}${localLink(c,'scene','交互图解')}${localLink(c,'sound','原声与选听')}${localLink(c,'document','史料细读')}${localLink(c,'voices','两份材料对读')}${localLink(c,'sources','出处与延伸阅读')}</nav>`
}
function related(c){
 return list(c.chapters,id=>{
  const ch=original('chapter',id)
  return `<a href="${href(ch)}"><span>第 ${pad(id)} 章</span>${esc(ch.title)} ↗</a>`
 })
}
function article(c){
 if(c.country)return countryReader.article(c,mapReader)
 const i=books.indexOf(c),next=books[i+1],prev=books[i-1]
 const length=[c.lead,...c.sections.flatMap(s=>s.paragraphs),c.closing,...(window.historyCases.extra(c.id)?.paragraphs||[]),...records[c.id].paragraphs].join('').length
 return `<article class="reader frame">
  <div class="opener">
   <div><a class="crumb" href="#contents">← 全册目录</a>
   <div class="folio">第 ${pad(i+1)} 章 <em>/</em> ${c.period}</div>
   <h1>${esc(c.title)}</h1><p>${esc(c.question)}</p>
   <small>${esc(c.region)}　·　约 ${Math.ceil(length/280)} 分钟</small></div>
   ${photoLine(c,picture(c))}
  </div>
  <div class="layout">
   <aside><div class="margin"><b>本章目录</b>${sectionsNav(c)}</div></aside>
   <div class="copy">
    <div class="chapterKeys"><button data-annotations hidden>本章注解</button><a href="${next?'#'+next.id:'#book'}">${next?'下一章':'别册首页'} →</a></div>
    ${mapReader.opening(c.id)}
    ${countryReader.related(c)}
    <p class="lede">${esc(c.lead)}</p>
    ${list(c.sections,(s,j)=>`<section data-part="${j+1}">
     <h2><small>${pad(j+1)}</small>${esc(s.title)}</h2>
     ${list(s.paragraphs,t=>`<p>${esc(t)}</p>`)}
     ${mapReader.links(c.id,j+1)}
     <details class="refs"><summary>本节依据 · ${s.refs.length}</summary>${sourceList(c,s.refs)}</details>
     ${records[c.id].at===j+1?`<a class="footdoc" href="#${c.id}/document"><span>史料细读　↘</span>${esc(records[c.id].title)}</a>`:''}
     ${window.historyCases.worldClip(c.id,j+1)}
    </section>`)}
    ${window.historyCases.companion(c.id)}
    <p class="closing">${esc(c.closing)}</p>
    <div data-part="scene">${window.historyScenes.render('world',c.id)}</div>
    <div data-part="sound">${window.historyVoices.render('world',c.id,window.historyCases.extra(c.id)?window.historyCases.worldIds(c.id):[])}</div>
    <nav class="turn"><a href="${prev?'#'+prev.id:'#contents'}">← ${prev?'上一章':'目录'}</a>
     <a href="${next?'#'+next.id:'#book'}">${next?'下一章 · '+esc(next.title):'返回别册首页'} →</a>
    </nav>
    ${documentEssay(c)}
    <section data-part="voices" class="voices">
     <div class="folio">史料对读 <em>/</em> 中文转述</div>
     <h2>两份材料，两个立场</h2>
     ${list(c.voices,v=>`<div><h3>${esc(v.name)}</h3><p>${esc(v.text)}</p>${external(c.sources[v.ref-1][1],'查看出处 '+pad(v.ref))}</div>`)}
    </section>
    <section data-part="sources" class="more">
     <details class="refs"><summary>全章出处与说明 · ${c.sources.length}</summary>${sourceList(c,c.sources.map((_,n)=>n+1))}</details>
     <details><summary>对照主线章节 · ${c.chapters.length}</summary>${related(c)}</details>
    </section>
   </div>
  </div></article>`
}
function openPanel(title,html){
 $('#panelTitle').textContent=title
 $('#body').innerHTML=html
 panel.showModal()
 panel.scrollTop=0
}
function search(value){
 const term=value.toLowerCase().trim()
 const hits=window.historyCases.matches(term).map(p=>`<a href="people.html#${p.id}"><small>人物册　${p.years}</small><strong>${esc(p.name)}</strong><p>${esc(p.role)}</p></a>`)
 for(const [i,c] of books.entries()){
  const d=records[c.id]
  const places=[['',c.title,[c.title,c.region,c.period,c.question,c.lead]],
   ...c.sections.map((s,n)=>[n+1,s.title,[s.title,...s.paragraphs]]),
   ...[window.historyCases.extra(c.id)].filter(Boolean).map(s=>['peoples',s.title,[s.title,...s.paragraphs]]),
   ['voices','结语与史料对读',[c.closing,...c.voices.flatMap(v=>[v.name,v.text])]],
   ['document',d.title,[d.title,d.city,d.quote,d.translation,d.author,...d.paragraphs]],
   ['sources','出处与说明',c.sources.flatMap(([t,,note])=>[t,note])]]
  for(const [part,name,lines] of places){
   const line=lines.find(t=>t.toLowerCase().includes(term))
   if(line===undefined)continue
   const at=line.toLowerCase().indexOf(term),lo=Math.max(0,at-24),hi=at+term.length+44
   const context=term?`<p>${lo?'…':''}${esc(line.slice(lo,at))}<mark>${esc(line.slice(at,at+term.length))}</mark>${esc(line.slice(at+term.length,hi))}${line.length>hi?'…':''}</p>`:''
   hits.push(`<a href="#${c.id}${part?'/'+part:''}"><small>${pad(i+1)}　${esc(c.region)}</small><strong>${esc(name)}</strong>${context}</a>`)
   if(!term)break
  }
 }
 hits.unshift(...countryReader.search(term))
 if(term)hits.push(...territory.search(term),...mapReader.matches(term))
 $('#count').textContent=term?'找到 '+hits.length+' 处相关内容':'按章浏览'
 $('#results').innerHTML=hits.join('')
}
function settings(){
 const selected=(v,current)=>`aria-pressed="${v===current}"`
 $('#body').innerHTML=`<div class="option"><h3>正文字号</h3>${list(sizes,(s,i)=>`<button data-size="${i}" ${selected(i,size)}>${s}</button>`)}</div>
 <div class="option"><h3>纸张</h3><button data-theme="day" ${selected(false,night)}>浅色</button><button data-theme="night" ${selected(true,night)}>夜读</button></div>
 <p class="sample">一个要改变世界的政权，怎样被世界改变？</p>${readerLayout.networkOptions()}`
}
function menu(){
 openPanel('阅读目录',`${active?`<h3>${esc(active.title)}</h3>${sectionsNav(active)}`:''}
 <div class="menuList"><a href="#countries">国别史 · 十二章</a>
 ${countryReader.menu(active)}
 <a href="#routes">外交与革命地图</a><a href="#contents">专题史 · 十章</a>
 ${list(books,(c,i)=>`<a href="#${c.id}" ${c===active?'aria-current="page"':''}>${pad(i+1)}　${esc(c.title)}</a>`)}
 <a href="people.html">时代人物志 ↗</a><a href="index.html#guide">返回六卷主线 ↗</a></div>`)
 window.readerLayout.markMenu(panel,$('.margin .here'))
}
function explainPhoto(){
 const img=picture(active)
 openPanel('完整图像',`<figure><a href="${img.src}" target="_blank" rel="noopener"><img ${bookImage(img.src,'original')} alt="${esc(img.title)}"></a><figcaption>${esc(img.title)} · ${esc(img.date)}　点图查看原尺寸 ↗</figcaption></figure>`)
}
const actions={
 contents:menu,photo:explainPhoto,close:()=>panel.close(),
 music:()=>window.historyMusic.open(),
 foreword(){
  openPanel('序言 · 盟友能说不吗？',`<div class="preface">
   <p>一边是德国工兵代表投下的选票，另一边是哈尔滨铁路工人等了四五年也没分到的公房。两件事相隔万里，却都让莫斯科碰到一个难题。革命希望全世界的工人有能力决定自己的命运。等到他们真能自己作决定，还愿不愿意听从莫斯科？</p>
   <p>在<a href="#rapallo/1">柏林</a>，许多工兵代表决定把权力交给普选产生的议会。他们认为自己正在保卫多年争得的权利。布尔什维克期待的德国革命，就这样在革命者自己的会场里改变了方向。在<a href="#china-japan/4">哈尔滨</a>，中国共产党人希望苏联管理的铁路能给工人运动带来便利。要让工人相信国际主义，得先回答为什么俄籍同事能比自己早几年住进公房。</p>
   <p>从这两处往下读，便能看出俄国革命的处境如何改变了它自己的目标。为了等到国外的革命，它必须先把工厂开下去。要让工厂开下去，它开始依靠国外现存的政府、银行和工程师。原来要改变的那套国际秩序，也成了维持它生存的条件。对方什么时候罢工，突然有了两种意义。</p>
   <p>这种矛盾值得用黑格尔的承认问题来追问。要得到一个自由伙伴的支持，就得承认对方有拒绝的能力。若预先用驻军、撤换领导人或控制选举排除拒绝，剩下的服从还能让人相信这段同盟安全吗？<a href="#hungary-balkans/6">铁托的答复</a>和<a href="#collective-security/3">波兰的过境难题</a>可以放在一起读。</p>
   <p>最后一章回到苏联的工厂。前九章里要求自己作决定的人，有时是一整个国家，有时是一座城。到了<a href="#culture-everyday/4">维丘加</a>，他们只想开一次全厂大会。</p>
   <a href="#rapallo">进入第一章　魏玛德国与苏俄的军事合作 →</a>
  </div>`)
 },
 search(){
  openPanel('搜索全册','<input type="search" placeholder="试试「孙中山」或「铁幕」" aria-label="输入关键词" maxlength="100"><p id="count" role="status"></p><div id="results"></div>')
  const field=$('#panel input')
  let timer
  field.oninput=()=>{
   clearTimeout(timer)
   search(field.value)
   if(!field.value.trim()||territory.ready())return
   $('#count').textContent+=' · 正在检索边界档案…'
   timer=setTimeout(async()=>{
    if(!field.isConnected||!panel.open)return
    try{
     await territory.prepare()
     if(field.isConnected&&panel.open)search(field.value)
    }catch{
     if(field.isConnected)$('#count').textContent+=' 网络中断，暂缺边界档案。'
    }
   },250)
  }
  field.focus()
  search('')
 },
 type(){openPanel('阅读设置','');settings()}
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(a){
  if(panel.open)panel.close()
  if(a.hash && a.href===location.href){e.preventDefault();locate(a.hash)}
  return
 }
 if(e.target===panel){panel.close();return}
 const button=e.target.closest('button')
 if(!button)return
 const d=button.dataset
 if(d.point!==undefined)chooseCity(+d.point)
 if(d.shelf!==undefined)chooseShelf(+d.shelf)
 if(d.action)actions[d.action]?.()
 if(d.size!==undefined||d.theme){
  if(d.theme)night=d.theme==='night'
  else size=Number(d.size)
  save('size',size);save('night',night)
  window.readerLayout.keepPlace(typography)
  settings();progress()
  $('#body button['+(d.theme?'data-theme="'+d.theme:'data-size="'+size)+'"]').focus()
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!$('dialog[open]')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  e.preventDefault()
  actions.search()
 }
})
history.scrollRestoration='manual'
let currentKey,parts=[],busy=false
const positions=new Map()
function locate(hash){
 const [,part]=hash.split('/')
 let target=null
 if(active){
  if(part==='resume'){
   const saved=read('resume',{})
   if(saved.id===active.id){
    const landmark=parts[saved.n]
    if(landmark){
     const box=landmark.getBoundingClientRect()
     scrollBy(0,box.top+box.height*saved.p-85)
     return
    }
   }
  }
  if(part==='borders')target=$('#boundaries')
  else if(part)target=parts.find(el=>el.dataset.part===part)
  if(target&&part==='sources')target.querySelector('details').open=true
 }else if(hash==='#countries')target=$('#countries')
 else if(hash==='#contents')target=$('#contents')
 else if(hash.split('/')[0]==='#routes')target=$('#routes')
 if(target)target.scrollIntoView()
 else scrollTo(0,0)
}
function remember(){
 if(currentKey)positions.set(currentKey,scrollY)
 if(!active||busy||!parts.length)return
 let n=parts.findLastIndex(el=>el.getBoundingClientRect().top<=85)
 const box=parts[n]?.getBoundingClientRect()
 save('resume',{id:active.id,n,p:box?(85-box.top)/box.height:0})
}
function progress(){
 window.readerLayout.mastProgress(active?.country?active.name:active?'第 '+pad(books.indexOf(active)+1)+' 章':'')
 if(active){
  const current=parts.filter(el=>el.dataset.part&&el.getBoundingClientRect().top<innerHeight*.38).at(-1)
  document.querySelectorAll('.margin a').forEach(a=>a.classList.toggle('here',a.hash==='#'+active.id+'/'+current?.dataset.part))
 }
}
function render(){
 const country=location.hash.slice(1).split('/')[0].replace(/^country-/,'')
 if(readerParts.open('边界档案',territory.valid(country)?territory.prepare():null,render))return
 remember()
 busy=true
 if(panel.open)panel.close()
 mapReader.close()
 const hash=location.hash
 const id=hash.slice(1).split('/')[0]
 const chapter=library.find(c=>c.id===id)
 if(!history.state?.worldKey)history.replaceState({worldKey:Math.random().toString(36).slice(2)},'')
 currentKey=history.state.worldKey
 const key=currentKey
 if(chapter!==active){
  territory.close()
  $('#reading').innerHTML=chapter?article(chapter):''
  window.readingNotes.attach($('#reading'),0,chapter?.id)
  if(chapter?.country){countryReader.mount(chapter);territory.mount(chapter)}
  parts=Array.from(document.querySelectorAll('.copy>.lede,.copy>[data-part],.copy>.closing'))
 }
 active=chapter
 territory.route(hash)
 $('#book').hidden=!!active
 $('#reading').hidden=!active
 document.querySelector('.skip').href=active?'#'+active.id+'/1':'#contents'
 document.title=active?active.title+' · 世界与苏联':'世界与苏联 · 布尔什维克国际史别册'
 if(!active){
  // 直达文章不请求隐藏的封面。首次回到别册首页时再加载这张拼贴底片。
  const art=$('.artwork image[data-art-src]')
  if(art&&!art.hasAttribute('href')){
   art.addEventListener('error',()=>art.setAttribute('href','assets/v3/archive/paris.jpg'),{once:true})
   art.setAttribute('href',art.dataset.artSrc)
  }
  mapReader.load(id==='routes'?hash.split('/')[1]:null)
  const last=read('resume',{})
  const recent=library.find(b=>b.id===last.id)
  const link=$('#start')
  if(recent){
   link.href='#'+recent.id+'/resume'
   link.innerHTML=recent.country?`续读 · ${esc(recent.name)} <span>→</span>`:'续读第 '+pad(books.indexOf(recent)+1)+' 章 <span>→</span>'
  }
 }
 $('#main').focus({preventScroll:true})
 const restored=positions.get(key)??history.state.worldScroll
 if(!positions.has(key)&&history.state.worldOpen){
  document.querySelectorAll('#reading details').forEach((el,i)=>{el.open=!!history.state.worldOpen[i]})
 }
 const anchor=()=>{if(restored!=null)window.historyCases.returnTo(restored,history.state?.worldMarker);else locate(hash)}
 anchor()
 progress()
 const start=scrollY
 document.fonts.ready.then(()=>{
  if(key!==currentKey)return
  if(Math.abs(scrollY-start)<4)anchor()
  busy=false
  progress()
  remember()
 })
}
let task=0
addEventListener('scroll',()=>{
 if(task)return
 task=requestAnimationFrame(()=>{task=0;progress();remember()})
},{passive:true})
addEventListener('resize',progress)
function saveReading(){
 remember()
 if(currentKey!==history.state?.worldKey)return
 const worldOpen=Array.from(document.querySelectorAll('#reading details'),el=>el.open)
 history.replaceState({...history.state,worldOpen,worldScroll:scrollY,worldMarker:window.historyCases.landmark()},'')
}
addEventListener('pagehide',saveReading)
document.addEventListener('click',e=>{if(e.target.closest('a[href^="people.html"]'))saveReading()})
addEventListener('hashchange',render)
render()
