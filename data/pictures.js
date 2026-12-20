// 卡片只取小图，正文按屏幕和网络选图。保留 src，读图窗口可以随时取回原件。
;(function(){
 'use strict'
 if(typeof document==='undefined')return

 const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
 function attrs(src,role='card'){
  const focus=['hero','portrait','original'].includes(role)
  const result={loading:focus?'eager':'lazy',decoding:'async',fetchpriority:focus?'high':'low'}
  const [width,height,small,large]=window.imageSizes?.[src]||[]
  const limited=window.readerNetwork?.limited
  if(role!=='original'&&(small||large)){
   if(role==='card'||role==='portrait'||limited||!small||!large){
    result.srcset=small||large
   }else{
    result.sizes=role==='figure'?'(max-width: 800px) 94vw, 760px':'100vw'
    result.srcset=small+' 480w, '+large+' '+Math.min(width,1280)+'w'
   }
  }
  // 有固定裁切比例的封面及列表由 CSS 占位。内文原比例的照片需留出真实高度。
  if(role==='figure'&&width&&height)result.style='aspect-ratio:auto '+width+'/'+height
  result.src=src
  return result
 }
 // 原生懒加载会在移动网络上预取多屏，包括横向长列表中看不到的图片。
 // 只给小卡片设更近的加载距离，未挂载和离屏的卡片沿用占位图。
 const blank='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
 function reveal(img){
  near.unobserve(img)
  const {srcset}=attrs(img.getAttribute('src'))
  img.removeAttribute('data-book-card')
  if(srcset)img.srcset=srcset
  else img.removeAttribute('srcset')
 }
 const near=window.IntersectionObserver&&new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting)continue
   reveal(target)
  }
 },{rootMargin:'320px',scrollMargin:'0px 180px'})
 let queued=false
 function watch(){
  if(queued||!near)return
  // 各册以模板成批插入，等这一轮 DOM 写完后统一接管，包括筛选后新增的卡片。
  queued=true
  requestAnimationFrame(()=>{
   queued=false
   near.disconnect()
   document.querySelectorAll('img[data-book-card]').forEach(img=>near.observe(img))
  })
 }
 window.addEventListener('hashchange',watch)
 window.addEventListener('beforeprint',()=>document.querySelectorAll('img[data-book-card]').forEach(reveal))
 function bookImage(src,role='card'){
  const values=attrs(src,role)
  if(role==='card'&&near){
   values.srcset=blank
   values['data-book-card']=''
   watch()
  }
  return Object.entries(values).map(([k,v])=>k+'="'+escape(v)+'"').join(' ')
 }
 bookImage.attrs=attrs
 window.bookImage=bookImage

 // 兼容不支持 WebP 的浏览器，及仅保存过无缩略图旧版本的离线读者。
 document.addEventListener('error',event=>{
  const img=event.target
  if(img.tagName==='IMG'&&img.srcset&&window.imageSizes?.[img.getAttribute('src')]){
   // If the device went offline at a different screen density, try the other cached size first.
   const [,,small,large]=window.imageSizes[img.getAttribute('src')]
   const other=img.currentSrc.endsWith(large)?small:large
   img.removeAttribute('sizes')
   if(!img.hasAttribute('data-fallback')&&small&&large&&other){
    img.setAttribute('data-fallback','')
    img.srcset=other
   }else img.removeAttribute('srcset')
  }
 },true)
})()
