// Run against either the project or an unpacked, fully offline release.
const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const base=process.argv[2]||require('node:url').pathToFileURL(process.cwd()+'/').href
global.window=global
for(const k of ['base','stages','ukraine','poland','parties'])require('../data/territory-'+k)
const {books,shapes}=TERRITORY_STAGES
const sites=Object.values(TERRITORY_DOCS).flat(),entries=sites.flatMap(p=>p.entries)
const checkLink=u=>assert.equal(new URL(u).protocol,'https:',u)
for(const [k,book] of Object.entries(books)){
 const points=TERRITORY_DOCS[k],dates=book.frames.map(f=>f.at)
 assert.deepEqual(dates,[...new Set(dates)].sort())
 assert.ok(dates.includes(book.start))
 for(const p of points){
  assert.ok(p.name&&Number.isFinite(p.lon)&&Number.isFinite(p.lat)&&p.part>0)
  let last=0
  for(const e of p.entries){
   assert.ok(dates.includes(e.at)&&e.at>last,p.id+e.at)
   last=e.at
   assert.ok(e.control&&e.claims&&e.story&&e.docs.length)
   for(const d of e.docs){assert.ok(d.lang&&d.text&&d.zh&&d.note&&d.name);checkLink(d.url)}
   for(const [,url] of e.refs)checkLink(url)
  }
 }
 for(const f of book.frames){
  assert.ok(points.find(p=>p.id===f.focus)?.entries.some(e=>e.at===f.at),k+f.at)
  for(const [,url] of f.refs)checkLink(url)
  for(const a of [book.mask,f.trace,...f.layers.map(l=>l.area)]){
   if(a==='*'||Array.isArray(a))continue
   for(const s of a.split(' '))assert.ok(shapes[s]?.every(r=>r.length>=6&&r.length%2===0&&r.every(Number.isFinite)),s)
  }
 }
}
console.log(Object.values(books).flatMap(b=>b.frames).length+' 个地图时点，'+sites.length+' 个地区，'+entries.length+' 份档案，'+entries.flatMap(e=>e.docs).length+' 处文献摘读')
async function check(browser,w){
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:w,height:w>800?940:810}})
 p.setDefaultTimeout(5800)
 if(base.startsWith('file:'))await p.context().setOffline(true)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.stack))
 const tap=s=>p.locator(s).first().tap()
 await p.goto(base+'world.html#countries')
 await tap('.taIndex a[href="#country-ukraine/borders"]')
 await p.waitForSelector('.taFile')
 const slider=await p.locator('.ta input').boundingBox()
 const start=slider.x+10+(slider.width-20)*5/16,end=slider.x+slider.width-6,y=slider.y+slider.height/2
 if(w<600){
  const cdp=await p.context().newCDPSession(p)
  const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))})
  await touch('touchStart',[[start,y]])
  for(let n=1;n<=8;n++)await touch('touchMove',[[start+(end-start)*n/8,y]])
  await touch('touchEnd',[])
  const map=await p.locator('.taScene').boundingBox()
  const u=map.x+map.width*.44,v=map.y+map.height*.29
  await touch('touchStart',[[u-12,v],[u+12,v]])
  for(let i=2;i<6;i++)await touch('touchMove',[[u-i*12,v],[u+i*12,v]])
  await touch('touchEnd',[])
  await p.waitForSelector('.taMoving')
  await tap('[data-zoom="0"]')
 }else{
  await p.mouse.move(start,y);await p.mouse.down()
  await p.mouse.move(end,y,{steps:9});await p.mouse.up()
 }
 assert.match(await p.innerText('.taStatus'),/2022 年 12 月/)
 for(const [key,b] of Object.entries(books)){
  await p.selectOption('.taBook',key)
  await p.waitForFunction(t=>document.querySelector('.ta h2')?.textContent===t,b.head)
  const log=await p.evaluate(async k=>{
   const r=s=>document.querySelector('.ta '+s),all=s=>[...document.querySelectorAll('.ta '+s)]
   const dates=TERRITORY_STAGES.books[k].frames
   const issues=[]
   const paint=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
   const input=r('input')
   for(const [i,f] of dates.entries()){
    input.value=i;input.dispatchEvent(new Event('input'))
    await paint()
    if(r('.taStatus h3').textContent!==f.title||r('.taPlaces select').value!==f.focus||!r('.taSource blockquote'))issues.push(f.at+' focus')
    if(r('.taDateNote')||!r('.taMarks button[aria-pressed=true]:not([hidden])'))issues.push(f.at+' hidden')
    if(document.documentElement.scrollWidth>innerWidth+1||r('.taFile').scrollWidth>r('.taFile').clientWidth+1)issues.push(f.at+' overflow')
    if(!location.hash.endsWith('/'+f.at+'/'+f.focus))issues.push(f.at+' hash')
   }
   for(const pt of TERRITORY_DOCS[k]){
    r('.taPlaces select').value=pt.id;r('.taPlaces select').dispatchEvent(new Event('change'))
    for(const e of pt.entries){
     r('button[data-at="'+e.at+'"]').click()
     if(r('.taPaper h3').textContent!==e.title||r('.taDateNote')||all('.taSource').length!==e.docs.length||r('.taSource blockquote').textContent!==e.docs[0].text)issues.push(pt.id+e.at)
    }
   }
   return issues
  },key)
  assert.deepEqual(log,[],key+w)
 }
 await p.goto(base+'world.html#country-poland/borders/195111/exchange')
 await p.waitForSelector('.taDates [data-at="195111"]')
 await tap('.taZoom')
 assert.ok(await p.isVisible('.taMoving'))
 await tap('[data-by="-1"]')
 assert.match(await p.innerText('.taStatus'),/1950/)
 await tap('[data-zoom="0"]')
 await tap('.taTrace')
 assert.equal(await p.getAttribute('.taTrace','aria-pressed'),'false')
 await tap('.taMarks [data-site=lviv]')
 await tap('.taDates [data-at="194508"]')
 await tap('.taRead')
 await p.waitForTimeout(100)
 assert.ok(await p.locator('.taSource').first().evaluate(e=>e.getBoundingClientRect().top<innerHeight))
 await tap('.taPaper a[href^="#country-ukraine/borders/"]')
 await p.waitForSelector('.taDates [data-at="192103"]')
 await p.waitForFunction(()=>location.hash.includes('ukraine/borders/194508/lviv'))
 await p.reload()
 await p.waitForSelector('.taDates [data-at="194508"][aria-pressed=true]')
 await tap('.taMarks [data-site=crimea]')
 await tap('.taDates [data-at="195404"]')
 await tap('[data-by="1"]')
 assert.equal(await p.inputValue('.taPlaces select'),'crimea')
 assert.match(await p.innerText('.taStatus'),/1991/)
 await tap('.taPlay')
 assert.equal(await p.getAttribute('.taPlay','aria-pressed'),'true')
 await tap('.taPlay')
 await tap('[data-action=search]')
 await p.fill('#panel input','贝尔兹')
 await tap('#results a[href*="/borders/195111/"]')
 await p.waitForSelector('.taDates [data-at="195111"]')
 assert.deepEqual(errors,[])
 await p.close()
 console.log(w+' px · 分期控制、地区文献、固定地点、缩放、跨国对读、重载与全文检索通过')
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{for(const w of [320,390,820,1366])await check(browser,w)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
