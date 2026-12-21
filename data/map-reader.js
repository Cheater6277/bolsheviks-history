'use strict'
// The cover and the article overlay share projections and input handling,
// but keep separate cameras so a return to the cover never loses the view.
window.historyMap=function({books,esc,sourceList,countries=[],places=[]}){
 const main=window.DIPLOMATIC_STORIES.slice().sort((a,b)=>a.date.localeCompare(b.date))
 const stories=[...main,...places]
 const byId=new Map(stories.map(e=>[e.id,e]))
 const menu=document.getElementById('mapPanel')
 const pad=n=>String(n).padStart(2,'0')
 const coast=new Path2D(window.MAP_COASTLINE)
 const motion=matchMedia('(prefers-reduced-motion:reduce)')
 const limit=(x,a,b)=>Math.max(a,Math.min(x,b))
 const regions=[
  ['欧洲',17,48,65],['东亚',118,39,64],['中亚',68,42,46],['中东',43,31,48],['北美',-78,41,34],['全图',27,42,258]
 ]
 const mainPeriods=[['全部年代',1900,1950],['1917 — 1928',1917,1928],['1929 — 1938',1929,1938],['1939 — 1945',1939,1945],['1946 — 1949',1946,1949]]
 const chapterTitle=c=>c.country?'国别史　'+c.name:pad(books.indexOf(c)+1)+'　'+c.region
 const options=arr=>arr.map((s,i)=>`<option value="${i}">${esc(s)}</option>`).join('')
 const compass='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>'
 const pin='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 18S3.7 11.3 3.7 7.6a6.3 6.3 0 0 1 12.6 0C16.3 11.3 10 18 10 18Z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="7.8" r="2.4" fill="currentColor"/></svg>'
 function viewer(root,inline){
  const library=inline?[...books,...countries]:books
  const stories=inline?[...main,...places].sort((a,b)=>a.year-b.year):main
  const periods=inline?[[ '全部年代',0,2100 ],['1917 年前',0,1916],...mainPeriods.slice(1),['1950 年起',1950,2100]]:mainPeriods
  const q=s=>root.querySelector(s)
  root.className='geoReader'
  root.innerHTML=`<div class="geoFilters">
   <select class="geoChapter" aria-label="按章节筛选"><option value="">全部章节</option>${library.map(c=>`<option value="${c.id}">${esc(chapterTitle(c))}</option>`).join('')}</select>
   <select class="geoPeriod" aria-label="按年代筛选">${options(periods.map(r=>r[0].replace(' — ','–')))}</select>
   <select class="geoRegion" aria-label="地图定位"><option value="" disabled>地区</option>${options(regions.map(r=>r[0]))}</select>
   <small class="geoHint">拖动地图 · 点选地名 · 点击地图后滚轮缩放</small>
  </div>
  <div class="geoSpread">
   <div class="geoLeft">
    <div class="geoChart">
     <div class="geoSurface" tabindex="0" role="group" aria-label="事件地图。方向键可移动，加减键缩放，Home 恢复视野，也可使用事件目录。">
      <canvas aria-hidden="true"></canvas><div class="geoPins"></div>
     </div>
     <div class="geoNorth" aria-hidden="true">N<i></i></div>
     <div class="geoTools">
      <button data-geo="in" aria-label="放大地图">＋</button>
      <button data-geo="out" aria-label="缩小地图">−</button>
      <button data-geo="center" aria-label="回到当前事件" title="回到当前事件"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7" stroke="currentColor" fill="none" stroke-width="1.5"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg></button>
     </div>
     <button class="geoNearby" data-geo="near"></button>
     <div class="geoTray" hidden><div><strong></strong><button data-geo="list" type="button" aria-label="关闭地点目录">×</button></div><nav aria-label="选择事件"></nav></div>
    </div>
    <div class="geoSteps">
     <button data-geo="prev" aria-label="上一件事">←</button>
     <div><div class="geoDates"></div><input type="range" min="0" step="1" aria-label="按时间浏览事件"></div>
     <button data-geo="next" aria-label="下一件事">→</button>
    </div>
    <div class="geoKey"><span>虚线连接相关事件</span><button data-geo="all">事件目录</button></div>
   </div>
   <div class="geoStory" aria-live="polite" aria-atomic="true"></div>
  </div>`
  const surface=q('.geoSurface'),canvas=q('canvas'),ctx=canvas.getContext('2d'),pins=q('.geoPins'),tray=q('.geoTray'),story=q('.geoStory')
  const chapter=q('.geoChapter'),period=q('.geoPeriod'),region=q('.geoRegion'),step=q('input')
  let events=stories,current,visible=[],width=0,height=0,ratio=1,frame=0,dragFrame=0
  let camera={x:23,y:47,k:8},more=null
  const minScale=()=>Math.max(1,width/330)
  const scale=k=>limit(k,minScale(),90)
  const viewport=(x,y,k)=>({x:limit(x,-155,159),y:limit(y,10,71),k:scale(k)})
  const place=e=>[width/2+(e.lon-camera.x)*camera.k,height/2+(camera.y-e.lat)*camera.k*1.48]
  const focus=(e,wide=false)=>{
   const next=byId.get(e.related)
   if(wide&&events.includes(next)&&Math.abs(next.lon-e.lon)<80){
    const k=Math.min((width-146)/Math.max(1,Math.abs(next.lon-e.lon)),(height-(e.country?156:120))/(1.48*Math.max(1,Math.abs(next.lat-e.lat))),width/(e.country?12:32),height/(e.country?12:28))
    return viewport((e.lon+next.lon)/2,(e.lat+next.lat)/2,k)
   }
   const k=e.country?Math.min(width/16,height/20):Math.min(width/(width<500?49:68),height/46)
   return viewport(e.lon,e.lat,k)
  }
  function resize(){
   const w=surface.clientWidth,h=surface.clientHeight
   if(!w||!h||w===width&&h===height)return
   if(width)camera.k=limit(camera.k*w/width,w/330,90)
   width=w;height=h;ratio=Math.min(devicePixelRatio||1,2)
   canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
   if(current)paint()
  }
  new ResizeObserver(resize).observe(surface)
  function draw(){
   const {k,x,y}=camera,s=k*1.48
   ctx.setTransform(ratio,0,0,ratio,0,0)
   ctx.clearRect(0,0,width,height)
   ctx.save()
   ctx.translate(width/2-x*k,height/2+y*s)
   ctx.scale(k/100,s/100)
   ctx.fillStyle='#466562'
   ctx.fill(coast,'evenodd')
   ctx.strokeStyle='#abc1ad'
   ctx.lineJoin='round';ctx.lineWidth=61/k
   ctx.stroke(coast)
   ctx.restore()
   const interval=k<5?30:k<12?10:k<28?5:2
   ctx.beginPath()
   for(let lon=-180;lon<=180;lon+=interval){
    const px=width/2+(lon-x)*k
    ctx.moveTo(px,0);ctx.lineTo(px,height)
   }
   for(let lat=0;lat<=90;lat+=interval){
    const py=height/2+(y-lat)*s
    ctx.moveTo(0,py);ctx.lineTo(width,py)
   }
   ctx.lineWidth=.8;ctx.strokeStyle='rgba(211,234,211,.18)';ctx.stroke()
   ctx.textAlign='center';ctx.font='13px system-ui'
   ctx.fillStyle='#d1e6d794'
   for(const [lon,lat,name] of [[-101,51,'北 美 洲'],[-38,37,'大 西 洋'],[9,30,'非 洲'],[64,60,'西 伯 利 亚'],[91,31,'亚 洲'],[149,32,'太 平 洋'],[18,64,'北 欧'],[65,15,'印 度 洋'],[34,43,'黑 海'],[17,36,'地 中 海']]){
    if(k<5&&['黑 海','地 中 海'].includes(name))continue
    const [a,b]=place({lon,lat})
    if(a>24&&a<width-24)ctx.fillText(name,a,b)
   }
   const to=byId.get(current.related)
   if(events.includes(to)){
    const [a,b]=place(current),[c,d]=place(to)
    ctx.beginPath()
    ctx.moveTo(a,b)
    ctx.quadraticCurveTo((a+c)/2,(b+d)/2-Math.min(105,Math.hypot(c-a,d-b)*.44),c,d)
    ctx.setLineDash([6,4]);ctx.strokeStyle='#ffcd87';ctx.lineWidth=1.8;ctx.stroke();ctx.setLineDash([])
   }
  }
  // Only the pins are grouped. The directory always lists every event.
  let groups=[]
  function paint(){
   if(!width||!current)return
   draw()
   const safe=([x,y])=>x>=0&&y>=0&&x<=width&&y<=height
   visible=events.filter(e=>safe(place(e)))
   const priority=e=>e===current?0:e.id===current.related?1:2
   groups=[]
   const boxes=[[width-54,0,width,140],[0,0,35,56],[0,height-54,138,height]]
   const blocked=(x,y,w,h)=>x<1||y<1||x+w>width-1||y+h>height-1||boxes.some(([l,t,r,d])=>x<r&&x+w>l&&y<d&&y+h>t)
   function labelFor({x,y,items}){
    const e=items[0],active=e===current
    const w=e.city.length*(active?16:13)+18
    for(const [dx,dy] of [[-w/2,-47],[-w/2,20],[19,-13],[-w-19,-13]]){
     const a=x+dx,b=y+dy
     if(blocked(a,b,w,26))continue
     boxes.push([a-2,b-2,a+w+2,b+28])
     return `<b style="left:${dx+18}px;top:${dy+18}px;width:${w}px">${esc(e.city)}</b>`
    }
    return ''
   }
   // Give the two endpoints priority over all other dots. Locations beneath
   // controls stay in the regional list and are revealed by panning.
   const sorted=visible.slice().sort((a,b)=>priority(a)-priority(b))
   for(const e of sorted){
    const [x,y]=place(e)
    const shared=groups.find(g=>Math.hypot(x-g.x,y-g.y)<36)
    if(shared){shared.items.push(e);continue}
    if(blocked(x-16,y-16,32,32)){
     // If the point sits under another location's name, include it there.
     const near=groups.find(g=>g.label&&Math.hypot(x-g.x,y-g.y)<57)
     if(near)near.items.push(e)
     continue
    }
    const group={x,y,items:[e]}
    boxes.push([x-16,y-16,x+16,y+16])
    groups.push(group)
    if(priority(e)<2)group.label=labelFor(group)
   }
   const html=groups.map((g,i)=>{
    const {x,y,items}=g,e=items[0],active=e===current
    const label=g.label||labelFor(g)
    return `<button data-cluster="${i}" aria-label="${esc(items.map(s=>s.city+' '+s.date+' '+s.title).join('、'))}" aria-pressed="${active}" class="geoPin${e.id===current.related?' linked':''}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px"><i>${items.length>1?items.length:''}</i>${label}</button>`
   }).join('')
   const wasFocused=pins.contains(document.activeElement)
   pins.innerHTML=html
   if(wasFocused)surface.focus({preventScroll:true})
   q('.geoKey span').textContent=!visible.includes(current)?'当前事件在图外 · 点准星返回':byId.get(current.related)&&events.includes(byId.get(current.related))?'虚线连接相关事件':'点选地名 · 数字表示多件事'
   q('.geoNearby').textContent=visible.length?'图中 '+visible.length+' 件　☰':'附近无事件 · 回到选点'
   q('[data-geo=in]').disabled=camera.k>=90
   q('[data-geo=out]').disabled=camera.k<=minScale()
  }
  function interrupt(){
   cancelAnimationFrame(frame);frame=0
   cancelAnimationFrame(dragFrame);dragFrame=0
  }
  function fly(to,animate=true){
   interrupt()
   if(!animate||motion.matches||!width){camera=to;paint();return}
   const from=camera,begin=performance.now()
   const distance=Math.hypot((from.x-to.x)*to.k,(from.y-to.y)*to.k*1.48)
   const duration=limit(220+distance*.32,270,760)
   const pullback=limit(distance/width*.44,0,.74)
   function move(now){
    const p=limit((now-begin)/duration,0,1)
    const f=p*p*(3-2*p)
    const mix=key=>from[key]+f*(to[key]-from[key])
    camera=viewport(mix('x'),mix('y'),mix('k')*(1-pullback*Math.sin(f*Math.PI)))
    paint()
    if(p<1)frame=requestAnimationFrame(move)
    else frame=0
   }
   frame=requestAnimationFrame(move)
  }
  function closeTray(){
   if(!tray.hidden){
    tray.hidden=true
    if(tray.contains(document.activeElement))surface.focus({preventScroll:true})
    tray.querySelector('nav').replaceChildren()
   }
  }
  function showChart(){
   const box=surface.getBoundingClientRect()
   const top=inline?menu.querySelector('header').getBoundingClientRect().bottom:document.getElementById('header').getBoundingClientRect().bottom
   if(box.top<top||box.bottom>innerHeight-6){
    const offset=box.top-top-8
    if(inline)menu.scrollTop+=offset
    else scrollBy(0,offset)
   }
  }
  function openTray(items,label){
   tray.hidden=false
   showChart()
   tray.querySelector('strong').textContent=label+'　'+items.length
   const nav=tray.querySelector('nav')
   nav.innerHTML=items.map(e=>`<button data-story="${e.id}" aria-pressed="${e===current}"><time>${esc(e.date)}</time><span><b>${esc(e.city)}</b>　${esc(e.title)}</span></button>`).join('')
   nav.scrollTop=0
   tray.querySelector('[data-geo=list]').focus({preventScroll:true})
  }
  function applyFilters(){
   const [,lo,hi]=periods[+period.value]
   events=stories.filter(e=>(!chapter.value||e.chapter===chapter.value)&&lo<=e.year&&e.year<=hi)
   for(const option of chapter.options)option.disabled=!!option.value&&!stories.some(e=>e.chapter===option.value&&lo<=e.year&&e.year<=hi)
   for(const option of period.options){
    const [,a,b]=periods[+option.value]
    option.disabled=!stories.some(e=>(!chapter.value||chapter.value===e.chapter)&&a<=e.year&&e.year<=b)
   }
   step.max=events.length-1
   step.disabled=events.length===1
   q('[data-geo=all]').textContent='事件目录　'+events.length+' ↗'
  }
  function select(e,{animate=true,save=true,center=true}={}){
   closeTray()
   if(!events.includes(e)){
    if(chapter.value!==e.chapter)chapter.value=''
    const [,lo,hi]=periods[+period.value]
    if(e.year<lo||e.year>hi)period.value='0'
    applyFilters()
   }
   const c=library.find(b=>b.id===e.chapter),n=events.indexOf(e)
   current=e
   step.value=n
   step.style.setProperty('--at',(events.length===1?0:n*100/(events.length-1))+'%')
   step.setAttribute('aria-valuetext',e.date+' '+e.city+' '+e.title)
   q('.geoDates').innerHTML=`<span>${events[0].year}</span><strong>${pad(n+1)} <i>/</i> ${pad(events.length)}</strong><span>${events.at(-1).year}</span>`
   q('[data-geo=prev]').disabled=n===0
   q('[data-geo=next]').disabled=n===events.length-1
   more=byId.get(e.related)
   const link='#'+c.id+'/'+e.part
   story.innerHTML=`<div class="geoPlace"><span>${pin}${esc(e.city)}</span><time>${esc(e.date)}</time></div>
    <h3>${esc(e.title)}</h3>
    <p>${esc(e.body)}</p>
    <div class="geoLinks"><a href="${link}" title="${esc(c.sections[e.part-1].title)}">读正文 · ${c.country?esc(c.name):`第 ${pad(books.indexOf(c)+1)} 章`}第 ${e.part} 节　→</a>${more?`<button data-geo="follow">${more.chapter!==e.chapter?'跨章':'接读'} · ${esc(more.city)} ↗</button>`:''}</div>
    ${inline&&!c.country?`<a class="geoExpand" href="#routes/${e.id}">在全册地图中看这一地点　↗</a>`:''}
    <details><summary>史料出处 · ${e.refs.length}</summary>${sourceList(c,e.refs)}</details>`
   root.dataset.event=e.id
   if(center){
    region.value=''
    fly(focus(e,true),animate)
   }else paint()
   if(save&&!inline&&!document.getElementById('book').hidden){
    history.replaceState({...history.state,worldMap:{chapter:chapter.value,period:period.value}},'','#routes/'+e.id)
   }
  }
  function goToEvent(id,scope='',era='0'){
   interrupt()
   resize()
   chapter.value=scope
   period.value=era
   applyFilters()
   const e=byId.get(id)||byId.get('rapallo')||stories[0]
   select(e,{animate:false,save:false})
  }
  function filter(){
   applyFilters()
   select(events.includes(current)?current:events[0])
  }
  chapter.onchange=period.onchange=filter
  region.onchange=()=>{
   closeTray()
   const [,x,y,span]=regions[+region.value]
   const target=viewport(x,y,Math.min(width/span,height/(span>200?78:53)))
   if(span<200){
    const nearby=events.filter(e=>Math.abs(e.lon-x)*target.k<width/2-35&&Math.abs(e.lat-y)*target.k*1.48<height/2-30)
    if(nearby.length&&!nearby.includes(current)){
     const best=nearby.find(e=>e.related&&nearby.includes(byId.get(e.related)))||nearby[0]
     select(best,{center:false})
    }
   }
   if(span<200&&events.includes(byId.get(current.related))){
    const pair=byId.get(current.related)
    const x1=(current.lon-target.x)*target.k,x2=(pair.lon-target.x)*target.k
    if(Math.max(Math.abs(x1),Math.abs(x2))<width/2&&Math.abs(pair.lat-target.y)*target.k*1.48<height/2){
     target.x+=Math.max(0,Math.max(x1,x2)-width/2+72)/target.k
    }
   }
   fly(target)
  }
  step.oninput=()=>select(events[step.value],{animate:false})
  function zoom(f,x=width/2,y=height/2){
   closeTray()
   const k=scale(camera.k*f),inv=1/camera.k-1/k
   region.value=''
   fly(viewport(camera.x+(x-width/2)*inv,camera.y-(y-height/2)*inv/1.48,k),false)
  }
  function usePin(i){
   const items=groups[i]?.items
   if(!items)return
   if(items.length===1)select(items[0])
   else openTray(items.slice().sort((a,b)=>a.date.localeCompare(b.date)),'相邻地点')
  }
  root.addEventListener('click',ev=>{
   const btn=ev.target.closest('button')
   if(!btn)return
   const {cluster,story,geo}=btn.dataset
   if(cluster!=null&&ev.detail===0){usePin(cluster);return}
   if(story){select(byId.get(story));return}
   const n=events.indexOf(current)
   switch(geo){
    case 'in':zoom(1.65);break
    case 'out':zoom(1/1.65);break
    case 'center':region.value='';fly(focus(current));break
    case 'prev':select(events[n-1]);break
    case 'next':select(events[n+1]);break
    case 'follow':select(more);showChart();break
    case 'list':closeTray();break
    case 'all':openTray(events,'事件目录');break
    case 'near':if(visible.length)openTray(visible,'图中事件');else fly(focus(current));break
   }
  })
  root.addEventListener('keydown',ev=>{
   if(ev.key==='Escape'&&!tray.hidden){ev.preventDefault();ev.stopPropagation();closeTray()}
  })
  surface.addEventListener('keydown',ev=>{
   const dir={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[ev.key]
   if(dir){
    const {x,y,k}=camera
    region.value='';fly(viewport(x+dir[0]*width*.24/k,y+dir[1]*height*.17/k,k),false)
   }else if(ev.key==='+'||ev.key==='=')zoom(1.65)
   else if(ev.key==='-')zoom(1/1.65)
   else if(ev.key==='Home')fly(focus(current))
   else return
   ev.preventDefault()
  })
  // Anchor the geographic point between both fingers throughout a pinch.
  const pointers=new Map()
  const coords=ev=>{
   const r=surface.getBoundingClientRect()
   return {x:ev.clientX-r.left,y:ev.clientY-r.top}
  }
  let gesture,tap,selection
  function sample(){
   const [a,b=a]=pointers.values()
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))}
  }
  surface.addEventListener('pointerdown',ev=>{
   if(ev.button!==0)return
   interrupt()
   pointers.set(ev.pointerId,coords(ev))
   surface.focus({preventScroll:true})
   surface.setPointerCapture(ev.pointerId)
   selection=null
   tap=pointers.size===1?ev.target.closest('[data-cluster]')?.dataset.cluster:null
   gesture={...sample(),from:camera}
   surface.classList.add('grabbing')
  })
  surface.addEventListener('pointermove',ev=>{
   if(!pointers.has(ev.pointerId))return
   pointers.set(ev.pointerId,coords(ev))
   const now=sample(),{x,y,d,from}=gesture
   if(pointers.size===1&&Math.hypot(now.x-x,now.y-y)<5&&camera===from)return
   tap=null
   const k=scale(from.k*now.d/d)
   camera=viewport(from.x+(x-width/2)/from.k-(now.x-width/2)/k,
    from.y-((y-height/2)/from.k-(now.y-height/2)/k)/1.48,k)
   region.value=''
   if(!dragFrame)dragFrame=requestAnimationFrame(()=>{dragFrame=0;paint()})
  })
  function lift(ev){
   if(!pointers.delete(ev.pointerId))return
   if(pointers.size)gesture={...sample(),from:camera}
   else surface.classList.remove('grabbing')
   // Touch browsers send a compatibility click after pointerup. Open the
   // cluster on that click so it cannot immediately activate a new row.
   if(tap!=null&&ev.type==='pointerup')selection=tap
   tap=null
  }
  for(const event of ['pointercancel','pointerup','lostpointercapture'])surface.addEventListener(event,lift)
  surface.addEventListener('click',ev=>{
   if(ev.detail&&selection!=null){
    const i=selection
    selection=null
    usePin(i)
   }
  })
  surface.addEventListener('wheel',ev=>{
   // A normal page scroll must still be able to pass the map.
   if(!ev.ctrlKey&&!surface.matches(':focus-within'))return
   ev.preventDefault()
   const {x,y}=coords(ev)
   zoom(Math.exp(-limit(ev.deltaY*(ev.deltaMode?16:1),-150,150)*.0026),x,y)
  },{passive:false})
  surface.addEventListener('dblclick',ev=>{
   if(ev.target.closest('button'))return
   const {x,y}=coords(ev)
   zoom(1.8,x,y)
  })
  return {goToEvent,closeTray}
 }
 const home=viewer(document.getElementById('atlasRoot'),false)
 let detail
 menu.addEventListener('click',ev=>{
  if(ev.target===menu||ev.target.closest('[data-close-map],a[href^="#"]'))menu.close()
 })
 document.addEventListener('click',ev=>{
  const btn=ev.target.closest('[data-open-atlas]')
  if(!btn)return
  const e=byId.get(btn.dataset.openAtlas)
  menu.showModal()
  if(!detail)detail=viewer(document.getElementById('chapterMap'),true)
  detail.goToEvent(e.id,e.chapter)
  menu.scrollTop=0
 })
 return {
  close(){if(menu.open)menu.close();home.closeTray()},
  load(id){
   const root=document.getElementById('atlasRoot')
   if(root.dataset.event&&(!id||root.dataset.event===id))return
   const filters=history.state?.worldMap
   home.goToEvent(id,filters?.chapter,filters?.period)
  },
  links(key,part){
   const items=stories.filter(e=>e.chapter===key&&e.part===part)
   return !items.length?'':`<div class="geoPlaces">${items.map(e=>`<button data-open-atlas="${e.id}">${pin}${esc(e.city)} · ${e.country?esc(e.date):e.year}</button>`).join('')}</div>`
  },
  opening(key){
   const items=stories.filter(e=>e.chapter===key)
   if(!items.length)return ''
   return `<button class="geoOpen" data-open-atlas="${items[0].id}">${compass}<b>本章地图</b><span>${esc(items[0].city)} — ${esc(items.at(-1).city)}</span><em>${items.length} 件事　↗</em></button>`
  },
  matches(term){
   return main.filter(e=>[e.title,e.city,e.body,e.date].join(' ').toLowerCase().includes(term)).map(e=>`<a href="#routes/${e.id}"><small>地图　${esc(e.city)} · ${e.date}</small><strong>${esc(e.title)}</strong></a>`)
  }
 }
}
