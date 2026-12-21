// Each document pins the small set of files needed for its own first screen.
// Local copies and old documents still work with the individual classic scripts.
;(()=>{
 'use strict'
 if(window.readerParts)return
 // Embedded mobile engines may support optional chaining but lack these later APIs.
 function compat(target,key,value){
  if(typeof target[key]!=='function')Object.defineProperty(target,key,{configurable:true,writable:true,value})
 }
 compat(Object,'hasOwn',(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key))
 compat(Array.prototype,'at',function(n){
  const i=Math.trunc(Number(n))||0
  return this[i<0?this.length+i:i]
 })
 compat(Array.prototype,'findLastIndex',function(fn,ctx){
  for(let i=this.length-1;i>=0;i--)if(fn.call(ctx,this[i],i,this))return i
  return -1
 })
 compat(Array.prototype,'findLast',function(fn,ctx){
  const i=this.findLastIndex(fn,ctx)
  if(i>=0)return this[i]
 })
 compat(String.prototype,'replaceAll',function(from,to){
  if(from instanceof RegExp){
   if(!from.global)throw new TypeError('Expected a global regular expression')
   return this.replace(from,to)
  }
  return this.replace(new RegExp(String(from).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'),to)
 })
 const connection=navigator.connection
 const pref='history-light-reader'
 let manual=false,custom=false
 const mobile=matchMedia('(max-width: 860px), (pointer: coarse)').matches
 try{
  manual=localStorage.getItem(pref)==='1'
  custom=localStorage.getItem('reader-mobile-font')==='1'
 }catch{}
 const weak=()=>connection?.saveData||connection?.downlink<1.6||['slow-2g','2g','3g'].includes(connection?.effectiveType)
 window.readerNetwork={
  get manual(){return manual},
  mobile,
  get customFont(){return custom},
  changeFont(value){
   custom=value
   try{localStorage.setItem('reader-mobile-font',value?'1':'0')}catch{}
   updateFont()
  },
  get limited(){return location.protocol!=='file:'&&(manual||weak())},
  change(value){
   manual=value
   try{localStorage.setItem(pref,manual?'1':'0');return true}catch{return false}
  }
 }
 function updateFont(){
  const local=location.protocol==='file:'
  const existing=document.getElementById('bookFont')
  if(readerNetwork.limited||(!local&&mobile&&!custom)){
   existing?.remove()
  }else if(!existing){
   const font=document.createElement('link')
   font.id='bookFont'
   font.rel='stylesheet'
   font.href='assets/fonts/index.css'
   document.head.append(font)
  }
 }
 const template=document.getElementById('readingFiles')
 const files=Array.from(template.content.querySelectorAll('script[src],link[href]'))
 const loaded=new Map()
 const groups=new Map()
 const status=document.getElementById('readingStatus')
 let timer,active=0
 const opening=document.getElementById('readerOpening')
 const root=document.documentElement
 const textLink=document.getElementById('readerText')
 if(textLink)root.dataset.textPage=textLink.getAttribute('href').split('#')[0]
 let pending=false,started=false
 const painted=()=>!!document.querySelector('#main > :not(template)')
 const finish=()=>{
  if(!painted())return false
  if(opening)opening.hidden=true
  if(!pending)status.hidden=true
  return true
 }
 function recover(){
  const url=new URL(location.href)
  if(url.searchParams.has('basic'))return location.reload()
  url.searchParams.set('basic','1')
  location.replace(url.href)
 }
 function failed(){
  pending=false
  if(painted()&&opening)opening.hidden=true
  notice('读本未能完整打开。','重新载入',recover)
 }
 function notice(text,action,retry){
  clearTimeout(timer)
  status.classList.remove('booting')
  status.textContent=text
  if(retry){
   const button=document.createElement('button')
   button.textContent=action
   button.onclick=retry
   status.append(' ',button)
  }
  if(retry===recover&&root.dataset.textPage){
   const ch=location.hash.match(/^#chapter\/(\d+)/)
   const link=document.createElement('a')
   link.id='readerText'
   link.textContent='先读文字版'
   link.href=root.dataset.textPage+(ch?'#chapter-'+ch[1]:'')
   status.append(' ',link)
  }
  status.hidden=false
 }
 // Keep the current article visible while another part is opening.
 function open(name,load,done){
  const key=++active
  clearTimeout(timer)
  pending=!!load
  status.hidden=!pending||painted()
  if(!load){
   if(opening&&!opening.hidden)queueMicrotask(()=>{if(painted())opening.hidden=true})
   return false
  }
  const hash=location.hash
  timer=setTimeout(()=>notice('正在加载'+name+'…','重新加载',()=>location.reload()),800)
  load.then(()=>{
   if(key!==active||location.hash!==hash)return
   clearTimeout(timer)
   pending=false
   status.hidden=true
   try{done?.();finish()}catch(e){failed();console.error(e)}
  },()=>{
   if(key!==active)return
   pending=false
   notice(name+'还没有载入，请检查网络后重试。','重试',()=>location.reload())
   const exit=document.createElement('button')
   exit.textContent=name==='战役地图'?'读正文':'返回目录'
   exit.onclick=()=>location.replace(name==='战役地图'?hash.split('/map/')[0]:name==='分册'?'#society':'#countries')
   status.append(exit)
  })
  return true
 }
 function include(source){
  const script=source.tagName==='SCRIPT'
  const attr=script?'src':'href'
  const path=source.getAttribute(attr)
  if(loaded.has(path))return loaded.get(path)
  const task=new Promise((resolve,reject)=>{
   const el=document.createElement(script?'script':'link')
   if(script)el.async=false
   else el.rel='stylesheet'
   el.onload=resolve
   el.onerror=()=>{loaded.delete(path);reject(new Error(path))}
   el[attr]=path
   document.head.append(el)
  })
  loaded.set(path,task)
  return task
 }
 function part(name,progress){
  if(!groups.has(name)){
   const refs=files.filter(item=>(item.dataset.part||'main')===name)
   let done=0
   const task=Promise.all(refs.map(source=>include(source).then(()=>{
    if(progress)progress(++done/refs.length)
   }))).catch(e=>{groups.delete(name);throw e})
   groups.set(name,task)
  }
  return groups.get(name)
 }
 window.readerParts={part,open}
 const pack=document.getElementById('readingBundles')
 const local=location.protocol==='file:'
 const progress=fraction=>status.style.setProperty('--loaded',fraction)
 const slow=()=>notice('连接较慢，可以继续等候或换用分文件加载。','换种方式打开',recover)
 // Fetch concurrently, then install in manifest order. A broken transfer never
 // runs half a sequence of global declarations. Integrity pins the exact bytes.
 async function receive(item,second=false){
  const {file,integrity}=item.dataset
  const ctrl=new AbortController()
  const limit=setTimeout(()=>ctrl.abort(),second?20000:12000)
  try{
   const res=await fetch(file,{integrity,signal:ctrl.signal,redirect:'error',mode:'same-origin',cache:second?'reload':'default'})
   if(res.status!==200)throw Error(file)
   const body=await res.text()
   if(!body||body.trimStart().startsWith('<'))throw Error(file)
   return {file,body}
  }catch(error){
   if(second||navigator.onLine===false)throw error
   return receive(item,true)
  }finally{clearTimeout(limit)}
 }
 async function begin(){
  if(started)return
  started=true
  let broken=false
  const watch=event=>{if(event.error||event.message)broken=true}
  window.addEventListener('error',watch)
  const slowTimer=setTimeout(()=>{if(!pending&&!local&&opening&&!opening.hidden)slow()},9500)
  try{
   const basic=new URL(location.href).searchParams.has('basic')
   let parts
   if(pack&&!local&&!basic&&window.AbortController&&window.Request&&'integrity' in Request.prototype){
    const list=Array.from(pack.content.querySelectorAll('[data-file]'))
    let count=0
    try{
     parts=await Promise.all(list.map(item=>receive(item).then(result=>{
      progress(++count/list.length)
      return result
     })))
    }catch{
     // No code has run yet. The complete offline copy also includes raw files.
     progress(0)
    }
   }
   if(parts?.length){
    root.dataset.readerMode='bundle'
    for(const {file,body} of parts){
     const css=file.endsWith('.css')
     const el=document.createElement(css?'style':'script')
     el.textContent=css?body:body+'\n//# sourceURL='+file
     document.head.append(el)
     if(!css)el.remove()
     if(broken)throw Error('Failed to start '+file)
    }
   }else{
    root.dataset.readerMode='files'
    if(local)await part('main',progress)
    else{
     // In recovery mode, warm dependencies in parallel, execute only after their predecessors.
     const raw=files.filter(f=>!f.dataset.part)
     const styles=raw.filter(f=>f.tagName==='LINK')
     const scripts=raw.filter(f=>f.tagName==='SCRIPT')
     for(const source of scripts){
      const link=document.createElement('link')
      link.rel='preload';link.as='script';link.href=source.getAttribute('src')
      document.head.append(link)
     }
     await Promise.all(styles.map(include))
     let count=styles.length
     for(const source of scripts){
      await include(source)
      if(broken)throw Error(source.getAttribute('src'))
      progress(++count/raw.length)
     }
    }
   }
   if(broken||!finish()&&!pending)failed()
   else updateFont()
  }catch(error){failed();console.error(error)}
  finally{clearTimeout(slowTimer);window.removeEventListener('error',watch)}
 }
 const sw=window.readerRegistration&&navigator.serviceWorker
 if(!sw||sw.controller)begin()
 else{
  const start=()=>{
   sw.removeEventListener('controllerchange',start)
   begin()
  }
  sw.addEventListener('controllerchange',start)
  window.readerRegistration.then(reg=>{if(!reg||sw.controller)start()})
  setTimeout(start,300)
 }
})()
