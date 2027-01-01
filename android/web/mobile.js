// Always loaded from the application itself, including in the standalone archive reader.
(function(){
 'use strict'
 if(!Array.prototype.at) Object.defineProperty(Array.prototype,'at',{value:function(i){return this[i<0?this.length+i:i]},configurable:true,writable:true})
 if(!Object.hasOwn) Object.hasOwn=function(obj,k){return Object.prototype.hasOwnProperty.call(obj,k)}
 function replaceTabs(){
  const tabs=document.querySelector('#header .series .volumes')
  const selected=tabs?.querySelector('[aria-current]')
  if(!selected)return
  const holder=document.createElement('label')
  holder.className='pocketChoice'
  holder.textContent=selected.textContent.trim()
  const list=document.createElement('select')
  list.setAttribute('aria-label','切换卷次')
  list.add(new Option('返回全书书架','/shelf.html'))
  for(const t of tabs.children){
   const name=t.title||t.textContent.trim()
   list.add(new Option(name,t.getAttribute('href')||'#home',false,t===selected))
  }
  list.add(new Option('全书终章','/volume-8.html#chapter/58'))
  list.addEventListener('change',()=>{const next=list.value;list.selectedIndex=Array.from(tabs.children).indexOf(selected)+1;location.href=next})
  holder.appendChild(list)
  tabs.replaceWith(holder)
  const brand=document.querySelector('#header .brand')
  if(brand){brand.href='/shelf.html';brand.setAttribute('aria-label','布尔什维克，回到全书书架')}
 }
 window.addEventListener('DOMContentLoaded',()=>{
  const header=document.getElementById('header')
  if(!header||!/^\/(index|volume-[2-8])\.html$/.test(location.pathname))return
  new MutationObserver(replaceTabs).observe(header,{childList:true})
  replaceTabs()
 })
 function saveLatest(){
  if(window.top!==window)return
  const chapter=location.hash.match(/^#chapter\/(\d+)(?:\/|\?|$)/)
  const volume=location.pathname.match(/^\/(index|volume-([2-8]))\.html$/)
  const archive=location.pathname.match(/^\/data\/turn\/(\d+)\.html$/)
  const heading=document.querySelector('main h1')
  if(!heading)return
  let item
  if(chapter&&volume){
   const n=Number(volume[2]||1)
   item={vol:n,book:'第'+'一二三四五六七八'[n-1]+'卷　 /　'+(chapter[1]==='58'?'全书终章':'第 '+chapter[1]+' 章'),
         title:document.title.split(' · 布尔什维克')[0],url:location.pathname+'#chapter/'+chapter[1]+'/resume'}
  }else if(archive){
   item={vol:0,book:'档案长篇',title:heading.textContent.trim(),url:location.pathname+'#resume'}
  }
  if(item)try{localStorage.setItem('androidRecent',JSON.stringify(item))}catch{}
 }
 function noteRoute(){
  setTimeout(saveLatest,180)
 }
 window.addEventListener('load',noteRoute)
 window.addEventListener('hashchange',noteRoute)
 window.addEventListener('pagehide',saveLatest)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)saveLatest()})
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[download]')
  if(!a||a.origin!==location.origin||!a.pathname.startsWith('/assets/'))return
  e.preventDefault()
  location.href='booksave://audio'+a.pathname+'?name='+encodeURIComponent(a.download||'')
 },true)

 window.readerBack=function(){
  const opened=Array.from(document.querySelectorAll('dialog[open]'))
  const top=document.activeElement?.closest('dialog[open]')||opened[opened.length-1]
  if(top){
   if(top.dispatchEvent(new Event('cancel',{cancelable:true}))&&top.open)top.close()
   return true
  }
  const tray=document.querySelector('.geoTray:not([hidden])')
  if(tray) {
   const evt=new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true})
   tray.dispatchEvent(evt)
   if(evt.defaultPrevented||tray.hidden)return true
  }
  return false
 }
})()
