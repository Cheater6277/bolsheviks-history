// Local, progressive controls. No fetch is needed for the catalogue, even in the zip.
;(()=>{
 const $=s=>document.querySelector(s)
 const {album,search}=JSON.parse($('#metadata').textContent)
 const books=new Map(search.map(b=>[b.i,b]))
 const pad=n=>String(n).padStart(2,'0')
 const get=k=>{try{return localStorage.getItem(k)}catch{return null}}
 const create=(tag,text,parent)=>{
  const e=document.createElement(tag)
  e.textContent=text
  parent.append(e)
  return e
 }
 const photo=$('#photo'),print=$('#print'),viewer=$('#viewer')
 let selected=0
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 for(const id of ['prev','next','position','modes','find'])$('#'+id).hidden=false
 function change(dir){
  selected=(selected+dir+album.length)%album.length
  const p=album[selected]
  if(!reduced.matches&&photo.animate){
   photo.getAnimations().forEach(a=>a.cancel())
   photo.animate([{transform:'rotate(-4deg)'},{transform:'translateX('+(-dir*12)+'%) rotate('+(-dir*10)+'deg)',opacity:.2,offset:.35},{transform:'translateX('+(dir*9)+'%) rotate(5deg)',opacity:.1,offset:.36},{transform:'rotate(-4deg)'}],{duration:430,easing:'ease-in-out'})
  }
  print.srcset=p.thumb+' 480w, '+p.src+' 1280w'
  print.src=p.src
  print.alt=p.title
  photo.href=p.full
  photo.setAttribute('aria-label',p.caption+'，放大照片与查看出处')
  $('#position').firstChild.textContent=pad(selected+1)+' '
  $('#year').textContent=p.year
  $('#place').textContent=p.caption
  $('#related').href=p.id+'.html'
  $('#related').setAttribute('aria-label','读这段历史　'+books.get(p.id).title)
 }
 $('#prev').onclick=()=>change(-1)
 $('#next').onclick=()=>change(1)
 const stage=$('.stage')
 let start,skip=false
 stage.addEventListener('pointerdown',e=>{
  skip=false
  start=e.isPrimary&&e.button===0?{x:e.clientX,y:e.clientY,id:e.pointerId}:null
  if(start&&e.target.closest('#photo'))photo.setPointerCapture(e.pointerId)
 })
 stage.addEventListener('pointercancel',()=>start=null)
 stage.addEventListener('pointerup',e=>{
  if(!start||start.id!==e.pointerId)return
  const x=e.clientX-start.x,y=e.clientY-start.y
  start=null
  if(Math.abs(x)>40&&Math.abs(x)>Math.abs(y)*1.35){
   change(x<0?1:-1)
   skip=true
  }
 })
 $('.gallery').addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault()
   change(e.key==='ArrowLeft'?-1:1)
  }
 })
 photo.onclick=e=>{
  if(skip&&e.detail){e.preventDefault();skip=false;return}
  if(!viewer.showModal||e.ctrlKey||e.metaKey||e.shiftKey)return
  e.preventDefault()
  const p=album[selected]
  $('#scan').src=p.full
  $('#scan').alt=p.title
  $('#original').href=p.full
  $('#caption').textContent=p.title+'　·　'+p.date
  $('#story').textContent=p.about
  $('#photoStory').textContent='读《'+books.get(p.id).title+'》 →'
  $('#photoStory').href=p.id+'.html'
  $('#credit').textContent=p.by+'　'
  create('a','原始出处 ↗',$('#credit')).href=p.url
  if(p.creditUrl)create('a','　'+p.creditLabel+' ↗',$('#credit')).href=p.creditUrl
  viewer.showModal()
  viewer.scrollTop=0
 }
 $('#close').onclick=()=>viewer.close()
 viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
 function progress(){
  const last=Number(get('turn-last'))
  for(const a of document.querySelectorAll('[data-essay]')){
   const id=Number(a.dataset.essay)
   const b=books.get(id)
   const sec=Number(get('turn-reading-'+id)?.match(/^s(\d+)p\d+$/)?.[1])
   if(!b?.topics[sec-1])continue
   a.href=id+'.html#resume'
   a.querySelector('span').textContent='续读第 '+sec+' 节'
   if(last!==id)continue
   $('#last').hidden=false
   $('#last').textContent='上次读到　'+b.topics[sec-1]
   $('#last').href=$('#read').href=a.href
   $('#read span').textContent=b.no?'续读第 '+b.no+' 篇':'续读通读篇'
  }
 }
 const catalog=$('#catalog'),form=$('#search'),field=$('#query')
 const modes=Array.from(document.querySelectorAll('[data-view]'))
 const msg=(box,text)=>create('p',text,box).className='message'
 function hit(box,b,section){
  const row=create('div','',box)
  row.className='hit'
  const a=create('a','',row)
  a.href=b.i+'.html'+(section?'#s'+section:'')
  create('small',b.date+'　/　'+(b.no?'第 '+pad(b.no)+' 篇':'通读篇')+(section?'　'+b.title:''),a)
  create('strong',section?b.topics[section-1]:b.title,a)
  return row
 }
 function renderMarks(){
  const box=$('#marks')
  box.replaceChildren()
  let found=0
  for(const b of search)b.topics.forEach((name,j)=>{
   const key='turn-mark-'+b.i+'-s'+(j+1)
   if(!get(key))return
   const row=hit(box,b,j+1)
   const btn=create('button','移除',row)
   btn.setAttribute('aria-label','移除书签　'+name)
   btn.onclick=()=>{
    try{localStorage.removeItem(key)}catch{return}
    row.remove()
    if(!--found)renderMarks()
   }
   found++
  })
  if(!found)msg(box,'在正文小节标题旁点「书签」，就能从这里回到那一节。书签保存在当前浏览器。')
 }
 function lookup(){
  const normalize=s=>s.toLowerCase().replace(/[\s，、。—·《》]/g,'')
  const q=normalize(field.value),box=$('#results')
  $('#list').hidden=!!q
  box.hidden=!q
  box.replaceChildren()
  if(!q)return
  const info=create('p','',box)
  info.className='message'
  let found=0
  for(const b of search){
   const years=b.date.match(/\d{4}/g)
   const inRange=/^\d{4}$/.test(q)&&years?.length===2&&years[0]<=q&&q<=years[1]
   if(inRange||normalize(b.title+' '+b.date+' '+b.set).includes(q)||(b.no&&(String(b.no)===q||pad(b.no)===q))){hit(box,b);found++}
   b.topics.forEach((s,j)=>{
    if(normalize(s).includes(q)){hit(box,b,j+1);found++}
   })
  }
  info.textContent=found?'找到 '+found+' 条篇目和小节':'没有匹配的标题。可缩短关键词，或去史料索引查找原始文件。'
 }
 const show=mode=>{
  for(const b of modes){
   const on=b.dataset.view===mode
   b.setAttribute('aria-pressed',String(on))
   $('#'+b.dataset.view).hidden=!on
  }
  form.hidden=mode!=='search'
  $('#results').hidden=true
  if(mode==='marks')renderMarks()
  if(mode==='search')lookup()
 }
 function navigate(){
  const hash=location.hash.slice(1)
  if(/^issue\d+$/.test(hash)&&document.getElementById(hash)){
   show('list')
   const issue=document.getElementById(hash)
   issue.open=true
   issue.scrollIntoView()
  }else if(['marks','paths','catalog','search'].includes(hash)){
   show(hash==='catalog'?'list':hash)
   catalog.scrollIntoView()
   if(hash==='search')field.focus({preventScroll:true})
  }
 }
 modes.forEach(b=>b.onclick=()=>{
  const id=b.dataset.view
  show(id)
  history.replaceState(null,'',id==='list'?'#catalog':'#'+id)
 })
 $('#find').onclick=()=>{
  history.replaceState(null,'','#search')
  navigate()
 }
 $('#cancel').onclick=()=>{
  field.value=''
  modes[0].click()
  modes[0].focus({preventScroll:true})
 }
 form.onsubmit=e=>{e.preventDefault();field.blur()}
 field.oninput=lookup
 field.onkeydown=e=>{if(e.key==='Escape')$('#cancel').click()}
 window.addEventListener('hashchange',navigate)
 window.addEventListener('pageshow',()=>{
  progress()
  if(!$('#marks').hidden)renderMarks()
 })
 navigate()
 if('serviceWorker' in navigator&&location.protocol!=='file:'){
  window.addEventListener('load',()=>{
   navigator.serviceWorker.register('../../sw.js',{scope:'../../'}).then(()=>navigator.serviceWorker.ready).then(r=>{
    const urls=[location.href.split('#')[0],...Array.from(document.images).filter(i=>i.complete&&i.naturalWidth).map(i=>i.currentSrc||i.src)]
    r.active.postMessage({type:'reader-seed',urls})
   }).catch(()=>{})
  })
 }
})()
