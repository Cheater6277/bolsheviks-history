const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const base=process.argv[2]||pathToFileURL(process.cwd()+'/').href

async function visit(browser,width){
 const page=await browser.newPage({viewport:{width,height:815},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 page.setDefaultTimeout(9000)
 const issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 const go=async(file,selector)=>{
  await page.goto(new URL(file,base).href)
  await page.waitForSelector(selector)
  await page.evaluate(()=>document.fonts.ready)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),file+' 溢出')
 }
 const tap=selector=>page.locator(selector).first().tap()
 const back=async(selector,marker)=>{
  await page.locator(selector).first().evaluate(el=>el.scrollIntoView({block:'center'}))
  await page.waitForTimeout(150)
  const top=()=>page.locator(selector).first().evaluate(el=>el.getBoundingClientRect().top)
  const y=await top()
  await tap(selector)
  await page.waitForSelector('.nameplate')
  await page.goBack()
  await page.waitForSelector(marker)
  await page.evaluate(()=>document.fonts.ready)
  await page.waitForTimeout(130)
  const restored=await top()
  assert.ok(Math.abs(y-restored)<26,selector+' 返回位置 '+y+' → '+restored)
 }
 await go('people.html#meetings','.caseDeck')
 const entries=await page.locator('[data-case-select] option').evaluateAll(list=>list.map(el=>el.value))
 assert.equal(entries.length,16)
 for(const id of entries){
  await page.selectOption('[data-case-select]',id)
  const spread=page.locator('.caseSpread')
  assert.match(await spread.locator('.caseChapter').getAttribute('href'),new RegExp('/'+id+'$'))
  assert.equal(await spread.locator('.caseLink').count(),await page.evaluate(id=>historyCases.rows.find(r=>r[0]===+id)[5].split(' ').length,id))
 }
 await tap('[data-debate-year="1918"]')
 await tap('[data-debate-side="1"]')
 await page.selectOption('[data-case-select]','28')
 await back('.caseSpread [href$="#mannerheim"]','.caseSpread')
 assert.equal(await page.inputValue('[data-case-select]'),'28')
 assert.equal(await page.locator('[data-debate-year="1918"][aria-pressed=true]').count(),1)
 assert.equal(await page.locator('[data-debate-side="1"][aria-pressed=true]').count(),1)
 await go('people.html#mannerheim/sources','.lifeSources')
 await tap('.lifeSources [href="#meetings/28"]')
 await page.waitForSelector('.caseSpread')
 assert.equal(await page.inputValue('[data-case-select]'),'28')
 await go('volume-3.html#chapter/22','.caseMine')
 await tap('[data-counting="1"]')
 assert.match(await page.innerText('.caseMath strong'),/34/)
 await tap('[data-counting="2"]')
 assert.match(await page.innerText('.caseMath strong'),/？/)
 await back('.caseMine a','.caseMine')
 assert.match(await page.innerText('.caseMath strong'),/？/)
 for(const id of ['rapallo','east-europe','fascism-spain','collective-security','united-states','china-japan']){
  await go('world.html#'+id+'/peoples','.caseExtra')
  assert.ok(await page.locator('.caseExtra .caseLink').count()>=3)
  assert.ok(await page.locator('.caseExtra .caseSource').count()>=1)
  if(id==='east-europe'){
   await tap('.caseExtra summary')
   await back('.caseExtra [href$="#mannerheim"]','.caseExtra')
   assert.equal(await page.locator('.caseExtra details[open]').count(),1)
  }
 }
 for(const [chapter,id,where] of [
  ['volume-4.html#chapter/30','fdr-1941','.caseInsert'],
  ['volume-4.html#chapter/36','fdr-1944','.caseInsert'],
  ['world.html#china-japan/7','hirohito-1945','[data-part="7"]'],
  ['world.html#collective-security/5','fdr-1944','[data-part="5"]'],
  ['world.html#united-states/3','fdr-1941','[data-part="3"]']
 ]){
  const reel='[data-reel="'+id+'"]'
  await go(chapter,where+' '+reel)
  assert.equal(await page.locator(reel).count(),1)
  await tap(reel+' summary')
  const duration=await page.locator(reel+' audio').evaluate(async a=>{await a.play();a.pause();return a.duration})
  assert.ok(duration>12&&duration<21)
 }
 assert.deepEqual(issues,[])
 console.log(width+'px · 事件与传记互读、立场与计算状态、跨页返回、国际史补叙、战时录音播放通过')
 await page.close()
}
;(async()=>{
 const browser=await chromium.launch({channel:process.env.TEST_BROWSER||'chrome'})
 try{for(const width of [320,390])await visit(browser,width)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
