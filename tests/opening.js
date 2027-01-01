// 显示所选章节的导语。即使网络半途断开也保留可操作的入口。
;(function(){
 var match=location.hash.match(/^#chapter\/(\d+)(?:[/?]|$)/)
 var intro=match&&document.querySelector('template[data-intro="'+match[1]+'"]')
 if(match&&match[1]==='58'&&!intro&&/volume-7\.html$/.test(location.pathname)){
  document.getElementById('readerText').href='data/text/book-8.html#chapter-58'
 }
 if(intro){
  document.getElementById('readerText').href+='#chapter-'+match[1]
  var cover=document.querySelector('#readerOpening div')
  cover.querySelector('small').textContent='★　布尔什维克　 /　'+(match[1]==='58'?'全书终章':'第 '+match[1]+' 章')
  cover.querySelector('b').remove()
  cover.querySelector('p').remove()
  cover.appendChild(intro.content.cloneNode(true))
 }
 var status=document.getElementById('readingStatus')
 function fallback(){
  if(window.readerParts||window.readerBackup)return
  window.readerBackup=true
  var script=document.createElement('script')
  script.src='data/open-reader.js'
  script.onerror=function(){status.querySelector('span').textContent='暂时无法打开读本，请联网后重试。'}
  document.head.appendChild(script)
 }
 window.readerRescue=fallback
 if(window.readerFallback)fallback()
 setTimeout(fallback,4500)
 setTimeout(function(){
  if(!window.readerParts){
   status.classList.remove('booting')
   status.querySelector('span').textContent='读本尚未打开。请检查网络或更换浏览器。'
  }
 },12000)
})()
