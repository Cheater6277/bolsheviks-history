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
     <h2>${clean(title)}</h2><span>${window.OPERATIONS?.[first.id]?'沿时间轴追踪战线，点番号查部队档案':'拖动时间轴，查看部队调动'}　↗</span>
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
 const atlas=window.operationAtlas,off=new Set()
 let op,state,manual=false,playRequest,feature,cityHits=[]
 const current=()=>state?.frame||book.frames[index]
 const previous=()=>prior&&index>0?(op?op.frames[op.steps.findLastIndex(s=>s.i===index-1)]:book.frames[index-1]):null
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
     <div class="opLayers" hidden>
      ${Object.entries(atlas.features).map(([key,value])=>`<button data-bt="layer" data-opkey="${key}" aria-pressed="true"><i></i>${value}</button>`).join('')}
     </div>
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
    <div class="opDate" hidden>
     <button data-bt="earlier" aria-label="上一张战图">${prev}</button>
     <label><span></span><strong></strong><select aria-label="定位到战图日期"></select></label>
     <button data-bt="later" aria-label="下一张战图">${next}</button>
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
   <h2>${clean(s[1])}</h2>${s[5]?`<p>${clean(s[5])}</p>`:''}${s[6]?atlas.dossier(op.data,s[6]):''}`:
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
  q('.battleDetails').innerHTML=`<h3>${op?'部队档案与战场人物':'点读战场'}</h3>
    <div class="btTargets">${f.spots.map(([t,n,,,s],i)=>`<button data-spot="${i}" aria-pressed="false">${label(n,t,s)}</button>`).join('')}</div>
    <h3>部队行动</h3>
    <div class="btRoutes">${f.moves.map(([s,,name],i)=>`<button data-path="${i}" aria-pressed="false"><b class="side-${s}">➝</b>${clean(name)}</button>`).join('')}</div>
    ${op?atlas.gazetteer(op.geo,index):''}`
  q('.btNotes').innerHTML=`<div class="btSides"><b class="side-r">红</b> ${clean(red)}　<b class="side-b">蓝</b> ${clean(blue)}</div>
   <a class="btRead" href="data/field.html#${book.id}/${op?state.j+1:index+1}">战地地图室 · 兵力与后勤 ↗</a>
   <div class="opSources"></div>
   <details><summary>战况依据与地图说明　·　${indexSet.size}</summary>
    ${Array.from(indexSet,n=>{const [name,url]=book.sources[n-1];return `<a href="${clean(url)}" target="_blank" rel="noopener noreferrer">${two(n)}　${clean(name)} ↗</a>`}).join('')}
    <p>紫色虚线为起始日期的政治疆界，战时占领另看接触地段。1939 年后波兰仍按战前法理轮廓绘制至 1945 年 5 月。 ${periodMap.credit()}</p>
    <p>拖动时间轴或点日期选择战况。锁形按钮固定同一战场的显示范围，点「标注」可隐藏地名。地图可拖动、双指缩放，点部队行动可单独查看某个方向。</p>
    <p>每一格对应一段战况。箭头标明行军、进攻或退却方向，深色虚线概括已知接触地段。缺少连续战线依据的阶段只画行动方向。对照时，灰色点线保留上期接触线，若上期没有连续战线，则显示上期行动方向。</p>
    <p>人名旗帜指向相关战区。部队标记关联本期行动范围，城市颜色表示当期故事涉及的阵营。距离尺按视图中部估算。河湖仅作辨位，河道与岸线可能已变迁。</p>
    ${op?'<p>本图采用战时交通、水系和工事示意，详见「战场地理」。对照上期显示上一阶段末幅战线。</p>':`<a href="https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/" target="_blank" rel="noopener noreferrer">底图与水系 · Natural Earth ↗</a>`}
   </details>
   ${chapter!==book.chapter?`<a class="btRead" href="${chapterUrl(book)}">阅读${number(book)}的正文　↗</a>`:''}`
 }
 function shortName(n){
  return n.replace(/\s/g,'').replace(/^(德军|苏军)/,'').replace('集团军群','集群')
 }
 function layoutPins(ctx,point){
  const f=current(),boxes=[[0,0,35,56],[0,height-42,104,height],[width-70,0,width,45]]
  if(!q('.btSelected').hidden)boxes.push([width-207,height-42,width,height])
  const obstacles=[...f.moves.flatMap(m=>m[1]),...f.front.flat()].map(point)
  if(op){
   const capital=op.geo.cities[0]
   if(capital&&!off.has('cities')&&!f.spots.some(s=>s[1]===capital[0]&&!off.has('people'))){
    const [cx,cy]=point(capital.slice(1,3))
    obstacles.push([cx,cy],[cx+20,cy],[cx+34,cy])
   }
  }
  const locations=f.spots.map(s=>point([s[2],s[3]]))
  const order=locations.map((_,i)=>i).filter(i=>{
   const [x,y]=locations[i]
   return x>=0&&x<width&&y>=0&&y<height&&!off.has(f.spots[i][0]==='u'?'units':'people')
  }).sort((a,b)=>(b===chosen)-(a===chosen))
  const cost=(a,b,w,h)=>{
   let score=0
   for(const [l,t,r,d] of boxes){
    const dw=Math.min(a+w,r)-Math.max(l,a),dh=Math.min(b+h,d)-Math.max(t,b)
    if(dw>0&&dh>0)score+=100+dw*dh
   }
   for(const [x,y] of [...obstacles,...locations]){
    if(a<x+7&&a+w>x-7&&b<y+7&&b+h>y-7)score+=op?7:14
   }
   return score
  }
  const signature=book.id+':'+index+(op?':'+f.spots.map(s=>s[1]).join(','):'')
  if(flags.dataset.frame!==signature){
   flags.dataset.frame=signature
   flags.innerHTML=f.spots.map(([type,n,,,s],i)=>`<button class="btPin side-${s} bt-${type}" data-spot="${i}" aria-label="${kind[type]} · ${clean(n)}" aria-pressed="${chosen===i}">${label(op&&type==='u'?shortName(n):n.replace(/\s/g,''),type,s)}</button>`).join('')
  }
  for(const el of flags.children){
   const hidden=!order.includes(+el.dataset.spot)
   if(el.hidden!==hidden)el.hidden=hidden
  }
  for(const i of order){
   const [x,y]=locations[i],btn=flags.children[i]
   const w=btn.offsetWidth,h=btn.offsetHeight
   let best,score=Infinity
   for(const gap of [12,34,66,105,145,190]){
    for(const [dx,dy] of [[gap,-h/2],[-w-gap,-h/2],[-w/2,-h-gap],[-w/2,gap],[gap,gap],[-w-gap,-h-gap],[gap,-h-gap],[-w-gap,gap]]){
     const a=chart.cap(x+dx,4,width-w-4),b=chart.cap(y+dy,4,height-h-4)
     const v=cost(a,b,w,h)+(op ? .44 : .12)*Math.hypot(a+w/2-x,b+h/2-y)
     if(v<score){score=v;best=[a,b]}
    }
    if(score<12)break
   }
   if(op&&score>70){
    for(let b=5;b<=height-h-4;b+=5)for(let a=5;a<=width-w-4;a+=7){
     const v=cost(a,b,w,h)+.44*Math.hypot(a+w/2-x,b+h/2-y)
     if(v<score){score=v;best=[a,b]}
    }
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
  return boxes
 }
 function phaseProgress(){
  const end=op.steps.findLast(s=>s.i===index).pos
  return Math.min(1,.14+.86*(state.pos-index)/(end-index))
 }
 function draw(ground=true){
  if(!root.open||!width||!height)return
  const point=chart.pixel(camera,width,height)
  if(ground){
   const base=chart.prepare(q('.btLand'),width,height)
   chart.terrain(base,width,height,camera,false,!!op)
   if(op)atlas.terrain(base,point,op.geo,index,off)
   periodMap.paint(base,camera,width,height,state?.a?.date||current().date,true)
   const max=78*111.2/camera.k
   const power=10**Math.floor(Math.log10(max))
   const km=+(power*(max/power>=5?5:max/power>=2?2:1)).toPrecision(3)
   q('.battleScale').textContent=km+' km'
   q('.battleScale').style.width=km*camera.k/111.2+'px'
   get('in').disabled=camera.k>=home.k*10-.01
   get('out').disabled=camera.k<=home.k*.55+.01
  }
  const ctx=chart.prepare(q('.btFlow'),width,height)
  const f=current()
  chart.overlay(ctx,width,height,camera,off.has('moves')?{...f,moves:[]}:f,previous(),op&&highlight===-1?phaseProgress():elapsed,false,highlight)
  if(!flags.hidden){
   const boxes=layoutPins(ctx,point)
   if(op)cityHits=atlas.labels(ctx,point,op.geo,index,off,boxes,width,height,off.has('people')?[]:f.spots,camera.k/home.k)
  }
  if(feature)traceFeature(ctx,point)
 }
 const fit=()=>op?op.fit(state,width,height,locked,prior):chart.fit(locked?book.frames:[current(),previous()].filter(Boolean),width,height)
 function reset(){
  manual=false;feature=null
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
  cancelAnimationFrame(playRequest)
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
 function setupOperation(){
  op=atlas.create(book);state=feature=null;manual=false;cityHits=[]
  root.classList.toggle('isOperation',!!op)
  off.clear()
  q('.opDate').hidden=!op
  q('.opLayers').hidden=true
  get('labels').textContent=op?'图层 ▾':'标注'
  get('labels').setAttribute('aria-label',op?'地图图层':'切换地图标注')
  range.step=op?'.0001':'1'
  if(!op)return
  range.max=book.frames.length
  q('.opDate select').innerHTML=op.steps.map((s,i)=>`<option value="${i}">${clean(s.date)}　${clean(s.title)}</option>`).join('')
  q('.battleRange div').innerHTML=op.steps.map(s=>`<b class="${s.pos%1===0?'major':'minor'}" style="left:${100*s.pos/book.frames.length}%"></b>`).join('')
  setLayers()
 }
 function setLayers(){
  get('labels').setAttribute('aria-pressed',!q('.opLayers').hidden)
  for(const el of root.querySelectorAll('[data-opkey]'))el.setAttribute('aria-pressed',!off.has(el.dataset.opkey))
 }
 function seek(pos,refresh=false){
  const prev=state
  state=op.at(pos)
  const {a,b,j,t}=state,phaseChange=refresh||prev?.a.i!==a.i
  const eventChange=phaseChange||prev?.j!==j||!!prev.t!==!!t
  const clear=chosen>=0||highlight>=0||feature
  if(clear||phaseChange||eventChange)stopMotion()
  index=a.i
  chosen=highlight=-1;feature=null
  const f=current()
  range.value=pos
  range.style.setProperty('--done',100*pos/+range.max+'%')
  if(phaseChange){
   root.dataset.campaign=book.id;root.dataset.phase=index+1
   q('.btWhen select').value=index
   q('.battleClock time').textContent=f.date.replaceAll('—','–')
   q('.battleCount').textContent=two(index+1)+' / '+two(book.frames.length)
   get('compare').disabled=get('prev').disabled=!index
   get('compare').setAttribute('aria-pressed',!!previous())
   get('next').disabled=index===book.frames.length-1
   q('.opLayers').hidden=true;setLayers()
   overview()
  }
  if(phaseChange||clear||prev?.j!==j){
   notes()
   if(phaseChange||clear)report()
  }
  if(eventChange||clear){
   const path=url(chapter,book,index)+(a.pos===index?'':'/'+a.date.replaceAll('.',''))
   if(location.hash!==path)history.replaceState({...history.state},'',path)
   const date=t?a.date+' – '+b.date.slice(a.date.slice(0,4)===b.date.slice(0,4)?5:0)+'　过渡示意':a.date+'　战图 '+two(j+1)+' / '+two(op.steps.length)
   q('.opDate span').textContent=date
   q('.opDate strong').textContent=t?'→ '+b.title:a.title
   q('.opDate select').value=t?'':j
   range.setAttribute('aria-valuetext',date+' '+(t?b.title:a.title))
   q('.opSources').innerHTML=atlas.notes(op,state)
   get('earlier').disabled=!j&&!t
   get('later').disabled=j===op.steps.length-1
   q('.battleRange div').querySelectorAll('b').forEach((el,i)=>el.classList.toggle('past',i<=j))
  }
  if(phaseChange&&!locked)manual=false
  if(eventChange)resize()
  const transition=a.i!==b.i||prev?.a.i!==prev?.b.i||book.id==='stalingrad'&&a.i===4&&!locked&&!prior
  if((phaseChange||transition)&&!manual){
   home=fit()
   camera={...home}
  }
  draw(phaseChange||transition||!!clear)
 }
 function runOperation(){
  // Hold each dated observation long enough to see a newly closed ring.
  let start=performance.now(),from=state.pos,resuming=!!state.t
  const update=now=>{
   if(!running||document.hidden||!root.open){stop();return}
   const next=op.steps[state.j+1]
   if(!next){stop();return}
   const span=next.pos-from
   const duration=Math.max(600,span*6000)
   const dwell=reduced.matches?duration:resuming?0:duration*.36
   const age=Math.max(0,now-start)
   if(age>=duration){
    seek(next.pos)
    start=now;from=next.pos;resuming=false
   }else if(age>dwell){
    seek(from+span*(age-dwell)/(duration-dwell))
   }
   if(state.pos>=+range.max){stop();return}
   playRequest=requestAnimationFrame(update)
  }
  playRequest=requestAnimationFrame(update)
 }
 function traceFeature(ctx,point){
  const points=feature.map(point)
  ctx.save()
  ctx.beginPath()
  for(const [i,p] of points.entries()){
   if(!i){ctx.moveTo(...p);if(points.length===1)ctx.arc(...p,12,0,Math.PI*2)}
   else ctx.lineTo(...p)
  }
  ctx.strokeStyle='#fff9eb';ctx.lineWidth=6;ctx.stroke()
  ctx.strokeStyle='#ab391a';ctx.lineWidth=3;ctx.stroke()
  ctx.restore()
 }
 function locate(key,i){
  const record=op.geo[key][i]
  feature=key==='cities'?[record.slice(1,3)]:record[1]
  off.delete(key);setLayers()
  const bounds=chart.fit([{spots:[],moves:[],front:[feature]}],width,height)
  camera={...bounds,k:chart.cap(bounds.k,home.k*.55,home.k*(feature.length===1?2:10))}
  manual=true
  q('.btSelected').textContent=record[0]
  q('.btSelected').hidden=false
  draw();overview()
 }
 function show(n,immediate=false){
  if(op){seek(chart.cap(n,0,op.data.stages.length),true);return}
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
  highlight=-1;feature=null
  q('.btSelected').hidden=!previous()
  q('.btSelected').textContent=previous()?'上期 · '+previous().date:''
  root.querySelectorAll('[data-path]').forEach(el=>el.setAttribute('aria-pressed','false'))
  if(flags.hidden){flags.hidden=false;get('labels').setAttribute('aria-pressed','true');draw(false)}
  if(op&&chosen>=0){
   off.delete(current().spots[chosen][0]==='u'?'units':'people')
   q('.opLayers').hidden=true;setLayers()
   feature=null;draw(false)
  }
  const pin=flags.children[chosen]
  if(pin?.hidden){
   const s=current().spots[chosen]
   manual=true;camera={...camera,x:s[2],y:s[3]}
  }
  report();draw()
  readStory()
 }
 function readStory(){
  const story=q('.btReport')
  q('.battleText').scrollTop=0
  const r=story.getBoundingClientRect()
  if(r.bottom>innerHeight-8||r.top<q('header').getBoundingClientRect().bottom){
   const space=Math.max(0,innerHeight-q('header').offsetHeight-r.height-18)
   root.scrollTop+=r.top-q('header').getBoundingClientRect().bottom-Math.min(space,surf.offsetHeight*.76)
  }
 }
 function openCity(i){
  stop()
  const [name,x,y,,text,refs]=op.geo.cities[i]
  chosen=highlight=-1;feature=[[x,y]]
  notes();report()
  q('.opSources').innerHTML=atlas.notes(op,state)
  q('.btReport').innerHTML=`<button class="btBack" data-bt="summary">← 返回战况</button>
   <div class="btCase">${symbol('c','n')} 战场地理　/　${clean(book.name)}</div>
   <h2>${clean(name)}</h2><p>${clean(text)}</p>
   <div class="opFile"><details><summary>地理资料　·　${refs.length}</summary>
    ${refs.map(n=>{const [title,url]=op.geo.sources[n-1];return `<a href="${clean(url)}" rel="noopener noreferrer" target="_blank">${clean(title)} ↗</a>`}).join('')}
   </details></div>`
  draw(false);readStory()
 }
 function panTo(cam){
  manual=true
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
  if(op){q('.opLayers').hidden=true;setLayers()}
  stop()
  fingers.set(ev.pointerId,ev)
  activate=null
  pressed=fingers.size===1?ev.target.closest('[data-spot]')?.dataset.spot:null
  if(pressed==null&&fingers.size===1&&op){
   const {x,y}=sample()
   pressed=cityHits.find(({bbox:[l,t,r,b],x:u,y:v})=>x>=l&&x<=r&&y>=t-2&&y<=b+2||Math.hypot(x-u,y-v)<9)
  }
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
 function selectCampaign(c,i=0,date){
  stop()
  book=c;selector.value=book.id
  q('.btWhen select').innerHTML=book.frames.map((f,j)=>'<option value="'+j+'">'+clean(f.date+'　'+f.title)+'</option>').join('')
  prior=false
  flags.hidden=false
  get('labels').setAttribute('aria-pressed','true')
  lock(false)
  setupOperation()
  const entry=op?.steps.find(s=>s.i===i&&s.date.replaceAll('.','')===date)
  show(entry?.pos??chart.cap(i,0,book.frames.length-1))
 }
 selector.onchange=()=>selectCampaign(find(selector.value))
 q('.btWhen select').onchange=ev=>{stop();show(+ev.target.value)}
 q('.opDate select').onchange=ev=>{stop();seek(op.steps[+ev.target.value].pos)}
 range.oninput=()=>{stop();if(op)seek(+range.value);else show(+range.value,true)}
 range.onchange=()=>{
  if(!op){if(!reduced.matches)animate();return}
  const {a,b,pos}=state
  const near=pos-a.pos<b.pos-pos?a:b
  if(near.pos!==pos&&Math.abs(near.pos-pos)*range.offsetWidth/+range.max<2)seek(near.pos)
 }
 range.onkeydown=ev=>{
  if(!op||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key))return
  ev.preventDefault()
  get(['ArrowLeft','ArrowDown'].includes(ev.key)?'earlier':'later').click()
 }
 root.addEventListener('click',ev=>{
  if(ev.target===root){returnToPage();return}
  const btn=ev.target.closest('button')
  if(ev.detail&&surf.contains(ev.target)&&!btn?.dataset.bt){
   if(activate?.city!=null)openCity(activate.city)
   else if(activate!=null)chooseSpot(+activate)
   activate=null;return
  }
  if(!btn)return
  const {spot,path,bt}=btn.dataset
  if(spot!=null){chooseSpot(+spot);return}
  if(bt==='play'){
   if(running){stop();return}
   if(op){
    if(state.pos>=+range.max)show(0)
    else seek(state.pos)
    q('.opLayers').hidden=true;setLayers()
   }else if(index===book.frames.length-1)show(0)
   else{if(chosen!==-1)chooseSpot(chosen);animate()}
   running=true;btn.innerHTML=pause
   btn.setAttribute('aria-label','暂停战役播放')
   if(op)runOperation();else advance()
   return
  }
  stop()
  if(btn.dataset.feature){if(q('.btBack'))chooseSpot(chosen);locate(btn.dataset.feature,+btn.dataset.row);return}
  if(path!=null){
   if(op){off.delete('moves');setLayers()}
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
   case 'fit':
    if(feature){if(!q('.btBack'))report();q('.btSelected').hidden=!previous();q('.btSelected').textContent=previous()?'上期 · '+previous().date:''}
    reset();break
   case 'lock':lock(!locked);reset();break
   case 'earlier':seek(op.steps[state.j-(state.t?0:1)].pos);break
   case 'later':seek(op.steps[state.j+1].pos);break
   case 'layer':{
    const key=btn.dataset.opkey
    if(off.has(key))off.delete(key);else off.add(key)
    setLayers();draw();break
   }
   case 'labels':
    if(op){q('.opLayers').hidden=!q('.opLayers').hidden;setLayers();break}
    flags.hidden=!flags.hidden;get('labels').setAttribute('aria-pressed',!flags.hidden);draw(false);break
   case 'in':zoom(1.65);break
   case 'out':zoom(1/1.65);break
   case 'summary':chooseSpot(chosen);overview();break
   case 'compare':prior=!prior;show(state?.pos??index);break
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
  const [,part,,key,n,date]=location.hash.split('/')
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
  selectCampaign(item,Math.trunc(+n||1)-1,date)
  observer.observe(surf)
 }
 return {launch,passage,mount,leave}
})()
