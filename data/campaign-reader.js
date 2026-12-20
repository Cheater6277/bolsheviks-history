'use strict'
window.battleReader=(()=>{
 const chart=window.battleChart
 const campaigns=window.CAMPAIGNS.slice().sort((a,b)=>a.chapter-b.chapter||a.frames[0].date.localeCompare(b.frames[0].date))
 const find=id=>campaigns.find(c=>c.id===id)
 const forChapter=id=>campaigns.filter(c=>c.chapter===id)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const kind={c:'城市与地点',u:'部队',p:'将领与人物'}
 const clean=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const two=n=>String(n).padStart(2,'0')
 const number=c=>'第 '+two(c.chapter)+' 章'
 const icon=(path,size=22)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
 const cross=icon('M5 5l14 14M19 5 5 19')
 const mapSymbol=icon('M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',19)
 const prev=icon('M15 5l-7 7 7 7'),next=icon('M9 5l7 7-7 7')
 const play=icon('M6 4v16l13-8z'),pause=icon('M8 5v14m8-14v14')
 const full=icon('M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',18)
 const url=(chapter,c,i=0)=>'#chapter/'+chapter+'/map/'+c.id+'/'+(i+1)
 const chapterUrl=c=>(c.chapter<9?'index.html':'volume-4.html')+'#chapter/'+c.chapter
 const root=document.createElement('dialog')
 root.id='campaignDesk'
 root.setAttribute('aria-labelledby','battleLabel')
 document.body.appendChild(root)
 const q=sel=>root.querySelector(sel)
 const launch=(id)=>{
  const group=forChapter(id)
  if(!group.length)return ''
  const first=group[0]
  const title=({5:'从伏尔加河到克里米亚',34:'斯大林格勒与库尔斯克',36:'从白俄罗斯到柏林'})[id]||first.name
  return `<section class="battleInvite">
   <a class="battleEntry" href="${url(id,first)}" data-battle-link>
    <div><small>${mapSymbol} 战役地图　/　${group.reduce((n,c)=>n+c.frames.length,0)} 个阶段</small>
     <h2>${clean(title)}</h2><span>拖动时间轴，查看部队调动　↗</span>
    </div><canvas data-sketch="${first.id}" aria-hidden="true"></canvas>
   </a>
   ${group.length>1?`<nav aria-label="选择本章战场">${group.map(c=>`<a href="${url(id,c)}" data-battle-link>${clean(c.name)} ↗</a>`).join('')}</nav>`:''}
  </section>`
 }
 // Reading links follow the actual section order of each chapter.
 const related={
  1:{7:['retreat']},4:{4:['brest']},5:{1:['east'],3:['east','south','petrograd'],5:['warsaw','crimea']},
  8:{1:['warsaw'],3:['primorye']},28:{4:['winter-war']},
  29:{4:['barbarossa'],5:['barbarossa']},30:{4:['moscow'],5:['moscow']},31:{1:['barbarossa','moscow']},
  32:{1:['leningrad'],4:['leningrad'],5:['leningrad']},33:{1:['barbarossa']},34:{2:['stalingrad'],4:['stalingrad'],5:['kursk'],6:['kursk']},36:{1:['bagration'],2:['bagration'],3:['berlin'],4:['berlin'],5:['berlin']}
 }
 const phaseAt={'5/3/east':3,'5/5/warsaw':4,'8/1/warsaw':4,'8/3/primorye':3,'29/4/barbarossa':2,'29/5/barbarossa':3,
  '30/4/moscow':2,'30/5/moscow':4,'31/1/barbarossa':3,'32/1/leningrad':2,'32/4/leningrad':3,'32/5/leningrad':5,
  '33/1/barbarossa':5,'34/2/stalingrad':2,'34/4/stalingrad':3,'34/6/kursk':3,'36/2/bagration':5,'36/4/berlin':4,'36/5/berlin':5}
 const passage=(chapter,n)=>{
  const list=(related[chapter]?.[n]||[]).map(find).filter(Boolean)
  return list.length?`<nav class="battleHere" aria-label="相关战役">${list.map(c=>`<a href="${url(chapter,c,(phaseAt[chapter+'/'+n+'/'+c.id]||1)-1)}" data-battle-link>${mapSymbol} ${clean(c.name)}　↗</a>`).join('')}</nav>`:''
 }
 let chapter,book,index=0,chosen=-1,highlight=-1,prior=false,timer=0,running=false,request=0,paintRequest=0
 let width=0,height=0,camera,home,elapsed=1,previousHash,backLink,locked=false
 const current=()=>book.frames[index]
 const previous=()=>prior&&index>0?book.frames[index-1]:null
 const shell=`<header class="battleBar">
   <span id="battleLabel" tabindex="-1" autofocus>${mapSymbol} 战役地图</span>
   <select aria-label="选择战场">${[1,4].map(n=>`<optgroup label="${n===1?'第一卷　大战与内战':'第四卷　卫国战争'}">${campaigns.filter(c=>(c.chapter<=8)===(n===1)).map(c=>`<option value="${c.id}">${two(c.chapter)}　${clean(c.name)}</option>`).join('')}</optgroup>`).join('')}</select>
   <button data-bt="close" aria-label="关闭地图，返回正文"><span>回到文章</span>${cross}</button>
  </header>
  <div class="battleLayout">
   <section class="battleLeft" aria-label="作战图和时间轴">
    <div class="battleClock">
     <div><label class="btWhen"><time></time><select aria-label="按日期选择阶段"></select></label><span class="battleCount"></span></div>
     <div class="btCompare"><button data-bt="lock" aria-label="固定战场范围" aria-pressed="false" title="固定战场范围">${icon('M6 11V8a6 6 0 0 1 11.8-1.5M5 11h14v10H5zM12 15v2',16)}<span>固定范围</span></button>
     <button data-bt="compare" aria-pressed="false">${icon('M3 12l9 4 9-4M3 7l9-4 9 4-9 4zM3 17l9 4 9-4',17)} 对照上期</button></div>
    </div>
    <div class="battleSurface" tabindex="0" role="group" aria-label="战役地图，可拖动、双指缩放，也可用方向键平移，加减键缩放，Home 恢复全图">
     <canvas class="btLand" aria-hidden="true"></canvas><canvas class="btFlow" aria-hidden="true"></canvas>
     <div class="battleFlags"></div>
     <button class="btUnmute" data-bt="labels" aria-label="切换地图标注" aria-pressed="true">标注</button>
     <span class="battleNorth" aria-hidden="true">N<i></i></span>
     <span class="btSelected" hidden></span>
     <span class="battleScale" aria-hidden="true"></span>
    </div>
    <div class="battleStrip">
     <div class="btLegend"></div>
     <div class="btTools"><button data-bt="out" aria-label="缩小地图">−</button><button data-bt="fit" aria-label="重置地图">${full}</button><button data-bt="in" aria-label="放大地图">＋</button></div>
    </div>
    <div class="battleTimeline">
     <button data-bt="prev" aria-label="上一个阶段">${prev}</button>
     <div class="battleRange"><input type="range" step="1" min="0" aria-label="战役时间轴"><div></div></div>
     <button data-bt="next" aria-label="下一个阶段">${next}</button>
     <button data-bt="play" aria-label="播放战役变化">${play}</button>
    </div>
   </section>
   <section class="battleText" aria-label="战况与人物">
    <div class="btReport" aria-live="polite"></div>
    <div class="battleDetails"></div>
    <div class="btNotes"></div>
   </section>
  </div>`
 root.innerHTML=shell
 const surf=q('.battleSurface'),flags=q('.battleFlags'),range=q('.battleRange input'),selector=q('select')
 const get=op=>q('[data-bt="'+op+'"]')
 const bySide=side=>side==='r'?book.red:side==='b'?book.blue:''
 const symbol=(type,side)=>`<i aria-hidden="true" class="btSign sign-${type} side-${side}"></i>`
 function label(label,type,side){
  return `${symbol(type,side)}<span>${clean(label)}</span>`
 }
 function report(){
  const f=current(),s=f.spots[chosen]
  q('.btReport').innerHTML=s?`<button class="btBack" data-bt="summary">← 返回战况</button>
   <div class="btCase">${symbol(s[0],s[4])} ${kind[s[0]]}　/　${clean(f.date)}</div>
   <h2>${clean(s[1])}</h2><p>${clean(s[5])}</p>`:
   `<div class="btCase">${number(book)}　/　${clean(book.name)}</div>
   <h2>${clean(f.title)}</h2><p>${clean(f.body)}</p>`
  root.querySelectorAll('[data-spot]').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.spot)===chosen))
 }
 function notes(){
  const f=current(),prev=previous()
  q('.btSelected').hidden=!prev
  q('.btSelected').textContent=prev?'上期 · '+prev.date:''
  const red=book.red,blue=book.blue
  const left=({brest:'苏俄部队',east:'红军',petrograd:'红军',primorye:'远东共和国',south:'红军',crimea:'红军',warsaw:'红军'})[book.id]||red
  const right=({east:index<2?'人民军等':'高尔察克部',petrograd:'西北白军等',south:'南俄军',crimea:'白军',warsaw:'波军及盟军'})[book.id]||blue
  const indexSet=new Set([...f.refs,...(prev?.refs||[])])
  q('.btLegend').innerHTML=`<span class="side-r">${clean(left)}</span><span class="side-b">${clean(right)}</span>${f.front.length?'<span>接触线</span>':''}${prev?'<span>上期</span>':''}`
  q('.battleDetails').innerHTML=`<h3>点读战场</h3>
    <div class="btTargets">${f.spots.map(([t,n,,,s],i)=>`<button data-spot="${i}" aria-pressed="false">${label(n,t,s)}</button>`).join('')}</div>
    <h3>部队行动</h3>
    <div class="btRoutes">${f.moves.map(([s,,name],i)=>`<button data-path="${i}" aria-pressed="false"><b class="side-${s}">➝</b>${clean(name)}</button>`).join('')}</div>`
  q('.btNotes').innerHTML=`<div class="btSides"><b class="side-r">红</b> ${clean(red)}　<b class="side-b">蓝</b> ${clean(blue)}</div>
   <details><summary>战况依据与地图说明　·　${indexSet.size}</summary>
    ${Array.from(indexSet,n=>{const [name,url]=book.sources[n-1];return `<a href="${clean(url)}" target="_blank" rel="noopener noreferrer">${two(n)}　${clean(name)} ↗</a>`}).join('')}
    <p>拖动时间轴或点日期选择战况。锁形按钮固定同一战场的显示范围，点「标注」可隐藏地名。地图可拖动、双指缩放，点部队行动可单独查看某个方向。</p>
    <p>每一格对应一段战况。箭头标明行军、进攻或退却方向，深色虚线概括已知接触地段。缺少连续战线依据的阶段只画行动方向。对照时，灰色点线保留上期接触线，若上期没有连续战线，则显示上期行动方向。</p>
    <p>人名旗帜指向相关战区。部队标记关联本期行动范围，城市颜色表示当期故事涉及的阵营。距离尺按视图中部估算。河湖仅作辨位，河道与岸线可能已变迁。</p>
    <a href="https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/" target="_blank" rel="noopener noreferrer">底图与水系 · Natural Earth ↗</a>
   </details>
   ${chapter!==book.chapter?`<a class="btRead" href="${chapterUrl(book)}">阅读${number(book)}的正文　↗</a>`:''}`
 }
 function layoutPins(ctx,point){
  const f=current(),boxes=[[0,0,35,56],[0,height-42,104,height],[width-70,0,width,45]]
  if(!q('.btSelected').hidden)boxes.push([width-207,height-42,width,height])
  const obstacles=[...f.moves.flatMap(m=>m[1]),...f.front.flat()].map(point)
  const locations=f.spots.map(s=>point([s[2],s[3]]))
  const order=locations.map((_,i)=>i).filter(i=>{
   const [x,y]=locations[i]
   return x>=0&&x<width&&y>=0&&y<height
  }).sort((a,b)=>(b===chosen)-(a===chosen))
  const cost=(a,b,w,h)=>{
   let score=0
   for(const [l,t,r,d] of boxes){
    const dw=Math.min(a+w,r)-Math.max(l,a),dh=Math.min(b+h,d)-Math.max(t,b)
    if(dw>0&&dh>0)score+=100+dw*dh
   }
   for(const [x,y] of [...obstacles,...locations]){
    if(a<x+7&&a+w>x-7&&b<y+7&&b+h>y-7)score+=14
   }
   return score
  }
  if(flags.children.length!==f.spots.length||flags.dataset.frame!==book.id+':'+index){
   flags.dataset.frame=book.id+':'+index
   flags.innerHTML=f.spots.map(([type,n,,,s],i)=>`<button class="btPin side-${s}" data-spot="${i}" aria-label="${kind[type]} · ${clean(n)}" aria-pressed="${chosen===i}">${label(n.replace(/\s/g,''),type,s)}</button>`).join('')
  }
  for(const el of flags.children)el.hidden=!order.includes(+el.dataset.spot)
  for(const i of order){
   const [x,y]=locations[i],btn=flags.children[i]
   const w=btn.offsetWidth,h=btn.offsetHeight
   let best,score=Infinity
   for(const gap of [12,34,66,105,145,190]){
    for(const [dx,dy] of [[gap,-h/2],[-w-gap,-h/2],[-w/2,-h-gap],[-w/2,gap],[gap,gap],[-w-gap,-h-gap],[gap,-h-gap],[-w-gap,gap]]){
     const a=chart.cap(x+dx,4,width-w-4),b=chart.cap(y+dy,4,height-h-4)
     const v=cost(a,b,w,h)+.12*Math.hypot(a+w/2-x,b+h/2-y)
     if(v<score){score=v;best=[a,b]}
    }
    if(score<12)break
   }
   const [a,b]=best
   boxes.push([a-3,b-5,a+w+3,b+h+5])
   btn.style.transform=`translate(${Math.round(a)}px,${Math.round(b)}px)`
   const color=chart.ink[f.spots[i][4]]
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(chart.cap(x,a,a+w),chart.cap(y,b,b+h))
   ctx.lineWidth=2.8;ctx.strokeStyle='#fff7e9';ctx.stroke()
   ctx.lineWidth=1.2;ctx.strokeStyle=color;ctx.stroke()
   ctx.beginPath();ctx.arc(x,y,i===chosen?6:4,0,2*Math.PI)
   ctx.fillStyle=color;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fff9ec';ctx.stroke()
  }
 }
 function draw(ground=true){
  if(!root.open||!width||!height)return
  const point=chart.pixel(camera,width,height)
  if(ground){
   chart.terrain(chart.prepare(q('.btLand'),width,height),width,height,camera,false)
   const max=78*111.2/camera.k
   const power=10**Math.floor(Math.log10(max))
   const km=+(power*(max/power>=5?5:max/power>=2?2:1)).toPrecision(3)
   q('.battleScale').textContent=km+' km'
   q('.battleScale').style.width=km*camera.k/111.2+'px'
   get('in').disabled=camera.k>=home.k*10-.01
   get('out').disabled=camera.k<=home.k*.55+.01
  }
  const ctx=chart.prepare(q('.btFlow'),width,height)
  chart.overlay(ctx,width,height,camera,current(),previous(),elapsed,false,highlight)
  if(!flags.hidden)layoutPins(ctx,point)
 }
 const fit=()=>chart.fit(locked?book.frames:[current(),previous()].filter(Boolean),width,height)
 function reset(){
  home=fit()
  camera={...home}
  draw()
 }
 function resize(){
  const w=surf.clientWidth,h=surf.clientHeight
  if(w<1||h<1||w===width&&h===height)return
  width=w;height=h
  reset()
 }
 const observer=new ResizeObserver(()=>{if(root.open)resize()})
 function stopMotion(){
  cancelAnimationFrame(request)
  elapsed=1
 }
 function animate(){
  stopMotion()
  if(reduced.matches){draw();return}
  const start=performance.now()
  function update(now){
   elapsed=chart.cap((now-start)/850,.03,1)
   draw(false)
   if(elapsed<1)request=requestAnimationFrame(update)
  }
  elapsed=.03
  draw()
  request=requestAnimationFrame(update)
 }
 function stop(){
  clearTimeout(timer)
  if(!running)return
  running=false
  get('play').innerHTML=play
  get('play').setAttribute('aria-label','播放战役变化')
 }
 function advance(){
  clearTimeout(timer)
  if(index===book.frames.length-1){stop();return}
  timer=setTimeout(()=>{
   if(!running||document.hidden||!root.open){stop();return}
   show(index+1)
   advance()
  },5600)
 }
 function overview(){
  if(matchMedia('(max-width:800px) and (orientation:portrait), (max-width:600px)').matches){
   root.scrollTop=0
  }
  q('.battleText').scrollTop=0
 }
 function show(n,immediate=false){
  index=chart.cap(n,0,book.frames.length-1)
  chosen=highlight=-1
  const f=current()
  root.dataset.campaign=book.id;root.dataset.phase=index+1
  q('.battleClock time').textContent=f.date.replaceAll('—','–')
  q('.btWhen select').value=index
  q('.battleCount').textContent=two(index+1)+' / '+two(book.frames.length)
  range.max=book.frames.length-1
  range.value=index
  range.style.setProperty('--done',100*index/(book.frames.length-1)+'%')
  range.setAttribute('aria-valuetext',f.date+' '+f.title)
  q('.battleRange div').innerHTML=book.frames.map((f,i)=>`<b class="${i<=index?'past':''}"></b>`).join('')
  get('compare').disabled=get('prev').disabled=!index
  get('compare').setAttribute('aria-pressed',!!previous())
  get('next').disabled=index===book.frames.length-1
  notes();report()
  stopMotion()
  resize()
  if(locked&&home)draw()
  else reset()
  if(!immediate)animate()
  overview()
  const path=url(chapter,book,index)
  if(location.hash!==path)history.replaceState({...history.state},'',path)
 }
 function chooseSpot(i){
  stop()
  chosen=chosen===i?-1:i
  highlight=-1
  q('.btSelected').hidden=!previous()
  q('.btSelected').textContent=previous()?'上期 · '+previous().date:''
  root.querySelectorAll('[data-path]').forEach(el=>el.setAttribute('aria-pressed','false'))
  if(flags.hidden){flags.hidden=false;get('labels').setAttribute('aria-pressed','true');draw(false)}
  const pin=flags.children[chosen]
  if(pin?.hidden){
   const s=current().spots[chosen]
   camera={...camera,x:s[2],y:s[3]}
  }
  report();draw()
  const story=q('.btReport')
  q('.battleText').scrollTop=0
  const r=story.getBoundingClientRect()
  if(r.bottom>innerHeight-8||r.top<q('header').getBoundingClientRect().bottom){
   const space=Math.max(0,innerHeight-q('header').offsetHeight-r.height-18)
   root.scrollTop+=r.top-q('header').getBoundingClientRect().bottom-Math.min(space,surf.offsetHeight*.76)
  }
 }
 function panTo(cam){
  const dx=width/home.k/home.cos,dy=height/home.k
  camera={...cam,x:chart.cap(cam.x,home.x-dx*.69,home.x+dx*.69),y:chart.cap(cam.y,home.y-dy*.69,home.y+dy*.69)}
  if(!paintRequest)paintRequest=requestAnimationFrame(()=>{paintRequest=0;draw()})
 }
 function zoom(f,x=width/2,y=height/2){
  stop()
  const k=chart.cap(camera.k*f,home.k*.55,home.k*10)
  const delta=1/camera.k-1/k
  panTo({...camera,x:camera.x+(x-width/2)*delta/camera.cos,y:camera.y-(y-height/2)*delta,k})
 }
 const fingers=new Map()
 let gesture,pressed,activate
 const sample=()=>{
  const [a,b=a]=fingers.values(),r=surf.getBoundingClientRect()
  return {x:(a.clientX+b.clientX)/2-r.left,y:(a.clientY+b.clientY)/2-r.top,
   span:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
 }
 surf.addEventListener('pointerdown',ev=>{
  if(ev.button!==0||ev.target.closest('[data-bt]'))return
  stop()
  fingers.set(ev.pointerId,ev)
  activate=null
  pressed=fingers.size===1?ev.target.closest('[data-spot]')?.dataset.spot:null
  gesture={...sample(),from:camera}
  surf.focus({preventScroll:true})
  surf.setPointerCapture(ev.pointerId)
  surf.classList.add('panning')
 })
 surf.addEventListener('pointermove',ev=>{
  if(!fingers.has(ev.pointerId))return
  fingers.set(ev.pointerId,ev)
  const p=sample(),{x,y,from,span}=gesture
  if(from===camera&&fingers.size===1&&Math.hypot(p.x-x,p.y-y)<5)return
  pressed=null
  const k=chart.cap(from.k*p.span/span,home.k*.55,home.k*10)
  panTo({x:from.x+((x-width/2)/from.k-(p.x-width/2)/k)/from.cos,
   y:from.y-(y-height/2)/from.k+(p.y-height/2)/k,k,cos:from.cos})
 })
 function release(ev){
  if(!fingers.delete(ev.pointerId))return
  if(fingers.size)gesture={...sample(),from:camera}
  else surf.classList.remove('panning')
  if(ev.type==='pointerup')activate=pressed
  pressed=null
 }
 for(const t of ['pointerup','pointercancel','lostpointercapture'])surf.addEventListener(t,release)
 surf.addEventListener('wheel',ev=>{
  if(!surf.matches(':focus-within')&&!ev.ctrlKey)return
  ev.preventDefault()
  const r=surf.getBoundingClientRect()
  zoom(Math.exp(chart.cap(-ev.deltaY*(ev.deltaMode?16:1),-160,160)*.0028),ev.clientX-r.left,ev.clientY-r.top)
 },{passive:false})
 surf.addEventListener('keydown',ev=>{
  const dir={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[ev.key]
  if(dir){
   stop()
   panTo({...camera,x:camera.x+dir[0]*width*.18/(camera.k*camera.cos),y:camera.y+dir[1]*height*.18/camera.k})
  }else if(['=','+'].includes(ev.key))zoom(1.55)
  else if(ev.key==='-')zoom(1/1.55)
  else if(ev.key==='Home'){stop();reset()}
  else return
  ev.preventDefault()
 })
 function leave(){
  stop();stopMotion()
  fingers.clear()
  observer.disconnect()
  if(root.open)root.close()
 }
 function returnToPage(){
  const back=backLink
  leave()
  if(back)history.back()
  else{
   history.replaceState({...history.state},'','#chapter/'+chapter)
   const link=document.querySelector('.battleEntry')||document.querySelector('[data-battle-link]')
   link?.focus({preventScroll:true})
   link?.scrollIntoView({block:'center'})
  }
 }
 root.addEventListener('cancel',e=>{e.preventDefault();returnToPage()})
 function lock(value){
  locked=value
  get('lock').setAttribute('aria-pressed',locked)
  get('lock').innerHTML=icon(locked?'M6 11V8a6 6 0 0 1 12 0v3M5 11h14v10H5zM12 15v2':'M6 11V8a6 6 0 0 1 11.8-1.5M5 11h14v10H5zM12 15v2',16)+'<span>'+(locked?'已固定':'固定范围')+'</span>'
 }
 function selectCampaign(c,i=0){
  stop()
  book=c;selector.value=book.id
  q('.btWhen select').innerHTML=book.frames.map((f,j)=>'<option value="'+j+'">'+clean(f.date+'　'+f.title)+'</option>').join('')
  prior=false
  flags.hidden=false
  get('labels').setAttribute('aria-pressed','true')
  lock(false)
  show(i)
 }
 selector.onchange=()=>selectCampaign(find(selector.value))
 q('.btWhen select').onchange=ev=>{stop();show(+ev.target.value)}
 range.oninput=()=>{stop();show(+range.value,true)}
 range.onchange=()=>{if(!reduced.matches)animate()}
 root.addEventListener('click',ev=>{
  if(ev.target===root){returnToPage();return}
  const btn=ev.target.closest('button')
  if(ev.detail&&surf.contains(ev.target)&&!btn?.dataset.bt){
   if(activate!=null)chooseSpot(+activate)
   activate=null;return
  }
  if(!btn)return
  const {spot,path,bt}=btn.dataset
  if(spot!=null){chooseSpot(+spot);return}
  if(bt==='play'){
   if(running){stop();return}
   if(index===book.frames.length-1)show(0)
   else{if(chosen!==-1)chooseSpot(chosen);animate()}
   running=true;btn.innerHTML=pause
   btn.setAttribute('aria-label','暂停战役播放')
   advance();return
  }
  stop()
  if(path!=null){
   highlight=highlight===+path?-1:+path
   root.querySelectorAll('[data-path]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.path===highlight))
   q('.btSelected').hidden=highlight<0&&!previous()
   q('.btSelected').textContent=highlight>=0?current().moves[highlight][2]:(previous()?'上期 · '+previous().date:'')
   if(highlight>=0){if(!locked)reset();animate()}
   else draw(false)
   overview();return
  }
  switch(bt){
   case 'close':returnToPage();break
   case 'next':show(index+1);break
   case 'prev':show(index-1);break
   case 'fit':reset();break
   case 'lock':lock(!locked);reset();break
   case 'labels':flags.hidden=!flags.hidden;get('labels').setAttribute('aria-pressed',!flags.hidden);draw(false);break
   case 'in':zoom(1.65);break
   case 'out':zoom(1/1.65);break
   case 'summary':chooseSpot(chosen);overview();break
   case 'compare':prior=!prior;show(index);break
  }
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 document.addEventListener('click',ev=>{
  if(!ev.ctrlKey&&!ev.shiftKey&&!ev.metaKey&&ev.target.closest('[data-battle-link]'))previousHash=location.hash
 },true)
 function mount(id){
  leave()
  const sk=document.querySelector('[data-sketch]')
  if(sk)chart.thumbnail(sk,find(sk.dataset.sketch).frames[0])
  const [,part,,key,n]=location.hash.split('/')
  if(!id||+part!==id||location.hash.split('/')[2]!=='map'){
   previousHash=null
   return
  }
  const item=find(key)||forChapter(id)[0]
  if(!item)return
  backLink=previousHash?.startsWith('#chapter/'+id)||false
  previousHash=null
  chapter=id
  root.showModal()
  root.scrollTop=0
  selectCampaign(item,Math.trunc(+n||1)-1)
  observer.observe(surf)
 }
 return {launch,passage,mount,leave}
})()
