// Navigation and citations also work without scripts.
;(function(){
 const $=q=>document.querySelector(q),root=document.documentElement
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
 const type=$('#type')
 // 选择值也存在内存中，以便禁止本地存储的浏览器仍能调整这一页。
 const options={
  layout:['版式',[['book','书页'],['flat','简洁']]],
  size:['字号',[['17','小'],['19','标准'],['21','大'],['24','特大']]],
  face:['字体',[['serif','宋体'],['sans','黑体']]],
  space:['行距',[['normal','标准'],['loose','宽松']]],
  theme:['底色',[['dark','夜读'],['paper','暖纸']]]
 }
 const prefs={layout:'book',size:'19',face:'serif',space:'normal',theme:'paper'}
 for(const key of Object.keys(prefs)){
  const value=safeRead('turn-'+key)
  if(options[key][1].some(([id])=>id===value))prefs[key]=value
 }
 function style(){
  root.style.setProperty('--font',prefs.size+'px')
  for(const k of ['theme','layout','face','space'])root.dataset[k]=prefs[k]
  if(d.open)inside.querySelectorAll('[data-pref]').forEach(b=>b.setAttribute('aria-pressed',String(prefs[b.dataset.pref]===b.value)))
 }
 function adjust(key,value){
  // 记下靠近页眉的那个段落和段内进度，避免长文重排后偏离原处。
  const line=$('header').getBoundingClientRect().bottom+12
  const node=Array.from(document.querySelectorAll('article :is(p,h2,li,blockquote,summary,.sectionNumber,.turn,figure)')).find(el=>{
   if(!el.matches('summary')&&el.closest('details:not([open])'))return false
   if(el.checkVisibility?.()===false)return false
   const box=el.getBoundingClientRect()
   return box.height&&box.bottom>line&&box.top<innerHeight
  })
  const before=node?.getBoundingClientRect()
  prefs[key]=value
  save('turn-'+key,value)
  style()
  if(before){
   const at=Math.max(line,before.top),ratio=(at-before.top)/before.height
   const after=node.getBoundingClientRect()
   window.scrollBy(0,after.top+ratio*after.height-at)
  }
  refresh()
 }
 style()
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
  type.hidden=false
  type.setAttribute('aria-label','阅读设置')
  type.onclick=()=>{
   const rows=Object.entries(options).map(([k,[label,choices]])=>
    '<div class="typeRow"><b>'+label+'</b><div role="group" aria-label="'+label+'">'+choices.map(([val,text])=>'<button data-pref="'+k+'" value="'+val+'">'+text+'</button>').join('')+'</div></div>').join('')
   show('阅读设置','<div class="sample"><p></p></div>'+rows+'<p>滚动时自动记住当前段落，再次开篇可继续阅读。</p>')
   inside.querySelector('.sample p').textContent=$('article .lead').textContent.trim().slice(0,56)+'…'
   style()
  }
  $('#close').onclick=()=>d.close()
  d.onclick=e=>{
   if(e.target.dataset.pref)adjust(e.target.dataset.pref,e.target.value)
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
   }else if(a.classList.contains('tocLink')){
    e.preventDefault()
    show('篇内目录',menu.querySelector('details').innerHTML.replace(/<summary>.*?<\/summary>/,'')+'<a href="index.html#marks">我的档案书签 ↗</a><h3>本辑目录</h3>'+$('#series').innerHTML.split('</h2>')[1])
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
 document.addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(refresh)}},{passive:true})
 window.addEventListener('load',()=>{
  refresh()
  if('serviceWorker' in navigator&&location.protocol!=='file:'){
   navigator.serviceWorker.register('../../sw.js',{scope:'../../'}).then(()=>navigator.serviceWorker.ready).then(r=>{
    const urls=[location.href.split('#')[0],...Array.from(document.images).filter(i=>i.complete).map(i=>i.src)]
    r.active.postMessage({type:'reader-seed',urls})
   }).catch(()=>{})
  }
 })
})()
