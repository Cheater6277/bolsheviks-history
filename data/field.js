'use strict'
;(()=>{
 const $=s=>document.querySelector(s)
 const m=periodMap,canvas=$('canvas'),desk=$('#choose'),when=$('#when'),range=$('input'),hidden=new Set(['compare'])
 const colors={s:'#ac2818',g:'#174f80',supply:'#056047',front:'#252523',river:'#5689a1',rail:'#777361',lake:'#abcbd1'}
 const camp={kursk:'kursk',bobruisk:'bagration',berlin:'berlin',ladoga:'leningrad'}
 const names={kursk:'库尔斯克北翼',bobruisk:'博布鲁伊斯克',berlin:'柏林攻坚',ladoga:'拉多加湖与火花行动'}
 const bySide=t=>t==='r'?'s':'g'
 const baseId=id=>id.startsWith('detail-')?camp[id.slice(7)]:id
 const fixName=(id,name,date)=>{
  if(id==='p2'&&date<'1941.10.05')return name.replace('集团军','集群')
  if(['p3','p4'].includes(id)&&date>='1942.01.01')return name.replace('集群','集团军')
  return name
 }
 const legacy=CAMPAIGNS.map(c=>{
  const note=FIELD_NOTES[c.id],op=window.OPERATIONS[c.id]
  const frames=c.frames.flatMap((f,i)=>{
   const logistics=note.lines.filter(([p])=>[p].flat().includes(i)).map(([,label,...route])=>['supply',label,route])
   const cities=f.spots.filter(p=>p[0]==='c').map(([,n,x,y,,t])=>[n,x,y,t])
   const officers=f.spots.filter(p=>p[0]==='p').map(([,n,,,side,t])=>[bySide(side),n,t])
   return (op?.stages[i]||[null]).map(step=>{
    const front=step?Object.values(step.lines):f.front
    const units=step?Object.entries(step.units).map(([id,[x,y]])=>{
     const u=op.units[id]
     return [bySide(u.side),fixName(id,u.name,step.date),x,y,[u.commander,u.strength,u.equipment,u.order,u.memory].filter(Boolean).join(' ').replace(/\[\d+\]/g,''),u.refs]
    }):f.spots.filter(p=>p[0]==='u').map(([,n,x,y,side,t])=>[bySide(side),n,x,y,t])
    const lines=[...front.map((line,k)=>['front','接触地段 '+(k+1),line]),...f.moves.map(([side,route,label])=>[bySide(side),label,route]),...logistics]
    const refs=[...f.refs.map(n=>c.sources[n-1]),...note.refs]
    if(step)for(const n of new Set([...step.refs,...units.flatMap(u=>u[5])]))refs.push(op.sources[n-1])
    return {date:step?.date||f.date,title:step?.title||f.title,lines,units,cities,officers,decision:f.body,ground:note.ground,strength:note.strength,sources:refs,phase:i,interval:step&&f.date}
   })
  })
  return {...c,title:c.name,frames}
 }).sort((a,b)=>a.frames[0].date.localeCompare(b.frames[0].date))
 const detail=FIELD_ATLAS.map(c=>({...c,id:'detail-'+c.id,red:'苏军',blue:'德方',short:names[c.id]}))
 const books=[...detail,...legacy]
 for(const [caption,list] of [['局部详图',detail],['战役全程',legacy]]){
  const group=document.createElement('optgroup');group.label=caption
  for(const b of list)group.append(new Option(b.frames[0].date.slice(0,4)+'　'+(b.short||b.title.replace(/^1915 年/,'')),b.id))
  desk.append(group)
 }
 const api={cam:null,pan:()=>true,draw,stop,tap}
 const zoom=m.interact(canvas,api)
 let book,f,index=0,hits=[],selection=null,timer=0,animation=0
 const on=k=>!hidden.has(k)
 const allCities=()=>f.cities||book.cities
 const bounds=()=>{
  const pts=[...allCities().map(c=>c.slice(1,3)),...f.units.map(u=>u.slice(2,4)),...f.lines.flatMap(l=>l[2])]
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
  return f.bounds||book.bounds||[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]
 }
 function reset(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!f||!w||!h)return
  let area=bounds()
  if(index&&on('compare')){
   const old=book.frames[index-1].lines
   const key=old.some(l=>l[0]==='front')?'front':'move'
   const xy=old.filter(l=>layer(l[0])===key).flatMap(l=>l[2])
   const xs=xy.map(p=>p[0]),ys=xy.map(p=>p[1])
   area=[Math.min(area[0],...xs),Math.min(area[1],...ys),Math.max(area[2],...xs),Math.max(area[3],...ys)]
  }
  api.cam=m.fit(area,w,h,Math.max(25,Math.min(55,Math.min(w,h)*.093)))
  api.base=api.cam.k;draw()
 }
 const layer=t=>t==='s'||t==='g'?'move':t
 const backdrop=document.createElement('canvas')
 let baseKey='',countries=[]
 function draw(progress=1){
  const {ctx,w,h}=m.prepare(canvas),cam=api.cam,xy=m.project(cam,w,h)
  const key=[w,h,cam.x,cam.y,cam.k,cam.cos,on('border'),f.date].join('/')
  if(baseKey!==key){
   backdrop.width=canvas.width;backdrop.height=canvas.height
   const under=backdrop.getContext('2d')
   under.setTransform(ctx.getTransform())
   battleChart.terrain(under,w,h,cam,true)
   countries=on('border')?m.paint(under,cam,w,h,f.date,true):[]
   baseKey=key
  }
  ctx.drawImage(backdrop,0,0,w,h)
  const land=countries
  hits=[]
  const {boxes,place}=m.labels(ctx,w,h)
  boxes.push([0,0,210,40],[w-55,0,w,188])
  function line([type,label,points],key,old=false){
   if(!old&&!on(layer(type)))return
   const active=key===selection,color=old?'#66645e':colors[type],arrow=['g','s'].includes(type)
   const path=points.map(xy)
   ctx.save();ctx.lineJoin='round';ctx.lineCap='round'
   ctx.beginPath()
   const end=arrow&&!active?(path.length-1)*progress:path.length-1
   let prior,last
   path.forEach(([x,y],i)=>{
    if(i===0){ctx.moveTo(x,y);last=[x,y]}
    else if(i-1<end){
     prior=last
     const t=Math.min(1,end-i+1)
     last=[prior[0]+(x-prior[0])*t,prior[1]+(y-prior[1])*t]
     ctx.lineTo(...last)
    }
   })
   if(type==='lake'){ctx.fillStyle=color;ctx.fill();ctx.restore();return}
   const width=active?5:old?2:arrow?3.7:type==='rail'?1.8:type==='river'?2:2.8
   if(!old&&type!=='river'){
    ctx.lineWidth=width+2.6;ctx.strokeStyle=active?'#ffd35d':'#fffaebce';ctx.stroke()
   }
   ctx.lineWidth=width;ctx.strokeStyle=color
   ctx.setLineDash(old?[4,6]:type==='supply'?[8,5]:type==='rail'?[2,4]:[]);ctx.stroke()
   if(arrow&&prior&&!old){
    ctx.translate(...last);ctx.rotate(Math.atan2(last[1]-prior[1],last[0]-prior[0]))
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(3,0);ctx.lineTo(-11,-7);ctx.lineTo(-8,0);ctx.lineTo(-11,7);ctx.fill()
   }
   ctx.restore()
   if(!old)hits.push({path,key})
  }
  if(on('compare')&&index){
   const previous=book.frames[index-1].lines
   const key=previous.some(l=>l[0]==='front')?'front':'move'
   previous.forEach(l=>{if(layer(l[0])===key)line(l,'old',true)})
  }
  for(const type of ['lake','river','rail','supply','front','s','g']){
   f.lines.forEach((l,j)=>{if(l[0]===type)line(l,'l'+j)})
  }
  const markers=[...allCities().map(([n,x,y],j)=>['c'+j,n,x,y,'city']),...f.units.map(([t,n,x,y],j)=>['u'+j,n,x,y,t]).filter(()=>on('unit'))]
   .map(([key,n,x,y,t])=>[key,n,...xy([x,y]),t])
   .filter(([,,x,y])=>x>=0&&y>=0&&x<=w&&y<=h)
  markers.sort((a,b)=>Number(a[0]===selection)-Number(b[0]===selection))
  for(const [key,n,x,y,t] of markers){
   const city=t==='city',c=colors[t]||'#272821',r=city?5:10
   boxes.push([x-r,y-r,x+r,y+r])
   if(key===selection){
    ctx.beginPath();ctx.arc(x,y,16,0,2*Math.PI);ctx.fillStyle='#fcd969';ctx.fill()
   }
   ctx.fillStyle=c;ctx.strokeStyle='#fffdf2';ctx.lineWidth=2
   if(city){ctx.beginPath();ctx.arc(x,y,4.6,0,2*Math.PI);ctx.fill();ctx.stroke()}
   else{
    ctx.fillRect(x-9,y-6,18,12);ctx.strokeRect(x-9,y-6,18,12)
    ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x-8,y-5);ctx.lineTo(x+8,y+5);ctx.moveTo(x-8,y+5);ctx.lineTo(x+8,y-5);ctx.stroke()
   }
   hits.push({key,x,y})
  }
  const priority=n=>/波内里|博布鲁伊斯克|国会大厦|施利谢利堡/.test(n)?1:0
  for(const [key,n,x,y,t] of markers.reverse().sort((a,b)=>priority(b[1])-priority(a[1]))){
   const name=t==='city'?n:n.replace(/\s+/g,'').replace(/^(苏军|德军)/,'')
   const box=place(name,x,y,{size:w<470?13:15,offset:t==='city'?6:10,color:colors[t]||'#1a2829'})
   if(box)hits.push({key,box})
  }
  if(selection?.startsWith('l'))line(f.lines[+selection.slice(1)],selection)
  for(const r of land)if(r.label)place(r.name,...xy(r.label),{soft:true,color:'#79655a'})
  m.scale(ctx,w,h,cam)
 }
 function tap(x,y){
  let nearest,dist=19
  for(const hit of hits){
   if(hit.box){
    const [l,t,r,b]=hit.box
    if(x>=l&&x<=r&&y>=t&&y<=b){nearest=hit;break}
   }else if(!hit.path){
    const d=Math.hypot(x-hit.x,y-hit.y)
    if(d<=dist){nearest=hit;dist=d}
   }
  }
  if(!nearest)for(const hit of hits.filter(h=>h.path)){
   hit.path.slice(1).forEach(([a,b],i)=>{
    const [u,v]=hit.path[i],dx=a-u,dy=b-v
    const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)))
    const d=Math.hypot(x-u-t*dx,y-v-t*dy)
    if(d<dist){nearest=hit;dist=d}
   })
  }
  pick(nearest?.key)
 }
 function pick(key,locate=false){
  stop();selection=key===selection?null:key
  const peek=$('#peek')
  peek.hidden=!selection
  if(selection){
   const j=+selection.slice(1),kind=selection[0]
   const info=kind==='u'?f.units[j]:kind==='c'?allCities()[j]:f.lines[j]
   const title=kind==='c'?info[0]:info[1]
   const body=kind==='c'?info[3]:kind==='u'?info[4]:''
   if(kind!=='c')hidden.delete(kind==='u'?'unit':layer(info[0]))
   $('#peek div').textContent=title+(body?'　'+body:'')
   peek.scrollTop=0
   if(locate){
    const coord=kind==='l'?info[2][Math.floor(info[2].length/2)]:kind==='c'?info.slice(1,3):info.slice(2,4)
    const [x,y]=m.project(api.cam,canvas.clientWidth,canvas.clientHeight)(coord)
    if(x<30||x>canvas.clientWidth-40||y<40||y>canvas.clientHeight*.64){
     api.cam.x=coord[0];api.cam.y=coord[1]-.09*canvas.clientHeight/api.cam.k
    }
    if($('#stage').getBoundingClientRect().top<0)$('#stage').scrollIntoView()
   }
  }
  document.querySelectorAll('[data-key]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.key===selection))
  sync();draw()
 }
 function sync(){
  for(const b of document.querySelectorAll('[data-layer]')){
   const k=b.dataset.layer
   b.disabled=k==='compare'?!index:!['unit','border'].includes(k)&&!f.lines.some(l=>layer(l[0])===k)
   b.setAttribute('aria-pressed',on(k)&&!b.disabled)
  }
 }
 const types={rail:'铁路',river:'水系',lake:'湖泊',front:'接触线',s:'红方',g:'蓝方',supply:'后勤'}
 function report(){
  const overview=baseId(book.id)
  const partner=overview===book.id?detail.find(c=>baseId(c.id)===overview):legacy.find(c=>c.id===overview)
  const sources=f.sources||f.refs.map(n=>book.sources[n-1])
  const tab=(key,name,t)=>`<button data-key="${key}" class="${t}" aria-pressed="false">${name}</button>`
  $('#dispatch').innerHTML=`
   ${partner?`<button data-other="${partner.id}">转到${partner.short?'局部图':'全程图'}　${partner.short||partner.title} ↗</button>`:''}
   <h2>${f.title}</h2>
   ${f.interval?`<small>当日接触线与番号　/　箭头和战况概括 ${f.interval} 整段行动</small>`:''}
   <p>${f.decision}</p>
   <h2>参战部队与兵力</h2>
   ${f.units.map(([t,n],j)=>tab('u'+j,n,t)).join('')}
   <p class="account">${f.strength}</p>
   <h2>交通与战场执行</h2>
   ${f.lines.map(([type,n],j)=>type==='front'?'':tab('l'+j,types[type]+' · '+n,type)).join('')}
   <p>${f.ground}</p>
   <details><summary>地点与人物　·　${allCities().length+(f.officers?.length||0)}</summary>
   ${allCities().map(([n],j)=>tab('c'+j,n,'city')).join('')}
   ${(f.officers||[]).map(([,n,t])=>`<p><b>${n}</b>　${t}</p>`).join('')}</details>
   <details><summary>战史与档案　·　${sources.length}</summary>
   ${sources.map(([t,url],i)=>`<a href="${url}" target="_blank" rel="noopener">${i+1}　${t} ↗</a>`).join('')}</details>`
  const c=legacy.find(c=>c.id===overview)
  $('#reader').href='../'+(c.chapter<9?'index':'volume-4')+'.html#chapter/'+c.chapter+'/map/'+overview+'/'+((f.phase||0)+1)
  $('#reader').textContent='打开主线第 '+c.chapter+' 章战图与人物记录 →'
 }
 function show(i,animate=false){
  cancelAnimationFrame(animation);selection=null;$('#peek').hidden=true
  const total=book.frames.length
  index=Math.min(total-1,Math.max(0,i|0));f=book.frames[index]
  if(!index)hidden.add('compare')
  when.selectedIndex=index;range.value=index
  $('#phase').textContent=f.title
  $('time').textContent=f.date;$('output').textContent=(index+1)+' / '+total
  $('#prev').disabled=!index;$('#next').disabled=index===total-1
  $('#play').setAttribute('aria-label',timer?'暂停':'自动播放')
  range.setAttribute('aria-valuetext',f.date+' '+f.title)
  history.replaceState(null,'','#'+book.id+'/'+(index+1))
  sync();report()
  const scope=book.id+' '+JSON.stringify(bounds())
  if(scope===api.scope&&!on('compare'))draw()
  else reset()
  api.scope=scope
  if(animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
   const start=performance.now()
   const frame=t=>{
    const p=Math.max(0,Math.min(1,(t-start)/680))
    draw(p)
    animation=p<1?requestAnimationFrame(frame):0
   }
   animation=requestAnimationFrame(frame)
  }
 }
 function load(id,i){
  stop()
  book=books.find(c=>c.id===id)||detail[0]
  desk.value=book.id
  $('.kicker').textContent=(book.short?'局部详图':'战役全程')+'　/　'+(book.period||book.frames[0].date.slice(0,4))
  $('h1').textContent=book.title
  document.title=book.title+' · 战地地图室'
  $('#sides').innerHTML=`<span class="s">■ ${book.red}</span>　<span class="g">■ ${book.blue}</span><br>黑线为接触线，绿色虚线为运输联系。点番号或线路查看详情。`
  when.replaceChildren(...book.frames.map((f,j)=>new Option(f.date+'　'+f.title,j)))
  range.max=book.frames.length-1
  hidden.clear();hidden.add('compare');show(i)
 }
 function route(){
  const [id,n]=location.hash.slice(1).split('/')
  load(id,Number(n)-1)
 }
 function stop(){
  clearInterval(timer);timer=0
  $('#play').textContent='▶';$('#play').setAttribute('aria-label','自动播放')
  cancelAnimationFrame(animation)
  if(api.cam&&animation)draw()
  animation=0
 }
 desk.onchange=()=>load(desk.value,0)
 when.onchange=()=>{stop();show(+when.value,true)}
 range.oninput=()=>{stop();show(+range.value)}
 $('#prev').onclick=()=>{stop();show(index-1,true)}
 $('#next').onclick=()=>{stop();show(index+1,true)}
 $('#play').onclick=()=>{
  if(timer)return stop()
  if(index===book.frames.length-1)show(0)
  $('#play').textContent='Ⅱ';$('#play').setAttribute('aria-label','暂停')
  timer=setInterval(()=>{
   if(index===book.frames.length-1)stop()
   else show(index+1,true)
  },4600)
 }
 $('#plus').onclick=()=>{stop();zoom(1.6)}
 $('#minus').onclick=()=>{stop();zoom(.625)}
 $('#home').onclick=()=>{stop();reset()}
 $('#wide').onclick=()=>{
  const big=document.body.classList.toggle('big')
  $('#wide').textContent=big?'收起':'大图';$('#wide').setAttribute('aria-pressed',big)
  $('article').inert=big;$('header').inert=big
 }
 $('#peek button').onclick=()=>pick(null)
 $('#layers').onclick=e=>{
  const k=e.target.dataset.layer
  if(!k)return
  pick(null)
  if(hidden.has(k))hidden.delete(k);else hidden.add(k)
  sync()
  if(k==='compare')reset()
  else draw()
 }
 $('#dispatch').onclick=e=>{
  const {key,other}=e.target.dataset
  if(key)pick(key,true)
  if(other){load(other,0);window.scrollTo(0,0)}
 }
 $('#credits').innerHTML=m.credit()
 if(parent!==window&&location.search==='?reader'){
  const back=$('#back')
  back.textContent='← 返回阅读'
  back.onclick=e=>{e.preventDefault();parent.postMessage('close-field-map','*')}
  $('#reader').target='_top'
  $('#reader').addEventListener('click',()=>parent.postMessage('close-field-map','*'))
 }
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   if(selection)pick(null)
   else if(document.body.classList.contains('big'))$('#wide').click()
  }
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 addEventListener('hashchange',route)
 addEventListener('pagehide',stop)
 new ResizeObserver(reset).observe(canvas)
 route()
 if(parent!==window&&location.search==='?reader')parent.postMessage('field-ready','*')
})()
