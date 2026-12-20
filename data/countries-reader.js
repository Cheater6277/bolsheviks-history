'use strict'
// A separate table of contents keeps the ten thematic essays' numbers and deep links stable.
window.countryReader=function({territory,books,esc,openPanel,sourceList,pad,list}){
 const order=['ukraine','yugoslavia','china','poland','belarus','estonia','latvia','lithuania','finland','germany','usa','turkey']
 const themes={
  ukraine:['east-europe','central-asia'],yugoslavia:['hungary-balkans','collective-security'],
  china:['china-japan','central-asia'],poland:['east-europe','collective-security'],
  belarus:['east-europe'],estonia:['east-europe'],latvia:['east-europe'],lithuania:['east-europe'],
  finland:['east-europe','collective-security'],germany:['rapallo','fascism-spain','collective-security'],
  usa:['united-states','culture-everyday'],turkey:['iran-middle-east','collective-security']
 }
 const intro={
  ukraine:'从中央拉达和苏维埃共和国，读到 1991 年公投与 2022 年战争。',
  yugoslavia:'铁托的游击队赢得了什么，莫斯科又为何试图撤换这位盟友？',
  china:'从国共合作到东北，谁有权改变共产国际定下的路线？',
  poland:'在伦敦、华沙和卢布林，三个政治中心如何争夺代表权？'
 }
 const refNums=sec=>[...new Set(sec.body.flatMap(p=>Array.from(p.matchAll(/\[(\d+)\]/g),m=>+m[1])))]
 const countries=order.flatMap((key,n)=>{
  const c=window.COUNTRY_BOOK.find(d=>d.id===key)
  if(!c)return []
  return [{...c,country:key,id:'country-'+key,no:n+1,sections:c.sections.map(s=>({...s,refs:refNums(s)}))}]
 })
 const places=countries.flatMap(c=>c.sections.map((s,i)=>{
  const [city,lon,lat,body]=s.place
  const year=parseInt(s.years,10)
  return {country:true,chapter:c.id,part:i+1,year,date:s.years,city,lon,lat,body,title:s.title,refs:s.refs,
   id:c.id+'-'+(i+1),related:i+1<c.sections.length?c.id+'-'+(i+2):null}
 }))
 // Each pairing keeps the same event visible from two political settings.
 const paths=[
  ['民族与国家','列宁能“创造”一个民族吗？','先看基辅与哈尔科夫谁能组成政府，再把学校改用本地语言的过程同白俄罗斯对照。最后读普京的讲话，留心他从哪一段历史开始讲。',[['ukraine',3],['ukraine',4],['ukraine',7],['ukraine',8],['belarus',4],['ukraine',11],['ukraine',12]]],
  ['党际关系','苏联为何会失去铁托的服从？','亚伊采、华沙、贝尔格莱德，在德国战败以前就有当地人组织军队和政府。试着找出谁控制电报、干部任免和武装，接着读 1948 年双方的往返信件。',[['yugoslavia',4],['poland',6],['yugoslavia',5],['yugoslavia',6],['yugoslavia',7],['yugoslavia',8],['yugoslavia',9]]],
  ['共产国际','从莫斯科发出的指示怎样抵达中国革命现场？','把武汉和西安两次危机并读。电报在何时抵达，收报人当时手中有多少兵力，都决定了一条指令能否成为行动。再到东北和谈判桌上看双方的位置怎样改变。',[['china',2],['china',4],['china',5],['china',6],['china',8],['china',9]]],
  ['边界与抵抗','波兰的地下政府为何等不到接管华沙的机会？','里加条约给谁划出了国界？苏德战争爆发后，卡廷、隔都起义、家乡军起义和战后组阁先后提出不同的代表权问题。',[['poland',2],['belarus',3],['poland',3],['poland',4],['poland',5],['poland',7],['poland',8],['poland',9]]]
 ]
 const route=([label,title,lead,steps])=>`<details><summary><span>${label}</span>${title}</summary><p>${lead}</p>
   ${list(steps,([key,i])=>{
    const c=countries.find(c=>c.country===key)
    return c?`<a href="#${c.id}/${i}"><b>${esc(c.name)}</b>${esc(c.sections[i-1].title)} ↗</a>`:''
   })}</details>`
 const link=c=>`<a href="#${c.id}">${esc(c.name)} ↗</a>`
 const directory=()=>`<div class="cnTop"><div><div class="folio"><i></i>国别史　/　十二章</div><h2>从莫斯科以外看苏联</h2></div>
  <p>谁能替一个民族签约，替一场革命决定下一步？从当地人的选择读起。主线写到 1949 年，部分章节追踪战争与条约留下的后果。</p></div>
  ${territory.index()}
  <div class="cnLong">${list(countries.filter(c=>intro[c.country]),c=>`<a href="#${c.id}">
   <small>${pad(c.no)}　/　${esc(c.years)}</small><h3>${esc(c.name)} <span>↗</span></h3>
   <p>${intro[c.country]}</p></a>`)}</div>
  <div class="cnShort">${list(countries.filter(c=>!intro[c.country]),c=>`<a href="#${c.id}"><i>${pad(c.no)}</i>
   <strong>${esc(c.name)}</strong><span>${esc(c.title)}</span><b>↗</b></a>`)}</div>
   <div class="cnPaths"><h3>按问题选读</h3>${list(paths,route)}</div>`
 function menu(active){
  return `<div class="cnMenu">${list(countries,c=>`<a href="#${c.id}" ${active===c?'aria-current="page"':''}>${esc(c.name)}</a>`)}</div>`
 }
 function nav(c){
  return `<nav class="localNav" aria-label="国别史小节">${territory.valid(c.country)?`<a href="${territory.link(c.country)}">边界变迁图</a>`:''}${list(c.sections,(s,i)=>`<a href="#${c.id}/${i+1}">${esc(s.title)}</a>`)}
   <a href="#${c.id}/records">原件与译文</a><a href="#${c.id}/sources">全章出处</a></nav>`
 }
 function related(c){
  const chapters=countries.filter(a=>themes[a.country].includes(c.id))
  return chapters.length?`<nav class="cnRelated"><b>国别史</b>${list(chapters,link)}</nav>`:''
 }
 function article(c,map){
  const {name,title,lead,sections,documents,sources}=c
  const words=[c.lead,...sections.flatMap(s=>s.body)].join('').replace(/\[\d+\]|\s/g,'').length
  const cite=s=>esc(s).replace(/\[(\d+)\]/g,(_,n)=>`<sup><button class="cnCite" data-cite="${+n}" aria-label="查阅出处 ${+n}">[${+n}]</button></sup>`)
  const previous=countries[countries.indexOf(c)-1],next=countries[countries.indexOf(c)+1]
  return `<article class="reader frame countryArticle">
   <div class="opener">
    <div><a class="crumb" href="#countries">← 十二章国别史</a>
     <div class="folio">${esc(name)}　/　${esc(c.years)}</div>
     <h1>${esc(title).replace('苏维埃乌克兰，','<span>苏维埃乌克兰，</span>')}</h1>
     <small>国别史　${pad(c.no)}　·　${sections.length} 节　·　约 ${Math.ceil(words/280)} 分钟</small>
     ${territory.valid(c.country)?`<div class="taDoor"><a href="${territory.link(c.country)}">边界变迁图　↓</a><a href="#${c.id}/1">读正文　↓</a></div>`:''}
    </div>
    <div class="cnMap">
     <button class="cnChart" data-open-atlas="${c.id}-1" aria-label="在交互地图中查看本节地点"><canvas aria-hidden="true"></canvas>
      <span>展开地图 ↗</span></button>
     <div class="cnMapNav"><button data-loc-shift="-1" aria-label="上一地点">‹</button><a></a><button data-loc-shift="1" aria-label="下一地点">›</button></div>
    </div>
   </div>
   ${territory.build(c)}
   <div class="layout">
    <aside><div class="margin"><b>${esc(name)}　/　本章目录</b>${nav(c)}</div></aside>
    <div class="copy">
     <div class="cnJump"><button data-action="contents">本章目录　☰</button><a href="#${c.id}/records">原件与译文　↓</a></div>
     <p class="lede">${cite(lead)}</p>
     ${list(sections,(s,n)=>`<section data-part="${n+1}">
       <div class="cnDate"><small>${pad(n+1)}</small>${esc(s.years)}</div>
       <h2>${esc(s.title)}</h2>
       ${list(s.body,p=>`<p>${cite(p)}</p>`)}
       ${territory.shortcuts(c,n+1)}
       ${map.links(c.id,n+1)}
       <details class="refs"><summary>本节依据 · ${s.refs.length}</summary>${sourceList(c,s.refs)}</details>
      </section>`)}
     <nav class="turn"><a href="${previous?'#'+previous.id:'#countries'}">← ${previous?esc(previous.name):'十二章'}</a>
      <a href="${next?'#'+next.id:'#countries'}">${next?'下一章 · '+esc(next.name):'国别史目录'} →</a></nav>
     <section data-part="records" class="cnDocuments">
      <div class="cnDate">${esc(name)}　/　文献选读</div><h2>原件与译文</h2>
      ${list(documents,d=>`<div class="cnLetter"><h3>${esc(d.name)}</h3>
       <blockquote>${esc(d.original)}</blockquote>
       <p>${esc(d.translation)}</p><p>${esc(d.note)}</p>
       ${sourceList(c,[d.ref])}</div>`)}
     </section>
     <section data-part="sources" class="more">
      <details class="refs"><summary>全章出处 · ${sources.length}</summary>${sourceList(c,sources.map((_,i)=>i+1))}</details>
      <div class="cnPaths">${list(paths.filter(p=>p[3].some(([k])=>k===c.country)),route)}</div>
      <div class="cnSee"><b>回到专题史</b>${list(books.filter(t=>themes[c.country].includes(t.id)),t=>`<a href="#${t.id}">${esc(t.title)} ↗</a>`)}
      <a href="#countries">浏览十二章国别史 ↗</a></div>
     </section>
    </div>
   </div>
  </article>`
 }
 function search(term){
  return countries.flatMap(c=>{
   const entries=[['',c.name,[c.name,c.title,c.lead]],...c.sections.map((s,n)=>[n+1,s.title,[s.title,...s.body,s.place[0],s.place[3]]]),
    ['records','原件与译文',c.documents.flatMap(d=>[d.original,d.name,d.translation,d.note])],['sources','出处',c.sources.map(s=>s[0])]]
   return entries.flatMap(([part,title,strings])=>{
    if(!term&&part)return []
    const hit=strings.find(s=>s.toLowerCase().includes(term))
    if(!hit)return []
    const index=hit.toLowerCase().indexOf(term)
    return [`<a href="#${c.id}${part?'/'+part:''}"><small>国别史　${esc(c.name)}</small><strong>${esc(part?title:c.title)}</strong>
     ${term&&part?`<p>${esc(hit.slice(Math.max(0,index-18),index))}<mark>${esc(hit.slice(index,index+term.length))}</mark>${esc(hit.slice(index+term.length,index+term.length+36))}</p>`:''}</a>`]
   })
  })
 }
 const coast=new Path2D(window.MAP_COASTLINE)
 const observer=new ResizeObserver(()=>paint?.())
 let paint
 function mount(c){
  observer.disconnect()
  const article=document.querySelector('.countryArticle')
  const canvas=article.querySelector('canvas'),ctx=canvas.getContext('2d')
  const card=article.querySelector('.cnChart'),go=article.querySelector('.cnMapNav a')
  const spots=places.filter(e=>e.chapter===c.id)
  let pos=0
  paint=()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight,r=Math.min(2,devicePixelRatio||1)
   if(!w||!h)return
   canvas.width=w*r;canvas.height=h*r
   ctx.setTransform(r,0,0,r,0,0)
   const current=spots[pos],{lon:x,lat:y,city}=current
   const k=w/({usa:78,china:52,estonia:12,latvia:14,lithuania:16,belarus:18,ukraine:30}[c.country]||23)
   const ky=k/Math.cos(y*Math.PI/180)
   const project=e=>[(e.lon-x)*k+w*.47,(y-e.lat)*ky+h*.46]
   const [u,v]=project(current)
   ctx.fillStyle='#263e3e';ctx.fillRect(0,0,w,h)
   ctx.save();ctx.translate(u-x*k,v+y*ky);ctx.scale(k/100,ky/100)
   ctx.fillStyle='#547165';ctx.fill(coast,'evenodd');ctx.strokeStyle='#b7bda4';ctx.lineWidth=65/k;ctx.stroke(coast);ctx.restore()
   ctx.strokeStyle='#faedd03d';ctx.lineWidth=.75
   const interval=k>21?2:k>10?5:10
   ctx.beginPath()
   for(let i=-180;i<=180;i+=interval){
    const px=project({lon:i,lat:y})[0],py=project({lon:x,lat:i})[1]
    ctx.moveTo(px,0);ctx.lineTo(px,h);ctx.moveTo(0,py);ctx.lineTo(w,py)
   }
   ctx.stroke()
   for(const radius of [25,47,82]){
    ctx.beginPath();ctx.arc(u,v,radius,0,Math.PI*2);ctx.stroke()
   }
   ctx.font='600 12px system-ui'
   ctx.fillStyle='#ffecc5';ctx.fillText('N ↑',15,24)
   ctx.fillText(`${Math.abs(y).toFixed(2)}°N   ${Math.abs(x).toFixed(2)}°${x<0?'W':'E'}`,14,h-15)
   ctx.fillStyle='#f2dda6'
   for(const s of spots){
    const [a,b]=project(s)
    ctx.beginPath();ctx.arc(a,b,3,0,Math.PI*2);ctx.fill()
   }
   ctx.beginPath();ctx.arc(u,v,8,0,Math.PI*2);ctx.fillStyle='#cf4126';ctx.fill()
   ctx.strokeStyle='#ffeac4';ctx.lineWidth=2;ctx.stroke()
   ctx.textAlign='center';ctx.font='bold 18px system-ui'
   ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle='#31483e'
   ctx.strokeText(city,u,v+32,w*.84);ctx.fillStyle='#fff7dc';ctx.fillText(city,u,v+32,w*.84)
  }
  function show(n){
   pos=(n+spots.length)%spots.length
   const e=spots[pos]
   card.dataset.openAtlas=e.id
   card.setAttribute('aria-label','打开地图 · '+e.city)
   go.href='#'+c.id+'/'+e.part
   go.innerHTML=`<small>${pad(pos+1)} / ${pad(spots.length)}　${esc(e.city)}</small><b>${esc(e.title)} ↘</b>`
   paint()
  }
  article.onclick=e=>{
   const data=e.target.closest('button')?.dataset
   if(!data)return
   if(data.locShift)show(pos+Number(data.locShift))
   if(data.cite)openPanel(c.name+' · 资料 '+pad(data.cite),sourceList(c,[+data.cite])+`<a class="cnAll" href="#${c.id}/sources">查看全章出处 →</a>`)
  }
  observer.observe(canvas)
  show(0)
 }
 return {countries,places,menu,nav,related,directory,article,search,mount}
}
