// node tests/eight.cjs [读本根网址]
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const base=process.argv[2]||pathToFileURL(process.cwd()+'/').href
const data=require('./build-index.cjs').loadVolume('volume-8.html')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--disable-quic','--disable-http2']})
try{
for(const width of [320,390,1366]){
 const p=await browser.newPage({viewport:{width,height:width===320?720:860},isMobile:width<900,hasTouch:width<900})
 const issues=[]
 p.on('pageerror',e=>{issues.push(e.message);console.error(String(e).slice(0,128))})
 p.setDefaultTimeout(process.argv[2]?45000:10000)
 async function page(url,selector){
  await p.goto(base+url,{waitUntil:'domcontentloaded'})
  await p.waitForSelector(selector)
  await p.evaluate(()=>document.fonts.ready)
  const fail=await p.evaluate(()=>({overflow:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),missing:/undefined|\[object Object\]/.test(document.body.innerText)}))
  assert.deepEqual(fail,{overflow:0,missing:false},url+' '+JSON.stringify(fail))
 }
 await page('volume-8.html','.eightHero')
 await p.screenshot({animations:'disabled',path:'tmp/v8-'+width+'.png'})
 assert.equal(await p.locator('.chapterTile').count(),8)
 for(const c of data.CHAPTERS){
  const url='volume-8.html#chapter/'+c.id
  await page(url,'main [data-key="chapter/'+c.id+'"]')
  assert.equal(await p.locator('section.prose[data-endpart]').count(),c.sections.length)
  assert.equal(await p.locator('.extractLink').count(),c.sections.filter(s=>s.from).length)
  if(c.id===59||c.id===66)await p.screenshot({animations:'disabled',path:'tmp/v8-'+width+'-'+c.id+'.png'})
  const select=p.locator('.evidence8 button').last()
  assert.equal(await select.count(),[60,62,63,64,65,66].includes(c.id)?1:0)
  if(await select.count()){
   await select.click()
   assert.equal(await select.getAttribute('aria-pressed'),'true')
   assert.ok(await p.locator('.evidence8 p').innerText())
  }
  await p.locator('.scn-emblem').last().click()
  await p.locator('.postCite').first().click()
  await p.waitForSelector('#panel[open] a[href]')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#panel[open]',{state:'hidden'})
 }
 for(const [hash,sel] of [['guide','.volumeArguments a:last-child'],['research/8','main a[href]'],['person/v8-yeltsin','[data-key="person/v8-yeltsin"]'],['archive/compare/v8-63-1/v8-63-2','main blockquote']]){
  await page('volume-8.html#'+hash,sel)
 }
 await page('data/text/book-8.html#chapter-66','#chapter-66')
 assert.equal(await p.locator('article').count(),8)
 await page('volume-7.html#chapter/58','.pageTurns a[href="volume-8.html#chapter/59"]')
 await p.locator('.pageTurns a').last().click()
 await p.waitForSelector('[data-key="chapter/59"]')
 assert.equal(await p.locator('.pageTurns a').first().getAttribute('href'),'volume-7.html#chapter/58')
 assert.deepEqual(issues,[])
 console.log(width+'px · 封面、59—66 章、引注、原节、图解、人物、对读、文字版和 58→59 通过')
 await p.close()
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
