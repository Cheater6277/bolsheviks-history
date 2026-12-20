const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const base=process.argv[2]||pathToFileURL(process.cwd()+'/').href
async function visit(browser,width){
 const page=await browser.newPage({viewport:{width,height:828},isMobile:width<=600,hasTouch:true,reducedMotion:width===320?'reduce':'no-preference'})
 page.setDefaultTimeout(9200)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const tap=selector=>page.locator(selector).first().tap()
 const open=async(path,sel)=>{
  await page.goto(new URL(path,base).href)
  await page.waitForSelector(sel)
  await page.evaluate(()=>document.fonts.ready)
 }
 const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+page.url())
 await open('people.html','.congressEntry')
 await tap('.issueLink')
 await page.waitForSelector('.iCover')
 await fit()
 assert.equal(await page.locator('.international section.prose').count(),8)
 assert.equal(await page.locator('.iCover a img').count(),5)
 await tap('.lifeTools [data-action=contents]')
 await tap('#panel [href="#international/compare"]')
 await page.waitForFunction(()=>document.querySelector('.parallelCities').getBoundingClientRect().top<120)
 for(let i=0;i<4;i++){
  await tap('[data-subject="'+i+'"]')
  assert.equal(await page.locator('.comparePage .columns p').count(),2)
  await fit()
 }
 await tap('.comparePage summary')
 for(let i=0;i<3;i++){
  const group='[data-discussion="'+i+'"]'
  for(let j=0;j<3;j++){
   await tap(group+' [data-speaker="'+j+'"]')
   const target=await page.locator(group+' .stance>a').getAttribute('href')
   assert.match(target,/^#[a-z]+\/\d+$/)
   await fit()
  }
 }
 await tap('[data-discussion="0"] .stance>a')
 await page.waitForSelector('.nameplate')
 assert.match(page.url(),/#luxemburg\/3$/)
 await page.goBack()
 await page.waitForSelector('.international')
 assert.equal(await page.locator('[data-subject="3"][aria-pressed="true"]').count(),1)
 assert.equal(await page.locator('[data-speaker="2"][aria-pressed="true"]').count(),3)
 assert.equal(await page.locator('.comparePage details[open]').count(),1)
 await tap('#header [data-action=search]')
 await page.fill('#panel input','修正主义')
 await tap('#results .resultChapter')
 await page.waitForSelector('.international')
 await tap('.lifeTools [data-action=contents]')
 await tap('#panel [href="#international/2"]')
 await tap('section[data-place="2"] .noteTerm')
 await page.waitForSelector('.fieldNote[open]')
 await tap('.fieldNote .noteTop button:last-child')
 for(const id of ['plekhanov','bernstein','kautsky','luxemburg','liebknecht']){
  await open('people.html#'+id,'h1')
  await page.waitForSelector('.nameplate')
  assert.ok(await page.locator('.lifeText section.prose').count()>=8)
  assert.equal(await page.locator('.testimony blockquote').getAttribute('lang'),id==='plekhanov'?'ru':'de')
  assert.equal(await page.locator('aside [href="#'+id+'/ties"]').count(),1)
  await tap('.earlier summary')
  assert.ok(await page.locator('.earlier p').count()>=4)
  await tap('.earlier summary')
  await tap('.scn-pair-scene [data-scn-action=next]')
  assert.equal(await page.getAttribute('.scn-block','data-scn-state'),'1')
  await fit()
 }
 await open('index.html#chapter/1','.readInter')
 await tap('.readInter')
 await page.waitForSelector('.international')
 assert.match(page.url(),/#international\/4$/)
 await open('world.html#rapallo/peoples','.readInter')
 await tap('.readInter')
 await page.waitForSelector('.international')
 assert.match(page.url(),/#international\/6$/)
 assert.deepEqual(errors,[])
 console.log(width+'px · 五传、双语原文、旧版简读、比较史、九种立场、德俄对读、检索与跨册导航通过')
 await page.close()
}
;(async()=>{
 const browser=await chromium.launch({channel:process.env.TEST_BROWSER||'chrome'})
 try{for(const width of [320,390,1366])await visit(browser,width)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
