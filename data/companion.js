// 档案长篇、人物传记、国际史共用的阅读控件。正文、注释与目录仍由各卷维护。
;(()=>{
 const $=s=>document.querySelector(s)
 const root=document.documentElement,body=document.body,kind=body.dataset.library
 if(!kind)return
 const archive=!!body.dataset.bookRoot,story=kind==='story',shelf=kind==='shelf',guide=kind==='guide'
 const get=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
 const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
 const prefKey='history-typesetting',sizes=[16,18,20,22,24]
 const legacy=kind==='people'?'lives-':'history-atlas-'
 const oldSize=archive?get('turn-size',18):kind==='people'?get(legacy+'size',18):sizes[get(legacy+'size',1)]
 function old(key,value){try{return localStorage.getItem('turn-'+key)===value}catch{return false}}
 function preferences(){
  const p=get(prefKey,{})
  const nearest=sizes.reduce((best,n,i)=>Math.abs(n-oldSize)<Math.abs(sizes[best]-oldSize)?i:best,1)
  return {size:sizes[p.size]?Number(p.size):nearest,paper:p.paper??(archive?!old('theme','dark'):!get(legacy+'night',false)),
   plain:p.plain??old('layout','flat'),space:p.space??old('space','loose'),sans:p.sans??old('face','sans')}
 }
 let prefs=preferences()
 const controls=[
  ['size','字号',sizes],['plain','版式',['书页','简洁']],['sans','字体',['宋体','黑体']],
  ['space','行距',['标准','宽松']],['paper','底色',['夜读','暖纸']]
 ]
 function apply(){
  const px=sizes[prefs.size]+'px'
  root.style.setProperty('--font',px)
  root.style.setProperty('--body-size',px)
  root.style.setProperty('--book-leading',prefs.space?'2.24':'1.95')
  root.dataset.layout=prefs.plain?'flat':'book'
  root.dataset.theme=prefs.paper?'paper':'dark'
  root.dataset.face=prefs.sans?'sans':'serif'
  root.dataset.space=prefs.space?'loose':'normal'
  root.classList.toggle('night',!prefs.paper)
  for(const b of document.querySelectorAll('.bookPrefs [data-pref]')){
   b.setAttribute('aria-pressed',String(Number(prefs[b.dataset.pref])===Number(b.dataset.index)))
  }
 }
 function settings(){
  const sample=document.createElement('p')
  const excerpt=$('article .lead p,.lifeText .opening,#reading:not([hidden]) .copy p')||$('article .lead,.front>div>p,main .intro p')||$('main p')
  const text=excerpt?.textContent.trim()||document.title
  sample.textContent=text.length>44?text.slice(0,44)+'…':text
  const rows=controls.map(([key,title,choices])=>{
   if(key==='plain'&&(shelf||kind==='sources'||(!archive&&!inEssay())))return ''
   const buttons=choices.map((label,i)=>{
    const size=key==='size',tone=key==='paper'
    const value=tone?(i?'paper':'dark'):size?label:i
    const data=size?' data-size="'+(kind==='world'?i:label)+'"':tone?' data-theme="'+(i?'day':'night')+'" data-night="'+(1-i)+'"':''
    return '<button type="button" data-pref="'+key+'" data-index="'+i+'" value="'+value+'"'+data+' aria-pressed="'+(Number(prefs[key])===i)+'">'+label+'</button>'
   }).join('')
   return '<div role="group" aria-label="'+title+'"><b>'+title+'</b>'+buttons+'</div>'
  }).join('')
  return '<div class="bookPrefs"><div class="bookSample">'+sample.outerHTML+'</div>'+rows+
   '<small>排版设置在这台设备上的各卷之间共用。</small></div>'+(window.readerLayout?.networkOptions()||'')
 }
 // 调整字号时保留页眉下第一段及段内的相对位置。
 function reflow(change){
  if(window.readerLayout?.keepPlace)window.readerLayout.keepPlace(change)
  else{
   const y=Math.max(0,$('#header')?.getBoundingClientRect().bottom||0)+12
   const item=Array.from(document.querySelectorAll('main :is(p,h2,li,summary,.sectionNumber,.turn,figure)')).find(el=>{
    if(!el.matches('summary')&&el.closest('details:not([open])'))return false
    const r=el.getBoundingClientRect()
    return r.height&&r.bottom>y&&r.top<innerHeight
   })
   const r=item?.getBoundingClientRect()
   change()
   if(r){
    const pin=Math.max(y,r.top),now=item.getBoundingClientRect()
    scrollBy(0,now.top+(pin-r.top)/r.height*now.height-pin)
   }
  }
  window.dispatchEvent(new Event('booklayout'))
 }
 apply()
 window.companionReader={settings}
 if(story)$('#type').hidden=false
 document.addEventListener('click',e=>{
  const b=e.target.closest('.bookPrefs [data-pref]')
  if(!b)return
  const key=b.dataset.pref
  prefs[key]=key==='size'?Number(b.dataset.index):!!Number(b.dataset.index)
  const ok=save(prefKey,prefs)
  reflow(apply)
  if(!ok)b.closest('.bookPrefs').querySelector('small').textContent='存储不可用。本次设置仅在当前页生效。'
 })
 function resumePrefs(){
  if(!get(prefKey,null))return
  const next=preferences()
  if(Object.keys(prefs).every(k=>prefs[k]===next[k]))return
  prefs=next
  reflow(apply)
 }
 addEventListener('pageshow',e=>{if(e.persisted)resumePrefs()})
 addEventListener('storage',e=>{if(e.key===prefKey)resumePrefs()})

 const paths={
  back:'M15 5l-7 7 7 7',list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
  music:'M8 17V6l12-3v11M8 10l12-3M8 17a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0M20 14a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0',
  bookmark:'M5.5 4q0-1 1-1h11q1 0 1 1v17L12 17l-6.5 4z',book:'M12 6C8 3 5 3 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-.5-6 0-10 2v14'
 }
 const icon=id=>id==='type'?'<b aria-hidden="true">Aa</b>':'<svg width="21" height="21" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg>'
 const dock=document.createElement('div')
 dock.id='readDock'
 dock.className='bookTools'
 dock.setAttribute('role','navigation')
 dock.setAttribute('aria-label','阅读工具')
 const tools=[[shelf?'book':'back',shelf?'主线':'返回'],['list',guide?'选篇':'目录'],['type','排版'],['music','听歌'],['bookmark',archive?'书签':'收藏']]
 dock.innerHTML=tools.map(([id,label])=>'<button type="button" data-book-tool="'+id+'">'+icon(id)+'<span>'+label+'</span></button>').join('')
 body.append(dock)
 const mark=dock.lastElementChild
 const alert=document.createElement('div')
 alert.className='bookToast'
 alert.setAttribute('role','status')
 body.append(alert)
 let timeout
 function notify(text){
  clearTimeout(timeout)
  alert.textContent=text
  timeout=setTimeout(()=>alert.textContent='',2000)
 }
 function openMusic(){
  if(window.historyMusic)historyMusic.open()
  else notify('唱片机暂未加载，请刷新后重试。')
 }
 if(archive){
  const button=document.createElement('button')
  button.className='bookTune'
  button.dataset.action='music'
  button.setAttribute('aria-label','打开唱片机')
  button.innerHTML=icon('music')
  button.onclick=openMusic
  if(story)$('#type').before(button)
  else if(shelf)$('#find').before(button)
  else if(guide)$('#header>div').append(button)
  // 史料索引的两行分辑导航占满页眉，保留底栏和独立播放条。
 }
 const panel=document.createElement('dialog')
 panel.className='bookSheet'
 panel.setAttribute('aria-labelledby','bookSheetTitle')
 panel.innerHTML='<div class="bookSheetHead"><strong id="bookSheetTitle"></strong><button type="button" autofocus>关闭 ×</button></div><div class="bookSheetBody"></div>'
 const sheet=panel.lastElementChild
 panel.querySelector('button').onclick=()=>panel.close()
 panel.onclick=e=>{if(e.target===panel||e.target.closest('a'))panel.close()}
 function show(title,html){
  if(!panel.isConnected)body.append(panel)
  panel.querySelector('strong').textContent=title
  sheet.innerHTML=html
  panel.showModal()
  panel.scrollTop=0
 }
 // 保留普通链接作无脚本及新标签页后备。查看大图时不离开正文或打断唱片。
 if(story||guide)document.addEventListener('click',e=>{
  const link=e.target.closest('main figure>a')
  const img=link?.querySelector('img')
  if(!img||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0||!panel.showModal)return
  e.preventDefault()
  show('图版','')
  panel.classList.add('bookPhoto')
  const full=img.cloneNode()
  full.removeAttribute('srcset')
  full.loading='eager'
  full.src=link.href
  full.onerror=()=>{full.onerror=null;full.src=img.currentSrc||img.src}
  const zoom=document.createElement('button')
  zoom.type='button'
  zoom.setAttribute('aria-label','放大或还原图版')
  zoom.setAttribute('aria-pressed','false')
  zoom.append(full)
  zoom.onclick=()=>zoom.setAttribute('aria-pressed',String(zoom.getAttribute('aria-pressed')!=='true'))
  sheet.append(zoom)
  const caption=link.closest('figure').querySelector('figcaption')
  if(caption)sheet.append(caption.cloneNode(true))
  panel.addEventListener('close',()=>{panel.classList.remove('bookPhoto');sheet.replaceChildren()},{once:true})
 })
 // 档案沿用原有书签和篇内目录。人物、国际史收藏用稳定的条目地址。
 const store='book-saved-'+kind
 const section=()=>$('#contents a[aria-current="location"]')?.hash||'#s1'
 const markButton=()=>document.getElementById(section().slice(1))?.querySelector('.sectionMark')||$('.sectionMark')
 const entry=()=>location.hash.slice(1).split('/')[0]
 const inEssay=()=>!!$('main .lifeText,#reading:not([hidden]) h1,#reading:not([hidden]) h2')
 function saved(){
  const list=get(store,[])
  return Array.isArray(list)?list.filter(m=>m&&typeof m.title==='string'&&/^[\w-]+$/.test(m.id)):[]
 }
 function updateMark(){
  if(story)mark.setAttribute('aria-pressed',markButton()?.getAttribute('aria-pressed')||'false')
  else if(!archive)mark.setAttribute('aria-pressed',String(saved().some(m=>m.id===entry())))
 }
 function bookmarks(){
  const items=saved(),here=entry()
  const current=items.some(m=>m.id===here)
  show('本册收藏','')
  if(inEssay()&&/^[\w-]+$/.test(here)){
   const toggle=document.createElement('button')
   toggle.className='bookSave'
   toggle.textContent=current?'取消收藏本篇':'收藏本篇'
   toggle.onclick=()=>{
    const title=document.title.split(' · ')[0]
    const next=current?items.filter(x=>x.id!==here):[{id:here,title},...items]
    if(!save(store,next)){toggle.textContent='无法保存，请检查浏览器存储权限';return}
    updateMark()
    panel.close()
    notify(current?'已取消收藏':'已加入本册收藏')
   }
   sheet.append(toggle)
  }
  if(!items.length)sheet.append('暂无收藏。阅读时可在这里收藏本篇。')
  for(const item of items){
   const a=document.createElement('a')
   a.href='#'+item.id
   a.textContent=item.title
   sheet.append(a)
  }
 }
 function activate(id){
  switch(id){
   case 'book':location.href='../../index.html';break
   case 'back':
    if(archive)location.href=$('.title a[href*="#issue"]')?.href||'index.html'
    else if(inEssay()||location.hash)location.href=kind+'.html'
    else location.href='index.html'
    break
   case 'list':
    if(story)$('.tocLink').click()
    else if(guide)$('main nav')?.scrollIntoView({block:'start'})
    else if(shelf){
     $('[data-view="list"]').click()
     $('#catalog').scrollIntoView()
    }else if(archive)location.href='index.html#catalog'
    else $('#header [data-action=contents]').click()
    break
   case 'type':
    if(story)$('#type').click()
    else if(!archive)$('#header [data-action=type]').click()
    else show('阅读设置',settings())
    break
   case 'music':openMusic();break
   case 'bookmark':
    if(story){
     const target=markButton()
     if(!target)break
     target.click()
     if(target.textContent==='无法保存'){notify('无法保存书签');break}
     notify((target.getAttribute('aria-pressed')==='true'?'已标记 · ':'已移除 · ')+target.closest('section').querySelector('h2').textContent)
     updateMark()
    }else if(archive)location.href='index.html#marks'
    else bookmarks()
    break
  }
 }
 dock.onclick=e=>{
  const b=e.target.closest('[data-book-tool]')
  if(b)activate(b.dataset.bookTool)
 }
 if(story){
  const observer=new MutationObserver(updateMark)
  observer.observe($('#contents'),{subtree:true,attributes:true,attributeFilter:['aria-current']})
  observer.observe($('#start'),{subtree:true,attributes:true,attributeFilter:['aria-pressed']})
 }
 if(!archive)addEventListener('hashchange',()=>{
  if(panel.open)panel.close()
  updateMark()
 })
 addEventListener('pageshow',updateMark)
 updateMark()
})()
