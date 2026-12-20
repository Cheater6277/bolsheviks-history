const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const {portraits}=require('./build-index.cjs')
const assert=require('node:assert/strict')
const href=file=>pathToFileURL(process.cwd()+'/'+file).href
const site=href('people.html')
const persons=portraits()
const browserName=process.env.TEST_BROWSER||'chrome'

async function visit(browser,width){
 const page=await browser.newPage({viewport:{width,height:820},isMobile:width<600,hasTouch:true,reducedMotion:'reduce'})
 page.setDefaultTimeout(6500)
 const issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 page.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ABORTED'))issues.push(r.url())})
 const tap=s=>page.locator(s).first().tap()
 const check=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+'px overflow '+page.url())
 await page.goto(site)
 await page.waitForSelector('.lifeCard')
 await page.evaluate(()=>document.fonts.ready)
 assert.equal(await page.locator('.lifeCard').count(),7)
 assert.equal(await page.locator('#faces .face').count(),persons.length)
 await check()
 await tap('[data-filter="5"]')
 assert.equal(await page.locator('#faces .face').count(),persons.length-7)
 await tap('[data-filter="0"]')
 await tap('#header [data-action=search]')
 await page.fill('#panel input','Сталин')
 await tap('#results [href="#stalin"]')
 await page.waitForSelector('.nameplate')
 await tap('.lifeTools [href="#stalin/ties"]')
 await tap('.contacts button:nth-child(2)')
 assert.match(await page.innerText('#tie h3'),/托洛茨基/)
 await tap('#tie>div a:last-child')
 await page.waitForFunction(()=>document.querySelector('h1')?.innerText==='托洛茨基')
 await page.goBack()
 await page.waitForFunction(()=>Math.abs(document.querySelector('.network').getBoundingClientRect().top)<125)
 assert.match(await page.innerText('#tie h3'),/托洛茨基/)
 await tap('[data-action=portrait]')
 await page.locator('dialog[open] img').evaluate(e=>e.decode())
 await tap('#panel [data-action=close]')
 await tap('#header [data-action=type]')
 await tap('[data-size="24"]')
 await tap('[data-night="1"]')
 await tap('#panel [data-action=close]')
 await page.waitForSelector('.night')
 assert.equal(await page.locator('.lifeText').evaluate(e=>getComputedStyle(e).fontSize),'24px')
 for(const p of persons){
  await page.evaluate(id=>location.hash='#'+id,p.id)
  await page.waitForFunction(name=>document.querySelector('h1')?.innerText===name,p.name)
  const result=await page.evaluate(async()=>{
   await document.querySelector('figure img').decode()
   document.querySelectorAll('.lifeText details').forEach(d=>d.open=true)
   const buttons=Array.from(document.querySelectorAll('[data-tie]'))
   for(const b of buttons){
    b.click()
    const target=document.querySelector('#tie>div a:last-child')
    if(!target.textContent.includes(b.querySelector('b').textContent)||!document.querySelector('#tie p').textContent)throw Error('人物关系')
   }
   await document.fonts.ready
   return [document.querySelectorAll('.lifeText .prose p').length,document.querySelectorAll('.lifeText a[href^="http"]').length,buttons.length]
  })
  assert.ok(result[0]>=2&&result[1]>=2,p.id)
  await check()
 }
 await page.goto(site+'#book')
 await page.waitForSelector('#index')
 await check()
 await tap('.resumeLife')
 await page.waitForSelector('.life')
 await page.goto(href('index.html')+'#person/lenin')
 await tap('.jumpNav a[href="people.html#lenin"]')
 await page.waitForSelector('.network')
 await page.goto(href('world.html')+'#routes')
 for(let i=0;i<10;i++){
  await tap('[data-point="'+i+'"]')
  assert.equal(await page.locator('#cities [aria-pressed=true]').count(),1)
  assert.ok((await page.getAttribute('#dispatch a','href')).endsWith('/document'))
  await check()
 }
 await tap('[data-point="6"]')
 await tap('#dispatch a')
 await page.waitForFunction(()=>document.querySelector('.documentEssay h2')?.innerText.includes('越飞'))
 await page.waitForFunction(()=>document.querySelector('.documentEssay').getBoundingClientRect().top<120)
 await tap('.footpaths a:last-child')
 await page.waitForFunction(()=>document.querySelector('h1')?.innerText==='陈独秀')
 assert.deepEqual(issues,[])
 await page.close()
 console.log(width+'px · 45 人物、关系跳转、索引、夜读、资料与地图定位通过')
}
async function audio(policy){
 const b=await chromium.launch({channel:browserName,args:['--autoplay-policy='+policy]})
 try{
  const p=await b.newPage()
  p.setDefaultTimeout(6500)
  await p.goto(site)
  const play='.gramMini [data-tune=resume]'
  if(policy==='user-gesture-required'){
   await p.waitForSelector('.gramMini.isBlocked')
   assert.match(await p.innerText(play),/播放《国际歌》/)
   await p.click(play)
  }
  await p.waitForSelector('.gramMini.isPlaying')
  assert.match(await p.innerText(play),/暂停《国际歌》/)
  await p.click(play)
  await p.goto(href('world.html'))
  await p.waitForSelector('.gramMini:not(.isPlaying)')
  await p.click('.gramMini [data-tune=close]')
  await p.goto(site)
  await p.waitForSelector('.gramMini[hidden]',{state:'attached'})
  console.log(policy,'· 国际歌、暂停与跨页关闭通过')
 }finally{await b.close()}
}
;(async()=>{
 const b=await chromium.launch({channel:browserName})
 try{for(const width of [320,390,768,1366])await visit(b,width)}finally{await b.close()}
 await audio('user-gesture-required')
 await audio('no-user-gesture-required')
})().catch(e=>{console.error(e);process.exitCode=1})
