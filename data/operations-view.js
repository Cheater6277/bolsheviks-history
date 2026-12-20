'use strict'
// Shared model for the two large-scale battle plates. Positions are geographic,
// not screen pixels. Never connect unrelated fragments by array index.
window.operationAtlas=(()=>{
 const chart=window.battleChart
 const mix=(a,b,t)=>a+(b-a)*t
 const xy=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
 const distance=(a,b)=>Math.hypot((a[0]-b[0])*Math.cos(a[1]*Math.PI/180),a[1]-b[1])
 const closed=line=>line.length>=4&&distance(line[0],line.at(-1))<.00001
 const measure=line=>{
  const len=[0]
  for(let i=1;i<line.length;i++)len.push(len.at(-1)+distance(line[i-1],line[i]))
  const fractions=len.map(v=>v/(len.at(-1)||1))
  return {fractions,at:t=>{
   let i=1
   while(i<line.length-1&&fractions[i]<t)i++
   return xy(line[i-1],line[i],(t-fractions[i-1])/(fractions[i]-fractions[i-1]||1))
  }}
 }
 function pair(a,b){
  // Preserve every surveyed bend at both ends of the transition.
  if(a.length===b.length&&!closed(a)){
   // The two pincers share indexed vertices along the stationary city sector.
   return t=>a.map((p,i)=>xy(p,b[i],t))
  }
  const source=measure(a)
  const match=line=>{
   const dest=measure(line)
   const turns=[...new Set([...source.fractions,...dest.fractions])].sort((x,y)=>x-y)
   const pairs=turns.map(t=>[source.at(t),dest.at(t)])
   const score=pairs.reduce((sum,[p,q])=>sum+distance(p,q)**2,0)/turns.length
   return {score,pairs}
  }
  const variants=[b,b.slice().reverse()]
  if(closed(a)&&closed(b)){
   for(const line of variants.slice())for(let i=1;i<line.length-1;i++){
    variants.push([...line.slice(i),...line.slice(1,i+1)])
   }
  }
  const best=variants.map(match).sort((a,b)=>a.score-b.score)[0]
  return t=>best.pairs.map(([p,q])=>xy(p,q,t))
 }
 const compact=str=>str.replace(/\s/g,'')
 function nameAt(book,id,date){
  const name=window.OPERATIONS[book.id].units[id].name
  if(book.id!=='moscow')return name
  if(id==='p2'&&date<'1941.10.05')return name.replace('集团军','集群')
  if((id==='p3'||id==='p4')&&date>='1942.01.01')return name.replace('集群','集团军')
  return name
 }
 function create(book){
  const data=window.OPERATIONS?.[book.id],geo=window.OPERATION_TERRAIN?.[book.id]
  if(!geo||!data||data.stages.some(s=>!s.length))return null
  const steps=data.stages.flatMap((list,i)=>list.map((entry,j)=>({
   ...entry,i,pos:+(i+j/(list.length-(i===data.stages.length-1?1:0))).toFixed(4)
  })))
  const ids=new Map(Object.entries(data.units).map(([id,u])=>[compact(u.name),id]))
  function assemble(a,b,t,front,opacity=front.map(()=>1)){
   const f=book.frames[a.i],used=new Set()
   const coord=id=>a.units[id]&&b.units[id]&&a.i===b.i?xy(a.units[id],b.units[id],t):a.units[id]
   const spots=f.spots.map(s=>{
    const city=s[0]==='c'&&geo.cities.find(c=>c[0]===s[1])
    if(city)return [...s.slice(0,2),city[1],city[2],...s.slice(4)]
    if(s[0]!=='u')return s
    const id=ids.get(compact(s[1]))
    used.add(id)
    return [s[0],s[1],...(coord(id)||s.slice(2,4)),s[4],s[5],id]
   })
   for(const id of Object.keys(a.units)){
    if(used.has(id))continue
    const u=data.units[id]
    spots.push(['u',nameAt(book,id,a.date),...coord(id),u.side,'',id])
   }
   return {...f,front,spots,opacity}
  }
  const transitions=steps.map((a,i)=>{
   const b=steps[i+1]||a
   const keys=new Set([...Object.keys(a.lines),...Object.keys(b.lines)])
   return [...keys].flatMap(key=>{
    const p=a.lines[key],q=b.lines[key]
    // A front that breaks into isolated pockets has no single positional
    // counterpart. Crossfade both geometries without dragging the old line north.
    const split=p&&q&&Object.keys(a.lines).length!==Object.keys(b.lines).length&&
      Math.max(p.length,q.length)>Math.min(p.length,q.length)*1.75
    if(p&&q&&a.i===b.i&&!split)return [{sample:pair(p,q),alpha:()=>1}]
    const out=[]
    if(p)out.push({sample:()=>p,alpha:t=>1-t})
    if(q)out.push({sample:()=>q,alpha:t=>t})
    return out
   })
  })
  const frames=steps.map(s=>assemble(s,s,0,Object.values(s.lines)))
  function at(pos){
   const j=steps.findLastIndex(s=>s.pos<=pos),a=steps[j],b=steps[j+1]||a
   const t=(pos-a.pos)/(b.pos-a.pos||1)
   const frame=t?assemble(a,b,t,transitions[j].map(m=>m.sample(t)),transitions[j].map(m=>m.alpha(t))):frames[j]
   return {frame,a,b,t,j,pos}
  }
  function fit(state,w,h,locked,compare){
   const {a,b,t,j}=state
   const closing=book.id==='stalingrad'&&a.i===4&&!locked&&!compare
   const bounds=(i,n)=>closing?chart.fit([frames[n]],w,h):chart.fit(frames.filter((_,k)=>locked||steps[k].i===i||compare&&steps[k].i===i-1),w,h)
   const from=bounds(a.i,j)
   if(locked||a.i===b.i&&!closing||!t)return from
   const to=bounds(b.i,j+1),s=t*t*(3-2*t)
   return {x:mix(from.x,to.x,s),y:mix(from.y,to.y,s),k:1/mix(1/from.k,1/to.k,s),cos:mix(from.cos,to.cos,s)}
  }
  return {geo,data,steps,frames,at,fit}
 }
 const features={rivers:'河流',rails:'铁路',defenses:'防线',cities:'城镇与地标',moves:'行动方向',units:'部队番号',people:'人物与地点'}
 const valid=(f,i)=>i+1>=f[3]&&i+1<=f[4]
 function terrain(ctx,point,geo,i,off){
  ctx.save()
  ctx.lineJoin='round'
  function line(route,color,width,dash=[]){
   ctx.beginPath()
   route.forEach((p,j)=>j?ctx.lineTo(...point(p)):ctx.moveTo(...point(p)))
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke()
  }
  if(!off.has('rivers'))for(const [name,route] of geo.rivers){
   const w=/^(伏尔加河|顿河|奥卡河)/.test(name)?4:2
   line(route,'#61969b',w+1.2)
   line(route,'#91bdc1',w)
  }
  if(!off.has('rails'))for(const [,route] of geo.rails){
   line(route,'#fff4d9',3.6)
   line(route,'#776954',1.4)
   line(route,'#776954',4,[1,5])
  }
  if(!off.has('defenses'))for(const f of geo.defenses.filter(f=>valid(f,i))){
   line(f[1],'#fff2d6',4)
   line(f[1],'#60672f',2.3)
   line(f[1],'#60672f',6,[2,10])
  }
  ctx.restore()
 }
 function labels(ctx,point,geo,i,off,boxes,w,h,spots,scale){
  ctx.save()
  ctx.lineJoin='round';ctx.textBaseline='middle'
  const drawn=[],hits=[]
  const narrow=w<510||h<245
  const level=scale>=1.5?3:2
  const limit=narrow?Math.ceil(w*h/12500):Math.ceil(w*h/17500)
  function place(name,x,y,color,weight,pad){
   ctx.font=weight+' '+(w<480?11.5:13)+'px system-ui,sans-serif'
   const len=ctx.measureText(name).width
   for(const [u,v] of [[pad,0],[-pad-len,0],[-len/2,-pad-6],[-len/2,pad+6]]){
    const a=x+u,b=y+v
    if(a<5||a+len>w-5||b<10||b>h-10)continue
    if(boxes.some(([l,t,r,d])=>l<a+len+3&&r>a-3&&t<b+9&&d>b-9))continue
    boxes.push([a-2,b-9,a+len+2,b+9])
    ctx.lineWidth=4;ctx.strokeStyle='#f6efdce6';ctx.strokeText(name,a,b)
    ctx.fillStyle=color;ctx.fillText(name,a,b)
    return true
   }
  }
  const names=new Set(spots.filter(s=>s[0]==='c').map(s=>s[1]))
  const cities=off.has('cities')?[]:geo.cities.filter(c=>!names.has(c[0])).sort((a,b)=>a[3]-b[3])
  for(const [name,lon,lat,p] of cities){
   if(p>level||drawn.length>=limit)continue
   const [x,y]=point([lon,lat])
   if(x<4||x>w-4||y<4||y>h-4||drawn.some(([u,v])=>Math.hypot(u-x,v-y)<14))continue
   if(boxes.some(([l,t,r,d])=>l<x+3&&r>x-3&&t<y+3&&d>y-3))continue
   if(!place(name,x,y,'#4b3f30',p===1?750:520,6))continue
   drawn.push([x,y])
   hits.push({bbox:boxes.at(-1),x,y,city:geo.cities.findIndex(c=>c[0]===name)})
   ctx.beginPath();ctx.arc(x,y,p===1?3:2.3,0,7)
   ctx.fillStyle='#fff6df';ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle='#68563e';ctx.stroke()
   boxes.push([x-4,y-4,x+4,y+4])
  }
  for(const type of ['defenses','rivers','rails']){
   if(type==='rails'&&scale<1.5)continue
   let count=0
   if(off.has(type))continue
   for(const feature of geo[type]){
    if(count>=(narrow?2:5))break
    if(type==='defenses'&&!valid(feature,i))continue
    const [name,route]=feature
    const visible=route.map(point).filter(([x,y])=>x>0&&x<w&&y>0&&y<h)
    const mid=Math.floor(visible.length/2)
    for(const [x,y] of [...visible.slice(mid),...visible.slice(0,mid)]){
     if(place(name,x,y,({rivers:'#205d6b',defenses:'#4f5917',rails:'#65513e'})[type],600,7)){count++;break}
    }
   }
  }
  ctx.restore()
  return hits
 }

 const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 function ref(sources,n,inline=false){
  const [name,url]=sources[n-1]
  return `<a href="${safe(url)}" target="_blank" rel="noopener noreferrer" title="${safe(name)}">${inline?'['+n+']':n+'　'+safe(name)+' ↗'}</a>`
 }
 const cite=(s,src)=>safe(s).replace(/\[(\d+)\]/g,(_,n)=>`<sup>${ref(src,+n,true)}</sup>`)
 function dossier(data,id){
  const u=data.units[id]
  const field=(key,label)=>`<dt>${label}</dt><dd>${cite(u[key],data.sources)}</dd>`
  return `<section class="opFile">
    <h3>部队档案</h3>
    <dl>${field('commander','指挥官')}${field('strength','兵力')}${field('equipment','装备')}${field('losses','伤亡与损失')}</dl>
    <section><h4>作战命令</h4>${cite(u.order,data.sources)}</section>
    <section><h4>亲历记录</h4>${cite(u.memory,data.sources)}</section>
    <details><summary>档案出处　·　${u.refs.length}</summary>${u.refs.map(n=>ref(data.sources,n)).join('')}</details>
   </section>`
 }
 function gazetteer(geo,i){
  const row=(name,text,refs,key,j)=>`<div><button data-feature="${key}" data-row="${j}">◎　${safe(name)}</button>${text?'<p>'+safe(text)+'</p>':''}${refs.map(n=>ref(geo.sources,n,true)).join(' ')}</div>`
  const group=key=>`<details><summary>${features[key]}</summary>${geo[key].map((f,j)=>{
   if(key==='defenses'&&!valid(f,i))return ''
   if(key==='cities')return row(f[0],f[4],f[5],key,j)
   return row(f[0],f[5],f[2],key,j)
  }).join('')}</details>`
  return `<div class="opGazette"><h3>战场地理</h3><p>点名称定位。齿线标出防御地带，工事的完成程度各有不同。</p>
   ${['defenses','rails','rivers','cities'].filter(k=>k!=='defenses'||geo[k].some(f=>valid(f,i))).map(group).join('')}
   <details><summary>地理资料　·　${geo.sources.length}</summary>${geo.sources.map((_,j)=>ref(geo.sources,j+1)).join('')}</details></div>`
 }
 function notes(op,state){
  const {a,b,t}=state,refs=new Set([...a.refs,...(t?b.refs:[])])
  return `<details><summary>${safe(a.date)}${t?' — '+safe(b.date):''}　战线依据</summary>
   <p>时间轴按阶段等分。圆点对应选定日期的概略态势。两点间的线条、番号位置为插值示意，阶段切换时交叠淡入。箭头概括全期行动方向，斜纹标出闭合地段。人物和部队指向相关战区，不能据此推定某日司令部位置。</p>
   <p>档案按部队编排。命令和回忆为中文转述。统计日期及范围见各条说明，不能将上级部队或整个战役的损失算到单支部队名下。</p>
   ${Array.from(refs,n=>ref(op.data.sources,n)).join('')}</details>`
 }
 return {create,nameAt,terrain,labels,dossier,notes,gazetteer,features,closed}
})()
