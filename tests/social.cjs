const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const base=process.argv[2]||pathToFileURL(process.cwd()+'/').href
global.window=global
global.SOCIAL_BOOK=[]
for(const name of ['economy','forces','rights','voices'])require('../data/social-'+name+'.js')
const stories=SOCIAL_BOOK.flatMap(b=>b.traces)
const sections=SOCIAL_BOOK.flatMap(b=>b.sections)
assert.equal(new Set(SOCIAL_BOOK.map(b=>b.id)).size,SOCIAL_BOOK.length)
for(let n=1;n<=36;n++)assert.ok(stories.some(t=>t.chapter===n),'缺失章节 '+n)
for(const b of SOCIAL_BOOK){
 for(const t of b.traces)assert.ok(b.sections[t.section-1]&&t.title&&t.body.length>70,b.id)
 for(const s of b.sections)assert.ok(s.title&&s.date&&s.body.length&&s.refs.length&&s.refs.every(n=>b.sources[n-1]),b.id)
 for(const [label,url,desc] of b.sources)assert.ok(label&&desc&&/^https?:$/.test(new URL(url).protocol),label)
}
console.log(SOCIAL_BOOK.length,'篇',sections.length,'节',stories.length,'则主线材料',SOCIAL_BOOK.flatMap(b=>b.sources).length,'条出处',sections.flatMap(s=>s.body).join('').length,'正文字符')
async function test(b,w){
 const page=await b.newPage({viewport:{width:w,height:820},isMobile:w<600,hasTouch:true,reducedMotion:'reduce'})
 const issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 page.setDefaultTimeout(10000)
 const tap=s=>page.locator(s).first().tap()
 const go=async(f,sel)=>{
  await page.goto(new URL(f,base).href)
  await page.waitForSelector(sel)
  await page.evaluate(()=>document.fonts.ready)
 }
 const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),page.url())
 await go('index.html#society','.streetList')
 assert.equal(await page.locator('.streetList a').count(),SOCIAL_BOOK.length)
 await fit()
 await tap('.streetIndex nav [href="#society/shelf/1"]')
 await page.waitForSelector('.streetIndex nav [href="#society/shelf/1"][aria-current]')
 assert.equal(await page.locator('.streetList a').count(),6)
 await tap('.streetList [href="#society/women"]')
 await page.waitForSelector('.timeUse')
 await tap('[data-labour="1"]')
 assert.match(await page.innerText('.timeUse strong'),/125/)
 await tap('[data-labour="4"]')
 assert.match(await page.innerText('.timeUse strong'),/约 4 分钟/)
 await tap('.streetTop [data-action="sections"]')
 await tap('.jumpList button')
 await fit()
 await go('volume-4.html#chapter/32/street-science','.streetNote')
 await page.waitForSelector('[data-street-id=science][open]')
 await tap('[data-street-id=science] a')
 await page.waitForSelector('.streetArticle')
 assert.ok(await page.evaluate(()=>Math.abs(document.querySelector('[data-street-part="3"]').getBoundingClientRect().top)<155))
 await page.goBack()
 await page.waitForSelector('[data-street-id=science][open]')
 await go('volume-4.html#society/housing','.streetQuote')
 await tap('.streetQuote summary')
 await page.waitForSelector('blockquote[lang=ru]')
 await fit()
 await tap('.streetBack a[href*="chapter/32/street-housing"]')
 await page.waitForSelector('[data-street-id=housing]')
 await tap('#header [data-action="search"]')
 await page.fill('#panel input','克鲁特')
 assert.ok(await page.locator('#results [href="#society/housing"]').count())
 await tap('#results [href="#society/housing"]')
 await page.waitForSelector('.streetArticle')
 for(const entry of SOCIAL_BOOK){
  await page.evaluate(id=>{location.hash='society/'+id},entry.id)
  await page.waitForFunction(title=>document.querySelector('.streetArticle h1')?.textContent===title,entry.title)
  const count=await page.evaluate(async()=>{
   await document.querySelector('.streetArticle img').decode()
   document.querySelectorAll('.streetArticle details').forEach(d=>d.open=true)
   return document.querySelectorAll('.streetDocs a').length
  })
  assert.equal(count,entry.sections.flatMap(s=>s.refs).length,entry.id)
  await fit()
 }
 assert.deepEqual(issues,[])
 await page.close()
 console.log(w,'px · 专题、搜索、工时图、史料展开和主线返回通过')
}
;(async()=>{
 const b=await chromium.launch({channel:process.env.TEST_BROWSER||'chrome'})
 try{for(const w of [320,390,1100])await test(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
