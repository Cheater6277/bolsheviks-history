// node tests/operations.cjs [file:///.../unpacked/]
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const base=process.argv[2]||pathToFileURL(process.cwd()+'/').href
global.window=global
for(const id of ['1941','1945'])require('../data/campaign-'+id+'.js')
for(const id of ['terrain','moscow','stalingrad','view'])require('../data/operations-'+id+'.js')
const pt=p=>p.length===2&&p[0]>25&&p[0]<55&&p[1]>40&&p[1]<65
function check(id){
 const book=CAMPAIGNS.find(b=>b.id===id),op=operationAtlas.create(book)
 assert.ok(op,id+' 缺少战区或战斗数据')
 const {geo,data,steps}=op
 const refs=(src,nums,item)=>assert.ok(nums.length&&nums.every(n=>src[n-1]?.[0]&&new URL(src[n-1][1]).protocol==='https:'),item+' '+nums)
 for(const key of ['rails','rivers','defenses']){
  assert.ok(geo[key].length)
  for(const [name,route,src,start,end,text] of geo[key]){
   assert.ok(route.length>1&&route.every(pt),name)
   refs(geo.sources,src,name)
   if(key==='defenses')assert.ok(start>=1&&end>=start&&end<=5&&text,name)
  }
 }
 for(const [name,x,y,p,text,src] of geo.cities){
  assert.ok(pt([x,y])&&p>=1&&p<=3&&text,name)
  refs(geo.sources,src,name)
 }
 const named=new Set()
 let previous='',moved=0
 assert.equal(data.stages.length,book.frames.length)
 for(const [j,s] of steps.entries()){
  assert.ok(s.date>previous&&s.title,s.date);previous=s.date
  refs(data.sources,s.refs,s.date)
  const {frame}=op.at(s.pos),ids=Object.keys(s.units)
  assert.equal(new Set(ids.map(k=>data.units[k].side)).size,2,s.date)
  for(const spot of frame.spots.filter(s=>s[0]==='u')){
   assert.ok(s.units[spot[6]]&&pt(s.units[spot[6]]),s.date+' '+spot[1])
   assert.equal(spot[4],data.units[spot[6]].side)
   named.add(spot[6])
  }
  assert.deepEqual(frame.front,Object.values(s.lines))
  assert.ok(frame.front.every(l=>l.length>=2&&l.every(pt)),s.date)
  if(j>0&&steps[j-1].i===s.i){
   const prev=steps[j-1],mid=op.at((s.pos+prev.pos)/2).frame
   assert.ok(mid.front.flat().every(pt)&&mid.opacity.every(a=>a>0&&a<=1))
   assert.notDeepEqual(mid.front,frame.front,s.date)
   if(ids.some(k=>s.units[k]&&prev.units[k]&&s.units[k].join()!==prev.units[k].join()))moved++
  }
 }
 assert.ok(moved>5)
 for(const [key,u] of Object.entries(data.units)){
  assert.ok(named.has(key),key)
  refs(data.sources,u.refs,u.name)
  for(const k of ['commander','strength','equipment','losses','order','memory']){
   assert.ok(u[k]?.length>=3,u.name+' '+k)
   for(const [,n] of u[k].matchAll(/\[(\d+)\]/g))assert.ok(u.refs.includes(+n),u.name+' '+k+' '+n)
  }
 }
 const rings=date=>Object.values(steps.find(s=>s.date===date).lines).filter(operationAtlas.closed).length
 if(id==='stalingrad'){
  assert.ok(rings('1942.11.23')>rings('1942.11.19'))
  assert.equal(rings('1943.01.26'),2)
 }else assert.ok(rings('1941.10.07')>rings('1941.10.06'))
 console.log(id,steps.length+' 张战图',named.size+' 份档案',geo.cities.length+' 处地标',geo.rails.length+' 条铁路',geo.rivers.length+' 段水系',geo.defenses.length+' 组防线')
}
async function run(browser,width,height){
 const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 const errors=[]
 p.setDefaultTimeout(6000)
 if(base.startsWith('file:'))await p.context().setOffline(true)
 p.on('pageerror',e=>errors.push(e.message))
 const tap=sel=>p.locator(sel).first().tap()
 const step=key=>tap('[data-bt="'+key+'"]')
 await p.goto(base+'volume-4.html#chapter/30/map/moscow/1/19411007')
 await p.waitForSelector('#campaignDesk.isOperation[open]')
 assert.match(await p.innerText('.opDate span'),/1941.10.07/)
 await step('earlier')
 assert.match(p.url(),/19411006$/)
 await p.reload()
 await p.waitForSelector('#campaignDesk.isOperation[open]')
 await step('later')
 assert.match(await p.innerText('.opDate span'),/1941.10.07/)
 await step('labels')
 const units=p.locator('.btPin.bt-u:visible')
 await tap('[data-opkey=units]')
 assert.equal(await units.count(),0)
 await tap('[data-opkey=units]')
 await step('labels')
 await units.first().tap()
 assert.equal(await p.locator('.opFile dt').count(),4)
 assert.match(await p.innerText('.opFile'),/作战命令/)
 await step('summary')
 await tap('.opGazette summary')
 await tap('.opGazette button')
 assert.ok(await p.locator('.btSelected').isVisible())
 await step('fit')
 const issues=await p.evaluate(()=>{
  const bad=[]
  const root=document.querySelector('#campaignDesk')
  const choose=root.querySelector('.battleBar select')
  const range=root.querySelector('input[type=range]')
  const change=t=>{range.value=t;range.dispatchEvent(new Event('input'))}
  for(const id of ['moscow','stalingrad']){
   choose.value=id;choose.dispatchEvent(new Event('change'))
   const op=operationAtlas.create(CAMPAIGNS.find(c=>c.id===id))
   const seen=new Set()
   for(const [j,s] of op.steps.entries()){
    change(s.pos)
    const pins=[...root.querySelectorAll('.btPin')]
    const boxes=pins.map(p=>p.getBoundingClientRect())
    if(!root.querySelector('.opDate span').textContent.includes(s.date))bad.push(s.date+' 日期')
    for(const [k,p] of pins.entries()){
     const a=boxes[k]
     if(p.hidden||document.elementFromPoint(a.x+a.width*.5,a.y+a.height*.5)?.closest('button')!==p)bad.push(s.date+' 遮挡 '+p.textContent)
     if(boxes.slice(k+1).some(b=>Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1&&Math.min(a.right,b.right)>Math.max(a.left,b.left)+1))bad.push(s.date+' 互叠 '+p.textContent)
     if(!p.matches('.bt-u')||seen.has(p.textContent))continue
     seen.add(p.textContent)
     p.click()
     if(root.querySelectorAll('.opFile section').length!==2||root.scrollWidth>root.clientWidth+1)bad.push(s.date+' 档案 '+p.textContent)
     root.querySelector('.btBack').click()
    }
    if(op.steps[j+1]){
     change(.5*(s.pos+op.steps[j+1].pos))
     if(!root.querySelector('.opDate span').textContent.includes('过渡示意'))bad.push(s.date+' 过渡')
    }
   }
  }
  return bad
 })
 assert.deepEqual(issues,[],width+' '+issues.join(', '))
 assert.deepEqual(errors,[])
 console.log(width+'×'+height+' · 分日链接、点读、图层、逐幅标注、连续过渡通过')
 await p.close()
}
;(async()=>{
 for(const id of ['moscow','stalingrad'])check(id)
 const browser=await chromium.launch({channel:'chrome'})
 try{for(const [w,h] of [[320,640],[390,844],[812,375],[1366,820]])await run(browser,w,h)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
