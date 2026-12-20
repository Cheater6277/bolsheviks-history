// 可独立插入各入口。只在局部元素上更新步骤，保留页面原有导航、阅读进度和键盘焦点。
;(() => {
 const { sheets, parallels, coasts } = window.historySceneData
 const esc = v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
 const join=(xs,fn)=>xs.map(fn).join('')
 const n2=i=>String(i+1).padStart(2,'0')
 const label=(text)=>'<span>'+esc(text)+'</span>'
 const link=(url,title)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+' ↗</a>'
 const cx=(key,i)=>' data-scn-pick="'+i+'" aria-pressed="'+(i===0)+'" aria-label="'+esc(key)+'"'
 // 双版套印。每枚版画轮廓均为 80 × 80，镂空处透出底色。
 const ink = {
  grain:'M36 76V55Q7 53 7 29Q31 29 36 49V36Q14 35 14 15Q31 17 36 31V21Q30 10 39 1Q49 12 43 22V31Q49 17 65 15Q65 35 43 36V49Q49 29 72 29Q72 53 43 55V76ZM16 64L22 60L63 68L57 72Z',
  mill:'M4 69V39L23 28V40L41 29V40L58 30L61 10H70L75 69ZM13 47V55H24V47ZM33 47V55H44V47ZM53 47V55H64V47ZM60 8V4H71V8Z',
  helm:'M5 47Q4 13 36 10H45Q71 10 72 43L79 48V51L49 55L39 63H10ZM35 22L32 30H24L30 35L28 43L35 38L42 43L40 35L46 30H38ZM37 67L51 58L63 57L57 68L45 72Z',
  crown:'M7 25L22 37L25 20L40 38L55 20L58 37L73 25L66 56H14ZM16 60H64V68H16ZM37 4H43V9H49V15H43V22H37V15H31V9H37Z',
  crowd:'M29 21A11 11 0 1 0 51 21A11 11 0 1 0 29 21M15 67L18 45Q40 26 62 45L65 67ZM5 29A8 8 0 1 0 21 29A8 8 0 1 0 5 29M59 29A8 8 0 1 0 75 29A8 8 0 1 0 59 29M2 63V46L13 42L10 63ZM78 63V46L67 42L70 63Z',
  paper:'M11 8H69V72H11ZM18 16V26H62V16ZM18 33V37H42V33ZM18 43V47H42V43ZM48 33V55H62V33ZM18 53V57H42V53ZM18 62V65H62V62Z',
  bridge:'M3 37H13V18H20V37H60V18H67V37H77V47H3ZM13 52H20V65H13ZM60 52H67V65H60ZM2 69H78V74H2ZM21 21L40 32L59 21V27L40 37L21 27Z',
  pen:'M9 68L13 42L33 34L46 47L37 65L11 71L24 57A5 5 0 1 0 21 55ZM35 30L58 6Q73 1 74 16L50 44ZM36 72L42 67H73V72Z',
  ledger:'M11 10H70V71H11ZM18 17V27H63V17ZM18 33V39H43V33ZM49 33V39H63V33ZM18 45V51H43V45ZM49 45V51H63V45ZM18 57V63H43V57ZM49 57V63H63V57Z',
  bread:'M5 46Q2 19 30 18H53Q78 18 75 46L72 60L10 64ZM22 27L27 26L21 42H15ZM39 25L44 25L37 42H31ZM56 26L61 26L54 42H48Z',
  hall:'M4 25L40 6L76 25V29H4ZM36 20A4 4 0 1 0 44 20A4 4 0 1 0 36 20M10 33H19V61H10ZM27 33H36V61H27ZM44 33H53V61H44ZM61 33H70V61H61ZM4 65H76V72H4Z',
  ship:'M3 42L41 47L77 37L66 60H14ZM15 36V23H28V12H37V23H55V38L42 42ZM20 28V34H28V28ZM33 28V34H41V28ZM46 28V34H51V28ZM3 65H74V70H3Z',
  book:'M3 14Q20 10 37 21V69Q21 59 3 62ZM10 24V28L29 32V28ZM10 35V39L29 43V39ZM10 46V50L29 54V50ZM43 21Q60 10 77 14V62Q60 59 43 69ZM50 28V32L70 28V24ZM50 39V43L70 39V35ZM50 50V54L70 50V46Z',
  box:'M6 22L40 8L73 22L40 34ZM7 28L37 40V73L7 60ZM43 40L73 28V60L43 73ZM50 45V60L65 54V39Z',
  train:'M7 14H35V37H52V24H48V17H68V24H64V37H72V55H7ZM13 21V34H28V21ZM12 62A7 7 0 1 0 26 62A7 7 0 1 0 12 62M32 62A7 7 0 1 0 46 62A7 7 0 1 0 32 62M52 62A7 7 0 1 0 66 62A7 7 0 1 0 52 62M3 73H77V77H3Z',
  pick:'M8 18Q48 1 72 58L44 35L20 73L10 65L35 29Z',
  pine:'M39 3L59 31H52L68 55H45V73H33V55H12L26 31H20ZM8 29L18 44L10 53H2Z',
  church:'M37 4H41V8H47V12H41V19H37V12H31V8H37ZM26 42C17 30 36 27 39 19C44 28 62 31 52 42ZM23 46H55V72H46V62A7 7 0 0 0 32 62V72H23ZM9 51H19V72H9ZM59 51H69V72H59Z',
  reel:'M7 40A33 33 0 1 0 73 40A33 33 0 1 0 7 40M32 21A8 8 0 1 0 48 21A8 8 0 1 0 32 21M32 59A8 8 0 1 0 48 59A8 8 0 1 0 32 59M13 40A8 8 0 1 0 29 40A8 8 0 1 0 13 40M51 40A8 8 0 1 0 67 40A8 8 0 1 0 51 40',
  horn:'M6 33H23L60 12V63L23 46H6ZM16 49L29 51L33 68H21ZM66 23Q81 37 66 53L63 47Q71 37 63 28Z'
 }
 function press(s){
  return '<div class="scn-print">'+join(s.stages,([at,name,icon],i)=>'<button type="button" class="scn-emblem"'+cx(at+' · '+name,i)+'><svg aria-hidden="true" viewBox="0 0 80 80"><path fill="currentColor" fill-rule="evenodd" d="'+ink[icon]+'"/></svg>'+label(name)+'</button>')+'</div>'
 }
 function bars(s){
  const unit=s.style.slice(4),mx=unit==='%'?100:Math.max(...s.stages.map(a=>+a[2]))
  return '<div class="scn-bars"><button type="button" data-scn-ratio aria-pressed="false">与首项相比</button>'+join(s.stages,([at,name,value],i)=>{
   const num=value+(unit==='指数'?'':unit)
   const ratio=+(value/s.stages[0][2]).toFixed(2)+' 倍'
   return '<button type="button" class="scn-bar"'+cx(at+' '+name+' '+num,i)+' data-scn-at="'+esc(at)+'">'+label(name)+'<span data-scn-unit="'+esc(num)+'" data-scn-relative="'+ratio+'">'+esc(num)+'</span><span class="scn-meter"><span style="--length:'+100*value/mx+'%"></span></span></button>'
  })+'</div>'
 }
 function mapView(s){
  const [points,land]=coasts[s.key]
  return '<div class="scn-map"><svg aria-hidden="true" viewBox="0 0 420 242"><path d="'+land+'"/><path class="scn-north" d="M397 16L390 39L397 33L404 39ZM393 53V44L401 53V44" fill="none"/></svg>'+
   join(s.stages,([at,name],i)=>{
    const [x,y]=points[i]
    const lower=s.key==='rapallo'?i===1:s.key==='china-japan'?i===0:(s.key==='28'&&i===1)||y>105&&y<180
    const align=s.key==='5'&&i===1?' scn-right':''
    return '<button class="scn-pin'+(lower?' scn-under':'')+align+'" type="button" style="left:'+x/4.2+'%;top:'+y/2.42+'%"'+cx(at+' · '+name,i)+'>'+label(name)+'</button>'
   })+'</div>'
 }
 function scene(kind,id){
  if(kind==='person'){
   const people=window.LIFE_INDEX||[], rows=parallels.filter(x=>x[1]===id||x[3]===id)
   if(!rows.length)return
   const stages=rows.map(([year,a,i,b,j,txt])=>{
    if(b===id){[a,b]=[b,a];[i,j]=[j,i]}
    const pair=[[a,i],[b,j]].map(([key,n])=>{
     const p=people.find(p=>p.id===key),l=window.LIVES?.find(l=>l.id===key)
     return {key,n,name:p?.name,src:p?.src,section:l?.sections[n-1],bio:l}
    })
    return [year,pair[1].name,pair,null,txt]
   })
   if(stages.some(row=>row[2].some(p=>!p.src||!p.section)))return
   return {key:id,kind,title:'同一年，两个人的选择',guide:'切换年份，对照两人的处境。点肖像可到对应的生平段落。',style:'pair',stages}
  }
  if(!['world','chapter'].includes(kind)||(kind==='chapter')!==/^\d+$/.test(id)||!Object.prototype.hasOwnProperty.call(sheets,id))return
  const s=sheets[id]
  const notes=kind==='world'?window.ATLAS?.find(c=>c.id===id)?.sources:(id<9?window.REFS:id<17?window.VOL2_REFS:id<27?window.VOL3_REFS:id<37?window.VOL4_REFS:id<44?window.VOL5_REFS:id<51?window.VOL6_REFS:window.VOL7_REFS)
  return {...s,kind,key:String(id),notes}
 }
 function pairView(s){
  return '<div class="scn-match">'+join(s.stages,([year,_,pair],i)=>'<div class="scn-pair" data-scn-frame="'+i+'" aria-hidden="'+!!i+'">'+join(pair,p=>
   '<a href="#'+p.key+'/'+p.n+'"><img loading="lazy" alt="" width="110" height="130" src="'+esc(p.src)+'">'+label(p.name+' ↗')+'</a>')+label(year)+'</div>')+'</div>'
 }
 function bibliography(s,i){
  const row=s.stages[i]
  if(s.style==='pair')return row[2].map(p=>[p.name+' · '+p.section.title,'#'+p.key+'/'+p.n])
  if(!s.notes)return []
  return row[3].split(' ').map(key=>{
   if(s.kind==='world')return s.notes[+key-1]
   const b=s.notes[key]
   if(b)return [b[0]+' · '+b[1],b[2]]
  }).filter(Boolean)
 }
 function sources(s){
  const known=new Set()
  const links=s.stages.flatMap((_,i)=>bibliography(s,i)).filter(row=>!known.has(row[1])&&known.add(row[1]))
  if(s.style==='map')links.push(['Natural Earth · 海岸线及城市点位，不绘后世国界','https://www.naturalearthdata.com/'])
  if(!links.length)return ''
  return '<details class="scn-refs"><summary>图解依据 · '+links.length+'</summary>'+join(links,([title,url])=>url.startsWith('#')?'<a href="'+esc(url)+'">'+esc(title)+' →</a>':link(url,title))+'</details>'
 }

 const pathIcon=(d)=>'<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9"><path d="'+d+'"/></svg>'
 const play=pathIcon('M7 4L19 12L7 20Z'),pause=pathIcon('M8 5V19M16 5V19')
 function render(kind,id){
  const s=scene(kind,id)
  if(!s)return ''
  const type=s.style.split(':')[0],n=s.stages.length
  const name={map:'战事与交涉',press:'制度与生活',pair:'生平对读',bar:'统计对读'}[type]
  const drawing={map:mapView,press,bar:bars,pair:pairView}[type](s)
  const labels=s.stages.map(([at,tag])=>type==='bar'&&s.key==='32'?tag:at)
  const marks=labels.every(l=>String(l).length<=8)&&s.key!=='32'
  return '<div role="group" aria-label="'+esc(s.title)+'" class="scn-block scn-'+type+'-scene" data-scn-state="0">'+
   '<div class="scn-rule"><span>图解　/　'+name+'</span><span data-scn-count>01　/　0'+n+'</span></div>'+
   '<div role="heading" aria-level="2" class="scn-title">'+esc(s.title)+'</div><div class="scn-guide">'+esc(s.guide)+'</div>'+
   '<div class="scn-art">'+drawing+'</div><div class="scn-controls">'+
   '<button type="button" data-scn-action="prev" aria-label="上一幅" disabled>'+pathIcon('M19 12H5M11 5L4 12L11 19')+'</button>'+
   '<div class="scn-progress"><input type="range" min="0" max="'+(n-1)+'" step="1" value="0" aria-label="拖动切换图解" aria-valuetext="'+esc(labels[0])+'">'+
   '<div class="scn-stops" aria-hidden="true">'+join(labels,(l,i)=>'<span data-scn-mark="'+i+'" class="'+(!i?'scn-current':'')+'">'+esc(marks?l:n2(i))+'</span>')+'</div></div>'+
   '<button type="button" data-scn-action="next" aria-label="下一幅">'+pathIcon('M5 12H19M13 5L20 12L13 19')+'</button>'+
   '<button type="button" data-scn-action="play" aria-label="依次播放图解" aria-pressed="false">'+play+'</button></div>'+
   '<div class="scn-reading" aria-live="polite" aria-atomic="true">'+join(s.stages,([at,tag,,,copy],i)=>'<div data-scn-frame="'+i+'" class="scn-caption" aria-hidden="'+!!i+'"><div>'+esc(at)+(type==='pair'?' 年　/　'+esc(s.stages[i][2][0].name)+'与'+esc(tag):'　/　'+esc(tag))+'</div>'+esc(copy)+'</div>')+'</div>'+sources(s)+'</div>'
 }
 let active,timer
 const find=(el,s)=>el.querySelector(s)
 const action=(el,cmd)=>find(el,'[data-scn-action="'+cmd+'"]')
 const slider=el=>find(el,'input[type=range]')
 function playing(el,state){
  const b=action(el,'play')
  b.setAttribute('aria-pressed',String(state))
  b.setAttribute('aria-label',state?'暂停图解':'依次播放图解')
  b.innerHTML=state?pause:play
 }
 function stop(){
  if(active)playing(active,false)
  active=null
  clearTimeout(timer)
 }
 function show(el,i){
  const r=slider(el),max=+r.max
  if(i<0||i>max)return
  r.value=i
  r.style.setProperty('--done',(100*i/max)+'%')
  el.dataset.scnState=i
  el.querySelectorAll('[data-scn-mark]').forEach(item=>item.classList.toggle('scn-current',+item.dataset.scnMark===i))
  const at=find(el,'.scn-caption[data-scn-frame="'+i+'"] div').textContent
  r.setAttribute('aria-valuetext',at)
  find(el,'[data-scn-count]').textContent=n2(i)+'　/　'+n2(max)
  el.querySelectorAll('[data-scn-pick]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.scnPick===i)))
  el.querySelectorAll('[data-scn-frame]').forEach(f=>f.setAttribute('aria-hidden',String(+f.dataset.scnFrame!==i)))
  action(el,'prev').disabled=i===0
  action(el,'next').disabled=i===max
 }
 function advance(){
  const el=active
  if(!el?.isConnected||document.hidden)return stop()
  const r=slider(el)
  if(+r.value===+r.max)return stop()
  show(el,+r.value+1)
  if(+r.value===+r.max)stop()
  else timer=setTimeout(advance,7500)
 }
 document.addEventListener('click',e=>{
  const btn=e.target.closest('.scn-block button')
  if(!btn)return
  const el=btn.closest('.scn-block'),r=slider(el)
  const wasPlaying=el===active
  stop()
  if(btn.hasAttribute('data-scn-ratio')){
   const relative=btn.getAttribute('aria-pressed')!=='true'
   btn.setAttribute('aria-pressed',String(relative))
   btn.textContent=relative?'恢复原数值':'与首项相比'
   el.querySelectorAll('.scn-bar').forEach(bar=>{
    const num=find(bar,'[data-scn-unit]')
    num.textContent=relative?num.dataset.scnRelative:num.dataset.scnUnit
    bar.setAttribute('aria-label',bar.dataset.scnAt+' '+bar.firstElementChild.textContent+' '+num.textContent)
   })
  }else if(btn.dataset.scnAction==='play'){
   if(wasPlaying)return
   if(+r.value===+r.max)show(el,0)
   active=el
   playing(el,true)
   timer=setTimeout(advance,7500)
  }else show(el,btn.hasAttribute('data-scn-pick')?+btn.dataset.scnPick:+r.value+(btn.dataset.scnAction==='next'?1:-1))
 })
 document.addEventListener('input',e=>{
  if(!e.target.matches('.scn-block input[type=range]'))return
  stop()
  show(e.target.closest('.scn-block'),+e.target.value)
 })
 document.addEventListener('keydown',e=>{
  const el=e.target.closest('.scn-block')
  if(!el)return
  if(e.key==='Escape')stop()
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
  e.stopPropagation()
  if(e.target.matches('input'))return
  if(!e.target.hasAttribute('data-scn-pick'))return
  e.preventDefault()
  const btns=el.querySelectorAll('[data-scn-pick]')
  let i=e.key==='Home'?0:e.key==='End'?btns.length-1:(+e.target.dataset.scnPick+(e.key==='ArrowLeft'?-1:1)+btns.length)%btns.length
  stop()
  show(el,i)
  btns[i].focus({preventScroll:true})
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 addEventListener('hashchange',stop)
 addEventListener('pagehide',stop)
 window.historyScenes=Object.freeze({render})
})()
