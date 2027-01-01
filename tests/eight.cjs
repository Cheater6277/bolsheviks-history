// node tests/eight.cjs [读本根网址]
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const base=process.argv[2]||pathToFileURL(process.cwd()+'/').href
const data=require('./build-index.cjs').loadVolume('volume-8.html')
assert.ok(data.DOCS.filter(d=>d.id.startsWith('v8-58-')).every(d=>d.date!=='回忆录'))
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
 assert.equal(await p.locator('.chapterTile').count(),9)
 for(const c of data.CHAPTERS){
  const url='volume-8.html#chapter/'+c.id
  await page(url,'main [data-key="chapter/'+c.id+'"]')
  assert.equal(await p.locator('section.prose[data-endpart]').count(),c.sections.length)
  assert.equal(await p.locator('.extractLink').count(),c.sections.filter(s=>s.from).length)
  if(c.id===58)assert.equal(await p.locator('.finaleBack').count(),8)
  if(c.id===59||c.id===66||c.id===58)await p.screenshot({animations:'disabled',path:'tmp/v8-'+width+'-'+c.id+'.png'})
  if(c.id!==58)assert.equal(await p.locator('.archiveParallel').getAttribute('href'),'data/turn/'+c.parallel.i+'.html#s'+c.parallel.n)
  const buttons=p.locator('[data-table8]')
  assert.equal(await buttons.count(),[64,65].includes(c.id)?2:0)
  for(const b of await buttons.all()){
   await b.click()
   assert.equal(await b.getAttribute('aria-pressed'),'true')
   assert.ok(await p.locator('#'+await b.getAttribute('aria-controls')).isVisible())
  }
  const select=p.locator('.evidence8 button').last()
  assert.equal(await select.count(),c.id===58?0:1)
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
 assert.equal(await p.locator('article').count(),9)
 await page('volume-7.html#chapter/57','.pageTurns a[href="volume-8.html#chapter/59"]')
 await p.locator('.pageTurns a').last().click()
 await p.waitForSelector('[data-key="chapter/59"]')
 assert.equal(await p.locator('.pageTurns a').first().getAttribute('href'),'volume-7.html#chapter/57')
 await page('volume-8.html#chapter/66','.pageTurns a[href="#chapter/58"]')
 await p.locator('.pageTurns a[href="#chapter/58"]').click()
 await p.waitForSelector('.closingGuide')
 assert.equal(await p.locator('[data-endpart]').count(),50)
 await p.locator('.classPath').click()
 await p.waitForFunction(()=>{const y=document.querySelector('[data-endpart="41"]').getBoundingClientRect().top;return y>=0&&y<innerHeight/2})
 assert.match(await p.locator('[data-endpart="41"] h2').innerText(),/八小时/)
 const lenin=p.locator('[data-endpart="41"] .closeReading').nth(1)
 await lenin.locator('summary').click()
 assert.match(await lenin.locator('blockquote[lang="ru"]').innerText(),/правительства/)
 assert.match(await p.locator('[data-endpart="49"] h2').innerText(),/先锋党/)
 await p.locator('.commandPath').click()
 await p.waitForFunction(()=>{const y=document.querySelector('[data-endpart="31"]').getBoundingClientRect().top;return y>=0&&y<innerHeight/2})
 assert.match(await p.locator('[data-endpart="31"] h2').innerText(),/内战/)
 assert.equal(await p.locator('[data-endpart="40"] .closeReading').count(),1)
 await p.locator('.workPath').click()
 await p.waitForFunction(()=>{const y=document.querySelector('[data-endpart="5"]').getBoundingClientRect().top;return y>=0&&y<innerHeight/2})
 for(const part of [5,40]){
  const group=p.locator('[data-endpart="'+part+'"] .closingSeries')
  assert.equal(await group.count(),1)
  await group.locator('label').last().click()
  const selected=group.locator('input:checked')
  assert.equal(await selected.getAttribute('id'),await group.locator('label').last().getAttribute('for'))
  assert.ok(await p.locator('#'+await selected.getAttribute('aria-controls')).isVisible())
 }
 await p.locator('.partyPath').click()
 await p.waitForFunction(()=>{const y=document.querySelector('[data-endpart="24"]').getBoundingClientRect().top;return y>=0&&y<innerHeight/2})
 assert.match(await p.locator('[data-endpart="24"] h2').innerText(),/掘墓人/)
 await p.locator('[data-endpart="26"] .closeReading summary').click()
 assert.match(await p.locator('[data-endpart="26"] blockquote[lang="ru"]').innerText(),/с каждым/)
 assert.equal(await p.locator('.pageTurns a').first().getAttribute('href'),'#chapter/66')
 await p.goto(base+'data/text/book-7.html#chapter-58',{waitUntil:'commit'})
 await p.waitForURL('**/data/text/book-8.html#chapter-58')
 await p.waitForSelector('#chapter-58')
 const localRefs=await p.locator('li[id^="note-58-"] a').evaluateAll(as=>as.map(a=>a.getAttribute('href')).filter(h=>!h.startsWith('#')&&!h.startsWith('https://')))
 assert.ok(localRefs.length>=8&&localRefs.every(h=>/^book-[1-8]\.html#chapter-\d+$/.test(h)))
 assert.deepEqual(issues,[])
 console.log(width+'px · 封面、59—66 章、引注、原节、图解、人物、对读、文字版和 57→59、66→终章及旧书签 通过')
 await p.close()
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
