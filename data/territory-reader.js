'use strict'
window.territoryReader=function({esc,external}){
 let books,shapes,docs,rivers
 function prepare(){
  if(books)return null
  return readerParts.part('territory').then(()=>{
   if(books)return
   books=window.TERRITORY_STAGES.books
   shapes=window.TERRITORY_STAGES.shapes
   docs=window.TERRITORY_DOCS
   rivers=outline(window.TERRITORY_BASE.water)
  })
 }
 const coast=new Path2D(window.MAP_COASTLINE)
 const month=n=>Math.floor(n/100)+' 年 '+n%100+' 月'
 const short=n=>Math.floor(n/100)+'.'+String(n%100).padStart(2,'0')
 const rows=(a,fn)=>a.map(fn).join('')
 const link=(k,t='',id='')=>'#country-'+k+'/borders'+(t?'/'+t+'/'+id:'')
 const names={ukraine:'乌克兰',poland:'波兰',yugoslavia:'南斯拉夫',china:'中国'}
 const shortNames={harbin:'哈尔滨',zagreb:'萨格勒布',yining:'伊宁',silesia:'上西里西亚',breslau:'弗罗茨瓦夫',exchange:'贝尔兹',ocar:'外喀尔巴阡',buk:'北布科维纳',trieste:'的里雅斯特',urga:'库伦',lushun:'旅大',kherson:'赫尔松',donbas:'顿巴斯',danzig:'但泽',korce:'科尔察'}
 const alias=p=>shortNames[p.id]||p.name.split(/[（·]/)[0]
 const paths=new Map()
 function outline(key){
  if(paths.has(key))return paths.get(key)
  const path=new Path2D(),closed=typeof key==='string'
  const lines=closed?key.split(' ').flatMap(s=>shapes[s]):key
  for(const line of lines){
   // Same winding for overlapping silhouettes, e.g. interwar and postwar Poland.
   let area=0
   for(let i=0,j=line.length-2;i<line.length;j=i,i+=2)area+=line[j]*line[i+1]-line[i]*line[j+1]
   for(let i=0;i<line.length;i+=2){
    const j=closed&&area<0?line.length-i-2:i
    if(i===0)path.moveTo(line[j],-line[j+1]);else path.lineTo(line[j],-line[j+1])
   }
   if(closed)path.closePath()
  }
  paths.set(key,path);return path
 }
 const valid=k=>Object.hasOwn(names,k)
 function index(){
  return `<nav class="taIndex" aria-label="历史地图"><strong>边界变迁图</strong>${rows(Object.keys(names),k=>`<a href="${link(k)}">${names[k]} ↗</a>`)}</nav>`
 }
 const title=k=>k==='china'?'铁路、港口与驻军':'领土与实际控制'
 function shortcuts(c,n){
  if(!valid(c.country))return ''
  const sites=docs[c.country].filter(p=>p.part===n)
  if(!sites.length)return ''
  return `<div class="taLinked">地图档案 ${rows(sites,p=>`<a href="${link(c.country,p.entries[0].at,p.id)}">${esc(p.name)} ↗</a>`)}</div>`
 }
 function search(term){
  if(!term||!books)return []
  return Object.keys(books).filter(valid).flatMap(k=>docs[k].flatMap(p=>p.entries.flatMap(e=>{
   const hit=[p.name,e.title,e.story,e.control,e.claims,...e.docs.flatMap(d=>[d.name,d.text,d.zh,d.note])].find(s=>s?.toLowerCase().includes(term))
   if(!hit)return []
   return [`<a href="${link(k,e.at,p.id)}"><small>地图档案 · ${names[k]}　${short(e.at)}</small><strong>${esc(p.name)} · ${esc(e.title)}</strong></a>`]
  })))
 }
 function build(c){
  const k=c.country
  if(!valid(k))return ''
  const {head,frames,note}=books[k],spots=docs[k]
  return `<section class="ta" aria-label="${title(k)}" id="boundaries">
   <div class="taBar"><div><span>历史地图　/　${frames.length} 个时点</span><h2>${head}</h2></div>
    <div><a href="#${c.id}/1">跳至正文 ↓</a><select class="taBook" aria-label="切换地图">${rows(Object.keys(books).filter(valid),s=>`<option value="${s}" ${s===k?'selected':''}>${names[s]}</option>`)}</select></div>
   </div>
   <div class="taGrid">
    <div class="taPlate">
     <div class="taSheet">
      <div class="taScene"><canvas aria-label="${title(k)}示意图，可用下方地名选读" role="img"></canvas><div class="taMarks">${rows(spots,p=>`<button type="button" tabindex="-1" data-site="${p.id}" aria-label="${esc(p.name)}">${esc(alias(p))}</button>`)}</div></div>
      <div class="taCompass" aria-hidden="true">N<i></i></div>
      <div class="taTools"><button data-zoom="1.55" aria-label="放大地图">+</button><button data-zoom="0.645" aria-label="缩小地图">−</button><button data-zoom="0" aria-label="复位地图">⟲</button></div>
      <button class="taMini">读档案 ↓</button>
      <button class="taZoom" data-local>地区特写</button>
     </div>
     <div class="taLegend"><div></div><button class="taTrace" aria-pressed="true"></button></div>
     <div class="taControl">
      <div class="taHead">
       <button data-by="-1" aria-label="前一时点">‹</button>
       <select class="taDate" aria-label="选择地图年月">${rows(frames,(f,i)=>`<option value="${i}">${short(f.at)}　${esc(f.title)}</option>`)}</select>
       <button data-by="1" aria-label="后一时点">›</button>
       <button class="taPlay" aria-pressed="false">▶ 演进</button>
      </div>
      <input type="range" min="0" max="${frames.length-1}" step="1" aria-label="拖动历史时间轴">
      <div class="taTicks">${rows(frames,(f,i)=>`<button data-tick="${i}" aria-label="${month(f.at)}"></button>`)}</div>
      <div class="taEnds"><span>${short(frames[0].at)}</span><span>拖动时间轴 · 点地名读档案</span><span>${short(frames.at(-1).at)}</span></div>
     </div>
    </div>
    <div class="taSide">
     <div class="taStatus" aria-live="polite"></div>
     <div class="taPlaces"><select aria-label="地区档案">${rows(spots,p=>`<option value="${p.id}">${esc(p.name)}</option>`)}</select><button class="taRead">读文献 ↓</button><button class="taLock" aria-pressed="false">固定地点</button></div>
     <div class="taFile" tabindex="0" aria-label="地区历史与文献"></div>
    </div>
   </div>
   <details class="taNotes"><summary>制图说明与本期图源</summary>
    <p>${note}</p>
    <p>每格代表一个所选时点，间隔不等。底色概括主要控制或管理范围，未着色区不作判断。虚线是参照线，可点击图例隐藏。城市标记定位档案，正文记录当地的例外。双指或按钮缩放，放大后拖动地图。史料按原件日期读，中文为节译或释读。</p>
    <div class="taRefs"></div>
    ${external('https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/','Natural Earth · 地理底图与现代轮廓')}
   </details>
  </section>`
 }
 let dispose=()=>{},route=()=>{}
 function close(){dispose();dispose=route=()=>{}}
 function mount(c){
  close()
  const k=c.country
  if(!valid(k))return
  const root=document.getElementById('boundaries'),find=s=>root.querySelector(s)
  const map=books[k],{frames,extent:[x0,y0,x1,y1]}=map,spots=docs[k]
  const scene=find('.taScene'),canvas=find('canvas'),ctx=canvas.getContext('2d')
  const marks=[...find('.taMarks').children],file=find('.taFile'),slider=find('input'),dates=find('.taDate')
  const pin=find('.taLock'),trace=find('.taTrace'),local=find('.taZoom'),play=find('.taPlay')
  const mask=outline(map.mask),cx=(x0+x1)/2,cy=(y0+y1)/2,cos=Math.cos(cy*Math.PI/180)
  let x=cx,y=cy,zoom=1,locked=false,showTrace=true,interval=null,idx=0,spot,frame,view,queued=0
  const get=id=>spots.find(p=>p.id===id)
  function within(shape,lon,lat){return ctx.isPointInPath(shape,lon,-lat)}
  function owner(lon,lat){
   if(!within(mask,lon,lat))return null
   return frame.layers.findLast(l=>l.area==='*'||within(outline(l.area),lon,lat))
  }
  function setZoom(n,lon=x,lat=y){
   zoom=Math.max(1,Math.min(15,n))
   x=zoom<1.01?cx:Math.min(x1,Math.max(x0,lon))
   y=zoom<1.01?cy:Math.min(y1,Math.max(y0,lat))
   scene.classList.toggle('taMoving',zoom>1)
   request()
  }
  function request(){if(!queued)queued=requestAnimationFrame(draw)}
  function draw(){
   queued=0
   const w=scene.clientWidth,h=scene.clientHeight,r=Math.min(devicePixelRatio||1,2)
   if(!w||!h)return
   if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){canvas.width=Math.round(w*r);canvas.height=Math.round(h*r)}
   const sy=Math.min((w-34)/(x1-x0)/cos,(h-36)/(y1-y0))*zoom,sx=sy*cos
   const tx=w/2-sx*x,ty=h/2+sy*y,pt=(a,b)=>[tx+a*sx,ty-b*sy]
   view={sx,sy,tx,ty}
   ctx.save();ctx.scale(r,r);ctx.fillStyle='#234858';ctx.fillRect(0,0,w,h)
   ctx.save()
   ctx.translate(tx,ty);ctx.scale(sx,sy)
   ctx.save();ctx.scale(.01,.01);ctx.fillStyle='#e3ddc7';ctx.fill(coast,'evenodd');ctx.clip(coast,'evenodd');ctx.scale(100,100)
   ctx.lineWidth=.75/sy;ctx.lineJoin='round'
   ctx.save();ctx.clip(mask)
   for(const l of frame.layers){
    const region=l.area==='*'?mask:outline(l.area)
    ctx.fillStyle=l.color;ctx.fill(region);ctx.strokeStyle='#46372270';ctx.stroke(region)
   }
   ctx.restore();ctx.strokeStyle='#675035';ctx.lineWidth=1.3/sy;ctx.stroke(mask)
   ctx.strokeStyle='#296781a3';ctx.lineWidth=1.35/sy;ctx.stroke(rivers)
   ctx.restore()
   if(showTrace){
    const target=outline(frame.trace)
    ctx.strokeStyle='#fff6d7c7';ctx.lineWidth=3.8/sy;ctx.stroke(target)
    ctx.setLineDash([6/sy,3/sy]);ctx.lineWidth=2.1/sy;ctx.strokeStyle='#592924';ctx.stroke(target)
   }
   ctx.restore()
   ctx.beginPath()
   const step=sy<20?10:sy<46?5:sy<110?2:sy<220?1:.25
   for(let i=Math.floor(-tx/sx/step)*step;i<(w-tx)/sx;i+=step){ctx.moveTo(tx+i*sx,0);ctx.lineTo(tx+i*sx,h)}
   for(let i=Math.floor((ty-h)/sy/step)*step;i<ty/sy;i+=step){ctx.moveTo(0,ty-i*sy);ctx.lineTo(w,ty-i*sy)}
   ctx.strokeStyle='#4b534339';ctx.lineWidth=.7;ctx.stroke()
   const used=[[0,0,40,59],[w-48,3,w,135],[0,h-51,125,h],...(w<=850?[[w-86,h-51,w,h]]:[])]
   const free=([l,t,a,b])=>l>2&&t>1&&a<w-1&&b<h-1&&!used.some(q=>a>q[0]&&l<q[2]&&b>q[1]&&t<q[3])
   const pen=(a,b,c,d)=>{ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.lineWidth=1;ctx.strokeStyle='#332b24';ctx.stroke()}
   const points=spots.map((p,i)=>({p,i,pos:pt(p.lon,p.lat)})).sort((a,b)=>Number(b.p===spot)-Number(a.p===spot))
   for(const {p,i,pos:[a,b]} of points){
    const btn=marks[i],on=p===spot
    btn.hidden=a<0||a>w||b<0||b>h
    if(btn.hidden)continue
    btn.setAttribute('aria-pressed',String(on))
    let bw=btn.offsetWidth,bh=btn.offsetHeight
    const dim=(m,n)=>[m-bw/2-2,n-bh/2-2,m+bw/2+2,n+bh/2+2]
    let xy
    for(const dy of [20,-20,0,38,-38,56,-56,78,-78]){
     for(const dx of (dy?[0,bw*.47,-bw*.47,bw,-bw]:[bw/2+12,-bw/2-12])){
      const u=Math.max(bw/2+5,Math.min(a+dx,w-bw/2-5)),v=b+dy
      const box=dim(u,v)
      if(free(box)&&!points.some(q=>q.pos[0]>box[0]&&q.pos[0]<box[2]&&q.pos[1]>box[1]&&q.pos[1]<box[3])){xy=[u,v];break}
     }
     if(xy)break
    }
    btn.hidden=!xy
    if(xy){
     used.push(dim(...xy))
     btn.style.left=xy[0]+'px';btn.style.top=xy[1]+'px';pen(a,b,...xy)
    }
   }
   const labels=map.labels.slice()
   if(k==='poland'&&zoom>3)labels.unshift([22.59,49.43,'下乌斯奇基'])
   if(k==='yugoslavia'&&zoom>4&&frame.at>=194506)labels.unshift([13.65,45.38,'B 区'],[13.74,45.72,'A 区'])
   ctx.textAlign='center';ctx.lineJoin='round';ctx.font='600 12px system-ui'
   for(const [lon,lat,text,sea] of labels){
    const [a,b]=pt(lon,lat),d=ctx.measureText(text).width/2+6,box=[a-d,b-14,a+d,b+6]
    if(!free(box))continue
    used.push(box);ctx.lineWidth=3;ctx.strokeStyle=sea?'#30414196':'#efe7d9bf'
    ctx.strokeText(text,a,b);ctx.fillStyle=sea?'#fffbec':'#302920';ctx.fillText(text,a,b)
   }
   for(const {p,pos:[a,b]} of points.reverse()){
    const on=p===spot
    ctx.beginPath();ctx.arc(a,b,on?6:3.8,0,Math.PI*2);ctx.fillStyle=on?'#bf341d':'#1e2828';ctx.fill()
    ctx.strokeStyle='#fff8e7';ctx.lineWidth=1.8;ctx.stroke()
   }
   ctx.restore()
  }
  const docText=d=>`<article class="taSource">
   <h4>${external(d.url,d.name)}</h4>
   <small>${esc(d.lang)} · 原文节选</small><blockquote>${esc(d.text)}</blockquote>
   <small>${/中文|汉语|漢文/.test(d.lang)?'今译与释读':'中文节译'}</small><p>${esc(d.zh)}</p>
   <p class="taComment">${esc(d.note)}</p></article>`
  function present(){
   const previous=spot.entries.findLast(e=>e.at<=frame.at)
   const e=previous||spot.entries[0],same=e.at===frame.at
   const control=frame.hold[spot.id]||owner(spot.lon,spot.lat)?.name||'边界地带，详见档案'
   const refs=rows(e.refs||[],([label,url])=>external(url,label))
   const other=k==='poland'?'ukraine':'poland'
   const peer=spot.id==='lviv'?books[other].frames.findLast(f=>f.at<=frame.at):null
   const docDates=rows(spot.entries,t=>`<button data-at="${t.at}" aria-pressed="${t===e}">${short(t.at)}</button>`)
   const body=`<div class="taPaper">
    <div class="taStamp">档案　${month(e.at)}　·　${esc(spot.name)}</div>
    <h3>${esc(e.title)}</h3>
    ${same?'':`<div class="taDateNote">${previous?'这里回看较早的一份档案。':'本站该地最早的档案在地图日期之后。'}下文只叙述档案所标年月。 <button data-at="${e.at}">切到 ${short(e.at)} →</button></div>`}
    <p><b>实际管辖</b>${esc(e.control)}</p><p><b>各方主张</b>${esc(e.claims)}</p>
    <p>${esc(e.story)}</p>
    ${rows(e.docs,docText)}
    ${refs?`<details><summary>补充证据 · ${e.refs.length}</summary>${refs}</details>`:''}
    <button class="taUp">↑ 回到地图</button>
    <a class="taBack" href="#${c.id}/${spot.part}">接读本章 · ${esc(c.sections[spot.part-1].title)} →</a>
    ${peer?`<a class="taBack" href="${link(other,peer.at,'lviv')}">在${names[other]}地图上看利沃夫 · ${short(peer.at)} ↗</a>`:''}
   </div>`
   find('.taStatus').innerHTML=`<small>地图　${month(frame.at)}　 /　${idx+1} · ${frames.length}</small><h3>${esc(frame.title)}</h3>
    <p>${esc(frame.context)}</p>`
   file.innerHTML=`<div class="taNow"><b>${short(frame.at)}　${esc(alias(spot))}</b>　${esc(control)}</div>
    <div class="taDates">${docDates}</div>${body}`
   file.scrollTop=0
   find('.taPlaces select').value=spot.id
   find('.taMini').setAttribute('aria-label','读'+spot.name+'的档案')
   pin.setAttribute('aria-pressed',String(locked));pin.textContent=locked?'已固定 ✓':'固定地点'
   find('.taRefs').innerHTML=rows(frame.refs,([label,url])=>external(url,label))+external(e.docs[0].url,'本地档案 · '+e.docs[0].name)
   local.textContent=spot.id==='exchange'?'换地特写':'放大'+alias(spot)
  }
  function set(i,id,write=true){
   const old=spot
   idx=Math.max(0,Math.min(frames.length-1,i))
   frame=frames[idx];spot=get(id)||(locked&&spot)||get(frame.focus)||spots[0]
   slider.value=dates.value=String(idx)
   slider.setAttribute('aria-valuetext',month(frame.at)+' '+frame.title)
   slider.style.setProperty('--percentage',(idx*100/(frames.length-1))+'%')
   const layers=[...new Map(frame.layers.map(l=>[l.name,l])).values()]
   find('.taLegend div').innerHTML=rows(layers,l=>`<span><i style="background:${l.color}"></i>${esc(l.name)}</span>`)
   trace.textContent=frame.label;trace.setAttribute('aria-label','切换参照线 · '+frame.label)
   Array.from(find('.taTicks').children).forEach((el,j)=>el.setAttribute('aria-pressed',String(j===idx)))
   find('[data-by="-1"]').disabled=idx===0
   find('[data-by="1"]').disabled=idx===frames.length-1
   present()
   if(zoom>1&&old!==spot)setZoom(zoom,spot.lon,spot.lat)
   request()
   if(write){
    const path=link(k,frame.at,spot.id)
    if(location.hash!==path)history.replaceState(history.state,'',path)
   }
  }
  function pause(){
   clearInterval(interval);interval=null
   play.textContent='▶ 演进';play.setAttribute('aria-pressed','false')
  }
  const position=t=>frames.findIndex(f=>f.at===Number(t))
  function visit(hash){
   pause()
   const [,mode,at,id]=hash.split('/')
   if(mode!=='borders')return
   locked=!!get(id)&&get(id).id!==frames[position(at)]?.focus
   setZoom(1)
   set(position(at)<0?position(map.start):position(at),id,false)
  }
  route=visit
  function choose(id){
   if(!get(id))return
   pause();locked=true;set(idx,id)
  }
  slider.oninput=dates.onchange=e=>{pause();set(Number(e.target.value))}
  find('.taPlaces select').onchange=e=>choose(e.target.value)
  find('.taBook').onchange=e=>{location.hash=link(e.target.value)}
  function focus(){
   locked=true;present()
   if(spot.id==='exchange')setZoom(5.3,23.3,49.94)
   else setZoom(spot.id==='trieste'?10:spot.id==='danzig'?7:3.25,spot.lon,spot.lat-(spot.id==='trieste'?.18:0))
  }
  root.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   const d=b.dataset
   if(b===play){
    if(interval){pause();return}
    if(idx===frames.length-1)set(0)
    play.textContent='Ⅱ 暂停';play.setAttribute('aria-pressed','true')
    interval=setInterval(()=>{
     set(idx+1)
     if(idx===frames.length-1)pause()
    },3500)
    return
   }
   if(b===trace){showTrace=!showTrace;trace.setAttribute('aria-pressed',String(showTrace));request();return}
   if(d.zoom){if(+d.zoom)setZoom(zoom*Number(d.zoom));else setZoom(1);return}
   pause()
   if(b.classList.contains('taMini'))find('.taPlaces').scrollIntoView()
   if(b.classList.contains('taRead')){
    const source=file.querySelector('.taSource')
    if(getComputedStyle(file).overflowY==='auto')file.scrollTop+=source.getBoundingClientRect().top-file.getBoundingClientRect().top-10
    else source.scrollIntoView()
   }
   if(b.classList.contains('taUp')){file.scrollTop=0;root.scrollIntoView()}
   if(b===local)focus()
   if(d.site)choose(d.site)
   if(d.by)set(idx+Number(d.by))
   if(d.tick)set(Number(d.tick))
   if(d.at){
    locked=true;set(position(d.at),spot.id)
    if(getComputedStyle(file).overflowY!=='auto')root.scrollIntoView()
   }
   if(b===pin){locked=!locked;present()}
  }
  let drag,pinch
  const fingers=new Map()
  const separation=()=>{
   const [a,b]=Array.from(fingers.values())
   return Math.hypot(a.u-b.u,a.v-b.v)
  }
  const narrow=matchMedia('(max-width: 560px)')
  function fitDate(){
   for(const [i,opt] of Array.from(dates.options).entries()){
    const f=frames[i]
    opt.textContent=short(f.at)+(narrow.matches?'':'　'+f.title)
   }
  }
  fitDate();narrow.addEventListener('change',fitDate)
  scene.onpointerdown=e=>{
   if(!view||e.button!==0)return
   scene.setPointerCapture(e.pointerId)
   fingers.set(e.pointerId,{u:e.clientX,v:e.clientY})
   if(fingers.size>=2){
    drag=null
    const [a,b]=Array.from(fingers.values()),rect=scene.getBoundingClientRect()
    const dx=(a.u+b.u-rect.left-rect.right)/2,dy=(a.v+b.v-rect.top-rect.bottom)/2
    pinch={zoom,d:Math.max(1,separation()),dx:dx/view.sx,dy:dy/view.sy,x,y}
   }else drag={x,y,u:e.clientX,v:e.clientY,site:e.target.closest('button')?.dataset.site}
  }
  scene.onpointermove=e=>{
   if(!view||!fingers.has(e.pointerId))return
   fingers.set(e.pointerId,{u:e.clientX,v:e.clientY})
   if(pinch&&fingers.size>=2){
    const ratio=Math.max(1/pinch.zoom,Math.min(15/pinch.zoom,separation()/pinch.d))
    setZoom(pinch.zoom*ratio,pinch.x+pinch.dx*(1-1/ratio),pinch.y-pinch.dy*(1-1/ratio))
    return
   }
   if(!drag)return
   const {u,v}=drag,dx=e.clientX-u,dy=e.clientY-v
   if(Math.hypot(dx,dy)>6)drag.moved=true
   if(zoom>1&&drag.moved)setZoom(zoom,drag.x-dx/view.sx,drag.y+dy/view.sy)
  }
  scene.onpointercancel=e=>{fingers.delete(e.pointerId);drag=pinch=null}
  scene.onpointerup=e=>{
   fingers.delete(e.pointerId)
   const click=drag&&!drag.moved,site=drag?.site
   drag=pinch=null
   if(!click||!view)return
   if(site){choose(site);return}
   const rect=scene.getBoundingClientRect(),lon=(e.clientX-rect.left-view.tx)/view.sx,lat=(view.ty+rect.top-e.clientY)/view.sy
   const layer=owner(lon,lat)
   const distance=p=>Math.hypot((lon-p.lon)*view.sx,(lat-p.lat)*view.sy)
   const nearest=spots.slice().sort((a,b)=>distance(a)-distance(b))
   if(distance(nearest[0])<16){choose(nearest[0].id);return}
   if(!layer)return
   const special=k==='poland'&&frame.at>=195007&&within(outline('belz ustr'),lon,lat)?'exchange':
    k==='ukraine'&&within(outline('CR'),lon,lat)?'crimea':
    k==='ukraine'&&within(outline('carp'),lon,lat)?'ocar':
    k==='ukraine'&&within(outline('buk'),lon,lat)?'buk':
    k==='ukraine'&&within(outline('gal vol'),lon,lat)?'lviv':
    k==='ukraine'&&frame.at>=202209&&within(outline('four'),lon,lat)?(lon<36.7?'kherson':'donbas'):
    k==='poland'&&within(outline('free'),lon,lat)?'danzig':
    k==='poland'&&within(outline('upper'),lon,lat)?'silesia':
    k==='poland'&&within(outline('wilno'),lon,lat)?'vilna':
    k==='yugoslavia'&&within(outline('zoneA zoneB'),lon,lat)?'trieste':null
   choose(special||(nearest.find(p=>owner(p.lon,p.lat)?.name===layer.name)||nearest[0]).id)
  }
  const observer=new ResizeObserver(request)
  observer.observe(scene)
  set(position(map.start),null,false)
  function visibility(){if(document.hidden)pause()}
  document.addEventListener('visibilitychange',visibility)
  dispose=()=>{
   document.removeEventListener('visibilitychange',visibility)
   narrow.removeEventListener('change',fitDate);observer.disconnect();pause();cancelAnimationFrame(queued)
  }
 }
 return {prepare,ready:()=>!!books,mount,build,index,search,link,close,valid,shortcuts,route:hash=>route(hash)}
}
