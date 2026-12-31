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
 const show=(name,html)=>{
  $('.panelHead b').textContent=name
  inside.innerHTML=html
  d.showModal()
  inside.scrollTop=0
 }
 const type=$('#type')
 function style(){
  const sz=Number(safeRead('turn-size'))||19
  root.style.setProperty('--font',sz+'px')
  root.dataset.theme=safeRead('turn-theme')||'paper'
  if(d.open)inside.querySelectorAll('[data-pref]').forEach(b=>b.setAttribute('aria-pressed',String([String(sz),root.dataset.theme].includes(b.value))))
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
  type.onclick=()=>{
   const choices=(k,opts)=>opts.map(([val,label])=>'<button data-pref="'+k+'" value="'+val+'">'+label+'</button>').join('')
   show('阅读设置','<h3>正文字号</h3>'+choices('size',[[17,'小'],[19,'标准'],[21,'大'],[24,'特大']])+'<h3>纸色</h3>'+choices('theme',[['paper','纸白'],['dark','夜读']])+'<p>滚动时自动记住当前段落，再次开篇可继续阅读。</p>')
   style()
  }
  $('#close').onclick=()=>d.close()
  d.onclick=e=>{
   if(e.target.dataset.pref){save('turn-'+e.target.dataset.pref,e.target.value);style()}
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
  for(const s of posts)if(s.getBoundingClientRect().top<135)sec=s
  if(sec&&sec!==active){
   if(active)menu.querySelector('[href="#'+active.id+'"]').removeAttribute('aria-current')
   menu.querySelector('[href="#'+sec.id+'"]').setAttribute('aria-current','location')
   active=sec
  }
  if(!sec||$('#bibliography').getBoundingClientRect().top<120)return
  const ps=sec.querySelectorAll(':scope > p')
  let p=ps[0]
  for(const node of ps)if(node.getBoundingClientRect().top<135)p=node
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
