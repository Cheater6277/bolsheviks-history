// Navigation and citations also work without scripts.
;(function(){
 const $=q=>document.querySelector(q)
 const safeRead=k=>{try{return localStorage.getItem(k)}catch{return null}}
 const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
 const key='turn-reading-'+document.body.dataset.story
 const menu=$('#contents'),d=$('#panel'),inside=$('#panelBody')
 const toc=menu.querySelector('details')
 const mobile=matchMedia('(max-width:940px)')
 if(mobile.matches)toc.open=false
 mobile.addEventListener?.('change',e=>{toc.open=!e.matches})
 const show=(name,html)=>{
  $('.panelHead b').textContent=name
  inside.innerHTML=html
  d.showModal()
  inside.scrollTop=0
 }
 if(d.showModal){
  // Keep adjacent source anchors intact for readers without dialog support.
  for(const first of document.querySelectorAll('article sup')){
   if(!first.isConnected)continue
   const run=[first]
   while(run.at(-1).nextSibling?.tagName==='SUP')run.push(run.at(-1).nextSibling)
   if(run.length<3)continue
   const ids=run.map(s=>s.querySelector('a').dataset.note)
   const a=first.querySelector('a')
   a.textContent='注·'+ids.length
   a.setAttribute('aria-label','查看这 '+ids.length+' 条资料与注释')
   a.dataset.notes=ids.join(',')
   run.slice(1).forEach(s=>s.remove())
  }
  function openContents(){
   // 侧栏保留文档锚点及无脚本回退，移动目录每次只列一种内容。
   const links=Array.from(toc.querySelectorAll('a'))
   const copy=items=>items.map(a=>a.outerHTML).join('')
   const parts=copy(links.filter(a=>/^#s\d+$/.test(a.hash)))
   const stories=copy([...document.querySelectorAll('#series > a')].filter(a=>/^\d+\.html$/.test(a.getAttribute('href'))))
   const guides=copy(links.filter(a=>/^(?:index|guide\d+)\.html/.test(a.getAttribute('href'))))
   const records=copy(links.filter(a=>a.hash==='#bibliography'||a.getAttribute('href').startsWith('archive.html')))
   const views={sections:parts,stories:stories+guides,records}
   show('档案目录','<div class="storyTabs" role="group" aria-label="切换目录"><button data-story-view="sections">本篇小节</button><button data-story-view="stories">本辑篇目</button><button data-story-view="records">资料与注释</button></div><div class="storyList"></div><a class="storyMarks" href="index.html#marks">我的档案书签 ↗</a>')
   const list=inside.querySelector('.storyList')
   const buttons=Array.from(inside.querySelectorAll('[data-story-view]'))
   function select(view){
    buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.storyView===view)))
    list.innerHTML=views[view]
    const current=list.querySelector('[aria-current]')
    list.scrollTop=0
    if(current&&current.getBoundingClientRect().bottom>list.getBoundingClientRect().bottom){
     list.scrollTop=current.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight*.4
    }
   }
   buttons.forEach(btn=>btn.onclick=()=>select(btn.dataset.storyView))
   select('sections')
  }
  $('#type').onclick=()=>show('阅读设置',window.companionReader.settings())
  $('#close').onclick=()=>d.close()
  d.onclick=e=>{
   if(e.target===d||e.target.closest('a'))d.close()
  }
  document.addEventListener('click',e=>{
   const a=e.target.closest('a')
   if(!a)return
   const n=a.dataset.note
   if(n){
    e.preventDefault()
    if(a.dataset.notes){
     show('资料与注释',a.dataset.notes.split(',').map(id=>'<div class="noteItem"><small>注 '+id+'</small>'+$('#n'+id).innerHTML+'</div>').join(''))
    }else show('资料与注释　'+n,$('#n'+n).innerHTML)
   }else if(a.matches('.tocLink,.paperToc')){
    e.preventDefault()
    openContents()
   }
  })
 }
 const posts=Array.from(document.querySelectorAll('article section[id^="s"]:not(#series)'))
 posts.forEach(s=>Array.from(s.querySelectorAll(':scope > p')).forEach((p,j)=>p.id=s.id+'p'+(j+1)))
 // Use stable article IDs, not the essay number printed in the table of contents.
 for(const s of posts){
  const tag=s.querySelector(':scope > small')
  if(!tag)continue
  const id='turn-mark-'+document.body.dataset.story+'-'+s.id
  const button=document.createElement('button')
  tag.className='sectionNumber'
  button.className='sectionMark'
  button.title='在档案卷目录的「书签」中查看'
  function update(){
   const on=!!safeRead(id)
   button.setAttribute('aria-pressed',String(on))
   button.setAttribute('aria-label',(on?'移除书签　':'添加书签　')+s.querySelector('h2').textContent)
   button.innerHTML='<svg aria-hidden="true" width="15" height="18" fill="none" viewBox="0 0 16 18"><path d="M2 1h12v15l-6-4-6 4z" stroke="currentColor" stroke-width="1.5"/></svg>'+(on?'已收藏':'书签')
  }
  button.addEventListener('click',()=>{
   try{
    if(safeRead(id))localStorage.removeItem(id)
    else localStorage.setItem(id,'1')
    update()
   }catch{button.textContent='无法保存'}
  })
  tag.append(button)
  update()
  window.addEventListener('pageshow',update)
 }
 const point=safeRead(key)
 if(point&&/^s\d+p\d+$/.test(point)&&document.getElementById(point)){
  const restore=()=>{if(location.hash==='#resume')location.replace('#'+point)}
  window.addEventListener('hashchange',restore)
  restore()
  $('#continue').href='#'+point
  $('#continue').textContent='续读第 '+point.split('p')[0].slice(1)+' 节 ↓'
 }
 let busy=false,prev,active
 const bar=$('#progress')
 function refresh(){
  busy=false
  const length=$('#bibliography').offsetTop-$('#start').offsetTop
  bar.style.width=Math.min(100,Math.max(0,(scrollY-$('#start').offsetTop+100)*100/length))+'%'
  let sec=null
  const limit=Math.min(200,Math.max(135,innerHeight*.2))
  for(const s of posts)if(s.getBoundingClientRect().top<limit)sec=s
  if(sec!==active){
   if(active)menu.querySelector('[href="#'+active.id+'"]').removeAttribute('aria-current')
   const link=$('.tocLink')
   if(sec){
    const entry=menu.querySelector('[href="#'+sec.id+'"]')
    entry.setAttribute('aria-current','location')
    link.dataset.place=(posts.indexOf(sec)+1)+'/'+posts.length
    if(!mobile.matches&&toc.open&&!menu.matches(':hover,:focus-within')){
     const box=entry.getBoundingClientRect(),view=menu.getBoundingClientRect()
     if(box.bottom>view.bottom||box.top<view.top)menu.scrollTop+=box.top-view.top-view.height*.35
    }
   }else delete link.dataset.place
   active=sec
  }
  if(!sec||$('#bibliography').getBoundingClientRect().top<120)return
  const ps=sec.querySelectorAll(':scope > p')
  let p=ps[0]
  for(const node of ps)if(node.getBoundingClientRect().top<limit)p=node
  if(p&&p!==prev){save(key,p.id);save('turn-last',document.body.dataset.story);prev=p}
 }
 window.addEventListener('booklayout',refresh)
 document.addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(refresh)}},{passive:true})
 window.addEventListener('load',refresh)
})()
