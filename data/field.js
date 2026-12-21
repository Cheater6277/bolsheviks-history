'use strict'
;window.openFieldAtlas=()=>{
 const $=s=>document.querySelector(s)
 const m=periodMap,canvas=$('canvas'),desk=$('#choose'),when=$('#when'),range=$('input'),hidden=new Set(['compare'])
 const colors={s:'#ac2818',g:'#174f80',supply:'#056047',front:'#252523',river:'#5689a1',rail:'#777361',lake:'#abcbd1'}
 const camp={kursk:'kursk',bobruisk:'bagration',berlin:'berlin',ladoga:'leningrad'}
 const names={kursk:'库尔斯克北翼',bobruisk:'博布鲁伊斯克',berlin:'柏林攻坚',ladoga:'拉多加湖与火花行动'}
 const bySide=t=>t==='r'?'s':'g'
 const baseId=id=>id.startsWith('daily-')?id.slice(6):id.startsWith('detail-')?camp[id.slice(7)]:id
 const fixName=(id,name,date)=>{
  if(id==='p2'&&date<'1941.10.05')return name.replace('集团军','集群')
  if(['p3','p4'].includes(id)&&date>='1942.01.01')return name.replace('集群','集团军')
  return name
 }
 function campaign(c){
  const note=FIELD_NOTES[c.id],op=window.OPERATIONS?.[c.id]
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
 }
 // 目录提供纸面标题和章节，只有选中的战场才需要完整的战报和坐标。
 const section=(file,rows)=>rows.map(([id,year,chapter,title])=>({id,year,chapter,title,file:'campaign-'+file}))
 const legacy=[
  ...section('west',[['retreat',1915,1,'俄军大撤退'],['warsaw',1920,5,'基辅、华沙与苏波战争']]),
  ...section('brest',[['brest',1918,4,'德军东进与布列斯特和约']]),
  ...section('civil',[['east',1918,5,'伏尔加河与东线'],['south',1919,5,'邓尼金北进与南线反攻'],['petrograd',1919,5,'彼得格勒保卫战'],['crimea',1920,5,'弗兰格尔与克里米亚'],['primorye',1922,8,'远东共和国与滨海撤军']]),
  ...section('1941',[['winter-war',1939,28,'苏芬冬季战争'],['barbarossa',1941,29,'巴巴罗萨行动'],['leningrad',1941,32,'列宁格勒围城'],['moscow',1941,30,'莫斯科保卫战']]),
  ...section('1945',[['stalingrad',1942,34,'斯大林格勒战役'],['kursk',1943,34,'库尔斯克会战'],['bagration',1944,36,'巴格拉季昂行动'],['berlin',1945,36,'从维斯瓦河到柏林']])
 ].sort((a,b)=>a.year-b.year)
 const summary=id=>legacy.find(c=>c.id===baseId(id))
 const detail=Object.keys(names).map(name=>({
  id:'detail-'+name,year:summary(camp[name]).year,short:names[name],
  file:['kursk','bobruisk'].includes(name)?'field-east':'field-north'
 }))
 const daily=Object.entries({moscow:'莫斯科 · 图拉',stalingrad:'斯大林格勒 · 中心区',kursk:'库尔斯克 · 普罗霍罗夫卡',berlin:'柏林 · 莫阿比特与国会大厦'}).map(([name,short])=>({
  id:'daily-'+name,year:summary(name).year,daily:true,short,file:'daily-'+name
 }))
 const books=[...daily,...detail,...legacy]
 for(const [caption,list] of [['逐日战况',daily],['局部详图',detail],['战役全程',legacy]]){
  const group=document.createElement('optgroup');group.label=caption
  for(const b of list)group.append(new Option(b.year+'　'+(b.short||b.title),b.id))
  desk.append(group)
 }
 // 旧版离线 HTML 已同步加载全部数据。升级中的旧页面仍可使用它们。
 const {script,notice}=window.fieldBoot||{script:()=>Promise.resolve(),notice:()=>{}}
 function dataFor(row){
  const id=row.id
  const find=()=>row.daily?window.DAILY_ATLAS?.find(c=>c.id===id.slice(6))
    :row.short?window.FIELD_ATLAS?.find(c=>c.id===id.slice(7))
    :window.CAMPAIGNS?.find(c=>c.id===id)
  const deps=[script(row.file,find)]
  if(row.daily&&id!=='daily-kursk')deps.push(script('daily-draw',()=>window.dailyDrawing))
  if(!row.short){
   deps.push(script('field-history',()=>window.FIELD_NOTES?.[id]))
   if(id==='moscow'||id==='stalingrad')deps.push(script('operations-'+id,()=>window.OPERATIONS?.[id]))
  }
  return Promise.all(deps).then(()=>{
   const c=find()
   if(!row.short)return campaign(c)
   return {...c,...row,red:'苏军',blue:row.daily?'德军':'德方'}
  })
 }
 function surface(){
  return Promise.all([script('coastline',()=>window.MAP_COASTLINE),script('campaign-water',()=>window.BATTLE_WATER)])
   .then(()=>script('campaign-draw',()=>window.battleChart))
 }
 // 文件版默认入口也供离线章节缩略图生成器使用。
 if(location.protocol==='file:'&&!location.hash){
  surface().catch(()=>{})
  for(const row of legacy)script(row.file,()=>window.CAMPAIGNS?.some(c=>c.id===row.id)).catch(()=>{})
 }
 const api={cam:null,pan:()=>true,draw,stop,tap}
 const zoom=m.interact(canvas,api)
 let book,f,index=0,hits=[],selection=null,timer=0,animation=0
 const on=k=>!hidden.has(k)
 const allCities=()=>f.cities||book.cities
 const streets=()=>f.streets||book.streets||[]
 const blocks=()=>f.buildings||book.buildings||[]
 const urban=()=>streets().length+blocks().length>0
 const district=()=>({streets:streets(),buildings:blocks()})
 const precision={site:'地标见于记录',plan:'命令指定目标',area:'作战地段概绘'}
 const focusIndex=()=>Math.max(0,blocks().findIndex(b=>b[0]===f.focus))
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
   if(book.daily)xy.push(...book.frames[index-1].units.map(u=>u.slice(2,4)))
   const xs=xy.map(p=>p[0]),ys=xy.map(p=>p[1])
   area=[Math.min(area[0],...xs),Math.min(area[1],...ys),Math.max(area[2],...xs),Math.max(area[3],...ys)]
  }
  api.cam=m.fit(area,w,h,Math.max(25,Math.min(55,Math.min(w,h)*.093)),urban()?.001:.01)
  api.base=api.cam.k;api.maxK=urban()?Math.max(w,h)*111200/280:0;draw()
 }
 const layer=t=>t==='s'||t==='g'?'move':t
 const backdrop=document.createElement('canvas')
 let baseKey='',countries=[]
 function draw(progress=1){
  if(!f||!api.cam||!canvas.clientWidth||!canvas.clientHeight)return
  const {ctx,w,h}=m.prepare(canvas),cam=api.cam,xy=m.project(cam,w,h)
  const key=[w,h,cam.x,cam.y,cam.k,cam.cos,on('border'),f.date].join('/')
  if(baseKey!==key){
   backdrop.width=canvas.width;backdrop.height=canvas.height
   const under=backdrop.getContext('2d')
   under.setTransform(ctx.getTransform())
   if(window.battleChart&&(!book.daily||on('border')))battleChart.terrain(under,w,h,cam,true)
   else{under.fillStyle='#efe6cf';under.fillRect(0,0,w,h)}
   countries=window.PERIOD_GEO&&on('border')?m.paint(under,cam,w,h,f.date,true):[]
   baseKey=key
  }
  ctx.drawImage(backdrop,0,0,w,h)
  const land=countries
  hits=[]
  const {boxes,place}=m.labels(ctx,w,h)
  boxes.push([0,0,Math.min(w-52,Math.max(210,$('.stamp').offsetWidth+11)),$('.stamp').offsetHeight+13],[w-55,0,w,188])
  if(urban()&&on('street'))dailyDrawing.ground(ctx,cam,w,h,district(),selection,hits)
  const inset=$('#peek').hidden?0:$('#peek').offsetHeight+8
  if(inset)boxes.push([0,h-inset-2,w,h],[0,h-inset-40,94,h])
  else if(!$('#inspect').hidden)boxes.push([w-$('#inspect').offsetWidth-12,h-52,w,h])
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
   ctx.setLineDash(old?[4,6]:book.daily&&type==='front'?[10,3,2,3]:type==='supply'?[8,5]:type==='rail'?[2,4]:[]);ctx.stroke()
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
   if(book.daily&&on('unit')){
    ctx.save()
    ctx.strokeStyle='#68635a';ctx.lineWidth=1.7;ctx.setLineDash([4,2])
    book.frames[index-1].units.forEach((u,i)=>{
     const [x,y]=xy(u.slice(2,4))
     ctx.fillStyle='#fff7e8b8';ctx.fillRect(x-10,y-7,20,14)
     ctx.strokeRect(x-10,y-7,20,14)
     hits.push({key:'p'+i,x,y})
    })
    ctx.restore()
   }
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
   if(!city&&book.daily){
    const accuracy=f.units[+key.slice(1)][5]
    ctx.save()
    if(accuracy==='area'){ctx.fillStyle=c+'29';ctx.beginPath();ctx.ellipse(x,y,18,13,0,0,Math.PI*2);ctx.fill()}
    if(accuracy==='plan'){ctx.strokeStyle=c;ctx.setLineDash([3,2]);ctx.strokeRect(x-13,y-10,26,20)}
    ctx.restore()
   }
   if(city){ctx.beginPath();ctx.arc(x,y,4.6,0,2*Math.PI);ctx.fill();ctx.stroke()}
   else{
    ctx.fillRect(x-9,y-6,18,12);ctx.strokeRect(x-9,y-6,18,12)
    ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x-8,y-5);ctx.lineTo(x+8,y+5);ctx.moveTo(x-8,y+5);ctx.lineTo(x+8,y-5);ctx.stroke()
   }
   hits.push({key,x,y})
  }
  if(urban()&&on('street'))dailyDrawing.legend(ctx,cam,w,h,district(),selection,hits,place,f.focus,true)
  const priority=n=>/波内里|博布鲁伊斯克|国会大厦|施利谢利堡/.test(n)?1:0
  for(const [key,n,x,y,t] of markers.reverse().sort((a,b)=>priority(b[1])-priority(a[1]))){
   const name=t==='city'?n:n.replace(/\s+/g,'').replace(/^(苏军|德军)/,'')
   const box=place(name,x,y,{size:w<470?13:15,offset:t==='city'?6:10,color:colors[t]||'#1a2829'})
   if(box)hits.push({key,box})
  }
  if(urban()&&on('street'))dailyDrawing.legend(ctx,cam,w,h,district(),selection,hits,place,f.focus)
  if(selection?.startsWith('l'))line(f.lines[+selection.slice(1)],selection)
  for(const r of land)if(r.label)place(r.name,...xy(r.label),{soft:true,color:'#79655a'})
  m.scale(ctx,w,h-inset,cam)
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
 // 仅在本战图内按阵营和完整标注匹配，不把团部、全团和同番号的旅合并。
 function unitTrail(key){
  const [side,name]=f.units[+key.slice(1)]
  return book.frames.flatMap((v,i)=>{
   const pos=v.units.findIndex(u=>u[0]===side&&u[1]===name)
   return pos===-1?[]:[{i,key:'u'+pos,date:v.date.slice(5)}]
  })
 }
 function stepNav(){
  const nav=$('#nearby'),[left,right]=nav.querySelectorAll('button')
  const place=selection?.startsWith('b')
  const trail=book.daily&&selection?.startsWith('u')?unitTrail(selection):[]
  nav.hidden=place?blocks().length<2:trail.length<2
  if(nav.hidden)return
  const pos=place?+selection.slice(1):trail.findIndex(d=>d.i===index)
  const total=place?blocks().length:trail.length
  nav.querySelector('span').textContent=(place?'':'同番号 ')+(pos+1)+' / '+total
  left.disabled=!place&&!pos
  right.disabled=!place&&pos===total-1
  left.textContent='‹ '+(place?'上一处':trail[pos-1]?.date||'首条')
  right.textContent=(place?'下一处':trail[pos+1]?.date||'末条')+' ›'
  left.setAttribute('aria-label',place?'上一地标':'同番号上一条记录')
  right.setAttribute('aria-label',place?'下一地标':'同番号下一条记录')
 }
 function pick(key,locate=false){
  stop();selection=key===selection?null:key
  const peek=$('#peek')
  peek.hidden=!selection
  stepNav()
  if(selection){
   const j=+selection.slice(1),kind=selection[0]
   const info=({p:book.frames[index-1]?.units,b:blocks(),r:streets(),u:f.units,c:allCities(),l:f.lines})[kind][j]
   const landmark=kind==='b'||kind==='r'
   const title=landmark||kind==='c'?info[0]:info[1]
   const body=kind==='c'||kind==='b'?info[3]:kind==='r'?info[2]:(kind==='u'||kind==='p')?(precision[info[5]]?precision[info[5]]+' · ':'')+info[4]:''
   if(kind!=='c'&&kind!=='p')hidden.delete(landmark?'street':kind==='u'?'unit':layer(info[0]))
   $('#peek div').textContent=(kind==='p'?'前日 '+book.frames[index-1].date+' · '+(info[0]==='s'?'苏军':'德军')+'　':'')+title+(body?'　'+body:'')
   peek.scrollTop=0
   if(locate||kind==='b'){
    let coord=kind==='l'?info[2][Math.floor(info[2].length/2)]:kind==='c'||kind==='b'?info.slice(1,3):info.slice(2,4)
    if(kind==='b'){
     const target=Math.min(api.maxK,canvas.clientWidth*111200/(book.id==='daily-moscow'?1050:550))
     api.cam.k=target
     api.cam.x=coord[0];api.cam.y=coord[1]-.09*canvas.clientHeight/api.cam.k
    }else if(kind==='r'){
     const pts=info[1],xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
     const a=m.fit([Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],canvas.clientWidth,canvas.clientHeight*.65,36,.001)
     api.cam={...a,k:Math.min(api.maxK,a.k)}
     coord=[a.x,a.y]
     api.cam.y-=.12*canvas.clientHeight/api.cam.k
    }
    const [x,y]=m.project(api.cam,canvas.clientWidth,canvas.clientHeight)(coord)
    if(x<30||x>canvas.clientWidth-40||y<40||y>canvas.clientHeight*.64){
     api.cam.x=coord[0];api.cam.y=coord[1]-.09*canvas.clientHeight/api.cam.k
    }
    if(!document.body.classList.contains('big')&&$('#stage').getBoundingClientRect().top<0)$('#stage').scrollIntoView()
   }
  }
  document.querySelectorAll('[data-key]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.key===selection))
  sync();draw()
 }
 function sync(){
  $('#compareNote').hidden=!(book.daily&&index&&on('compare'))
  if(!$('#compareNote').hidden){
   const old=book.frames[index-1]
   $('#compareNote').textContent='灰框　'+old.date.slice(5)+(old.lines.some(l=>l[0]==='front')?' · 灰线为接触带':old.lines.some(l=>['s','g'].includes(l[0]))?' · 灰线为行动方向':'')
  }
  for(const b of document.querySelectorAll('[data-layer]')){
   const k=b.dataset.layer
   if(k==='street')b.hidden=!urban()
   if(k==='border')b.hidden=urban()
   if(k==='compare')b.textContent=book.daily?'前日':'上期'
   b.disabled=k==='compare'?!index:!['unit','border','street'].includes(k)&&!f.lines.some(l=>layer(l[0])===k)
   b.setAttribute('aria-pressed',on(k)&&!b.disabled)
  }
 }
 const types={rail:'铁路',river:'水系',lake:'水面',front:'接触线',s:'红方',g:'蓝方',supply:'后勤'}
 const sourceLink=([title,url],prefix='')=>`<a href="${url}" target="_blank" rel="noopener">${prefix}${title} ↗</a>`
 function journal(){
  const days=book.frames.map((v,i)=>`<button data-day="${i}" aria-pressed="${index===i}" aria-label="${v.date} ${v.title}">${v.date.slice(-2)}</button>`).join('')
  const select=(i,txt,row)=>`<button class="ledgerRow" data-record="${row}" data-day="${i}">${book.frames[i].date.slice(5)}　${txt}</button>`
  const voices=book.frames.flatMap((v,i)=>(v.voices||[]).map(([side,who],j)=>select(i,(side==='g'?'德方':'苏方')+' · '+who,j)))
  const loss=book.frames.flatMap((v,i)=>v.loss?[select(i,v.loss,'loss')]:[])
  return `<div class="journal">
    <div class="calendar" aria-label="按日跳转">${days}</div>
    <details><summary>证言与记录　${voices.length}　/　战损记录　${loss.length}</summary>
     <small>点记录跳到当天。不同日期的在队人数相减，不能推出阵亡数。未报项目不计为零。</small>
     <h3>口述、文书与回忆</h3>${voices.join('')}
     <h3>战损与口径</h3>${loss.join('')}
    </details></div>`
 }
 function compareSources(){
  if(!book.daily)return ''
  const reading={
   'daily-moscow':[[22+index,'苏军当日战报'],[14,'德军十一月战报'],[15,'德军进军总图'],[17,'德军军医日记节录'],[11,'图拉战史']],
   'daily-stalingrad':[[1,'苏军战况汇编'],[17+index,'德第 6 集团军日志'],[33,'德军城市图局部']],
   'daily-kursk':[[23+index,'德军东线态势图'],[17,'方面军第 00200 号战报'],[8,'苏军损失研究'],[6,'第 18 坦克军战史'],[12,'第 69 集团军战况'],[2,'近卫第 5 坦克军战史'],[7,'近卫第 9 空降师战报'],[4,'德军命令与战史']],
   'daily-berlin':[[24,'朱可夫战报'],[25,'第 150 师文书'],[19,'德军城防态势图'],[34,'柏林战前航片'],[33,'西港战前航片'],[1,'第 756 团战例']]
  }
  const pairs=reading[book.id].filter(([n])=>f.refs.includes(n)).slice(0,book.id==='daily-stalingrad'?3:2)
  return '<div class="compareSources">'+pairs.map(([n,label])=>{
   const [title,url]=book.sources[n-1]
   return `<a target="_blank" rel="noopener" title="${title}" href="${url}">${label} ↗</a>`
  }).join('')+'</div>'
 }
 function report(){
  const overview=baseId(book.id)
  const links=books.filter(c=>c.id!==book.id&&baseId(c.id)===overview)
  $('#scales').innerHTML=links.map(c=>`<button data-other="${c.id}">${c.daily?'逐日战况 · '+c.short:c.short?'局部图 · '+c.short:'战役全程'} ↗</button>`).join('')
  const hot=$('#inspect')
  hot.hidden=!blocks().length
  hot.textContent=hot.hidden?'':'放大 · '+blocks()[focusIndex()][0]
  const sources=f.sources||f.refs.map(n=>book.sources[n-1])
  const tab=(key,name,t)=>`<button data-key="${key}" class="${t}" aria-pressed="false">${name}</button>`
  $('#dispatch').innerHTML=`
   ${book.daily?journal():''}
   <h2>${f.title}</h2>
   ${f.interval?`<small>当日接触线与番号　/　箭头和战况概括 ${f.interval} 整段行动</small>`:''}
   <p>${f.decision}</p>${compareSources()}
   <h2>参战部队与兵力</h2>
   ${f.units.map(([t,n],j)=>tab('u'+j,n,t)).join('')}
   ${f.strength?`<p class="account">${f.strength}</p>`:''}
   ${f.loss?`<div class="loss"><b>战损记录</b><p>${f.loss}</p></div>`:book.daily?'<small class="gap">未列本日战损。点上方「证言与记录」可查本段其他日期的统计。</small>':''}
   ${urban()?`<h2>街道与建筑</h2><div class="blockList">${blocks().map(([n],j)=>tab('b'+j,n,'building')).join('')}${streets().map(([n],j)=>tab('r'+j,n,'road')).join('')}</div>`:''}
   <h2>战线与战场执行</h2>
   ${f.lines.map(([type,n],j)=>type==='front'&&!book.daily?'':tab('l'+j,(type==='s'?book.red:type==='g'?book.blue:types[type])+' · '+n,type)).join('')}
   <p>${f.ground}</p>
   ${(f.voices||[]).map(([side,who,words,ref])=>`<aside class="eyewitness ${side}"><span>${side==='g'?'德方':'苏方'}　/　史料转述</span><h3>${who}</h3><p>${words}</p>${sourceLink(book.sources[ref-1])}</aside>`).join('')}
   <details><summary>地点与人物　·　${allCities().length+(f.officers?.length||0)}</summary>
   ${allCities().map(([n],j)=>tab('c'+j,n,'city')).join('')}
   ${(f.officers||[]).map(([,n,t])=>`<p><b>${n}</b>　${t}</p>`).join('')}</details>
   <details><summary>战史与档案　·　${sources.length}</summary>
   ${sources.map((r,i)=>sourceLink(r,(book.daily?f.refs[i]:i+1)+'　')).join('')}</details>`
  const c=summary(overview)
  $('#reader').href='../'+(c.chapter<9?'index':'volume-4')+'.html#chapter/'+c.chapter+'/map/'+overview+'/'+((f.phase||0)+1)
  $('#reader').textContent='打开主线第 '+c.chapter+' 章战图与人物记录 →'
 }
 function show(i,animate=false){
  cancelAnimationFrame(animation);const detailZoom=selection?.startsWith('b')||/^r\d/.test(selection)
  selection=null;$('#peek').hidden=true
  const total=book.frames.length
  index=Math.min(total-1,Math.max(0,i|0));f=book.frames[index]
  if(!index)hidden.add('compare')
  when.selectedIndex=index;range.value=index
  $('#phase').textContent=f.title
  $('time').textContent=f.date;$('output').textContent=(index+1)+' / '+total
  $('#prev').disabled=!index;$('#next').disabled=index===total-1
  $('#play').setAttribute('aria-label',timer?'暂停':'自动播放')
  range.setAttribute('aria-valuetext',f.date+' '+f.title)
  // 某些手机浏览器会限制短时间内改写地址的次数，不能因此中断绘图。
  try{history.replaceState(null,'','#'+book.id+'/'+(index+1))}catch{}
  sync();report()
  const scope=book.id+' '+JSON.stringify(bounds())
  if(scope===api.scope&&!on('compare')&&!detailZoom)draw()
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
 let turn=0
 function baseLayers(){
  const current=turn
  const msg=$('#terrainInfo')
  if(msg){msg.hidden=false;msg.textContent='正在补充水系和历史国界…'}
  const redraw=()=>{
   if(current!==turn||!api.cam)return
   baseKey=''
   draw()
  }
  const borders=script('period-geography',()=>window.PERIOD_GEO).then(()=>{
   $('#credits').innerHTML=m.credit()
   redraw()
  })
  Promise.all([borders,surface().then(redraw)]).then(()=>{
   if(current===turn&&msg)msg.hidden=true
  }).catch(()=>{
   if(current===turn&&msg)msg.textContent='部分底图未载入，点此重试'
  })
 }
 if($('#terrainInfo'))$('#terrainInfo').onclick=baseLayers
 async function load(id,i){
  stop()
  const main=$('main')
  const current=++turn
  const row=books.find(c=>c.id===id)||daily[0]
  desk.value=row.id
  main.hidden=true
  if($('#terrainInfo'))$('#terrainInfo').hidden=true
  notice('正在载入'+(row.short||row.title)+'…')
  try{
   const result=await dataFor(row)
   if(current!==turn)return
   book=result
   main.hidden=false
   notice('')
   activate(i)
   if(!book.daily)baseLayers()
  }catch(error){
   if(current!==turn)return
   main.hidden=true
   const msg=navigator.onLine===false?'本机缺少这组地图。联网后可重试，或从上方选择其他战役。':'这组地图暂时无法打开。可重试，或从上方选择其他战役。'
   notice(msg,()=>load(row.id,i))
  }
 }
 function activate(i){
  desk.value=book.id
  document.body.classList.toggle('daily',!!book.daily)
  $('.kicker').textContent=(book.daily?'逐日战况':book.short?'局部详图':'战役全程')+'　/　'+(book.period||book.frames[0].date.slice(0,4))
  $('h1').textContent=book.title
  document.title=book.title+' · 战地地图室'
  $('#sides').innerHTML=`<span class="s">■ ${book.red}</span>　<span class="g">■ ${book.blue}</span><br>${book.daily?'点划线为接触地段，色晕为概略部署，虚框为计划。点番号查任务，用日期翻看同番号的记录。':'黑线为接触线，绿色虚线为运输联系。点番号或线路查看详情。'}`
  when.replaceChildren(...book.frames.map((f,j)=>new Option(f.date+'　'+f.title,j)))
  range.max=book.frames.length-1
  hidden.clear();hidden.add('compare')
  if(book.daily)hidden.add('border')
  show(i)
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
  $('#nearby').onclick=e=>{
   const t=e.target.closest('button')
   if(!t)return
   const n=blocks().length,step=t===t.parentElement.firstElementChild?-1:1
   if(selection?.startsWith('u')){
    const trail=unitTrail(selection)
    const target=trail[trail.findIndex(d=>d.i===index)+step]
    if(target){show(target.i);pick(target.key,true)}
   }else if(selection?.startsWith('b'))pick('b'+((+selection.slice(1)+step+n)%n),true)
  }
 $('#layers').onclick=e=>{
  const k=e.target.dataset.layer
  if(!k)return
  pick(null)
  if(hidden.has(k))hidden.delete(k);else hidden.add(k)
  sync()
  if(k==='border'&&on(k))baseLayers()
  if(k==='compare')reset()
  else draw()
 }
 $('#inspect').onclick=()=>pick('b'+focusIndex(),true)
 $('#dispatch').onclick=$('#scales').onclick=e=>{
  const {key,other}=e.target.dataset
  if(e.target.dataset.day!=null){
   stop();show(+e.target.dataset.day,true)
   const record=e.target.dataset.record
   if(record!=null){
    const v=f.voices?.[+record]
    selection='record'
    $('#nearby').hidden=true
    $('#peek div').textContent=record==='loss'?'战损记录　'+f.loss:'史料转述　'+v[1]+'　'+v[2]
    $('#peek').hidden=false
    $('#peek').scrollTop=0
    draw()
   }
   if($('#stage').getBoundingClientRect().top<0)$('#stage').scrollIntoView()
  }
  if(key)pick(key,true)
  if(other){load(other,0);window.scrollTo(0,0)}
 }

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
 if(window.ResizeObserver)new ResizeObserver(reset).observe(canvas)
 else addEventListener('resize',reset)
 route()
 if(!window.fieldBoot&&parent!==window&&location.search==='?reader')parent.postMessage('field-ready','*')
}
if(!window.fieldBoot)window.openFieldAtlas()
