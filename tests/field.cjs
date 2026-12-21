// node tests/field.cjs [site root including trailing slash]
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const base=process.argv[2]||require('url').pathToFileURL(process.cwd()+'/').href
async function run(browser,width,height){
 const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 if(base.startsWith('file:'))await p.context().setOffline(true)
 const errors=[]
 p.setDefaultTimeout(30000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('requestfailed',r=>{if(r.url().includes('field')||r.url().includes('period'))errors.push(r.url())})
 await p.goto(base+'data/field.html#detail-kursk/2',{waitUntil:'domcontentloaded'})
 await p.locator('main:not([hidden]) time').waitFor()
 assert.equal(await p.locator('#choose option').count(),24,errors.join())
 const stats=await p.evaluate(async()=>{
  const change=(q,t='change')=>q.dispatchEvent(new Event(t))
  let n=0,units=0,supplied=0,days=0,voices=0,losses=0,posts=0
  const choose=document.querySelector('#choose'),slider=document.querySelector('input')
  for(const item of choose.querySelectorAll('option')){
   choose.value=item.value;change(choose)
   const start=Date.now()
   while(document.querySelector('main').hidden){
    if(Date.now()-start>25000||!document.querySelector('#loadRetry').hidden)throw Error('load '+item.value)
    await new Promise(resolve=>requestAnimationFrame(resolve))
   }
   let supply=false
   for(let i=0;i<=Number(slider.max);i++){
    slider.value=i;change(slider,'input')
    if(location.hash!=='#'+item.value+'/'+(i+1))throw Error(location.hash)
    if(document.documentElement.scrollWidth>window.innerWidth+1)throw Error('overflow '+location.hash)
    const list=document.querySelectorAll('[data-key^=u]')
    if(!list.length||!document.querySelector('.account')?.textContent)throw Error('no units '+location.hash)
    units+=list.length;n++
    if(n%10===0)await new Promise(resolve=>requestAnimationFrame(resolve))
    if(document.querySelector('button.supply')){supply=true;supplied++}
    for(const a of document.querySelectorAll('#dispatch a'))if(!/^https?:/.test(a.href))throw Error(a.href)
    if(item.value.startsWith('daily-')&&document.querySelectorAll('.compareSources a').length<2)throw Error('missing pair '+location.hash)
    if(!document.querySelectorAll('#dispatch a').length)throw Error('missing sources')
   }
   if(!supply&&!item.value.startsWith("daily-"))throw Error(item.value)
  }
  for(const book of DAILY_ATLAS){
   const sides=new Set()
   for(const [i,f] of book.frames.entries()){
    days++
    if(f.loss)losses++
    if(i&&Date.parse(f.date.replaceAll('.','-'))-Date.parse(book.frames[i-1].date.replaceAll('.','-'))!==86400000)throw Error(f.date)
    const [w,s,e,n]=f.bounds||book.bounds
    for(const [t,title,x,y,body,precision] of f.units){
     posts++
     if(!title||!body||!['s','g'].includes(t)||!(w<=x&&x<=e&&s<=y&&y<=n)||!['area','plan','site'].includes(precision))throw Error(f.date+' '+title)
    }
    for(const [type,label,path] of f.lines)if(path.length<2||!path.flat().every(Number.isFinite))throw Error(f.date+' '+label)
    if(f.focus&&!book.buildings?.some(b=>b[0]===f.focus))throw Error('focus '+f.focus)
    for(const i of f.refs)if(!book.sources[i-1]?.[1].startsWith('http'))throw Error(f.date+' '+i)
    for(const [t,title,prose,ref] of f.voices||[]){
     voices++
     if(!title||!prose||!book.sources[ref-1])throw Error(f.date+' '+ref)
     sides.add(t)
    }
   }
   if(sides.size!==2)throw Error(book.id+' testimony')
  }
  return {n,units,supplied,days,posts,voices,losses}
 })
 assert.deepEqual(errors,[])
 assert.equal(stats.n,176)
 assert.equal(stats.days,47)
 const tap=s=>p.locator(s).first().tap()
 await p.selectOption('#choose','daily-stalingrad')
 await tap('[data-day="2"]')
 assert.equal(await p.locator('time').textContent(),'1942.09.15')
 await tap('[data-layer=compare]')
 assert.match(await p.locator('#compareNote').textContent(),/09\.14/)
 await tap('[data-key=u0]')
 await tap('#nearby button:last-child')
 assert.equal(await p.locator('time').textContent(),'1942.09.21')
 assert.match(await p.locator('#peek').textContent(),/近卫42团1营/)
 await tap('#nearby button:first-child')
 assert.equal(await p.locator('time').textContent(),'1942.09.15')
 await tap('#peek button')
 await tap('#inspect')
 assert.match(await p.locator('#peek').textContent(),/120 米/)
 await tap('#nearby button:last-child')
 assert.match(await p.locator('#peek').textContent(),/喷泉/)
 await tap('#peek button')
 await tap('[data-key=r0]')
 assert.match(await p.locator('#peek').textContent(),/果戈理/)
 await tap('#peek button')
 await tap('.journal summary')
 await tap('.ledgerRow')
 assert.equal(await p.locator('time').textContent(),'1942.09.13')
 assert.match(await p.locator('#peek').textContent(),/鲁茨/)
 await tap('#peek button')
 await p.selectOption('#choose','daily-berlin')
 await tap('.calendar [data-day="7"]');await tap('#inspect')
 assert.match(await p.locator('#peek').textContent(),/国会大厦/)
 await tap('#peek button')
 await tap('[data-other=berlin]')
 assert.equal(await p.locator('#choose').inputValue(),'berlin')
 await tap('[data-other=daily-berlin]')
 await p.selectOption('#choose','detail-ladoga')
 await tap('#next');await tap('[data-layer=compare]');await tap('#wide')
 if(width<900){
  const pane=p.locator('canvas')
  const rect=await pane.boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2
  const client=await p.context().newCDPSession(p)
  const send=(type,pts)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({id,x,y}))})
  const bitmap=()=>pane.evaluate(c=>c.toDataURL().length)
  const initial=await bitmap()
  await send('touchStart',[[x,y]])
  for(let d=1;d<=4;d++)await send('touchMove',[[x-d*10,y]])
  await send('touchEnd',[])
  const moved=await bitmap()
  assert.notEqual(initial,moved)
  await send('touchStart',[[x-25,y],[x+25,y]])
  for(let d=3;d<=6;d++)await send('touchMove',[[x-d*10,y],[x+d*10,y]])
  await send('touchEnd',[])
  assert.notEqual(await bitmap(),moved)
  await client.detach()
 }
 await tap('#plus');await tap('#minus');await tap('#home')
 assert.equal(await p.locator('#wide').getAttribute('aria-pressed'),'true')
 await tap('#wide');await tap('[data-key^=u]')
 assert.ok(await p.locator('#peek').isVisible())
 await tap('#peek button')
 await tap('[data-layer=supply]')
 assert.equal(await p.locator('[data-layer=supply]').getAttribute('aria-pressed'),'false')
 await tap('#play');await tap('#play')
 await p.goto(base+'index.html#society/diplomacy',{waitUntil:'domcontentloaded'})
 const el=p.locator('[data-atlas=diplomacy3]')
 await el.locator('canvas').waitFor()
 const before=await el.locator('canvas').evaluate(c=>c.toDataURL())
 await el.locator('select').selectOption('1945-05-08')
 assert.notEqual(before,await el.locator('canvas').evaluate(c=>c.toDataURL()))
 await el.locator('[data-tool=open]').tap()
 await p.locator('dialog.eraDialog[open] canvas').waitFor()
 await el.locator('[data-tool=in]').tap()
 await el.locator('[data-place="3"]').tap()
 await el.locator('[data-tool=open]').tap()
 await p.waitForSelector('dialog.eraDialog',{state:'detached'})
 assert.match(await el.locator('[aria-live]').innerText(),/波兰政府/)
 await p.goto(base+'index.html#society/army',{waitUntil:'domcontentloaded'})
 await p.locator('.dailyShelf').first().waitFor()
 assert.equal(await p.locator('.dailyShelf a').count(),4)
 await tap('.fieldCover')
 const modal=p.frameLocator('dialog.fieldDialog iframe')
 await modal.locator('#next').tap()
 assert.equal(await modal.locator('time').textContent(),'1943.07.06')
 await modal.locator('#back').tap()
 await p.waitForSelector('dialog.fieldDialog',{state:'detached'})
 assert.ok(p.url().endsWith('#society/army'))
 assert.deepEqual(errors,[])
 console.log(width,height,stats)
 await p.close()
}
async function testNetwork(browser){
 const fs=require('node:fs'),{fileURLToPath}=require('node:url')
 const dir=fileURLToPath(new URL('data/',base))
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 const errors=[],counts=new Map()
 let skip=true,bytes=0
 p.on('pageerror',e=>errors.push(e.message))
 const host='http://field.test/'
 await p.route(host+'**',r=>{
  const name=new URL(r.request().url()).pathname.slice(1)
  counts.set(name,(counts.get(name)||0)+1)
  if(name==='daily-berlin.js'&&counts.get(name)===1||
     name==='daily-moscow.js'&&skip||name==='period-geography.js'&&skip)return r.abort()
  const path=dir+name
  bytes+=fs.statSync(path).size
  return r.fulfill({path})
 })
 const time=async date=>p.waitForFunction(d=>!document.querySelector('main').hidden&&document.querySelector('time').textContent===d,date)
 try{
  await p.goto(host+'field.html#daily-kursk/8')
  await time('1943.07.12')
  assert.ok(bytes<110000,'first view '+bytes)
  assert.ok(!counts.has('daily-berlin.js')&&!counts.has('period-geography.js'))
  console.log('库尔斯克首屏',counts.size,'项',bytes,'B')
  await p.selectOption('#choose','daily-berlin')
  await time('1945.04.23')
  assert.equal(counts.get('daily-berlin.js'),2)
  await p.selectOption('#choose','daily-moscow')
  await p.locator('#loadRetry').waitFor()
  assert.equal(counts.get('daily-moscow.js'),2)
  assert.equal(await p.locator('#choose').inputValue(),'daily-moscow')
  assert.ok(await p.locator('main').isHidden())
  await p.selectOption('#choose','moscow')
  await time('1941.09.30')
  await p.getByText('部分底图未载入',{exact:false}).waitFor()
  await p.locator('#next').tap()
  assert.equal(await p.locator('time').textContent(),'1941.10.03')
  skip=false
  await p.locator('#terrainInfo').tap()
  await p.locator('#terrainInfo').waitFor({state:'hidden'})
  await p.selectOption('#choose','daily-moscow')
  await time('1941.10.29')
  assert.deepEqual(errors,[])
  console.log('首屏按需载入、自动重试、战役切换、底图失败后继续翻页和恢复通过')
 }finally{await p.close()}
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--disable-http2','--disable-quic']})
 try{
  if(base.startsWith("file:"))await testNetwork(b)
  for(const [w,h] of (base.startsWith('file:')?[[320,640],[390,844],[812,375],[1366,820]]:[[390,844]]))await run(b,w,h)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
