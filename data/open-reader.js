// A template keeps optional script URLs out of the browser preload scanner.
// Ordered classic scripts preserve the book's shared globals and work from file:// too.
;(()=>{
 'use strict'
 const connection=navigator.connection
 const pref='history-light-reader'
 let manual=false
 try{manual=localStorage.getItem(pref)==='1'}catch{}
 const weak=()=>connection?.saveData||connection?.downlink<1.6||['slow-2g','2g','3g'].includes(connection?.effectiveType)
 window.readerNetwork={
  get manual(){return manual},
  get limited(){return location.protocol!=='file:'&&(manual||weak())},
  change(value){
   manual=value
   try{localStorage.setItem(pref,manual?'1':'0');return true}catch{return false}
  }
 }
 if(!readerNetwork.limited){
  const font=document.createElement('link')
  font.rel='stylesheet'
  font.href='assets/fonts/index.css'
  document.head.append(font)
 }
 const template=document.getElementById('readingFiles')
 const files=Array.from(template.content.querySelectorAll('script[src],link[href]'))
 const loaded=new Map()
 const groups=new Map()
 const status=document.getElementById('readingStatus')
 let timer,active=0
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
  status.hidden=false
 }
 // Keep the current article visible while another part is opening.
 function open(name,load,done){
  const key=++active
  clearTimeout(timer)
  status.hidden=true
  if(!load)return false
  const hash=location.hash
  timer=setTimeout(()=>notice('正在加载'+name+'…','重新加载',()=>location.reload()),800)
  load.then(()=>{
   if(key!==active||location.hash!==hash)return
   clearTimeout(timer)
   status.hidden=true
   done?.()
  },()=>{
   if(key!==active)return
   notice(name+'还没有载入。请检查网络后重试。','重试',()=>location.reload())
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
 function begin(){
  part('main',fraction=>status.style.setProperty('--loaded',fraction)).then(()=>{
   if(!active)status.hidden=true
  },()=>notice('有文件未载入，请检查网络后重试。','重试',()=>location.reload()))
 }
 const sw=window.readerRegistration&&navigator.serviceWorker
 if(!window.readerRegistration||sw.controller)begin()
 else{
  // Weak links and disabled workers must not hold the first screen hostage.
  let started=false
  function start(){
   if(started)return
   started=true
   sw.removeEventListener('controllerchange',start)
   begin()
  }
  sw.addEventListener('controllerchange',start)
  window.readerRegistration.then(reg=>{if(!reg||sw.controller)start()})
  setTimeout(start,300)
 }
})()
