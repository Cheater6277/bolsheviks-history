// 四卷和国际史别册共用。注解只附在叙述段落上，保留译文、引文和出处的底本。
;(()=>{
 const directory=window.HISTORY_DIRECTORY
 const lookup=new Map(directory.filter(x=>['person','event','chapter'].includes(x.type)).map(x=>[String(x.id),x]))
 const books=window.WORLD_DOSSIERS
 const kind={person:'人物',event:'事件',chapter:'主线'}
 const box=document.createElement('dialog')
 box.className='fieldNote'
 box.setAttribute('aria-labelledby','fieldNoteTitle')
 document.body.append(box)
 const create=(name,text,attrs={})=>{
  const node=document.createElement(name)
  if(text)node.textContent=text
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v)
  return node
 }
 let currentNotes=[],volume=0,activeId
 function destination(id){
  const item=lookup.get(String(id))
  if(!item){
   const dossier=books.find(t=>t.id===id)
   if(dossier&&!volume&&activeId===id)return ['查阅本章出处','#'+id+'/sources','史料']
   if(dossier)return [dossier.title,(volume?'world.html':'')+'#'+id,'别册']
   return null
  }
  const file=item.vol===volume?'':item.vol===1?'index.html':'volume-'+item.vol+'.html'
  return [item.title,file+'#'+item.type+'/'+item.id,kind[item.type]]
 }
 function open(index){
  const n=currentNotes[index]
  const bar=create('div',null,{class:'noteTop'})
  const close=create('button','×',{'aria-label':'关闭注解',type:'button',autofocus:''})
  close.onclick=()=>box.close()
  const title=create('h2',n?n.title:'本章注解',{id:'fieldNoteTitle'})
  if(n){
   const back=create('button','← 本章注解')
   back.onclick=()=>open()
   bar.append(back,close)
  }else bar.append(create('span','随文索引　/　'+currentNotes.length),close)
  const content=create('div',null,{class:'noteInner'})
  box.replaceChildren(bar,content)
  if(!n){
   content.append(title)
   const list=create('div',null,{class:'noteIndex'})
   currentNotes.forEach((entry,i)=>{
    const row=create('button')
    row.append(create('small',entry.kind),create('span',entry.title),create('span','›'))
    row.onclick=()=>open(i)
    list.append(row)
   })
   if(currentNotes.length>6){
    const search=create('input',null,{type:'search',placeholder:'查找人名、事件或名词','aria-label':'查找本章注解'})
    const empty=create('p','本章注解中没有匹配的词条。')
    empty.hidden=true
    search.oninput=()=>{
     const q=search.value.trim().toLowerCase()
     Array.from(list.children).forEach((el,i)=>{
      const entry=currentNotes[i]
      el.hidden=![entry.title,entry.sub,entry.kind,entry.aliases].join(' ').toLowerCase().includes(q) && !entry.body.toLowerCase().includes(q)
     })
     empty.hidden=!!list.querySelector('button:not([hidden])')
    }
    content.append(search,empty)
   }
   content.append(list)
  }else{
   const meta=create('div',null,{class:'noteHeading'})
   if(n.src)meta.append(create('img',null,{...bookImage.attrs(n.src),alt:n.title}))
   const caption=create('div')
   caption.append(create('small',[n.kind,n.date].filter(Boolean).join('　/　')),title)
   if(n.sub)caption.append(create('div',n.sub))
   meta.append(caption)
   content.append(meta,create('p',n.body))
   if(n.portrait&&n.portrait!==activeId){
    const link=create('a',null,{href:'people.html#'+n.portrait,class:'noteContinue'})
    link.append(create('small','人物册'),create('span','读'+n.title+'的生平'),create('span','→'))
    link.onclick=()=>box.close()
    content.append(link)
   }
   for(const id of n.links){
    const ref=window.NOTE_SOURCES[id]
    if(ref){
     if(ref[1].startsWith('people.html#')){
      const link=create('a',ref[0]+' →',{href:ref[1],class:'noteSource'})
      link.onclick=()=>box.close()
      content.append(link)
      continue
     }
     content.append(create('a',ref[0]+' ↗',{href:ref[1],target:'_blank',rel:'noopener noreferrer',class:'noteSource'}))
     continue
    }
    const to=destination(id)
    if(!to)continue
    const a=create('a',null,{href:to[1],class:'noteContinue'})
    a.append(create('small',to[2]),create('span',to[0]),create('span','→'))
    a.onclick=()=>box.close()
    content.append(a)
   }
  }
  if(!box.open)box.showModal()
  box.scrollTop=0
  close.focus({preventScroll:true})
 }
 box.onclick=e=>{
  if(e.target!==box)return
  const r=box.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()
 }
 window.addEventListener('hashchange',()=>{if(box.open)box.close()})
 const compiled=new Map()
 function terms(vol){
  if(compiled.has(vol))return compiled.get(vol)
  const map=new Map()
  // 同名人物取离本卷最近的经历。别册索引展示其跨卷入口。
  for(const p of directory.filter(x=>x.type==='person').sort((a,b)=>Math.abs(b.vol-vol)-Math.abs(a.vol-vol))){
   const bio={kind:'人物',title:p.title,sub:p.full+' · '+p.role,date:p.date,body:p.intro,src:p.src,links:[p.id],portrait:p.id.replace(/^v\d-/,'')}
   map.set(p.title,bio)
   if(p.full)map.set(p.full,bio)
  }
  for(const [kind,names,body,...links] of window.READING_NOTES){
   const aliases=names.split('|')
   const entry={kind,title:aliases[0],aliases:names,body,links}
   for(const name of aliases)map.set(name,entry)
  }
  // 同一词条保留原注解的材料跳转，并补足通往独立传记的入口。
  const aliases={roosevelt:['罗斯福'],pavlov:['巴甫洛夫'],gaulle:['戴高乐'],pilsudski:['毕苏茨基','皮尔苏德斯基'],stakhanov:['斯塔汉诺夫'],paasikivi:['帕西基维'],dan:['费奥多尔·唐恩'],angelina:['安格林娜'],mannerheim:['曼纳海姆元帅'],chapaev:['夏伯阳'],plekhanov:['普列哈诺夫'],liebknecht:['李卜克内西'],wilhelm:['德皇威廉二世']}
  for(const p of (window.CROSS_PEOPLE||[]).filter(p=>p.intro)){
   const existing=map.get(p.name)
   const bio={kind:'人物',title:p.name,sub:p.full+' · '+p.role,date:p.years,body:p.intro,src:p.src,links:existing?.links||[],portrait:p.id}
   for(const key of new Set([p.name,p.full,...(aliases[p.id]||[])]))map.set(key,bio)
  }
  // 所有词形均为字面值。先匹配长词，避免把“列宁格勒”当作“列宁”。
  const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
  const pattern=new RegExp([...map.keys()].sort((a,b)=>b.length-a.length).map(escape).join('|'),'gu')
  compiled.set(vol,{pattern,map})
  return {pattern,map}
 }
 function attach(root,vol,id){
  if(box.open)box.close()
  volume=vol
  activeId=id
  currentNotes=[]
  const paragraphs=root.querySelectorAll('.reading .lead,.streetArticle .lead,.streetNote>div>p,.caseInsert .caseCopy>p,.prose>p,.analysis>p,.coreGuide>.coreLead,.propositionList p,.copy>.lede,.copy>.closing,.copy>section[data-part]:not(.voices):not(.more)>p')
  if(!paragraphs.length)return
  const {pattern,map}=terms(vol)
  const mentioned=new Set()
  for(const p of paragraphs){
   const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT)
   const nodes=[]
   while(walker.nextNode())nodes.push(walker.currentNode)
   for(const node of nodes){
    if(node.parentElement.closest('button,a,blockquote,[lang="ru"],.noteTerm'))continue
    const text=node.nodeValue
    let pos=0
    const fragment=document.createDocumentFragment()
    for(const match of text.matchAll(pattern)){
     const [word]=match,n=map.get(word),start=match.index
     if(mentioned.has(n)||n.src&&(n.links[0]===id||n.portrait===id))continue
     if(word==='卢森堡'&&/荷兰[、和及与]?$/.test(text.slice(0,start)))continue
     if(word==='罗斯福'&&/(西奥多|西奥多·|富兰克林的叔父)$/.test(text.slice(0,start)))continue
     if(word==='彼得罗夫'&&id!==22&&id!=='stakhanov')continue
     if(word==='巴甫洛夫'&&/^(大楼|的房子|大将|将军|元帅|方面军|斯克)/.test(text.slice(start+word.length)))continue
     if(word==='李卜克内西'&&/威廉·?$/.test(text.slice(0,start)))continue
     if((word==='列宁'||word==='斯大林')&&/^(格|主义)/.test(text.slice(start+word.length)))continue
     if(word==='安东诺夫'&&/^[－·—-]/.test(text[start+word.length]))continue
     if(word==='穆希娜'&&id!=='culture-everyday')continue
     if(word==='厂委会'&&(id==='culture-everyday'||vol>1))continue
     if(word==='三人小组'&&vol===4)continue
     if(vol===3&&['切尔诺夫','阿列克谢耶夫','尼古拉耶夫'].includes(word))continue
     if(word==='谢尔吉'&&text[start+word.length]==='·')continue
     const index=currentNotes.push(n)-1
     const mark=create('span',word,{class:'noteTerm',tabindex:'0',role:'button','aria-haspopup':'dialog','aria-label':word+'，查看'+n.kind+'注解'})
     mark.onclick=()=>open(index)
     mark.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();open(index)}
     }
     fragment.append(text.slice(pos,start),mark)
     pos=start+word.length
     mentioned.add(n)
    }
    if(pos){fragment.append(text.slice(pos));node.replaceWith(fragment)}
   }
  }
  for(const btn of root.querySelectorAll('[data-annotations]')){
   btn.hidden=!currentNotes.length
   btn.onclick=()=>open()
  }
 }
 window.readingNotes={attach}
 // 以离屏幕上沿最近的阅读段落定位，避免大字号把读者送回前几屏。
 function keepPlace(change){
  const item=[...document.querySelectorAll('main :is(p,dt,dd,h2,blockquote,summary)')].find(el=>{
   // Chromium 仍能返回收合注释的内部坐标，不能拿这些段落定位。
   if(!el.matches('summary')&&el.closest('details:not([open])'))return false
   if(el.checkVisibility?.()===false)return false
   const rect=el.getBoundingClientRect()
   return rect.height&&rect.bottom>70&&rect.top<innerHeight
  })
  const before=item?.getBoundingClientRect()
  change()
  if(!before||!item.isConnected)return
  const top=Math.max(before.top,70)
  const fraction=(top-before.top)/before.height
  const after=item.getBoundingClientRect()
  window.scrollBy(0,after.top+fraction*after.height-top)
 }
 // 分册沿用正文锚点，避免手工维护第二份目录。
 function companionMenu(panel,source,chapterMarkup,label,groups,footer){
  const body=panel.querySelector('#body')
  if(chapterMarkup){
   const entry=document.createElement('template')
   entry.innerHTML=chapterMarkup
   const links=Array.from(entry.content.querySelectorAll('a'))
   const core=a=>/\/(?:\d+|top|origins)$/.test(a.hash)
   const rows=nodes=>nodes.map(a=>a.outerHTML).join('')
   const other=links.filter(a=>!core(a))
   groups.unshift(['parts',label,rows(links.filter(core))])
   if(other.length)groups.push(['sources','相关资料',rows(other)])
  }
  body.innerHTML='<div class="bookTabs" role="group" aria-label="切换目录"></div><div class="bookList"></div><div class="bookLinks">'+footer+'</div>'
  const tabs=body.querySelector('.bookTabs'),list=body.querySelector('.bookList')
  function activate(key){
   for(const btn of tabs.children)btn.setAttribute('aria-pressed',String(btn.dataset.directory===key))
   list.innerHTML='<nav class="menuList">'+groups.find(g=>g[0]===key)[2]+'</nav>'
   list.scrollTop=0
   markMenu(panel,source)
  }
  for(const [key,name] of groups){
   const btn=document.createElement('button')
   btn.dataset.directory=key
   btn.textContent=name
   btn.onclick=()=>activate(key)
   tabs.appendChild(btn)
  }
  activate(groups[0][0])
 }
 function markMenu(panel,source){
  if(!source)return
  const entry=[...panel.querySelectorAll('nav a')].find(a=>a.hash===source.hash)
  if(!entry)return
  entry.setAttribute('aria-current','location')
  entry.scrollIntoView({block:'nearest'})
 }
 function mastProgress(title){
  const name=document.querySelector('.mast .name'),line=document.getElementById('line')
  if(!name||!line)return
  const max=document.documentElement.scrollHeight-innerHeight
  const percent=title&&max>0?Math.max(0,Math.min(100,100*scrollY/max)):0
  line.style.width=percent+'%'
  if(title){
   const position=title+' · '+Math.round(percent)+'%'
   if(name.dataset.position!==position)name.dataset.position=position
  }else delete name.dataset.position
 }
 function networkOptions(){
  if(location.protocol==='file:'||!window.readerNetwork)return ''
  const fixed=readerNetwork.manual
  return `<section class="dataControls" aria-label="网络和存储"><div><b>流量</b>
   <button type="button" data-light="0" aria-pressed="${!fixed}">自动</button>
   <button type="button" data-light="1" aria-pressed="${fixed}">省流</button></div>
   <p aria-live="polite">${fixed?'省流模式已开启。':readerNetwork.limited?'检测到低速网络，已自动省流。':'网络较慢时自动省流。'}省流时使用小图和系统字体，音乐点播。</p>
   ${readerNetwork.mobile?`<div class="mobileFont" ${readerNetwork.limited?'hidden':''}><b>字库</b>
    <button type="button" data-font="0" aria-pressed="${!readerNetwork.customFont}">系统</button>
    <button type="button" data-font="1" aria-pressed="${readerNetwork.customFont}">思源宋体</button></div>`:''}
   <button type="button" data-cache-link>管理缓存与离线读本 ↗</button></section>`
 }
 document.addEventListener('click',e=>{
  const btn=e.target.closest('.dataControls button')
  if(!btn)return
  const panel=btn.closest('.dataControls')
  if(btn.hasAttribute('data-cache-link')){
   btn.closest('dialog')?.close()
   window.historyMusic.open()
   const group=document.querySelector('.gramOffline')
   if(group){
    group.open=true
    group.querySelector('summary').focus({preventScroll:true})
    requestAnimationFrame(()=>group.scrollIntoView({block:'center'}))
   }
   return
  }
  if(btn.hasAttribute('data-font')){
   readerNetwork.changeFont(btn.dataset.font==='1')
   for(const b of panel.querySelectorAll('[data-font]'))b.setAttribute('aria-pressed',String(b===btn))
   panel.querySelector('p').textContent=readerNetwork.customFont?'已选择思源宋体，首次打开时需下载字库。':'使用设备字体，减少下载。'
   return
  }
  const stored=readerNetwork.change(btn.dataset.light==='1')
  const fonts=panel.querySelector('.mobileFont')
  if(fonts)fonts.hidden=readerNetwork.limited
  for(const b of panel.querySelectorAll('[data-light]'))b.setAttribute('aria-pressed',String(b===btn))
  panel.querySelector('p').textContent=(stored?'设置已保存。':'仅本页生效。')+'下一篇使用新的图片设置，重新打开页面后切换字体。'
 })
 window.readerLayout={keepPlace,markMenu,companionMenu,mastProgress,networkOptions}
})()
